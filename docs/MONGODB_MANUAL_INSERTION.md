# MongoDB Atlas Manual Data Insertion

This guide describes the document shapes used by the current Mongoose models and application code. The JSON blocks below are templates only; replace every angle-bracket placeholder with your own value. No records are included or inserted by this guide.

The app uses the Atlas database selected by `MONGODB_URI`. Mongoose model names map to the collections `users`, `accounts`, `transactions`, `dfalogs`, and `auditlogs`.

## Before inserting

- Run `npm run db:init` from `backend` after configuring `backend/.env`. It connects to Atlas and initializes model indexes; it does not seed or delete records.
- Atlas Data Explorer inserts directly into MongoDB, so Mongoose defaults, setters, validation, password hashing, and timestamps do not run. Enter normalized values and all fields needed by the app yourself.
- Use BSON `ObjectId` for `_id`, `user_id`, `sender_account_id`, and `receiver_account_id` references. In Atlas JSON view, Extended JSON represents these as `{ "$oid": "24-hex-character-id" }`.
- Timestamps in Extended JSON use `{ "$date": "ISO-8601 timestamp" }`. Add timestamps yourself because Atlas inserts bypass Mongoose's timestamps option.
- The app formats balances as INR. For the current UI, insert `currency: "INR"`.

## Users (`users`)

```json
{
  "full_name": "<customer or administrator name>",
  "email": "<lowercase email address>",
  "password_hash": "<bcrypt hash of the password>",
  "phone": "<phone number or null>",
  "address": "<postal address or null>",
  "role": "CUSTOMER",
  "is_active": true,
  "created_at": { "$date": "<ISO-8601 creation time>" },
  "updated_at": { "$date": "<ISO-8601 update time>" }
}
```

Fields and rules:

- `full_name`: required string; the registration endpoint trims it and requires at least 2 characters.
- `email`: required, unique string; registration and login trim and lowercase it. Insert a valid lowercase email to avoid duplicates and login mismatches.
- `password_hash`: required string, hidden by default in Mongoose queries. It must be a bcrypt hash that `bcryptjs.compare()` can verify. Never insert plaintext. Registration requires a password of at least 8 characters and hashes it with bcrypt cost 10.
- `phone`, `address`: optional strings; schema default is `null`. The registration/profile UI validates a supplied phone as a 10-digit Indian number.
- `role`: `CUSTOMER` or `ADMIN`. Registration always creates `CUSTOMER`; create an administrator manually and set `ADMIN` explicitly.
- `is_active`: boolean. Login rejects `false`; use `true` for an enabled user.
- `created_at`, `updated_at`: BSON dates. Mongoose normally supplies these, but manual inserts must include them for admin listings and accurate records.

MongoDB creates `_id` automatically when it is omitted. After inserting the user, copy its `_id`; you will need it in the account's `user_id` field.

### Creating a password hash

From `backend`, run `npm run hash:password`, enter a password of at least 8 characters (input is hidden), then paste only the resulting bcrypt hash into `password_hash`. Do not store the plaintext password in MongoDB or commit it to a file. The registration form can also create a customer and hash the password automatically; it creates the associated zero-balance account as part of the same operation.

Manual insertion and registration are alternative ways to create a customer. After inserting a user and its account manually, use **Sign In**. Submitting the same email through **Register** will return a duplicate-email error; registration does not attach an account to an already inserted user.

## Accounts (`accounts`)

```json
{
  "user_id": { "$oid": "<the user's _id>" },
  "account_number": "<unique uppercase account number>",
  "account_type": "SAVINGS",
  "balance": 0,
  "currency": "INR",
  "status": "ACTIVE",
  "created_at": { "$date": "<ISO-8601 creation time>" },
  "updated_at": { "$date": "<ISO-8601 update time>" }
}
```

Fields and rules:

- `user_id`: required ObjectId reference to `users._id`.
- `account_number`: required unique string. Transfers uppercase the entered receiver number before lookup, so use uppercase consistently.
- `account_type`: `SAVINGS` or `CHECKING`; schema default is `SAVINGS`.
- `balance`: required BSON number, minimum 0. There is no schema default. Use a numeric value, not a quoted string.
- `currency`: string; schema default is `INR`. The current interface formats INR, so use `INR`.
- `status`: `ACTIVE`, `INACTIVE`, or `FROZEN`; schema default is `ACTIVE`. Transfers require both accounts to be `ACTIVE`.
- `created_at`, `updated_at`: BSON dates. The balance and dashboard screens read these fields.

The current application looks up one account per user with `findOne({ user_id })`. The schema indexes `user_id` but does not enforce it as unique; for reliable current behavior, create one account per customer.

## Transactions (`transactions`)

Manual transaction inserts are appropriate only for importing genuine historical records. A manually inserted transaction is history only: it does **not** debit or credit accounts, create DFA logs, or create an audit log. Use the application's transfer form for new transfers so both account balances and the transaction/DFA records commit atomically.

```json
{
  "transaction_id": "<unique transaction identifier>",
  "sender_account_id": { "$oid": "<sender account _id>" },
  "receiver_account_id": { "$oid": "<receiver account _id>" },
  "amount": 0,
  "description": "<transaction description>",
  "status": "COMPLETED",
  "idempotency_key": null,
  "failure_reason": null,
  "created_at": { "$date": "<ISO-8601 creation time>" },
  "updated_at": { "$date": "<ISO-8601 update time>" }
}
```

Fields and rules:

- `transaction_id`: required unique string. Transaction details and DFA logs look up this exact value.
- `sender_account_id`: required ObjectId reference to `accounts._id`.
- `receiver_account_id`: nullable ObjectId reference to `accounts._id` in the schema; a successful transfer needs a real receiver account.
- `amount`: required BSON number, minimum 0. Fund transfers require an amount greater than zero.
- `description`: string; schema default is `Fund Transfer`.
- `status`: required enum: `INITIATED`, `VALIDATING`, `APPROVED`, `REJECTED`, or `COMPLETED`. Use a status consistent with the genuine historical outcome.
- `idempotency_key`: optional string or `null`. Non-null strings must be unique. Omit it or use `null` for an imported historical record unless you have the original key.
- `failure_reason`: optional string or `null`.
- `created_at`, `updated_at`: BSON dates; history sorting, filters, and display depend on `created_at`.

The app creates transaction documents itself during transfers. It records `REJECTED` attempts for some validation failures and `COMPLETED` transfers; the DFA transition history is stored separately in `dfalogs`.

## Other Mongoose collections

The app writes these supporting records itself; users/accounts do not need manual DFA or audit records to log in or view their account.

`dfalogs` transition records have the following fields:

```json
{
  "transaction_id": "<matching transaction_id string>",
  "previous_state": "<DFA state>",
  "input_symbol": "<DFA input symbol>",
  "next_state": "<DFA state>",
  "is_accepted": true,
  "notes": "<transition note>",
  "transition_timestamp": { "$date": "<ISO-8601 timestamp>" }
}
```

Required fields are `transaction_id`, `previous_state`, `input_symbol`, `next_state` (strings), and `is_accepted` (boolean). The DFA states are `INITIATED`, `VALIDATING`, `APPROVED`, `REJECTED`, and `COMPLETED`. Input symbols are `VALID_INPUT`, `INVALID_INPUT`, `SUFFICIENT_BALANCE`, `INSUFFICIENT_BALANCE`, `CONFIRM`, `EXECUTION_SUCCESS`, and `EXECUTION_FAILURE`. The schema itself checks that these are strings; the DFA validator enforces transitions when the application creates them. `notes` defaults to an empty string and `transition_timestamp` defaults to the current date when Mongoose creates a record.

`auditlogs` records have these fields:

```json
{
  "user_id": { "$oid": "<user _id>" },
  "action": "<audit action>",
  "resource_type": "<resource type or null>",
  "resource_id": "<resource identifier or null>",
  "ip_address": "<IP address or null>",
  "details": {},
  "created_at": { "$date": "<ISO-8601 timestamp>" }
}
```

Only `action` is required. `user_id` is a nullable ObjectId reference; `resource_type`, `resource_id`, and `ip_address` are nullable strings; `details` is a mixed object defaulting to `{}`. Mongoose supplies `created_at` for app-generated events; Atlas inserts must supply it manually.

## Relationships

- `users._id` → `accounts.user_id`: each account belongs to a user. Login authenticates from `users`; the dashboard and balance enquiry then find that user's account.
- `accounts._id` → `transactions.sender_account_id` and `transactions.receiver_account_id`: transfers refer to the sender and recipient accounts. Transaction pages populate these references to display account numbers and account-holder names.
- `transactions.transaction_id` → `dfalogs.transaction_id`: DFA history is linked by the transaction's string ID, not by MongoDB `_id`.
- `users._id` → `auditlogs.user_id`: audit events optionally reference a user. The app writes these records during registration, login, and transfers.

## Insert through Atlas Data Explorer

1. Open the correct Atlas project and cluster. Confirm its database name matches the database portion of `MONGODB_URI` in `backend/.env`.
2. Open **Database → Data Explorer** and select that database.
3. Create the lowercase collection `users` if it does not exist. Choose **Add Data → Insert Document**, switch to JSON view if needed, and insert the user document. Omit `_id` to let MongoDB generate it.
4. Copy the inserted user's `_id`. Insert the related document into `accounts`, using that exact value as the BSON ObjectId in `user_id`.
5. Do not add a transaction just to make the dashboard non-empty. Use the app's transfer flow after both accounts exist and are active. If importing a real historical transaction, first copy the actual sender and receiver account `_id` values, then insert it into `transactions` with its real date, amount, and outcome.
6. Sign in with the inserted email and the plaintext password whose bcrypt hash you stored. Use a customer record for customer pages; `ADMIN` is required for the admin page and network monitor.

## Compatibility checklist

- Email is unique, lowercase, and matches the password hash.
- `password_hash` is a bcrypt hash, not plaintext.
- `accounts.user_id` exactly matches the user's BSON `_id`.
- There is one linked account per user, with a unique uppercase `account_number`.
- `balance` is numeric and nonnegative; `currency` is `INR` for the current UI; status is `ACTIVE` if the account should transfer funds.
- A transfer's receiver account exists, is `ACTIVE`, and has a different `_id` from the sender.
- Manual records include BSON timestamps, especially `created_at`.
- No account or transaction records need to be inserted just for empty states; the app displays empty states when Atlas returns no matching records.
