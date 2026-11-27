# Online Banking

A responsive banking application built with React, Vite, Express, MongoDB Atlas, Mongoose, JWT authentication, bcrypt password hashing, role-based access, DFA-validated transfers, and network monitoring.

## Pages

- Login and registration
- Customer dashboard and balance enquiry
- Fund transfer, transaction history, and transaction details
- Profile settings
- Administrator dashboard and network monitor
- DFA visualizer

## Requirements

- Node.js 18 or newer and npm
- MongoDB Atlas or a MongoDB replica set (transfers use multi-document transactions)

## MongoDB Atlas setup

1. Create a MongoDB Atlas cluster and database user.
2. Allow the development machine's IP in Atlas Network Access.
3. Copy the Node.js driver connection string and configure `backend/.env` using `backend/.env.example`.
4. Set a unique `JWT_SECRET` with at least 32 characters and a frontend origin in `CORS_ORIGIN`.
5. Keep the MongoDB URI and JWT secret out of frontend variables and source control.

Example values in `backend/.env`:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/online_banking?retryWrites=true&w=majority
JWT_SECRET=<unique-secret-at-least-32-characters>
JWT_EXPIRES_IN=1h
CORS_ORIGIN=http://localhost:5173
```

## Run on Windows

Backend terminal:

```powershell
cd backend
npm install
npm run db:init
npm run dev
```

`npm run db:init` connects to MongoDB and initializes indexes. It does not insert, update, or delete customer, account, or transaction records. Populate Atlas with your own user and account records. For account password hashes, use bcrypt; plaintext passwords cannot be used for login.

See [MongoDB Atlas Manual Data Insertion](docs/MONGODB_MANUAL_INSERTION.md) for the exact document shapes, ObjectId relationships, validation rules, and Atlas Data Explorer steps. To create a bcrypt hash for a manually inserted user, run `npm run hash:password` in the backend terminal; the password is entered without echo and only the hash is printed.

Frontend terminal:

```powershell
cd frontend
Copy-Item .env.example .env
npm install
npm run dev
```

Open `http://localhost:5173`. The API defaults to `http://localhost:5000/api`.

New registrations are user initiated, create a customer profile and a zero-balance account, and never receive seeded or opening funds. Existing records are read from MongoDB Atlas.

## Collections

- `users` — customer and administrator identities with bcrypt password hashes.
- `accounts` — account number, owner, balance, currency, type, and status.
- `transactions` — transfers, idempotency keys, status, and failure reason.
- `dfalogs` — persisted DFA transition records.
- `auditlogs` — security and administrative events.

Transfers update both account records and save the transaction and DFA trace within one MongoDB transaction. Use Atlas or another replica-set/sharded deployment.

## Verification

```powershell
cd backend
npm test
```

Frontend production build:

```powershell
cd frontend
npm install
npm run build
```

Live API integration checks require a running backend and a MongoDB Atlas database configured in `backend/.env`. They must use records you have explicitly created; no demonstration credentials are provided.

## Deployment

Host the Express API on a Node-compatible platform and configure `MONGODB_URI`, `JWT_SECRET`, `CORS_ORIGIN`, and `NODE_ENV` as server-side secrets. Set `VITE_API_BASE_URL` at frontend build time. Do not place database credentials in `VITE_*` variables.
