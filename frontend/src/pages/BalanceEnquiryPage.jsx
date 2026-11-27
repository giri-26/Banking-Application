import React, { useEffect, useState } from 'react';
import { RefreshCw, Wallet, ShieldCheck } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import StatusBadge from '../components/StatusBadge';
import api from '../services/api';
import { formatINR, accountTypeLabel } from '../utils/formatters';

export default function BalanceEnquiryPage() {
  const [account, setAccount] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [missingAccount, setMissingAccount] = useState(false);

  const fetchBalance = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/accounts/balance');
      setAccount(res.data.account);
      setMissingAccount(false);
    } catch (err) {
      if (err.response?.status === 404) {
        setMissingAccount(true);
        setAccount(null);
      } else {
        setError(err.response?.data?.message || 'Failed to fetch balance.');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBalance();
  }, []);

  return (
    <DashboardLayout title="Balance Enquiry">
      <div className="max-w-2xl space-y-6">
        {error && (
          <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm">
            {error}
          </div>
        )}

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-navy-50 text-navy-800 rounded-xl">
                <Wallet className="w-6 h-6" />
              </div>
              <div>
                <h2 className="font-bold text-navy-900">Account Balance</h2>
                <p className="text-xs text-slate-500">
                  Your current account balance in Indian Rupees
                </p>
              </div>
            </div>
            <button
              onClick={fetchBalance}
              disabled={loading}
              className="inline-flex items-center gap-2 px-3.5 py-2 bg-slate-950 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg transition-colors disabled:opacity-60"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh Balance</span>
            </button>
          </div>

          {missingAccount && !loading && (
            <div className="mb-4 rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-950">
              No account record is linked to your profile yet. Add an account record in MongoDB Atlas, then refresh.
            </div>
          )}
          {account && (
            <div className="space-y-4">
              <div className="p-5 rounded-xl bg-sky-100/80 border border-sky-200 text-slate-950 backdrop-blur-xl">
                <p className="text-xs uppercase tracking-wider text-sky-300 font-semibold">
                  Available Balance
                </p>
                <p className="mt-2 text-3xl font-extrabold">
                  {formatINR(account.balance)}
                </p>
              </div>

              <div className="grid sm:grid-cols-2 gap-4 pt-2 text-sm">
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                  <p className="text-xs text-slate-500">Account Holder</p>
                  <p className="font-semibold text-navy-900 mt-0.5">
                    {account.holderName}
                  </p>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                  <p className="text-xs text-slate-500">Account Number</p>
                  <p className="font-mono font-semibold text-navy-900 mt-0.5">
                    {account.accountNumber}
                  </p>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                  <p className="text-xs text-slate-500">Account Type</p>
                  <p className="font-semibold text-navy-900 mt-0.5">
                    {accountTypeLabel(account.accountType)} ({account.currency})
                  </p>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                  <p className="text-xs text-slate-500">Account Status</p>
                  <div className="mt-1">
                    <StatusBadge status={account.status} />
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="p-4 rounded-xl bg-sky-50 border border-sky-200 flex items-center gap-3 text-xs text-sky-900">
          <ShieldCheck className="w-5 h-5 text-sky-600 shrink-0" />
          <span>
            Account information is retrieved from your account record.
          </span>
        </div>
      </div>
    </DashboardLayout>
  );
}
