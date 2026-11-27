const test = require('node:test');
const assert = require('node:assert/strict');
const {
  TransactionDFA,
  STATES,
  ALPHABET,
  DfaTransitionError,
} = require('../dfa/dfaEngine');

test('DFA starts in initial state q0 = INITIATED', () => {
  const dfa = new TransactionDFA('TXN-TEST-1');
  assert.equal(dfa.getState(), STATES.INITIATED);
  assert.equal(dfa.isTerminal(), false);
  assert.equal(dfa.isAccepted(), false);
});

test('DFA accepts valid fund transfer sequence and reaches COMPLETED', () => {
  const dfa = new TransactionDFA('TXN-TEST-2');
  const result = dfa.processSequence([
    ALPHABET.VALID_INPUT,
    ALPHABET.SUFFICIENT_BALANCE,
    ALPHABET.CONFIRM,
    ALPHABET.EXECUTION_SUCCESS,
  ]);

  assert.equal(result.finalState, STATES.COMPLETED);
  assert.equal(result.accepted, true);
  assert.equal(result.terminal, true);
  assert.equal(result.history.length, 4);
});

test('DFA transitions to REJECTED on INVALID_INPUT from INITIATED', () => {
  const dfa = new TransactionDFA('TXN-TEST-3');
  const record = dfa.transition(ALPHABET.INVALID_INPUT, 'Negative amount');

  assert.equal(record.previousState, STATES.INITIATED);
  assert.equal(record.nextState, STATES.REJECTED);
  assert.equal(dfa.isRejected(), true);
  assert.equal(dfa.isTerminal(), true);
});

test('DFA transitions to REJECTED on INSUFFICIENT_BALANCE from VALIDATING', () => {
  const dfa = new TransactionDFA('TXN-TEST-4');
  dfa.transition(ALPHABET.VALID_INPUT);
  dfa.transition(ALPHABET.INSUFFICIENT_BALANCE);

  assert.equal(dfa.getState(), STATES.REJECTED);
  assert.equal(dfa.isRejected(), true);
  assert.equal(dfa.isTerminal(), true);
});

test('DFA transitions to REJECTED on EXECUTION_FAILURE from APPROVED', () => {
  const dfa = new TransactionDFA('TXN-TEST-5');
  dfa.processSequence([
    ALPHABET.VALID_INPUT,
    ALPHABET.SUFFICIENT_BALANCE,
    ALPHABET.CONFIRM,
    ALPHABET.EXECUTION_FAILURE,
  ]);

  assert.equal(dfa.getState(), STATES.REJECTED);
  assert.equal(dfa.isTerminal(), true);
});

test('DFA prevents completing a transaction without approval (undefined transition)', () => {
  const dfa = new TransactionDFA('TXN-TEST-6');
  assert.throws(
    () => dfa.transition(ALPHABET.EXECUTION_SUCCESS),
    (err) => {
      assert.ok(err instanceof DfaTransitionError);
      assert.equal(err.code, 'UNDEFINED_TRANSITION');
      return true;
    }
  );
  assert.equal(dfa.getState(), STATES.INITIATED);
});

test('DFA rejects unknown input symbols not in Sigma', () => {
  const dfa = new TransactionDFA('TXN-TEST-7');
  assert.throws(
    () => dfa.transition('HACK_BALANCE'),
    (err) => err instanceof DfaTransitionError && err.code === 'UNKNOWN_SYMBOL'
  );
});

test('DFA locks terminal state COMPLETED against any further transitions', () => {
  const dfa = new TransactionDFA('TXN-TEST-8');
  dfa.processSequence([
    ALPHABET.VALID_INPUT,
    ALPHABET.SUFFICIENT_BALANCE,
    ALPHABET.EXECUTION_SUCCESS,
  ]);

  assert.throws(
    () => dfa.transition(ALPHABET.CONFIRM),
    (err) =>
      err instanceof DfaTransitionError && err.code === 'TERMINAL_STATE_LOCKED'
  );
  assert.equal(dfa.getState(), STATES.COMPLETED);
});

test('DFA locks terminal state REJECTED against any further transitions', () => {
  const dfa = new TransactionDFA('TXN-TEST-9');
  dfa.transition(ALPHABET.INVALID_INPUT);

  assert.throws(
    () => dfa.transition(ALPHABET.VALID_INPUT),
    (err) =>
      err instanceof DfaTransitionError && err.code === 'TERMINAL_STATE_LOCKED'
  );
  assert.equal(dfa.getState(), STATES.REJECTED);
});
