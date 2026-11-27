const Account = require('../models/Account');
const Transaction = require('../models/Transaction');
const DfaLog = require('../models/DfaLog');

async function listTransactions(req, res, next) {
  try {
    const { q = '', status = '', startDate = '', endDate = '', page = 1, limit = 10 } = req.query;
    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 10));
    const filter = {};
    let accountId = null;
    if (req.user.role !== 'ADMIN') {
      const account = await Account.findOne({ user_id: req.user.id }).select('_id').lean();
      if (!account) return res.status(404).json({ success: false, message: 'Account not found.' });
      accountId = account._id;
      filter.$or = [{ sender_account_id: accountId }, { receiver_account_id: accountId }];
    }
    if (['INITIATED', 'VALIDATING', 'APPROVED', 'REJECTED', 'COMPLETED'].includes(status)) filter.status = status;
    if (q.trim()) {
      const escaped = q.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escaped, 'i');
      const search = [{ transaction_id: regex }, { description: regex }];
      const matchingAccounts = await Account.find({ account_number: regex }).select('_id').lean();
      if (matchingAccounts.length) search.push({ sender_account_id: { $in: matchingAccounts.map((a) => a._id) } }, { receiver_account_id: { $in: matchingAccounts.map((a) => a._id) } });
      filter.$and = [...(filter.$and || []), { $or: search }];
    }
    if (startDate || endDate) {
      filter.created_at = {};
      if (startDate && !Number.isNaN(Date.parse(startDate))) filter.created_at.$gte = new Date(startDate);
      if (endDate && !Number.isNaN(Date.parse(endDate))) { const end = new Date(endDate); end.setDate(end.getDate() + 1); filter.created_at.$lt = end; }
    }
    const [total, rows] = await Promise.all([Transaction.countDocuments(filter), Transaction.find(filter).sort({ created_at: -1 }).skip((pageNum - 1) * limitNum).limit(limitNum).populate('sender_account_id', 'account_number').populate('receiver_account_id', 'account_number').lean()]);
    return res.status(200).json({ success: true, transactions: rows.map((t) => ({ transaction_id: t.transaction_id, amount: t.amount, description: t.description, status: t.status, failure_reason: t.failure_reason, created_at: t.created_at, sender_account: t.sender_account_id?.account_number || null, receiver_account: t.receiver_account_id?.account_number || null, direction: accountId ? (String(t.sender_account_id?._id) === String(accountId) ? 'DEBIT' : 'CREDIT') : 'TRANSFER' })), pagination: { total, page: pageNum, limit: limitNum, totalPages: Math.max(1, Math.ceil(total / limitNum)) } });
  } catch (err) { return next(err); }
}

async function getTransactionDetails(req, res, next) {
  try {
    const txn = await Transaction.findOne({ transaction_id: req.params.transactionId }).populate({ path: 'sender_account_id', populate: { path: 'user_id', select: 'full_name' } }).populate({ path: 'receiver_account_id', populate: { path: 'user_id', select: 'full_name' } }).lean();
    if (!txn) return res.status(404).json({ success: false, message: 'Transaction not found.' });
    const senderUserId = txn.sender_account_id?.user_id?._id;
    const receiverUserId = txn.receiver_account_id?.user_id?._id;
    const isOwner = String(senderUserId) === req.user.id || String(receiverUserId) === req.user.id;
    if (!isOwner && req.user.role !== 'ADMIN') return res.status(403).json({ success: false, message: 'Access denied. You do not own this transaction.' });
    const dfaLogs = await DfaLog.find({ transaction_id: txn.transaction_id }).sort({ transition_timestamp: 1 }).lean();
    return res.status(200).json({ success: true, transaction: { transactionId: txn.transaction_id, senderAccount: txn.sender_account_id?.account_number || 'Unavailable account', senderName: txn.sender_account_id?.user_id?.full_name || 'Unknown sender', receiverAccount: txn.receiver_account_id?.account_number || 'Unavailable account', receiverName: txn.receiver_account_id?.user_id?.full_name || 'Unknown recipient', amount: txn.amount, description: txn.description, status: txn.status, failureReason: txn.failure_reason, createdAt: txn.created_at }, dfaLogs });
  } catch (err) { return next(err); }
}
module.exports = { listTransactions, getTransactionDetails };
