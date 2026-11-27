const User = require('../models/User');
const Account = require('../models/Account');
const Transaction = require('../models/Transaction');
const DfaLog = require('../models/DfaLog');

async function getStats(_req, res, next) {
  try {
    const [totalCustomers, totalAccounts, totalTransactions, successfulTransfers, rejectedTransfers, recent] = await Promise.all([
      User.countDocuments({ role: 'CUSTOMER' }), Account.countDocuments(), Transaction.countDocuments(), Transaction.countDocuments({ status: 'COMPLETED' }), Transaction.countDocuments({ status: 'REJECTED' }),
      Transaction.find().sort({ created_at: -1 }).limit(8).populate('sender_account_id', 'account_number').populate('receiver_account_id', 'account_number').lean(),
    ]);
    return res.status(200).json({ success: true, stats: { totalCustomers, totalAccounts, totalTransactions, successfulTransfers, rejectedTransfers }, recentTransactions: recent.map((t) => ({ transaction_id: t.transaction_id, amount: t.amount, description: t.description, status: t.status, created_at: t.created_at, sender_account: t.sender_account_id?.account_number || null, receiver_account: t.receiver_account_id?.account_number || null })) });
  } catch (err) { return next(err); }
}
async function getCustomers(_req, res, next) {
  try {
    const customers = await User.find({ role: 'CUSTOMER' }).sort({ created_at: -1 }).lean();
    const accounts = await Account.find({ user_id: { $in: customers.map((u) => u._id) } }).lean();
    const byUser = new Map(accounts.map((a) => [String(a.user_id), a]));
    return res.status(200).json({ success: true, customers: customers.map((u) => { const a = byUser.get(String(u._id)); return { id: String(u._id), full_name: u.full_name, email: u.email, phone: u.phone, is_active: u.is_active, created_at: u.created_at, account_number: a?.account_number || null, account_type: a?.account_type || null, balance: a?.balance ?? null, currency: a?.currency || null, account_status: a?.status || null }; }) });
  } catch (err) { return next(err); }
}
async function getAllTransactions(_req, res, next) {
  try { const rows = await Transaction.find().sort({ created_at: -1 }).limit(100).populate('sender_account_id', 'account_number').populate('receiver_account_id', 'account_number').lean(); return res.status(200).json({ success: true, transactions: rows.map((t) => ({ transaction_id: t.transaction_id, amount: t.amount, description: t.description, status: t.status, failure_reason: t.failure_reason, created_at: t.created_at, sender_account: t.sender_account_id?.account_number || null, receiver_account: t.receiver_account_id?.account_number || null })) }); }
  catch (err) { return next(err); }
}
async function getAllDfaLogs(_req, res, next) {
  try { const dfaLogs = await DfaLog.find().sort({ transition_timestamp: -1 }).limit(100).lean(); return res.status(200).json({ success: true, dfaLogs }); }
  catch (err) { return next(err); }
}
module.exports = { getStats, getCustomers, getAllTransactions, getAllDfaLogs };
