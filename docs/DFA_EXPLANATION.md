# Formal Languages & Automata Theory: Transaction DFA

## 1. Formal 5-Tuple Definition

The fund transfer lifecycle is governed by a Deterministic Finite Automaton:

$$M = (Q, \Sigma, \delta, q_0, F)$$

- **Finite Set of States ($Q$):**
  $$Q = \{\text{INITIATED}, \text{VALIDATING}, \text{APPROVED}, \text{REJECTED}, \text{COMPLETED}\}$$
- **Input Alphabet ($\Sigma$):**
  $$\Sigma = \{\text{VALID\_INPUT}, \text{INVALID\_INPUT}, \text{SUFFICIENT\_BALANCE}, \text{INSUFFICIENT\_BALANCE}, \text{CONFIRM}, \text{EXECUTION\_SUCCESS}, \text{EXECUTION\_FAILURE}\}$$
- **Initial State ($q_0$):**
  $$q_0 = \text{INITIATED}$$
- **Set of Final / Terminal States ($F$):**
  $$F = \{\text{COMPLETED}, \text{REJECTED}\}$$
  - Accepting (Success) State: `COMPLETED`
  - Rejecting (Failure) State: `REJECTED`

## 2. State Transition Function ($\delta: Q \times \Sigma \rightarrow Q$)

| Current State | `VALID_INPUT` | `INVALID_INPUT` | `SUFFICIENT_BALANCE` | `INSUFFICIENT_BALANCE` | `CONFIRM` | `EXECUTION_SUCCESS` | `EXECUTION_FAILURE` |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **`INITIATED`** ($q_0$) | `VALIDATING` | `REJECTED` | $\varnothing$ | $\varnothing$ | $\varnothing$ | $\varnothing$ | $\varnothing$ |
| **`VALIDATING`** | $\varnothing$ | $\varnothing$ | `APPROVED` | `REJECTED` | $\varnothing$ | $\varnothing$ | $\varnothing$ |
| **`APPROVED`** | $\varnothing$ | $\varnothing$ | $\varnothing$ | $\varnothing$ | `APPROVED` | `COMPLETED` | `REJECTED` |
| **`COMPLETED`** ($F$) | $\varnothing$ | $\varnothing$ | $\varnothing$ | $\varnothing$ | $\varnothing$ | $\varnothing$ | $\varnothing$ |
| **`REJECTED`** ($F$) | $\varnothing$ | $\varnothing$ | $\varnothing$ | $\varnothing$ | $\varnothing$ | $\varnothing$ | $\varnothing$ |

($\varnothing$ denotes an undefined transition, which throws `DfaTransitionError` and is rejected.)

## 3. State Diagram

```
               VALID_INPUT              SUFFICIENT_BALANCE            EXECUTION_SUCCESS
  (Start) ──► [INITIATED] ─────────────► [VALIDATING] ──────────────► [APPROVED] ──────────────► ((COMPLETED))
                   │                          │                         │  ▲  │
                   │ INVALID_INPUT            │ INSUFFICIENT_BALANCE    └──┘  │ EXECUTION_FAILURE
                   │                          │                        CONFIRM│
                   ▼                          ▼                               ▼
              ((REJECTED)) ◄──────────────────┴───────────────────────────────┘
```

## 4. Security Guarantees Provided by the DFA
1. **No Unapproved Completion:** `δ(INITIATED, EXECUTION_SUCCESS) = ∅` and `δ(VALIDATING, EXECUTION_SUCCESS) = ∅`. A transaction cannot reach `COMPLETED` without passing through `VALIDATING` and `APPROVED`.
2. **Terminal State Immutability:** Once in `COMPLETED` or `REJECTED`, any further input symbol is rejected with `TERMINAL_STATE_LOCKED`, preventing replay or post-completion tampering.
3. **Full Auditability:** Every transition is persisted to the `dfalogs` collection in MongoDB Atlas.
