const crypto = require('crypto');

function generateTransactionId() {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const randPart = crypto.randomBytes(4).toString('hex').toUpperCase();
  return `TXN-${datePart}-${randPart}`;
}

function generateAccountNumber() {
  const num = crypto.randomInt(1001000000, 9999999999);
  return `SB${num}`;
}

module.exports = {
  generateTransactionId,
  generateAccountNumber,
};
