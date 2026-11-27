const { mongoose } = require('../database/db');
const userSchema = new mongoose.Schema({
  full_name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
  password_hash: { type: String, required: true, select: false },
  phone: { type: String, default: null },
  address: { type: String, default: null },
  role: { type: String, enum: ['ADMIN', 'CUSTOMER'], default: 'CUSTOMER', index: true },
  is_active: { type: Boolean, default: true },
}, { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }, versionKey: false });
module.exports = mongoose.models.User || mongoose.model('User', userSchema);
