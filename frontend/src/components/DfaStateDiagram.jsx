import React from 'react';

const NODE_POSITIONS = {
  INITIATED: { x: 110, y: 120 },
  VALIDATING: { x: 320, y: 120 },
  APPROVED: { x: 540, y: 120 },
  COMPLETED: { x: 760, y: 120 },
  REJECTED: { x: 430, y: 290 },
};

export default function DfaStateDiagram({
  currentState = 'INITIATED',
  history = [],
}) {
  const visitedEdges = new Set(
    history.map(
      (h) =>
        `${h.previousState || h.previous_state}->${h.nextState || h.next_state}:${h.inputSymbol || h.input_symbol}`
    )
  );
  const visitedStates = new Set([
    'INITIATED',
    ...history.map((h) => h.nextState || h.next_state),
  ]);

  const isEdgeActive = (from, to, symbol) =>
    visitedEdges.has(`${from}->${to}:${symbol}`);

  const getNodeColors = (state) => {
    const isCurrent = currentState === state;
    const isVisited = visitedStates.has(state);
    if (isCurrent) {
      if (state === 'COMPLETED') {
        return {
          fill: '#dcfce7',
          stroke: '#16a34a',
          text: '#14532d',
          ring: true,
        };
      }
      if (state === 'REJECTED') {
        return {
          fill: '#ffe4e6',
          stroke: '#e11d48',
          text: '#881337',
          ring: true,
        };
      }
      return {
        fill: '#dbeafe',
        stroke: '#1d4ed8',
        text: '#1e3a8a',
        ring: true,
      };
    }
    if (isVisited) {
      return {
        fill: '#eff6ff',
        stroke: '#3b82f6',
        text: '#1e3a8a',
        ring: false,
      };
    }
    return {
      fill: '#f8fafc',
      stroke: '#94a3b8',
      text: '#475569',
      ring: false,
    };
  };

  return (
    <div className="w-full overflow-x-auto bg-white border border-slate-200 rounded-xl p-4">
      <svg
        viewBox="0 0 880 370"
        className="w-full min-w-[680px] h-auto select-none"
        role="img"
        aria-label="DFA State Transition Diagram"
      >
        <defs>
          <marker
            id="arrow-default"
            viewBox="0 0 10 10"
            refX="9"
            refY="5"
            markerWidth="7"
            markerHeight="7"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#94a3b8" />
          </marker>
          <marker
            id="arrow-active"
            viewBox="0 0 10 10"
            refX="9"
            refY="5"
            markerWidth="7"
            markerHeight="7"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#1d4ed8" />
          </marker>
          <marker
            id="arrow-reject"
            viewBox="0 0 10 10"
            refX="9"
            refY="5"
            markerWidth="7"
            markerHeight="7"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#e11d48" />
          </marker>
        </defs>

        {/* Initial Start Arrow */}
        <line
          x1="20"
          y1="120"
          x2="58"
          y2="120"
          stroke="#1e3a8a"
          strokeWidth="2.5"
          markerEnd="url(#arrow-active)"
        />
        <text x="15" y="106" fontSize="11" fontWeight="600" fill="#1e3a8a">
          q0 (Start)
        </text>

        {/* INITIATED -> VALIDATING (VALID_INPUT) */}
        <line
          x1="162"
          y1="120"
          x2="266"
          y2="120"
          stroke={isEdgeActive('INITIATED', 'VALIDATING', 'VALID_INPUT') ? '#1d4ed8' : '#94a3b8'}
          strokeWidth={isEdgeActive('INITIATED', 'VALIDATING', 'VALID_INPUT') ? 3 : 1.8}
          markerEnd={
            isEdgeActive('INITIATED', 'VALIDATING', 'VALID_INPUT')
              ? 'url(#arrow-active)'
              : 'url(#arrow-default)'
          }
        />
        <text x="214" y="108" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#334155">
          VALID_INPUT
        </text>

        {/* VALIDATING -> APPROVED (SUFFICIENT_BALANCE) */}
        <line
          x1="372"
          y1="120"
          x2="486"
          y2="120"
          stroke={isEdgeActive('VALIDATING', 'APPROVED', 'SUFFICIENT_BALANCE') ? '#1d4ed8' : '#94a3b8'}
          strokeWidth={isEdgeActive('VALIDATING', 'APPROVED', 'SUFFICIENT_BALANCE') ? 3 : 1.8}
          markerEnd={
            isEdgeActive('VALIDATING', 'APPROVED', 'SUFFICIENT_BALANCE')
              ? 'url(#arrow-active)'
              : 'url(#arrow-default)'
          }
        />
        <text x="430" y="108" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#334155">
          SUFFICIENT_BALANCE
        </text>

        {/* APPROVED -> APPROVED (CONFIRM self-loop) */}
        <path
          d="M 520 75 C 505 20, 575 20, 560 75"
          fill="none"
          stroke={isEdgeActive('APPROVED', 'APPROVED', 'CONFIRM') ? '#1d4ed8' : '#94a3b8'}
          strokeWidth={isEdgeActive('APPROVED', 'APPROVED', 'CONFIRM') ? 3 : 1.8}
          markerEnd={
            isEdgeActive('APPROVED', 'APPROVED', 'CONFIRM')
              ? 'url(#arrow-active)'
              : 'url(#arrow-default)'
          }
        />
        <text x="540" y="25" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#334155">
          CONFIRM
        </text>

        {/* APPROVED -> COMPLETED (EXECUTION_SUCCESS) */}
        <line
          x1="592"
          y1="120"
          x2="704"
          y2="120"
          stroke={isEdgeActive('APPROVED', 'COMPLETED', 'EXECUTION_SUCCESS') ? '#16a34a' : '#94a3b8'}
          strokeWidth={isEdgeActive('APPROVED', 'COMPLETED', 'EXECUTION_SUCCESS') ? 3 : 1.8}
          markerEnd={
            isEdgeActive('APPROVED', 'COMPLETED', 'EXECUTION_SUCCESS')
              ? 'url(#arrow-active)'
              : 'url(#arrow-default)'
          }
        />
        <text x="648" y="108" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#15803d">
          EXECUTION_SUCCESS
        </text>

        {/* INITIATED -> REJECTED (INVALID_INPUT) */}
        <path
          d="M 135 162 Q 210 280 375 290"
          fill="none"
          stroke={isEdgeActive('INITIATED', 'REJECTED', 'INVALID_INPUT') ? '#e11d48' : '#94a3b8'}
          strokeWidth={isEdgeActive('INITIATED', 'REJECTED', 'INVALID_INPUT') ? 3 : 1.8}
          markerEnd={
            isEdgeActive('INITIATED', 'REJECTED', 'INVALID_INPUT')
              ? 'url(#arrow-reject)'
              : 'url(#arrow-default)'
          }
        />
        <text x="200" y="258" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#be123c">
          INVALID_INPUT
        </text>

        {/* VALIDATING -> REJECTED (INSUFFICIENT_BALANCE) */}
        <line
          x1="345"
          y1="164"
          x2="404"
          y2="246"
          stroke={isEdgeActive('VALIDATING', 'REJECTED', 'INSUFFICIENT_BALANCE') ? '#e11d48' : '#94a3b8'}
          strokeWidth={isEdgeActive('VALIDATING', 'REJECTED', 'INSUFFICIENT_BALANCE') ? 3 : 1.8}
          markerEnd={
            isEdgeActive('VALIDATING', 'REJECTED', 'INSUFFICIENT_BALANCE')
              ? 'url(#arrow-reject)'
              : 'url(#arrow-default)'
          }
        />
        <text x="322" y="218" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#be123c">
          INSUFFICIENT_BALANCE
        </text>

        {/* APPROVED -> REJECTED (EXECUTION_FAILURE) */}
        <path
          d="M 530 165 Q 505 245 478 265"
          fill="none"
          stroke={isEdgeActive('APPROVED', 'REJECTED', 'EXECUTION_FAILURE') ? '#e11d48' : '#94a3b8'}
          strokeWidth={isEdgeActive('APPROVED', 'REJECTED', 'EXECUTION_FAILURE') ? 3 : 1.8}
          markerEnd={
            isEdgeActive('APPROVED', 'REJECTED', 'EXECUTION_FAILURE')
              ? 'url(#arrow-reject)'
              : 'url(#arrow-default)'
          }
        />
        <text x="565" y="232" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#be123c">
          EXECUTION_FAILURE
        </text>

        {/* Render State Nodes */}
        {Object.entries(NODE_POSITIONS).map(([state, pos]) => {
          const colors = getNodeColors(state);
          const isFinal = state === 'COMPLETED' || state === 'REJECTED';
          return (
            <g key={state}>
              {isFinal && (
                <circle
                  cx={pos.x}
                  cy={pos.y}
                  r="54"
                  fill="none"
                  stroke={colors.stroke}
                  strokeWidth="2"
                />
              )}
              <circle
                cx={pos.x}
                cy={pos.y}
                r="47"
                fill={colors.fill}
                stroke={colors.stroke}
                strokeWidth={colors.ring ? 3.5 : 2}
              />
              <text
                x={pos.x}
                y={pos.y + 4}
                textAnchor="middle"
                fontSize="11.5"
                fontWeight="700"
                fill={colors.text}
              >
                {state}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
