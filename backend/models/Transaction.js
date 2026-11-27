const { mongoose } = require('../database/db');
const transactionSchema = new mongoose.Schema({
  transaction_id: { type: String, required: true, unique: true, index: true },
  sender_account_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Account', required: true, index: true },
  receiver_account_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Account', default: null, index: true },
  amount: { type: Number, required: true, min: 0 },
  description: { type: String, default: 'Fund Transfer' },
  status: { type: String, enum: ['INITIATED', 'VALIDATING', 'APPROVED', 'REJECTED', 'COMPLETED'], required: true, index: true },
  idempotency_key: { type: String, default: null },
  failure_reason: { type: String, default: null },
}, { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }, versionKey: false });
transactionSchema.index({ idempotency_key: 1 }, { unique: true, partialFilterExpression: { idempotency_key: { $type: 'string' } } });
transactionSchema.index({ created_at: -1 });
module.exports = mongoose.models.Transaction || mongoose.model('Transaction', transactionSchema);
