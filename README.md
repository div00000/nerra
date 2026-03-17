# Nerra

Nerra is a Nigerian fintech super-app starter platform built as a monorepo:

- `apps/mobile`: Expo React Native mobile app for Android and iOS.
- `apps/admin`: Next.js admin and operations console with Tailwind CSS and Framer Motion.
- `services/api`: Express.js API with MySQL/XAMPP support and a double-entry ledger core.
- `database/mysql`: MySQL migration scripts and seed-ready relational schema.
- `docs`: architecture, API, deployment, and brand references.

## Quick Start

1. Copy `.env.example` to `.env` and update credentials.
2. Start MySQL in XAMPP.
3. Run `npm install` from the repository root.
4. Run `npm run db:migrate` to create the database schema.
5. Start the API with `npm run dev:api`.
6. Start the admin console with `npm run dev:admin`.
7. Start the mobile app with `npm run dev:mobile`.

## Build Commands

- API: `npm --workspace services/api run build`
- Admin: `npm --workspace apps/admin run build`
- Mobile JS bundle export: `npm --workspace apps/mobile run build`
- Android native build after prebuild: `npm --workspace apps/mobile run android`
- iOS native build on macOS after prebuild: `npm --workspace apps/mobile run ios`

## MySQL via XAMPP

The migration helper script defaults to the XAMPP MySQL client path:

- `C:\xampp\mysql\bin\mysql.exe`

If your installation differs, pass `-MysqlCliPath` to the migration script or update the environment variable.

