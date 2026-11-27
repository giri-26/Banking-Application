const {
  STATES,
  ALPHABET,
  INITIAL_STATE,
  ACCEPTING_STATE,
  REJECTING_STATE,
  FORMAL_DEFINITION,
} = require('./dfaTransitions');
const {
  DfaTransitionError,
  isTerminalState,
  validateTransition,
} = require('./dfaValidator');

/**
 * Deterministic Finite Automaton Engine for Banking Transaction Lifecycle
 */
class TransactionDFA {
  /**
   * @param {string} transactionId
   * @param {string} [initialState=STATES.INITIATED]
   */
  constructor(transactionId = 'TXN-LOCAL', initialState = INITIAL_STATE) {
    if (!Object.values(STATES).includes(initialState)) {
      throw new DfaTransitionError(`Invalid initial state "${initialState}"`, {
        code: 'UNKNOWN_STATE',
        previousState: initialState,
      });
    }
    this.transactionId = transactionId;
    this.currentState = initialState;
    this.history = [];
  }

  getState() {
    return this.currentState;
  }

  isTerminal() {
    return isTerminalState(this.currentState);
  }

  isAccepted() {
    return this.currentState === ACCEPTING_STATE;
  }

  isRejected() {
    return this.currentState === REJECTING_STATE;
  }

  canTransition(inputSymbol) {
    return validateTransition(this.currentState, inputSymbol).valid;
  }

  /**
   * Executes a single deterministic transition δ(currentState, inputSymbol) -> nextState.
   * Throws DfaTransitionError on any invalid or terminal-state transition.
   */
  transition(inputSymbol, notes = '') {
    const previousState = this.currentState;
    const validation = validateTransition(previousState, inputSymbol);

    if (!validation.valid) {
      throw new DfaTransitionError(validation.reason, {
        code: validation.code,
        previousState,
        inputSymbol,
      });
    }

    const record = {
      step: this.history.length + 1,
      transactionId: this.transactionId,
      previousState,
      inputSymbol,
      nextState: validation.nextState,
      isAccepted: true,
      notes: notes || validation.reason,
      transitionTimestamp: new Date().toISOString(),
    };

    this.currentState = validation.nextState;
    this.history.push(record);
    return record;
  }

  /**
   * Processes a sequence of input symbols sequentially.
   * Halts and throws on the first invalid transition.
   * @param {Array<string|{symbol: string, notes?: string}>} inputs
   */
  processSequence(inputs) {
    if (!Array.isArray(inputs)) {
      throw new DfaTransitionError('Input sequence must be an array.', {
        code: 'INVALID_SEQUENCE',
        previousState: this.currentState,
      });
    }
    const records = [];
    for (const item of inputs) {
      const symbol = typeof item === 'string' ? item : item.symbol;
      const notes = typeof item === 'string' ? '' : item.notes || '';
      records.push(this.transition(symbol, notes));
    }
    return {
      transactionId: this.transactionId,
      finalState: this.currentState,
      accepted: this.isAccepted(),
      rejected: this.isRejected(),
      terminal: this.isTerminal(),
      history: this.history,
      records,
    };
  }

  getHistory() {
    return [...this.history];
  }

  getSummary() {
    const last = this.history[this.history.length - 1] || null;
    return {
      transactionId: this.transactionId,
      currentState: this.currentState,
      previousState: last ? last.previousState : null,
      lastInputSymbol: last ? last.inputSymbol : null,
      isTerminal: this.isTerminal(),
      isAccepted: this.isAccepted(),
      isRejected: this.isRejected(),
      transitionCount: this.history.length,
      history: this.getHistory(),
    };
  }

  static getFormalSpecification() {
    return FORMAL_DEFINITION;
  }
}

module.exports = {
  TransactionDFA,
  STATES,
  ALPHABET,
  INITIAL_STATE,
  ACCEPTING_STATE,
  REJECTING_STATE,
  DfaTransitionError,
};
