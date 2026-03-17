# Nerra API Overview

Base URL: `http://localhost:4000/api/v1`

## Implemented Local Endpoints

### `GET /health`

Checks API and database readiness.

Response:

```json
{
  "status": "ok",
  "database": "up",
  "timestamp": "2026-03-17T10:00:00.000Z"
}
```

### `POST /auth/register`

Creates a new user and provisions default wallets and ledger accounts within one SQL transaction.

Request:

```json
{
  "email": "ada@example.com",
  "phone": "+2348012345678",
  "username": "ada",
  "fullName": "Ada Okafor",
  "password": "StrongPassword123!"
}
```

### `GET /wallets/:userId/summary`

Returns all wallets for a user and the linked ledger account metadata.

### `POST /transfers/internal`

Moves funds between two Nerra users in the same currency with double-entry journal posting.

Request:

```json
{
  "senderUserId": "01HXYZ...",
  "recipientUsername": "mide",
  "currency": "NGN",
  "amount": 1500,
  "narration": "Lunch reimbursement"
}
```

### `POST /conversions/quote`

Returns an indicative quote for NGN/BTC/USDT conversions using a deterministic local pricing adapter.

## Planned Production Endpoints

- `POST /auth/login`
- `POST /auth/refresh`
- `POST /deposits/bank/webhook`
- `POST /withdrawals/bank`
- `POST /bank-accounts/verify`
- `POST /virtual-accounts/assign`
- `POST /crypto/addresses`
- `POST /crypto/withdrawals`
- `POST /escrow`
- `POST /escrow/:id/release`
- `POST /payments/qr/resolve`
- `GET /admin/fraud-alerts`

## Idempotency

All financial write endpoints should accept an `Idempotency-Key` header in production and persist it to `journal_batches.idempotency_key`.

