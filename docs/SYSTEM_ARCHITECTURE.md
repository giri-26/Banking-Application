# System Architecture

## 1. Three-Tier Architecture
```
┌─────────────────────────────────┐
│  Presentation Tier (Client)     │
│  React 18 + Vite + Tailwind CSS │
│  Axios + React Router + SVG DFA │
└───────────────┬─────────────────┘
                │ HTTP/1.1 (HTTPS/TLS in Prod)
                │ REST + JSON + Bearer JWT
                ▼
┌─────────────────────────────────┐
│  Application Tier (API Server)  │
│  Node.js + Express.js           │
│  - Helmet, CORS, Rate Limiter   │
│  - Network Monitor Middleware   │
│  - JWT Auth & RBAC Middleware   │
│  - TransactionDFA Engine        │
└───────────────┬─────────────────┘
                │ MongoDB Driver over TLS
                │ Mongoose Models + ACID
                ▼
┌─────────────────────────────────┐
│  Data Tier (MongoDB Atlas)         │
│  - users, accounts              │
│  - transactions                 │
│  - dfalogs                     │
│  - auditlogs                    │
└─────────────────────────────────┘
```

## 2. Security Controls
- **Authentication:** `bcryptjs` (cost 10) + signed JWT (`HS256`, 1h expiry).
- **Authorization:** RBAC (`CUSTOMER` vs `ADMIN`) + strict ownership checks against the account owner ObjectId.
- **Concurrency & Double-Spend Prevention:** MongoDB multi-document transactions on an Atlas replica set, conditional balance updates, unique idempotency-key index, commit / abort.
- **Database Safety:** Mongoose schemas, validated input, unique indexes, account ownership checks, and no raw SQL query construction.
- **Transport & Headers:** `helmet`, `cors` origin allowlist, `express-rate-limit` on `/api/auth/*`.
