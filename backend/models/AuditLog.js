const { mongoose } = require('../database/db');
const auditLogSchema = new mongoose.Schema({
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  action: { type: String, required: true },
  resource_type: { type: String, default: null },
  resource_id: { type: String, default: null },
  ip_address: { type: String, default: null },
  details: { type: mongoose.Schema.Types.Mixed, default: {} },
}, { timestamps: { createdAt: 'created_at', updatedAt: false }, versionKey: false });
module.exports = mongoose.models.AuditLog || mongoose.model('AuditLog', auditLogSchema);
