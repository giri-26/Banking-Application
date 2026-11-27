# Academic Project Report: Secure Online Banking System Using Deterministic Finite Automata (DFA)

## 1. Project Abstract
This project designs and implements a **Secure Online Banking System** that integrates **Full Stack Web Application Development**, **Computer Networks**, and **Formal Languages and Automata Theory (FLAT)**. Every fund transfer is governed by a formal Deterministic Finite Automaton $M = (Q, \Sigma, \delta, q_0, F)$ implemented in Node.js, backed by atomic MongoDB multi-document transactions on MongoDB Atlas, and exposed over a monitored RESTful client–server architecture to a responsive React + Vite + Tailwind CSS frontend.

## 2. Problem Statement
Conventional student banking prototypes often execute fund transfers using ad-hoc `if/else` checks without formal state guarantees, leaving them vulnerable to skipped validation, invalid state transitions, race conditions (double spending), and opaque network behavior.

## 3. Objectives
- Enforce mathematically verifiable transaction state transitions using a Deterministic Finite Automaton.
- Guarantee ACID atomicity for multi-document transfers using MongoDB Atlas transactions and conditional balance updates.
- Demonstrate client–server REST communication, HTTP status semantics, JWT authentication, and live sanitized network telemetry.
- Provide an interactive visual DFA state diagram and Admin monitoring dashboard suitable for academic viva evaluation.

## 4. Existing System
Traditional basic banking demos rely on unvalidated CRUD updates or client-side mock state, lacking formal state-machine enforcement, idempotency protection, and persisted transition audit trails.

## 5. Proposed System
The proposed system decouples transaction control into `backend/dfa/` (`dfaTransitions.js`, `dfaValidator.js`, `dfaEngine.js`). No transfer can reach `COMPLETED` without traversing `INITIATED → VALIDATING → APPROVED → COMPLETED`. Terminal states (`COMPLETED`, `REJECTED`) are locked against further transitions.

## 6. Functional Requirements
- Customer Registration, Login, Profile Settings, and Role-Based Access Control (`CUSTOMER`, `ADMIN`).
- Dashboard summary, Balance Enquiry (with ownership verification), Atomic Fund Transfer, Transaction History (search, date/status filters, pagination), and Transaction Details.
- Interactive DFA Transaction Visualizer, Network Communication Monitor, and Read-Only Admin Dashboard.

## 7. Non-Functional Requirements
- **Security:** `bcrypt` password hashing, JWT expiry, Helmet headers, CORS, rate limiting, Mongoose schema validation and safe query construction.
- **Reliability:** Atomic DB transactions and idempotency keys.
- **Usability:** Responsive Navy/White/Light-Blue UI across desktop, tablet, and mobile.

## 8. Hardware and Software Requirements
- **Hardware:** Dual-core CPU, 4 GB+ RAM, 2 GB free disk space.
- **Software:** Node.js v18+, MongoDB Atlas, React 18, Vite, Tailwind CSS, Express.js, Git, VS Code, Postman.

## 9. System Architecture
See `docs/SYSTEM_ARCHITECTURE.md` for the 3-tier Client–Server–Database diagram and middleware pipeline.

## 10. Use Case Diagram
- **Customer:** Register, Login, View Balance, Initiate Fund Transfer, Inspect Transaction History, View DFA Trace, View Network Monitor, Update Profile.
- **Administrator:** Login, View System KPIs, Monitor Customers, Monitor Transactions, Audit DFA Transition Logs (cannot alter balances).

## 11. Data Flow Diagram (Level 1)
`Customer UI → (JSON + JWT over HTTP) → Express Auth & Rate Limit → Transfer Controller → TransactionDFA Engine + MongoDB Atlas transaction → Response Receipt + DFA Trace + Network Monitor`.

## 12. ER Diagram
See `docs/DATABASE_DESIGN.md` and `database/README.md` (`users`, `accounts`, `transactions`, `dfalogs`, `auditlogs`).

## 13. DFA State Diagram
See `docs/DFA_EXPLANATION.md` and the live SVG diagram in `frontend/src/components/DfaStateDiagram.jsx`.

## 14. DFA Formal Definition
$$M = (Q, \Sigma, \delta, q_0, F)$$
- $Q = \{\text{INITIATED}, \text{VALIDATING}, \text{APPROVED}, \text{REJECTED}, \text{COMPLETED}\}$
- $\Sigma = \{\text{VALID\_INPUT}, \text{INVALID\_INPUT}, \text{SUFFICIENT\_BALANCE}, \text{INSUFFICIENT\_BALANCE}, \text{CONFIRM}, \text{EXECUTION\_SUCCESS}, \text{EXECUTION\_FAILURE}\}$
- $q_0 = \text{INITIATED}$
- $F = \{\text{COMPLETED}, \text{REJECTED}\}$

## 15. DFA Transition Table
See `docs/DFA_EXPLANATION.md` Section 2.

## 16. Computer Networks Concepts
Demonstrates TCP/IP sockets, HTTP/1.1 request–response lifecycle, HTTPS/TLS production architecture, RESTful JSON exchange, `Authorization: Bearer` headers, and HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`). See `docs/COMPUTER_NETWORKS.md`.

## 17. Database Design
Five MongoDB collections (`users`, `accounts`, `transactions`, `dfalogs`, `auditlogs`) with Mongoose validation, references, unique indexes, and transaction-based consistency. See `database/README.md`.

## 18. API Documentation
See `docs/API_DOCUMENTATION.md`.

## 19. Testing and Results
- **DFA Engine Unit Tests (`backend/tests/dfa.test.js`):** Verifies initial state, valid completion path, invalid input rejection, insufficient balance rejection, execution failure rejection, undefined transition rejection, unknown symbol rejection, and terminal state locking (`COMPLETED` & `REJECTED`).
- **API Integration Tests (`backend/tests/api.integration.test.js`):** Verifies auth, cross-account 403 protection, negative/self transfer rejection, atomic transfer + idempotency 409 protection, and network monitor telemetry.

## 20. Future Enhancements
- HTTPS/TLS termination with Let's Encrypt, Refresh Token rotation, Multi-Factor Authentication (OTP), and scheduled/recurring transfers.

## 21. Conclusion
By uniting a formal 5-tuple DFA with MongoDB Atlas multi-document transactions and live REST telemetry, the system delivers a rigorous, auditable, and viva-ready demonstration of Full Stack Development, Computer Networks, and Automata Theory.
