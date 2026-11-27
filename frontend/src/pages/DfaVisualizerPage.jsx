import React, { useEffect, useState } from 'react';
import { GitBranch, Play, RotateCcw, Search, AlertCircle } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import DfaStateDiagram from '../components/DfaStateDiagram';
import StatusBadge from '../components/StatusBadge';
import api from '../services/api';

const ALPHABET_SYMBOLS = [
  'VALID_INPUT',
  'INVALID_INPUT',
  'SUFFICIENT_BALANCE',
  'INSUFFICIENT_BALANCE',
  'CONFIRM',
  'EXECUTION_SUCCESS',
  'EXECUTION_FAILURE',
];

export default function DfaVisualizerPage() {
  const [spec, setSpec] = useState(null);
  const [currentState, setCurrentState] = useState('INITIATED');
  const [history, setHistory] = useState([]);
  const [simError, setSimError] = useState('');
  const [txnLookupId, setTxnLookupId] = useState('');
  const [lookupError, setLookupError] = useState('');

  useEffect(() => {
    api.get('/dfa/spec').then((res) => setSpec(res.data.specification)).catch(() => {});
  }, []);

  const handleStep = async (symbol) => {
    setSimError('');
    try {
      const res = await api.post('/dfa/simulate', {
        initialState: currentState,
        inputs: [symbol],
      });
      const rec = res.data.result.records[0];
      setCurrentState(rec.nextState);
      setHistory((prev) => [...prev, { ...rec, step: prev.length + 1 }]);
    } catch (err) {
      setSimError(err.response?.data?.message || 'Transition rejected by DFA.');
    }
  };

  const handleReset = () => {
    setCurrentState('INITIATED');
    setHistory([]);
    setSimError('');
  };

  const handleLookup = async (e) => {
    e.preventDefault();
    if (!txnLookupId.trim()) return;
    setLookupError('');
    setSimError('');
    try {
      const res = await api.get(`/dfa/${txnLookupId.trim()}`);
      setCurrentState(res.data.currentState);
      setHistory(
        res.data.history.map((h, i) => ({
          step: i + 1,
          previousState: h.previous_state,
          inputSymbol: h.input_symbol,
          nextState: h.next_state,
          notes: h.notes,
        }))
      );
    } catch (err) {
      setLookupError(err.response?.data?.message || 'Transaction DFA log not found.');
    }
  };

  const lastTransition = history[history.length - 1];

  return (
    <DashboardLayout title="DFA Transaction Visualizer">
      <div className="space-y-6">
        {/* Formal 5-Tuple Definition */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
            <div className="flex items-center gap-2">
              <GitBranch className="w-5 h-5 text-sky-600" />
              <h2 className="font-bold text-navy-900">
                Formal Automaton: M = (Q, Σ, δ, q0, F)
              </h2>
            </div>
            <form onSubmit={handleLookup} className="flex items-center gap-2">
              <input
                type="text"
                value={txnLookupId}
                onChange={(e) => setTxnLookupId(e.target.value)}
                placeholder="Enter transaction ID"
                className="px-3 py-1.5 border border-slate-300 rounded-lg text-xs font-mono focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1 px-3 py-1.5 bg-slate-950 text-white text-xs font-semibold rounded-lg"
              >
                <Search className="w-3.5 h-3.5" />
                <span>Load</span>
              </button>
            </form>
          </div>

          {lookupError && (
            <div className="mb-3 p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs">
              {lookupError}
            </div>
          )}

          {spec && (
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <p className="font-bold text-navy-900 mb-1">States (Q)</p>
                <p className="font-mono text-slate-600">{spec.Q.join(', ')}</p>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <p className="font-bold text-navy-900 mb-1">Initial State (q0)</p>
                <p className="font-mono text-sky-700 font-semibold">{spec.q0}</p>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <p className="font-bold text-navy-900 mb-1">Final States (F)</p>
                <p className="font-mono text-slate-600">
                  {spec.F.join(', ')} (Accept: {spec.acceptingState})
                </p>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <p className="font-bold text-navy-900 mb-1">Current State</p>
                <StatusBadge status={currentState} />
              </div>
            </div>
          )}
        </div>

        {/* Interactive Diagram & Stepper */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs text-slate-600 space-x-4">
              <span>
                <strong>Previous:</strong>{' '}
                <code>{lastTransition ? lastTransition.previousState : '—'}</code>
              </span>
              <span>
                <strong>Input (Σ):</strong>{' '}
                <code className="text-sky-700 font-semibold">
                  {lastTransition ? lastTransition.inputSymbol : '—'}
                </code>
              </span>
              <span>
                <strong>Next:</strong> <code>{currentState}</code>
              </span>
            </div>
            <button
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Automaton</span>
            </button>
          </div>

          <DfaStateDiagram currentState={currentState} history={history} />

          <div>
            <p className="text-xs font-bold text-navy-900 mb-2">
              Trigger Input Symbol (Backend δ Transition Test):
            </p>
            <div className="flex flex-wrap gap-2">
              {ALPHABET_SYMBOLS.map((sym) => (
                <button
                  key={sym}
                  onClick={() => handleStep(sym)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-navy-50 hover:bg-sky-100 text-navy-800 border border-navy-100 text-xs font-mono font-semibold transition-colors"
                >
                  <Play className="w-3 h-3" />
                  <span>{sym}</span>
                </button>
              ))}
            </div>
          </div>

          {simError && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>
                <strong>DFA Rejection:</strong> {simError}
              </span>
            </div>
          )}

          {history.length > 0 && (
            <div className="overflow-x-auto pt-2">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-500">
                  <tr>
                    <th className="px-4 py-2">#</th>
                    <th className="px-4 py-2">Previous State</th>
                    <th className="px-4 py-2">Input Symbol</th>
                    <th className="px-4 py-2">Next State</th>
                    <th className="px-4 py-2">Notes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {history.map((h) => (
                    <tr key={h.step}>
                      <td className="px-4 py-2 font-mono">{h.step}</td>
                      <td className="px-4 py-2 font-mono">{h.previousState}</td>
                      <td className="px-4 py-2 font-mono text-sky-700 font-semibold">
                        {h.inputSymbol}
                      </td>
                      <td className="px-4 py-2">
                        <StatusBadge status={h.nextState} />
                      </td>
                      <td className="px-4 py-2 text-slate-600">{h.notes}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
