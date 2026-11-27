const User = require('../models/User');
const Account = require('../models/Account');
const Transaction = require('../models/Transaction');
const { maskAccountNumber } = require('../utils/validators');

async function getBalance(req, res, next) {
  try {
    const account = await Account.findOne({ user_id: req.user.id }).lean();
    if (!account) return res.status(404).json({ success: false, message: 'No bank account found for this user.' });
    if (req.query.accountNumber && req.query.accountNumber.trim().toUpperCase() !== account.account_number) return res.status(403).json({ success: false, message: 'Access denied. You can only view your own account balance.' });
    const user = await User.findById(account.user_id).select('full_name').lean();
    return res.status(200).json({ success: true, account: { id: String(account._id), accountNumber: account.account_number, maskedAccountNumber: maskAccountNumber(account.account_number), accountType: account.account_type, balance: account.balance, currency: account.currency, status: account.status, holderName: user?.full_name, createdAt: account.created_at } });
  } catch (err) { return next(err); }
}

async function getDashboardSummary(req, res, next) {
  try {
    const account = await Account.findOne({ user_id: req.user.id }).lean();
    if (!account) return res.status(404).json({ success: false, message: 'No bank account found.' });
    const user = await User.findById(account.user_id).select('full_name').lean();
    const filter = { $or: [{ sender_account_id: account._id }, { receiver_account_id: account._id }] };
    const [totalTransactions, recent] = await Promise.all([Transaction.countDocuments(filter), Transaction.find(filter).sort({ created_at: -1 }).limit(5).populate('sender_account_id', 'account_number').populate('receiver_account_id', 'account_number').lean()]);
    return res.status(200).json({ success: true, summary: { customerName: user?.full_name, accountNumber: account.account_number, maskedAccountNumber: maskAccountNumber(account.account_number), accountType: account.account_type, availableBalance: account.balance, currency: account.currency, status: account.status, totalTransactions, recentTransactions: recent.map((t) => ({ transaction_id: t.transaction_id, amount: t.amount, description: t.description, status: t.status, created_at: t.created_at, sender_account: t.sender_account_id?.account_number || null, receiver_account: t.receiver_account_id?.account_number || null, direction: String(t.sender_account_id?._id) === String(account._id) ? 'DEBIT' : 'CREDIT' })) } });
  } catch (err) { return next(err); }
}
module.exports = { getBalance, getDashboardSummary };
