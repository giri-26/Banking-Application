# Verification Report

## Public test-data note

All identities, accounts, transactions, and balances described in this report are simulated academic test data. Any listed rupee amounts are simulated ledger values only; no real banking information, customer data, or money was used. Account and transaction identifiers are omitted from this public report.

## Changes made

- Replaced fictional bank branding with the neutral title **Online Banking** and a white, light-blue, and navy visual theme.
- Removed all seeded customer, account, and transaction records. `npm run db:init` now initializes model indexes only.
- Removed the automatic opening balance. User initiated registration creates a zero-balance account; existing account details are read from MongoDB Atlas.
- Added no-account states to the dashboard and balance enquiry. Admin lists and transaction views show empty states rather than sample values.
- Kept MongoDB Atlas integration, JWT, bcrypt, role-based access, DFA transfer validation, and network monitoring.
- Updated setup documentation and the API integration test to use explicitly supplied test records rather than fixed demo credentials.

## Checks run

- Frontend production build: passed (`npm run build`).
- Backend JavaScript syntax checks: passed.
- DFA unit tests: passed (9/9).
- Login and registration screens: visually checked in the local browser; neutral title, forms, and responsive layout rendered correctly.
- Automated Atlas integration suite: skipped because dedicated `TEST_*` variables were not configured. Manual local end-to-end checks were subsequently run against the local app.
- Backend production dependency audit: no vulnerabilities reported.

## Local end-to-end verification (2026-11-27)

- **PASS — Atlas-backed backend health:** the local `/api/health` endpoint returned HTTP 200. The server only begins listening after `connectDB()` succeeds, so this confirms the local backend connected to MongoDB Atlas.
- **PASS — Frontend/API communication:** registration, login, balance enquiry, DFA simulation, transaction history, and transaction-detail requests completed through the browser.
- **PASS — Registration, login, and zero opening balance:** two isolated QA customers were registered with synthetic `example.invalid` email addresses and no real contact details. Both accounts were created with a ₹0.00 balance, and login succeeded for both.
- **PASS — Balance enquiry:** both QA accounts returned ₹0.00 before and after the rejected transfer.
- **PASS — Rejected insufficient-balance transfer:** a ₹1.00 transfer from the zero-balance QA sender to the QA receiver was rejected. The sender and receiver balances remained ₹0.00.
- **PASS — Transaction and DFA persistence:** the rejected test transaction appeared in transaction history and details. Its persisted DFA trace showed `INITIATED → VALIDATING → REJECTED`, with `INSUFFICIENT_BALANCE` as the rejecting input.
- **PASS — DFA simulator:** the browser exercised an accepting sequence, invalid input, insufficient-balance rejection, and an undefined transition through the live API.
- **PASS — Anonymous admin protection:** unauthenticated `GET /api/admin/stats` returned an authentication-required response. The customer UI also redirected `/admin` to the dashboard.
- **PASS — Successful transfer (MANUAL UI VERIFICATION; evidence provided by user):** a simulated ₹1.00 transfer completed. Sender-side UI showed an updated simulated balance of ₹9,999.00. Receiver-side dashboard showed a simulated ₹1.00 available balance, 1 total transaction, and a recent `+₹1.00` transaction with status `COMPLETED`.
- **NOT TESTED — Admin login and authenticated customer-to-admin API denial:** no dedicated admin test account was configured.
- **SKIPPED — Automated integration suite:** its `TEST_CUSTOMER_EMAIL`, `TEST_CUSTOMER_PASSWORD`, `TEST_RECEIVER_ACCOUNT_NUMBER`, `TEST_ADMIN_EMAIL`, and `TEST_ADMIN_PASSWORD` variables were absent. The manual checks above used separately created QA accounts.

The two simulated QA customer records and rejected test transaction remain in Atlas. No existing customer record was changed or deleted.

## Remaining verification

The successful transfer above was verified manually through the application UI using evidence supplied by the user. The automated Atlas integration suite remains **SKIPPED** because its dedicated `TEST_*` variables were not configured; no automated integration pass is claimed. The manual evidence confirms sender and receiver UI balances and transaction status, but it does not independently verify the successful transaction's persisted DFA trace in MongoDB.

## Dependency audit and remediation (2026-11-27)

### Findings before updates

- **Frontend:** 4 vulnerabilities (3 moderate, 1 high). Paths were `vite → esbuild` and `react-router-dom → react-router`; all were present in the frontend production dependency tree. Advisory ranges were Vite through 6.4.3, esbuild through 0.24.2, and React Router below 7.18.0.
- **Backend:** 2 moderate development-only findings in `nodemon → minimatch`; production-only audit reported 0. The vulnerable nodemon range began at 3.1.12, and the vulnerable minimatch range was 7.0.0 through 11.0.0.

### Updates and verification

- Frontend: Vite 5.4.21 → 6.4.6, esbuild 0.21.5 → 0.25.12, `react-router-dom` 6.30.6 → 7.18.7, and `react-router` 6.30.6 → 7.18.7.
- Backend: nodemon 3.1.14 → 3.1.11, which resolves minimatch 10.2.6 to 3.1.5 without changing nodemon's major version.
- Post-update full audits: frontend 0 vulnerabilities; backend 0 vulnerabilities. Production-only audits also reported 0 for both projects.
- Compatibility: current Node.js 24.16.0 satisfies the updated Vite and React Router engine requirements. `@vitejs/plugin-react` 4.7.0 declares support for Vite 6, and the application uses React 18.3.1, satisfying React Router 7's React 18+ peer requirement. The frontend production build passed. Browser-level route behavior was not separately retested after the React Router major update.
- Backend verification after updates: syntax checks passed for 37 JavaScript files; DFA unit tests passed (9/9).
