export function formatINR(value) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(value ?? 0));
}

export function formatIndianDateTime(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Asia/Kolkata',
  }).format(date);
}

export function formatIndianDate(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('en-IN', {
    dateStyle: 'long',
    timeZone: 'Asia/Kolkata',
  }).format(date);
}

export function accountTypeLabel(value) {
  if (value === 'CHECKING' || value === 'CURRENT') return 'Current Account';
  if (value === 'SAVINGS') return 'Savings Account';
  return value || 'Bank Account';
}

export function isIndianMobileNumber(value) {
  return /^[6-9]\d{9}$/.test(String(value || '').replace(/\s+/g, ''));
}
