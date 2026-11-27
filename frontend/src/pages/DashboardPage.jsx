import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Wallet,
  Send,
  History,
  GitBranch,
  ArrowUpRight,
  ArrowDownLeft,
  RefreshCw,
} from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import StatusBadge from '../components/StatusBadge';
import api from '../services/api';
import { formatINR, accountTypeLabel } from '../utils/formatters';

export default function DashboardPage() {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [missingAccount, setMissingAccount] = useState(false);

  const fetchSummary = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/accounts/dashboard');
      setSummary(res.data.summary);
      setMissingAccount(false);
    } catch (err) {
      if (err.response?.status === 404) {
        setMissingAccount(true);
        setSummary(null);
      } else {
        setError(err.response?.data?.message || 'Failed to load dashboard.');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSummary();
  }, []);

  return (
    <DashboardLayout title="Banking Dashboard">
      {error && (
        <div className="mb-4 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm">
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid sm:grid-cols-3 gap-4 animate-pulse">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-32 bg-white rounded-2xl border border-slate-200" />
          ))}
        </div>
      ) : missingAccount ? (
        <div className="max-w-2xl rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <Wallet className="mx-auto h-8 w-8 text-blue-700" />
          <h2 className="mt-3 text-lg font-bold text-navy-900">No account linked yet</h2>
          <p className="mt-2 text-sm text-slate-600">Your customer profile is available, but no account record was found. Add an account record in MongoDB Atlas, then refresh this page.</p>
        </div>
      ) : summary ? (
        <div className="space-y-6">
          {/* Top Metric Cards */}
          <div className="grid md:grid-cols-3 gap-5">
            <div className="bg-sky-100/80 border border-sky-200 text-slate-950 rounded-2xl p-6 shadow-sm backdrop-blur-xl">
              <div className="flex items-center justify-between text-sky-800 text-xs font-semibold uppercase tracking-wider">
                <span>Available Balance</span>
                <Wallet className="w-4 h-4" />
              </div>
              <p className="mt-3 text-3xl font-extrabold">
                {formatINR(summary.availableBalance)}
              </p>
              <p className="mt-2 text-xs text-slate-600">
                {summary.customerName} • {summary.maskedAccountNumber}
              </p>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Total Transactions
              </p>
              <p className="mt-3 text-3xl font-extrabold text-navy-900">
                {summary.totalTransactions}
              </p>
              <p className="mt-2 text-xs text-slate-500">
                Account Type: <span className="font-semibold">{accountTypeLabel(summary.accountType)}</span>
              </p>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col justify-between">
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Quick Actions
              </p>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <Link
                  to="/transfer"
                  className="flex items-center justify-center gap-1.5 px-3 py-2 bg-slate-950 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg transition-colors"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Transfer</span>
                </Link>
                <Link
                  to="/balance"
                  className="flex items-center justify-center gap-1.5 px-3 py-2 bg-navy-50 hover:bg-navy-100 text-navy-800 text-xs font-semibold rounded-lg transition-colors"
                >
                  <Wallet className="w-3.5 h-3.5" />
                  <span>Balance</span>
                </Link>
                <Link
                  to="/transactions"
                  className="flex items-center justify-center gap-1.5 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg transition-colors"
                >
                  <History className="w-3.5 h-3.5" />
                  <span>History</span>
                </Link>
                <Link
                  to="/dfa-visualizer"
                  className="flex items-center justify-center gap-1.5 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg transition-colors"
                >
                  <GitBranch className="w-3.5 h-3.5" />
                  <span>DFA Engine</span>
                </Link>
              </div>
            </div>
          </div>

          {/* Recent Transactions */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <h2 className="font-bold text-navy-900">Recent Transactions</h2>
              <button
                onClick={fetchSummary}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-600 hover:text-sky-700"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Refresh</span>
              </button>
            </div>
            {summary.recentTransactions.length === 0 ? (
              <p className="p-6 text-sm text-slate-500">
                No transactions are available yet.
              </p>
            ) : (
              <div className="divide-y divide-slate-100">
                {summary.recentTransactions.map((txn) => (
                  <Link
                    key={txn.transaction_id}
                    to={`/transactions/${txn.transaction_id}`}
                    className="px-6 py-4 flex items-center justify-between hover:bg-slate-50 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`p-2 rounded-lg ${
                          txn.direction === 'DEBIT'
                            ? 'bg-rose-50 text-rose-600'
                            : 'bg-emerald-50 text-emerald-600'
                        }`}
                      >
                        {txn.direction === 'DEBIT' ? (
                          <ArrowUpRight className="w-4 h-4" />
                        ) : (
                          <ArrowDownLeft className="w-4 h-4" />
                        )}
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-navy-900">
                          {txn.description}
                        </p>
                        <p className="text-xs text-slate-500 font-mono">
                          {txn.transaction_id} •{' '}
                          {txn.direction === 'DEBIT'
                            ? `To ${txn.receiver_account}`
                            : `From ${txn.sender_account}`}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p
                        className={`text-sm font-bold ${
                          txn.direction === 'DEBIT'
                            ? 'text-rose-600'
                            : 'text-emerald-600'
                        }`}
                      >
                        {txn.direction === 'DEBIT' ? '−' : '+'}{formatINR(txn.amount)}
                      </p>
                      <div className="mt-1">
                        <StatusBadge status={txn.status} />
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : null}
    </DashboardLayout>
  );
}
