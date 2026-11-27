const Account = require('../models/Account');
const Transaction = require('../models/Transaction');
const DfaLog = require('../models/DfaLog');
const { TransactionDFA, DfaTransitionError } = require('../dfa/dfaEngine');
async function getFormalSpec(_req, res) { return res.status(200).json({ success: true, specification: TransactionDFA.getFormalSpecification() }); }
async function getTransactionDfa(req, res, next) {
  try {
    const txn = await Transaction.findOne({ transaction_id: req.params.transactionId }).lean();
    if (!txn) return res.status(404).json({ success: false, message: 'Transaction not found.' });
    const [sender, receiver] = await Promise.all([Account.findById(txn.sender_account_id).select('user_id').lean(), txn.receiver_account_id ? Account.findById(txn.receiver_account_id).select('user_id').lean() : null]);
    const isOwner = String(sender?.user_id) === req.user.id || String(receiver?.user_id) === req.user.id;
    if (!isOwner && req.user.role !== 'ADMIN') return res.status(403).json({ success: false, message: 'Access denied.' });
    const history = await DfaLog.find({ transaction_id: txn.transaction_id }).sort({ transition_timestamp: 1 }).lean();
    return res.status(200).json({ success: true, transactionId: txn.transaction_id, currentState: txn.status, isTerminal: ['COMPLETED', 'REJECTED'].includes(txn.status), isAccepted: txn.status === 'COMPLETED', history, specification: TransactionDFA.getFormalSpecification() });
  } catch (err) { return next(err); }
}
function simulateDfa(req, res) {
  const { inputs, initialState } = req.body;
  try { const dfa = new TransactionDFA('SIMULATION', initialState || 'INITIATED'); return res.status(200).json({ success: true, result: dfa.processSequence(inputs || []) }); }
  catch (err) { if (err instanceof DfaTransitionError) return res.status(400).json({ success: false, code: err.code, message: err.message, previousState: err.previousState, inputSymbol: err.inputSymbol }); return res.status(400).json({ success: false, message: err.message }); }
}
module.exports = { getFormalSpec, getTransactionDfa, simulateDfa };
