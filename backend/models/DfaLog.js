const { mongoose } = require('../database/db');
const dfaLogSchema = new mongoose.Schema({
  transaction_id: { type: String, required: true, index: true },
  previous_state: { type: String, required: true },
  input_symbol: { type: String, required: true },
  next_state: { type: String, required: true },
  is_accepted: { type: Boolean, required: true },
  notes: { type: String, default: '' },
  transition_timestamp: { type: Date, default: Date.now },
}, { versionKey: false });
dfaLogSchema.index({ transaction_id:  1, transition_timestamp: 1 });
module.exports = mongoose.models.DfaLog || mongoose.model('DfaLog', dfaLogSchema);
