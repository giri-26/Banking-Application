import React, { useEffect, useState, useCallback } from 'react';
import { Activity, RefreshCw, Trash2, Shield } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import api from '../services/api';
import { useNetworkMonitor } from '../context/NetworkContext';
import { formatIndianDateTime } from '../utils/formatters';

export default function NetworkMonitorPage() {
  const [serverLogs, setServerLogs] = useState([]);
  const [metadata, setMetadata] = useState(null);
  const { clientLogs, clearClientLogs } = useNetworkMonitor();
  const [loading, setLoading] = useState(true);

  const fetchLogs = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/network/logs');
      setServerLogs(res.data.logs);
      setMetadata(res.data.metadata);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  const handleClear = async () => {
    await api.delete('/network/logs');
    clearClientLogs();
    fetchLogs();
  };

  const displayLogs = serverLogs.length > 0 ? serverLogs : clientLogs;

  return (
    <DashboardLayout title="Network Communication Monitor">
      <div className="space-y-6">
        {metadata && (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
              <p className="text-xs text-slate-500">Application Protocol</p>
              <p className="font-bold text-navy-900 mt-1 text-sm">
                {metadata.applicationProtocol}
              </p>
            </div>
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
              <p className="text-xs text-slate-500">Transport & Format</p>
              <p className="font-bold text-navy-900 mt-1 text-sm">
                {metadata.transportProtocol} • {metadata.dataFormat}
              </p>
            </div>
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
              <p className="text-xs text-slate-500">Success / Failure</p>
              <p className="font-bold text-navy-900 mt-1 text-sm">
                <span className="text-emerald-600">{metadata.successCount} OK</span> /{' '}
                <span className="text-rose-600">{metadata.failureCount} Err</span>
              </p>
            </div>
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
              <p className="text-xs text-slate-500">Avg Latency</p>
              <p className="font-bold text-navy-900 mt-1 text-sm">
                {metadata.avgDurationMs} ms
              </p>
            </div>
          </div>
        )}

        <div className="p-4 rounded-xl bg-sky-50 border border-sky-200 flex items-center gap-3 text-xs text-sky-900">
          <Shield className="w-5 h-5 text-sky-600 shrink-0" />
          <span>
            Privacy & Security Filter: Passwords, JWT Bearer tokens, and sensitive
            financial balances are stripped and never logged in the Network Monitor.
          </span>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Activity className="w-5 h-5 text-sky-600" />
              <h2 className="font-bold text-navy-900">
                Client–Server HTTP/REST Telemetry
              </h2>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={fetchLogs}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-navy-50 text-navy-800 text-xs font-semibold hover:bg-navy-100"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
                <span>Refresh</span>
              </button>
              <button
                onClick={handleClear}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-50 text-rose-700 text-xs font-semibold hover:bg-rose-100"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear</span>
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase">
                <tr>
                  <th className="px-4 py-3">Method</th>
                  <th className="px-4 py-3">API Endpoint</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Duration</th>
                  <th className="px-4 py-3">Request Timestamp</th>
                  <th className="px-4 py-3">Response Timestamp</th>
                  <th className="px-4 py-3">Result</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {displayLogs.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="px-4 py-8 text-center text-slate-500">
                      No API traffic logged yet.
                    </td>
                  </tr>
                ) : (
                  displayLogs.map((log, idx) => (
                    <tr key={log.id || idx} className="hover:bg-slate-50">
                      <td className="px-4 py-2.5 font-mono font-bold text-navy-900">
                        {log.method}
                      </td>
                      <td className="px-4 py-2.5 font-mono text-slate-700">
                        {log.endpoint}
                      </td>
                      <td className="px-4 py-2.5 font-mono font-semibold">
                        <span
                          className={
                            log.statusCode >= 200 && log.statusCode < 400
                              ? 'text-emerald-700'
                              : 'text-rose-700'
                          }
                        >
                          {log.statusCode}
                        </span>
                      </td>
                      <td className="px-4 py-2.5 font-mono">{log.durationMs} ms</td>
                      <td className="px-4 py-2.5 font-mono text-slate-500">
                        {formatIndianDateTime(log.requestTimestamp)}
                      </td>
                      <td className="px-4 py-2.5 font-mono text-slate-500">
                        {formatIndianDateTime(log.responseTimestamp)}
                      </td>
                      <td className="px-4 py-2.5">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                            log.success
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-rose-100 text-rose-800'
                          }`}
                        >
                          {log.success ? 'SUCCESS' : 'FAILURE'}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
