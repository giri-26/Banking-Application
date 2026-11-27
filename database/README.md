# MongoDB Atlas Database

The application reads and writes customer, account, transaction, DFA, and audit records through Mongoose using the server-side `MONGODB_URI` setting.

## Collections

1. `users` — customer/admin identities and bcrypt password hashes.
2. `accounts` — account ownership, unique account number, type, balance, currency, and status.
3. `transactions` — transfer details, status, idempotency key, and failure reason.
4. `dfalogs` — transition history linked to transaction IDs.
5. `auditlogs` — security and administrative events.

## Initialization

Set `MONGODB_URI` in `backend/.env`, then run `npm run db:init` from `backend`. This connects to Atlas and initializes model indexes only. It does not seed or delete records. Customer and account records can be entered in Atlas manually or created through the user initiated registration flow. New registration creates an account with a zero balance.

Store bcrypt hashes in `users.password_hash`; never store plaintext passwords. Required model fields and enums are defined in `backend/models`.

For exact JSON/BSON templates, references, and step-by-step Atlas Data Explorer instructions, see [MongoDB Atlas Manual Data Insertion](../docs/MONGODB_MANUAL_INSERTION.md). Generate a password hash locally with `npm run hash:password` from `backend`; it does not connect to or change the database.

Fund transfers change the sender and receiver accounts and create a transaction plus DFA audit records inside one MongoDB multi-document transaction. Use Atlas or another replica-set/sharded deployment.
