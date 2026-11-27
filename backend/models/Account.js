const { mongoose } = require('../database/db');
const accountSchema = new mongoose.Schema({
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  account_number: { type: String, required: true, unique: true, index: true },
  account_type: { type: String, enum: ['SAVINGS', 'CHECKING'], default: 'SAVINGS' },
  balance: { type: Number, required: true, min: 0, required: true },
  currency: { type: String, default: 'INR' },
  status: { type: String, enum: ['ACTIVE', 'INACTIVE', 'FROZEN'], default: 'ACTIVE' },
}, { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }, versionKey: false });
module.exports = mongoose.models.Account || mongoose.model('Account', accountSchema);
