const AuditLog = require('../models/AuditLog');
async function logAuditEvent({ userId = null, action, resourceType, resourceId = null, ipAddress = null, details = {} }) {
  try { await AuditLog.create({ user_id: userId || null, action, resource_type: resourceType || null, resource_id: resourceId, ip_address: ipAddress, details }); }
  catch (err) { console.error('Audit log write failed:', err.message); }
}
module.exports = { logAuditEvent };
