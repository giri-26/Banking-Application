require('dotenv').config();
const { connectDB, disconnectDB } = require('./db');
const User = require('../models/User');
const Account = require('../models/Account');
const Transaction = require('../models/Transaction');
const DfaLog = require('../models/DfaLog');
const AuditLog = require('../models/AuditLog');

async function initDatabase() {
  await connectDB();
  await Promise.all([User.init(), Account.init(), Transaction.init(), DfaLog.init(), AuditLog.init()]);
  console.log('MongoDB collections and indexes are ready. No customer, account, or transaction records were inserted.');
}

initDatabase()
  .catch((err) => {
    console.error('MongoDB initialization failed:', err.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await disconnectDB();
  });
