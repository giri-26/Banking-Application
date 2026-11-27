const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function isValidEmail(email) {
  return typeof email === 'string' && EMAIL_REGEX.test(email.trim());
}

function isStrongPassword(password) {
  return typeof password === 'string' && password.length >= 8;
}

function sanitizePositiveAmount(amount) {
  const parsed = Number(amount);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return null;
  }
  return Math.round(parsed * 100) / 100;
}

function maskAccountNumber(accountNumber) {
  if (!accountNumber || accountNumber.length < 4) return '****';
  return `${'*'.repeat(accountNumber.length - 4)}${accountNumber.slice(-4)}`;
}

module.exports = {
  isValidEmail,
  isStrongPassword,
  sanitizePositiveAmount,
  maskAccountNumber,
};
