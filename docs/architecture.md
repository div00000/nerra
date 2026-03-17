# Nerra System Architecture

## Product Shape

Nerra is designed as a hybrid Nigerian neo-bank and crypto super-app with:

- consumer mobile app for retail users,
- admin and operations console for customer support, treasury, compliance, and fraud teams,
- API platform for wallet, ledger, transfer, conversion, escrow, and notification workflows,
- relational MySQL data core running on XAMPP during local development,
- external integrations for payment rails, virtual accounts, crypto custody, messaging, and KYC providers.

## High-Level Services

1. Authentication Service
2. Wallet Service
3. Ledger Accounting Service
4. Transaction Engine
5. Payment Gateway Integration Service
6. Crypto Wallet Service
7. Virtual Bank Account Service
8. Username Payment Service
9. QR Payment Service
10. Escrow Service
11. Notification Service
12. Fraud Monitoring System
13. Admin Control Panel
14. Nerra Liquidity Vault / Infinite Liquidity System

## Deployment Topology

```mermaid
flowchart LR
    Mobile["Expo Mobile App"] --> API["Express API Gateway"]
    Admin["Next.js Admin Console"] --> API
    API --> Auth["Authentication Module"]
    API --> Wallets["Wallet + Ledger Module"]
    API --> Txn["Transaction Engine"]
    API --> Escrow["Escrow Module"]
    API --> Vault["Liquidity Vault Module"]
    API --> Fraud["Fraud Monitoring"]
    API --> Notify["Notification Module"]
    API --> MySQL["MySQL / InnoDB (XAMPP local, managed MySQL in prod)"]
    API --> PayRail["Bank / Payment Gateway"]
    API --> Crypto["Crypto Custody / RPC Provider"]
    API --> Webhooks["Webhook Ingress"]
```

## Service Responsibilities

### Authentication Service

- user registration, hashed credentials, sessions, and device tracking,
- step-up authentication for high-risk transactions,
- KYC tier enforcement and account state transitions.

### Wallet Service

- one wallet per user per currency,
- lock-aware balance updates using SQL transactions and `FOR UPDATE`,
- visible balances sourced from wallet state and auditable through the ledger.

### Ledger Accounting Service

- immutable journal batches and journal lines,
- double-entry postings only,
- balance-affecting operations wrapped in ACID transactions,
- bank-grade audit trail with idempotency keys and references.

### Transaction Engine

- orchestrates deposit, withdrawal, internal transfers, crypto sends, and conversions,
- creates transaction records, validates balances, posts journal entries, and emits notifications,
- owns state transitions from `PENDING` to terminal statuses.

### Payment Gateway Integration Service

- creates virtual accounts,
- resolves and verifies beneficiary bank accounts,
- initiates outbound bank transfers,
- processes webhook status updates.

### Crypto Wallet Service

- creates on-chain deposit addresses,
- submits withdrawals through provider-managed custody,
- tracks confirmations and transaction hashes,
- exposes buy, sell, and conversion rails.

### Escrow Service

- creates buyer-seller escrow contracts,
- holds funds until release conditions are satisfied,
- supports dispute and refund paths.

### Liquidity Vault

- stores treasury and hot-wallet balances,
- provides rebalancing thresholds,
- acts as the internal liquidity source for conversions and instant settlement.

## Core Data Principles

- InnoDB only for ACID guarantees.
- Monetary columns use `DECIMAL`, never floating point.
- All write paths use explicit SQL transactions.
- External calls are isolated from balance mutation commits through stateful orchestration.
- Every user wallet has a corresponding liability ledger account.
- Settlement and vault balances live as platform asset accounts.

## Recommended Production Evolution

- Keep the local repository as a modular monorepo.
- Start with a modular monolith for the API while traffic is low.
- Extract services into separate deployables only when scaling pressure is real.
- Move MySQL from XAMPP local development to managed MySQL in staging and production.
- Add Redis for idempotency caches, job queues, OTPs, and rate limiting.
- Add object storage for compliance artifacts and signed statements.

