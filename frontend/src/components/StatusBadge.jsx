import React from 'react';

const STATUS_STYLES = {
  COMPLETED: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  APPROVED: 'bg-sky-100 text-sky-800 border-sky-200',
  VALIDATING: 'bg-amber-100 text-amber-800 border-amber-200',
  INITIATED: 'bg-slate-100 text-slate-700 border-slate-200',
  REJECTED: 'bg-rose-100 text-rose-800 border-rose-200',
  ACTIVE: 'bg-emerald-100 text-emerald-800 border-emerald-200',
};

export default function StatusBadge({ status }) {
  const style =
    STATUS_STYLES[status] || 'bg-slate-100 text-slate-700 border-slate-200';
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${style}`}
    >
      {status}
    </span>
  );
}
