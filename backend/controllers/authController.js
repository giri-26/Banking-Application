const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { mongoose } = require('../database/db');
const User = require('../models/User');
const Account = require('../models/Account');
const { generateAccountNumber } = require('../utils/idGenerator');
const { isValidEmail, isStrongPassword } = require('../utils/validators');
const { logAuditEvent } = require('../services/auditService');

function publicUser(user) {
  return { id: String(user._id), fullName: user.full_name, email: user.email, phone: user.phone, address: user.address, role: user.role };
}
function signToken(user) {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) throw new Error('JWT_SECRET must be configured with at least 32 characters.');
  return jwt.sign({ id: String(user._id), email: user.email, role: user.role, fullName: user.full_name }, secret, { expiresIn: process.env.JWT_EXPIRES_IN || '1h' });
}

async function register(req, res, next) {
  const { fullName, email, password, phone, address, accountType } = req.body;
  if (!fullName || String(fullName).trim().length < 2) return res.status(400).json({ success: false, message: 'Full name is required.' });
  if (!isValidEmail(email)) return res.status(400).json({ success: false, message: 'Valid email address is required.' });
  if (!isStrongPassword(password)) return res.status(400).json({ success: false, message: 'Password must be at least 8 characters long.' });
  const session = await mongoose.startSession();
  let createdUser; let createdAccount;
  try {
    const normalizedEmail = email.trim().toLowerCase();
    const existing = await User.findOne({ email: normalizedEmail }).lean();
    if (existing) return res.status(409).json({ success: false, message: 'An account with this email already exists.' });
    const passwordHash = await bcrypt.hash(password, 10);
    await session.withTransaction(async () => {
      [createdUser] = await User.create([{ full_name: fullName.trim(), email: normalizedEmail, password_hash: passwordHash, phone: phone ? String(phone).trim() : null, address: address ? String(address).trim() : null, role: 'CUSTOMER' }], { session });
      let accountNumber;
      for (let attempt = 0; attempt < 8; attempt += 1) {
        accountNumber = generateAccountNumber();
        if (!(await Account.exists({ account_number: accountNumber }).session(session))) break;
      }
      [createdAccount] = await Account.create([{ user_id: createdUser._id, account_number: accountNumber, account_type: accountType === 'CHECKING' ? 'CHECKING' : 'SAVINGS', balance: 0, currency: 'INR', status: 'ACTIVE' }], { session });
    });
    await logAuditEvent({ userId: createdUser._id, action: 'CUSTOMER_REGISTERED', resourceType: 'USER', resourceId: String(createdUser._id), ipAddress: req.ip, details: { accountNumber: createdAccount.account_number } });
    return res.status(201).json({ success: true, message: 'Registration successful.', token: signToken(createdUser), user: publicUser(createdUser), account: { id: String(createdAccount._id), account_number: createdAccount.account_number, account_type: createdAccount.account_type, balance: createdAccount.balance, currency: createdAccount.currency, status: createdAccount.status, created_at: createdAccount.created_at } });
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ success: false, message: 'An account with this email or account number already exists.' });
    return next(err);
  } finally { await session.endSession(); }
}

async function login(req, res, next) {
  const { email, password } = req.body;
  if (!isValidEmail(email) || !password) return res.status(400).json({ success: false, message: 'Email and password are required.' });
  try {
    const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+password_hash');
    if (!user || !(await bcrypt.compare(password, user.password_hash))) return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    if (!user.is_active) return res.status(403).json({ success: false, message: 'Account is disabled. Contact administrator.' });
    const account = await Account.findOne({ user_id: user._id }).lean();
    await logAuditEvent({ userId: user._id, action: 'USER_LOGIN', resourceType: 'AUTH', resourceId: String(user._id), ipAddress: req.ip });
    return res.status(200).json({ success: true, message: 'Login successful.', token: signToken(user), user: publicUser(user), account: account ? { ...account, id: String(account._id) } : null });
  } catch (err) { return next(err); }
}

async function getProfile(req, res, next) {
  try {
    const user = await User.findById(req.user.id).lean();
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });
    return res.status(200).json({ success: true, user: { ...publicUser(user), createdAt: user.created_at } });
  } catch (err) { return next(err); }
}

async function updateProfile(req, res, next) {
  const { fullName, phone, address } = req.body;
  if (!fullName || String(fullName).trim().length < 2) return res.status(400).json({ success: false, message: 'Full name is required.' });
  try {
    const user = await User.findByIdAndUpdate(req.user.id, { $set: { full_name: fullName.trim(), phone: phone ? String(phone).trim() : null, address: address ? String(address).trim() : null } }, { new: true, runValidators: true });
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });
    return res.status(200).json({ success: true, message: 'Profile updated.', user: publicUser(user) });
  } catch (err) { return next(err); }
}
module.exports = { register, login, getProfile, updateProfile };
