# MongoDB Atlas Data Design

## Collections and references
- `users` — customer and administrator profiles; unique normalized `email`; bcrypt hash excluded from normal query results.
- `accounts` — `user_id` references `users`; unique `account_number`; INR balance and account status.
- `transactions` — `sender_account_id` and `receiver_account_id` reference `accounts`; unique `transaction_id`; optional unique `idempotency_key`; status and failure reason.
- `dfalogs` — ordered transition records associated with a `transaction_id`.
- `auditlogs` — authentication, registration and transfer audit events.

## Integrity and performance controls
1. Mongoose validates required fields, enum values, and non-negative account balances.
2. Unique indexes protect user email, account number, transaction ID, and non-empty idempotency keys.
3. Account references are stored as MongoDB ObjectIds. Controllers enforce account ownership before returning private transaction details.
4. Transfers execute sender debit, receiver credit, transaction creation, and DFA trace persistence inside one MongoDB multi-document transaction. If any write fails, the transaction is aborted.
5. A conditional debit filter (`balance: { $gte: amount }`) prevents an account from being debited below zero. MongoDB transaction write conflicts protect concurrent modifications to the same account documents.

## Atlas requirement
Multi-document transactions require a replica set or sharded cluster. MongoDB Atlas clusters support this. A standalone local MongoDB server is not sufficient for this transfer workflow.
