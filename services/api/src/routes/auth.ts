import { Router } from "express";
import type { PoolConnection } from "mysql2/promise";
import { ulid } from "ulid";
import { z } from "zod";
import { paymentGateway } from "../integrations/paymentGateway";
import { pool } from "../db/pool";
import { asyncHandler } from "../lib/asyncHandler";
import { hashPassword } from "../lib/passwords";

const registerSchema = z.object({
  email: z.string().email(),
  phone: z.string().min(10).max(20),
  username: z.string().min(3).max(32).regex(/^[a-z0-9_]+$/),
  fullName: z.string().min(3).max(120),
  password: z.string().min(10).max(128)
});

const walletTemplates = [
  { currency: "NGN", walletType: "FIAT", accountType: "LIABILITY" },
  { currency: "BTC", walletType: "CRYPTO", accountType: "LIABILITY" },
  { currency: "USDT", walletType: "CRYPTO", accountType: "LIABILITY" }
] as const;

async function createWallets(connection: PoolConnection, userId: string, username: string) {
  for (const template of walletTemplates) {
    const walletId = ulid();
    const ledgerAccountId = ulid();

    await connection.execute(
      `
        INSERT INTO wallets (
          id,
          user_id,
          currency,
          wallet_type,
          available_balance,
          pending_balance,
          status
        ) VALUES (?, ?, ?, ?, 0, 0, 'ACTIVE')
      `,
      [walletId, userId, template.currency, template.walletType]
    );

    await connection.execute(
      `
        INSERT INTO ledger_accounts (
          id,
          wallet_id,
          owner_type,
          owner_id,
          account_code,
          account_name,
          account_type,
          normal_side,
          currency
        ) VALUES (?, ?, 'WALLET', ?, ?, ?, ?, 'CREDIT', ?)
      `,
      [
        ledgerAccountId,
        walletId,
        userId,
        `${template.currency}-${username}-${walletId.slice(-6)}`.toUpperCase(),
        `${username} ${template.currency} customer wallet`,
        template.accountType,
        template.currency
      ]
    );
  }
}

export const authRouter = Router();

authRouter.post(
  "/auth/register",
  asyncHandler(async (request, response) => {
    const parsed = registerSchema.parse(request.body);
    const userId = ulid();
    const sessionId = ulid();
    const hashedPassword = hashPassword(parsed.password);
    const deviceHeader = request.headers["user-agent"];
    const deviceName = Array.isArray(deviceHeader) ? deviceHeader[0] : deviceHeader ?? "unknown";
    const connection = await pool.getConnection();

    try {
      await connection.beginTransaction();

      await connection.execute(
        `
          INSERT INTO users (
            id,
            email,
            phone,
            username,
            full_name,
            password_hash,
            status
          ) VALUES (?, ?, ?, ?, ?, ?, 'ACTIVE')
        `,
        [userId, parsed.email, parsed.phone, parsed.username, parsed.fullName, hashedPassword]
      );

      await connection.execute(
        `
          INSERT INTO username_payment_aliases (
            id,
            user_id,
            alias_value,
            status
          ) VALUES (?, ?, ?, 'ACTIVE')
        `,
        [ulid(), userId, parsed.username]
      );

      await createWallets(connection, userId, parsed.username);

      const virtualAccount = await paymentGateway.createVirtualAccount({
        userId,
        fullName: parsed.fullName
      });

      await connection.execute(
        `
          INSERT INTO virtual_bank_accounts (
            id,
            user_id,
            provider,
            provider_reference,
            bank_name,
            account_number,
            account_name,
            status
          ) VALUES (?, ?, ?, ?, ?, ?, ?, 'ACTIVE')
        `,
        [
          ulid(),
          userId,
          virtualAccount.provider,
          virtualAccount.providerReference,
          virtualAccount.bankName,
          virtualAccount.accountNumber,
          virtualAccount.accountName
        ]
      );

      await connection.execute(
        `
          INSERT INTO user_sessions (
            id,
            user_id,
            refresh_token_hash,
            device_name,
            ip_address,
            expires_at
          ) VALUES (?, ?, ?, ?, ?, DATE_ADD(NOW(3), INTERVAL 30 DAY))
        `,
        [sessionId, userId, hashPassword(`${sessionId}:${userId}`), deviceName, request.ip]
      );

      await connection.commit();

      response.status(201).json({
        userId,
        username: parsed.username,
        virtualAccount
      });
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  })
);


