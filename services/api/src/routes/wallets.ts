import { Router } from "express";
import type { RowDataPacket } from "mysql2/promise";
import { pool } from "../db/pool";
import { asyncHandler } from "../lib/asyncHandler";

type WalletSummaryRow = RowDataPacket & {
  walletId: string;
  currency: "NGN" | "BTC" | "USDT";
  walletType: "FIAT" | "CRYPTO";
  availableBalance: number;
  pendingBalance: number;
  status: "ACTIVE" | "FROZEN" | "CLOSED";
  ledgerAccountCode: string;
};

export const walletsRouter = Router();

walletsRouter.get(
  "/wallets/:userId/summary",
  asyncHandler(async (request, response) => {
    const [wallets] = await pool.query<WalletSummaryRow[]>(
      `
        SELECT
          wallets.id AS walletId,
          wallets.currency AS currency,
          wallets.wallet_type AS walletType,
          wallets.available_balance AS availableBalance,
          wallets.pending_balance AS pendingBalance,
          wallets.status AS status,
          ledger_accounts.account_code AS ledgerAccountCode
        FROM wallets
        INNER JOIN ledger_accounts ON ledger_accounts.wallet_id = wallets.id
        WHERE wallets.user_id = ?
        ORDER BY wallets.currency
      `,
      [request.params.userId]
    );

    response.json({
      userId: request.params.userId,
      wallets
    });
  })
);

