const { mongoose } = require('../database/db');
const User = require('../models/User');
const Account = require('../models/Account');
const Transaction = require('../models/Transaction');
const DfaLog = require('../models/DfaLog');
const { TransactionDFA, ALPHABET, STATES } = require('../dfa/dfaEngine');
const { generateTransactionId } = require('../utils/idGenerator');
const { sanitizePositiveAmount } = require('../utils/validators');
const { logAuditEvent } = require('./auditService');

async function saveDfaHistory(transactionId, history, session = null) {
  if (!history.length) return;
  const docs = history.map((step) => ({ transaction_id: transactionId, previous_state: step.previousState, input_symbol: step.inputSymbol, next_state: step.nextState, is_accepted: step.isAccepted, notes: step.notes, transition_timestamp: step.transitionTimestamp }));
  await DfaLog.insertMany(docs, session ? { session } : {});
}
function attachError(message, statusCode, dfa, existingTransaction) {
  const error = new Error(message); error.statusCode = statusCode;
  if (dfa) error.dfa = dfa.getSummary();
  if (existingTransaction) error.existingTransaction = existingTransaction;
  return error;
}

/**
 * A transfer uses a MongoDB multi-document transaction. MongoDB Atlas supports
 * transactions on replica sets/sharded clusters; a standalone local mongod does not.
 * The DFA must be APPROVED before either balance update is attempted.
 */
async function executeFundTransfer({ userId, receiverAccountNumber, amount, description, confirm = true, idempotencyKey, ipAddress }) {
  const cleanReceiver = typeof receiverAccountNumber === 'string' ? receiverAccountNumber.trim().toUpperCase() : '';
  const cleanAmount = sanitizePositiveAmount(amount);
  const cleanDescription = (description && String(description).trim()) || 'Fund Transfer';
  if (idempotencyKey) {
    const duplicate = await Transaction.findOne({ idempotency_key: idempotencyKey }).lean();
    if (duplicate) throw attachError('Duplicate transaction submission detected.', 409, null, duplicate);
  }

  const senderAccount = await Account.findOne({ user_id: userId }).lean();
  if (!senderAccount) throw attachError('Sender account not found.', 404);
  const receiverAccount = cleanReceiver ? await Account.findOne({ account_number: cleanReceiver }).lean() : null;
  const transactionId = generateTransactionId();
  const dfa = new TransactionDFA(transactionId);
  const inputErrors = [];
  if (!cleanAmount) inputErrors.push('Transfer amount must be greater than zero.');
  if (!cleanReceiver) inputErrors.push('Receiver account number is required.');
  if (!receiverAccount) inputErrors.push('Receiver account does not exist.');
  if (receiverAccount && String(receiverAccount._id) === String(senderAccount._id)) inputErrors.push('Sender and receiver accounts must be different.');
  if (senderAccount.status !== 'ACTIVE') inputErrors.push('Sender account is not active.');
  if (receiverAccount && receiverAccount.status !== 'ACTIVE') inputErrors.push('Receiver account is not active.');
  if (!confirm) inputErrors.push('Customer transfer confirmation is required.');

  if (inputErrors.length) {
    dfa.transition(ALPHABET.INVALID_INPUT, inputErrors.join(' '));
    await Transaction.create({ transaction_id: transactionId, sender_account_id: senderAccount._id, receiver_account_id: receiverAccount?._id || null, amount: cleanAmount || 0, description: cleanDescription, status: dfa.getState(), idempotency_key: idempotencyKey || null, failure_reason: inputErrors.join(' ') });
    await saveDfaHistory(transactionId, dfa.getHistory());
    throw attachError(inputErrors.join(' '), 400, dfa);
  }

  dfa.transition(ALPHABET.VALID_INPUT, 'Transfer parameters, receiver existence, and account ownership validated.');
  const session = await mongoose.startSession();
  let committed = false;
  let insufficientBalance = false;
  let newBalance = null;
  let savedTransaction = null;
  try {
    session.startTransaction();
    if (idempotencyKey) {
      const duplicate = await Transaction.findOne({ idempotency_key: idempotencyKey }).session(session).lean();
      if (duplicate) throw attachError('Duplicate transaction submission detected.', 409, null, duplicate);
    }

    // Re-read both documents in the transaction. Concurrent writes to either
    // account conflict at MongoDB, preventing lost updates and partial transfers.
    const sender = await Account.findById(senderAccount._id).session(session);
    const receiver = await Account.findById(receiverAccount._id).session(session);
    if (!sender || !receiver || sender.status !== 'ACTIVE' || receiver.status !== 'ACTIVE') throw attachError('One of the accounts is unavailable.', 400, dfa);

    if (sender.balance < cleanAmount) {
      dfa.transition(ALPHABET.INSUFFICIENT_BALANCE, `Requested INR ${cleanAmount.toFixed(2)} exceeds available INR ${sender.balance.toFixed(2)}.`);
      [savedTransaction] = await Transaction.create([{ transaction_id: transactionId, sender_account_id: sender._id, receiver_account_id: receiver._id, amount: cleanAmount, description: cleanDescription, status: dfa.getState(), idempotency_key: idempotencyKey || null, failure_reason: 'Insufficient balance.' }], { session });
      await saveDfaHistory(transactionId, dfa.getHistory(), session);
      await session.commitTransaction(); committed = true; insufficientBalance = true;
    } else {
      dfa.transition(ALPHABET.SUFFICIENT_BALANCE, `Sender balance INR ${sender.balance.toFixed(2)} verified inside MongoDB transaction.`);
      dfa.transition(ALPHABET.CONFIRM, 'Customer transfer confirmation verified.');
      if (dfa.getState() !== STATES.APPROVED || !dfa.canTransition(ALPHABET.EXECUTION_SUCCESS)) throw new Error('DFA security gate prevented unapproved transaction execution.');

      const debit = await Account.updateOne({ _id: sender._id, balance: { $gte: cleanAmount }, status: 'ACTIVE' }, { $inc: { balance: -cleanAmount } }, { session });
      if (debit.modifiedCount !== 1) throw new Error('Sender balance changed before debit; please retry.');
      const credit = await Account.updateOne({ _id: receiver._id, status: 'ACTIVE' }, { $inc: { balance: cleanAmount } }, { session });
      if (credit.modifiedCount !== 1) throw new Error('Receiver account could not be credited.');
      dfa.transition(ALPHABET.EXECUTION_SUCCESS, 'Atomic MongoDB debit and credit committed.');
      [savedTransaction] = await Transaction.create([{ transaction_id: transactionId, sender_account_id: sender._id, receiver_account_id: receiver._id, amount: cleanAmount, description: cleanDescription, status: dfa.getState(), idempotency_key: idempotencyKey || null, failure_reason: null }], { session });
      await saveDfaHistory(transactionId, dfa.getHistory(), session);
      await session.commitTransaction(); committed = true;
      const refreshedSender = await Account.findById(sender._id).lean();
      newBalance = refreshedSender.balance;
    }
  } catch (err) {
    if (!committed && session.inTransaction()) await session.abortTransaction();
    if (err.code === 11000) throw attachError('Duplicate transaction submission detected.', 409);
    if (!committed && dfa.getState() === STATES.APPROVED) {
      dfa.transition(ALPHABET.EXECUTION_FAILURE, `MongoDB transaction failed: ${err.message}`);
      try {
        await Transaction.create({ transaction_id: transactionId, sender_account_id: senderAccount._id, receiver_account_id: receiverAccount._id, amount: cleanAmount, description: cleanDescription, status: dfa.getState(), idempotency_key: idempotencyKey || null, failure_reason: 'Execution failure; account changes were rolled back.' });
        await saveDfaHistory(transactionId, dfa.getHistory());
      } catch (logError) { console.error('Could not persist failed transfer trace:', logError.message); }
      err.dfa = dfa.getSummary();
    }
    throw err;
  } finally { await session.endSession(); }

  if (insufficientBalance) throw attachError('Insufficient balance for this transfer.', 400, dfa);
  await logAuditEvent({ userId, action: 'FUND_TRANSFER_COMPLETED', resourceType: 'TRANSACTION', resourceId: transactionId, ipAddress, details: { amount: cleanAmount, receiverAccount: cleanReceiver } });
  return { transaction: { transaction_id: savedTransaction.transaction_id, amount: savedTransaction.amount, description: savedTransaction.description, status: savedTransaction.status, created_at: savedTransaction.created_at, sender_account: senderAccount.account_number, receiver_account: receiverAccount.account_number }, newBalance, dfa: dfa.getSummary() };
}
module.exports = { executeFundTransfer, saveDfaHistory };
