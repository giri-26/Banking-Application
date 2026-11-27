# REST API Documentation

Base URL: `http://localhost:5000/api`

## Authentication
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/auth/register` | Public (Rate-limited) | Register customer & create starter account |
| `POST` | `/auth/login` | Public (Rate-limited) | Authenticate & receive JWT |
| `GET` | `/auth/profile` | Bearer JWT | Fetch current user profile |
| `PUT` | `/auth/profile` | Bearer JWT | Update name, phone, address |

## Accounts
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/accounts/balance` | Bearer JWT | Fetch own account balance (`403` on cross-account) |
| `GET` | `/accounts/dashboard` | Bearer JWT | Dashboard summary + 5 recent transactions |

## Transfers & Transactions
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/transfers` | Customer JWT | Execute DFA-governed atomic fund transfer |
| `GET` | `/transactions` | Bearer JWT | Search, filter (`status`, `startDate`, `endDate`), paginate |
| `GET` | `/transactions/:transactionId` | Owner / Admin JWT | Transaction receipt + `dfalogs` |

## DFA Engine
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/dfa/spec` | Public | Formal 5-tuple `M = (Q, Σ, δ, q0, F)` |
| `POST` | `/dfa/simulate` | Bearer JWT | Step-by-step transition test on backend DFA engine |
| `GET` | `/dfa/:transactionId` | Owner / Admin JWT | Persisted DFA history for a transaction |

## Network Monitor & Admin
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/network/logs` | Bearer JWT | Sanitized HTTP request/response telemetry |
| `DELETE` | `/network/logs` | Bearer JWT | Clear telemetry buffer |
| `GET` | `/admin/stats` | Admin JWT | System KPIs & recent transactions |
| `GET` | `/admin/customers` | Admin JWT | Read-only customer & account directory |
| `GET` | `/admin/transactions` | Admin JWT | System-wide transaction monitor |
| `GET` | `/admin/dfa-logs` | Admin JWT | System-wide DFA transition logs |
