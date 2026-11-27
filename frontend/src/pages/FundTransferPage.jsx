import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Send, CheckCircle2, AlertCircle, GitBranch } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import DfaStateDiagram from '../components/DfaStateDiagram';
import StatusBadge from '../components/StatusBadge';
import api from '../services/api';
import { formatINR } from '../utils/formatters';

function createIdempotencyKey() {
  return `idem-${crypto.randomUUID()}`;
}

export default function FundTransferPage() {
  const [receiverAccountNumber, setReceiverAccountNumber] = useState('');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [idempotencyKey, setIdempotencyKey] = useState(createIdempotencyKey);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [receipt, setReceipt] = useState(null);
  const [dfaResult, setDfaResult] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setReceipt(null);
    setDfaResult(null);
    setLoading(true);

    if (!window.confirm(`Confirm transfer of ${formatINR(amount)} to account ${receiverAccountNumber.trim()}?`)) {
      setLoading(false);
      return;
    }

    try {
      const res = await api.post('/transfers', {
        receiverAccountNumber: receiverAccountNumber.trim(),
        amount: Number(amount),
        confirm: true,
        description: description.trim() || 'Fund Transfer',
        idempotencyKey,
      });

      setReceipt(res.data);
      setDfaResult(res.data.dfa);
      // Generate fresh idempotency key for the next distinct transfer
      setIdempotencyKey(createIdempotencyKey());
      setAmount('');
      setDescription('');
    } catch (err) {
      const data = err.response?.data;
      setError(data?.message || 'Fund transfer failed.');
      if (data?.dfa) {
        setDfaResult(data.dfa);
      }
      if (err.response?.status !== 409) {
        setIdempotencyKey(createIdempotencyKey());
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout title="Fund Transfer">
      <div className="grid lg:grid-cols-12 gap-6">
        {/* Transfer Form */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 shadow-sm p-6 h-fit">
          <h2 className="text-base font-bold text-navy-900 mb-1">
            Send money
          </h2>
          <p className="text-xs text-slate-500 mb-5">
            Send funds to an account number registered in Online Banking.
          </p>

          {error && (
            <div className="mb-4 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {receipt && (
            <div className="mb-4 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm space-y-1.5">
              <div className="flex items-center gap-2 font-bold">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Transfer Completed!</span>
              </div>
              <p className="text-xs font-mono">
                ID: {receipt.transaction.transaction_id}
              </p>
              <p className="text-xs">
                Amount: {formatINR(receipt.transaction.amount)}{' '}
                → {receipt.transaction.receiver_account}
              </p>
              <p className="text-xs font-semibold">
                Updated Balance: {formatINR(receipt.newBalance)}
              </p>
              <Link
                to={`/transactions/${receipt.transaction.transaction_id}`}
                className="inline-block mt-1 text-xs font-semibold text-emerald-700 underline"
              >
                View Full Receipt & DFA Logs →
              </Link>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Receiver Account Number
              </label>
              <input
                type="text"
                required
                value={receiverAccountNumber}
                onChange={(e) => setReceiverAccountNumber(e.target.value)}
                placeholder="Recipient account number"
                className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm font-mono focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Amount (INR)
              </label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
                className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Transaction Description
              </label>
              <input
                type="text"
                maxLength={200}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Add an optional description"
                className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-slate-950 hover:bg-slate-800 text-white font-semibold rounded-lg text-sm transition-colors disabled:opacity-60"
            >
              <Send className="w-4 h-4" />
              <span>{loading ? 'Processing securely...' : 'Confirm Transfer'}</span>
            </button>
          </form>
        </div>

        {/* Live DFA Execution Panel */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <GitBranch className="w-5 h-5 text-sky-600" />
                <h2 className="text-base font-bold text-navy-900">
                  Live DFA Execution Trace
                </h2>
              </div>
              {dfaResult && <StatusBadge status={dfaResult.currentState} />}
            </div>

            <DfaStateDiagram
              currentState={dfaResult?.currentState || 'INITIATED'}
              history={dfaResult?.history || []}
            />

            {dfaResult?.history?.length > 0 && (
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-xs text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500">
                      <th className="py-2 pr-3">Step</th>
                      <th className="py-2 pr-3">Previous</th>
                      <th className="py-2 pr-3">Input Symbol (Σ)</th>
                      <th className="py-2 pr-3">Next</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {dfaResult.history.map((h) => (
                      <tr key={h.step}>
                        <td className="py-2 pr-3 font-mono">{h.step}</td>
                        <td className="py-2 pr-3 font-mono">{h.previousState}</td>
                        <td className="py-2 pr-3 font-mono text-sky-700 font-semibold">
                          {h.inputSymbol}
                        </td>
                        <td className="py-2 pr-3">
                          <StatusBadge status={h.nextState} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
