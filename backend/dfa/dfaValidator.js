const {
  STATES,
  ALPHABET,
  FINAL_STATES,
  TRANSITION_TABLE,
} = require('./dfaTransitions');

class DfaTransitionError extends Error {
  constructor(message, details = {}) {
    super(message);
    this.name = 'DfaTransitionError';
    this.code = details.code || 'INVALID_DFA_TRANSITION';
    this.previousState = details.previousState || null;
    this.inputSymbol = details.inputSymbol || null;
  }
}

/**
 * Validates whether a state belongs to Q.
 */
function isValidState(state) {
  return Object.values(STATES).includes(state);
}

/**
 * Validates whether an input symbol belongs to Σ.
 */
function isValidSymbol(symbol) {
  return Object.values(ALPHABET).includes(symbol);
}

/**
 * Checks if a state is a terminal (final) state in F = {COMPLETED, REJECTED}.
 */
function isTerminalState(state) {
  return FINAL_STATES.has(state);
}

/**
 * Deterministic validation of δ(currentState, inputSymbol).
 * Returns { valid, nextState, reason }.
 */
function validateTransition(currentState, inputSymbol) {
  if (!isValidState(currentState)) {
    return {
      valid: false,
      nextState: null,
      code: 'UNKNOWN_STATE',
      reason: `State "${currentState}" is not in Q.`,
    };
  }

  if (!isValidSymbol(inputSymbol)) {
    return {
      valid: false,
      nextState: null,
      code: 'UNKNOWN_SYMBOL',
      reason: `Input symbol "${inputSymbol}" is not in Σ.`,
    };
  }

  if (isTerminalState(currentState)) {
    return {
      valid: false,
      nextState: null,
      code: 'TERMINAL_STATE_LOCKED',
      reason: `Cannot transition from terminal state "${currentState}" on symbol "${inputSymbol}".`,
    };
  }

  const stateTransitions = TRANSITION_TABLE[currentState] || {};
  const nextState = stateTransitions[inputSymbol];

  if (!nextState) {
    return {
      valid: false,
      nextState: null,
      code: 'UNDEFINED_TRANSITION',
      reason: `Transition δ(${currentState}, ${inputSymbol}) is undefined and therefore rejected.`,
    };
  }

  return {
    valid: true,
    nextState,
    code: 'OK',
    reason: `δ(${currentState}, ${inputSymbol}) = ${nextState}`,
  };
}

module.exports = {
  DfaTransitionError,
  isValidState,
  isValidSymbol,
  isTerminalState,
  validateTransition,
};
