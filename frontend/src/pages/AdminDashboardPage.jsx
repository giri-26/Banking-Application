import React, { useEffect, useState } from 'react';
import { Users, Landmark, CheckCircle2, XCircle, Activity } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import StatusBadge from '../components/StatusBadge';
import api from '../services/api';
import { formatINR, formatIndianDateTime, accountTypeLabel } from '../utils/formatters';

export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null);
  const [customers, setCustomers] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [dfaLogs, setDfaLogs] = useState([]);
  const [tab, setTab] = useState('overview');

  useEffect(() => {
    async function loadAdmin() {
      try {
        const [s, c, t, d] = await Promise.all([
          api.get('/admin/stats'),
          api.get('/admin/customers'),
          api.get('/admin/transactions'),
          api.get('/admin/dfa-logs'),
        ]);
        setStats(s.data.stats);
        setCustomers(c.data.customers);
        setTransactions(t.data.transactions);
        setDfaLogs(d.data.dfaLogs);
      } catch {
        // handled by interceptor
      }
    }
    loadAdmin();
  }, []);

  return (
    <DashboardLayout title="Administration">
      <div className="space-y-6">
        {stats && (
          <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
              <div className="flex items-center justify-between text-slate-500 text-xs">
                <span>Total Customers</span>
                <Users className="w-4 h-4" />
              </div>
              <p className="mt-2 text-2xl font-extrabold text-navy-900">
                {stats.totalCustomers}
              </p>
            </div>
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
              <div className="flex items-center justify-between text-slate-500 text-xs">
                <span>Total Accounts</span>
                <Landmark className="w-4 h-4" />
              </div>
              <p className="mt-2 text-2xl font-extrabold text-navy-900">
                {stats.totalAccounts}
              </p>
            </div>
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
              <div className="flex items-center justify-between text-slate-500 text-xs">
                <span>Total Transactions</span>
                <Activity className="w-4 h-4" />
              </div>
              <p className="mt-2 text-2xl font-extrabold text-navy-900">
                {stats.totalTransactions}
              </p>
            </div>
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
              <div className="flex items-center justify-between text-emerald-600 text-xs">
                <span>Successful</span>
                <CheckCircle2 className="w-4 h-4" />
              </div>
              <p className="mt-2 text-2xl font-extrabold text-emerald-700">
                {stats.successfulTransfers}
              </p>
            </div>
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
              <div className="flex items-center justify-between text-rose-600 text-xs">
                <span>Rejected</span>
                <XCircle className="w-4 h-4" />
              </div>
              <p className="mt-2 text-2xl font-extrabold text-rose-700">
                {stats.rejectedTransfers}
              </p>
            </div>
          </div>
        )}

        <div className="flex gap-2 border-b border-slate-200">
          {['overview', 'customers', 'dfa-logs'].map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-4 py-2 text-xs font-semibold capitalize border-b-2 transition-colors ${
                tab === t
                  ? 'border-sky-600 text-sky-700'
                  : 'border-transparent text-slate-500 hover:text-navy-900'
              }`}
            >
              {t.replace('-', ' ')}
            </button>
          ))}
        </div>

        {tab === 'overview' && (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase">
                <tr>
                  <th className="px-4 py-3">Transaction ID</th>
                  <th className="px-4 py-3">Sender</th>
                  <th className="px-4 py-3">Receiver</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {transactions.length === 0 ? <tr><td colSpan="6" className="px-4 py-8 text-center text-slate-500">No transactions recorded.</td></tr> : transactions.map((t) => (
                  <tr key={t.transaction_id}>
                    <td className="px-4 py-2.5 font-mono font-semibold">
                      {t.transaction_id}
                    </td>
                    <td className="px-4 py-2.5 font-mono">{t.sender_account}</td>
                    <td className="px-4 py-2.5 font-mono">{t.receiver_account}</td>
                    <td className="px-4 py-2.5 font-bold">
                      {formatINR(t.amount)}
                    </td>
                    <td className="px-4 py-2.5">
                      <StatusBadge status={t.status} />
                    </td>
                    <td className="px-4 py-2.5 text-slate-500">
                      {formatIndianDateTime(t.created_at)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'customers' && (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase">
                <tr>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Account Number</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Balance</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {customers.length === 0 ? <tr><td colSpan="6" className="px-4 py-8 text-center text-slate-500">No customer records found.</td></tr> : customers.map((c) => (
                  <tr key={c.id}>
                    <td className="px-4 py-2.5 font-semibold text-navy-900">
                      {c.full_name}
                    </td>
                    <td className="px-4 py-2.5 text-slate-600">{c.email}</td>
                    <td className="px-4 py-2.5 font-mono">{c.account_number || '—'}</td>
                    <td className="px-4 py-2.5">{c.account_type ? accountTypeLabel(c.account_type) : '—'}</td>
                    <td className="px-4 py-2.5 font-bold">
                      {c.balance == null ? '—' : formatINR(c.balance)}
                    </td>
                    <td className="px-4 py-2.5">
                      {c.account_status ? <StatusBadge status={c.account_status} /> : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'dfa-logs' && (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase">
                <tr>
                  <th className="px-4 py-3">TXN ID</th>
                  <th className="px-4 py-3">Previous</th>
                  <th className="px-4 py-3">Input Symbol</th>
                  <th className="px-4 py-3">Next</th>
                  <th className="px-4 py-3">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {dfaLogs.length === 0 ? <tr><td colSpan="5" className="px-4 py-8 text-center text-slate-500">No DFA activity recorded.</td></tr> : dfaLogs.map((l) => (
                  <tr key={l.id}>
                    <td className="px-4 py-2.5 font-mono">{l.transaction_id}</td>
                    <td className="px-4 py-2.5 font-mono">{l.previous_state}</td>
                    <td className="px-4 py-2.5 font-mono text-sky-700 font-semibold">
                      {l.input_symbol}
                    </td>
                    <td className="px-4 py-2.5">
                      <StatusBadge status={l.next_state} />
                    </td>
                    <td className="px-4 py-2.5 text-slate-500">
                      {formatIndianDateTime(l.transition_timestamp)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
