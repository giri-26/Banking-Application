import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, GitBranch } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import StatusBadge from '../components/StatusBadge';
import DfaStateDiagram from '../components/DfaStateDiagram';
import api from '../services/api';
import { formatINR, formatIndianDateTime } from '../utils/formatters';

export default function TransactionDetailsPage() {
  const { transactionId } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const res = await api.get(`/transactions/${transactionId}`);
        setData(res.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Unable to load transaction.');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [transactionId]);

  return (
    <DashboardLayout title="Transaction Details">
      <div className="space-y-6">
        <Link
          to="/transactions"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-600 hover:underline"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Transaction History</span>
        </Link>

        {error && (
          <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm">
            {error}
          </div>
        )}

        {!loading && data && (
          <>
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200">
                <div>
                  <p className="text-xs text-slate-500">Transaction ID</p>
                  <h2 className="text-lg font-mono font-bold text-navy-900">
                    {data.transaction.transactionId}
                  </h2>
                </div>
                <StatusBadge status={data.transaction.status} />
              </div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-4 text-sm">
                <div>
                  <p className="text-xs text-slate-500">Sender</p>
                  <p className="font-semibold text-navy-900">
                    {data.transaction.senderName}
                  </p>
                  <p className="font-mono text-xs text-slate-600">
                    {data.transaction.senderAccount}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Receiver</p>
                  <p className="font-semibold text-navy-900">
                    {data.transaction.receiverName}
                  </p>
                  <p className="font-mono text-xs text-slate-600">
                    {data.transaction.receiverAccount}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Amount</p>
                  <p className="text-lg font-extrabold text-navy-900">
                    {formatINR(data.transaction.amount)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Timestamp</p>
                  <p className="text-xs font-medium text-slate-700 mt-1">
                    {formatIndianDateTime(data.transaction.createdAt)}
                  </p>
                </div>
              </div>

              {data.transaction.failureReason && (
                <div className="mt-4 p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-800">
                  <strong>Failure Reason:</strong> {data.transaction.failureReason}
                </div>
              )}
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
              <div className="flex items-center gap-2">
                <GitBranch className="w-5 h-5 text-sky-600" />
                <h3 className="font-bold text-navy-900">
                  Persisted DFA Transition Trace
                </h3>
              </div>

              <DfaStateDiagram
                currentState={data.transaction.status}
                history={data.dfaLogs}
              />

              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-500">
                    <tr>
                      <th className="px-4 py-2.5">Previous State</th>
                      <th className="px-4 py-2.5">Input Symbol (Σ)</th>
                      <th className="px-4 py-2.5">Next State</th>
                      <th className="px-4 py-2.5">Notes</th>
                      <th className="px-4 py-2.5">Timestamp</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {data.dfaLogs.map((log) => (
                      <tr key={log.id}>
                        <td className="px-4 py-2.5 font-mono">{log.previous_state}</td>
                        <td className="px-4 py-2.5 font-mono font-semibold text-sky-700">
                          {log.input_symbol}
                        </td>
                        <td className="px-4 py-2.5">
                          <StatusBadge status={log.next_state} />
                        </td>
                        <td className="px-4 py-2.5 text-slate-600">{log.notes}</td>
                        <td className="px-4 py-2.5 text-slate-500">
                          {formatIndianDateTime(log.transition_timestamp)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
