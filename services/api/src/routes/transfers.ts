import { Router } from "express";
import { ulid } from "ulid";
import { z } from "zod";
import { quoteConversion } from "../integrations/exchangeRates";
import { assessTransferRisk } from "../integrations/fraudEngine";
import { pool } from "../db/pool";
import { asyncHandler } from "../lib/asyncHandler";
import { fetchWalletWithLedger, postDoubleEntryTransfer } from "../services/ledger";

const internalTransferSchema = z.object({
  senderUserId: z.string().min(10),
  recipientUsername: z.string().min(3).max(32),
  currency: z.enum(["NGN", "BTC", "USDT"]),
  amount: z.number().positive(),
  narration: z.string().min(3).max(255)
});

const conversionQuoteSchema = z.object({
  userId: z.string().min(10),
  fromCurrency: z.enum(["NGN", "BTC", "USDT"]),
  toCurrency: z.enum(["NGN", "BTC", "USDT"]),
  amountIn: z.number().positive()
});

export const transfersRouter = Router();

transfersRouter.post(
  "/transfers/internal",
  asyncHandler(async (request, response) => {
    const payload = internalTransferSchema.parse(request.body);
    const connection = await pool.getConnection();

    try {
      await connection.beginTransaction();

      const senderWallet = await fetchWalletWithLedger(connection, {
        userId: payload.senderUserId,
        currency: payload.currency
      });

      const recipientWallet = await fetchWalletWithLedger(connection, {
        username: payload.recipientUsername,
        currency: payload.currency
      });

      if (!senderWallet) {
        response.status(404).json({ message: "Sender wallet not found" });
        return;
      }

      if (!recipientWallet) {
        response.status(404).json({ message: "Recipient wallet not found" });
        return;
      }

      if (senderWallet.user_id === recipientWallet.user_id) {
        response.status(400).json({ message: "Self-transfer is not allowed" });
        return;
      }

      if (senderWallet.available_balance < payload.amount) {
        response.status(409).json({ message: "Insufficient balance" });
        return;
      }

      const posting = await postDoubleEntryTransfer(connection, {
        senderWallet,
        recipientWallet,
        amount: payload.amount,
        currency: payload.currency,
        createdBy: payload.senderUserId,
        narration: payload.narration,
        idempotencyKey: request.header("Idempotency-Key") ?? ulid()
      });

      const risk = assessTransferRisk({
        currency: payload.currency,
        amount: payload.amount
      });

      if (risk.score >= 80) {
        await connection.execute(
          `
            INSERT INTO fraud_alerts (
              id,
              user_id,
              transaction_id,
              severity,
              signal_type,
              signal_payload,
              status
            ) VALUES (?, ?, ?, ?, ?, JSON_OBJECT('reason', ?, 'score', ?), 'OPEN')
          `,
          [
            ulid(),
            payload.senderUserId,
            posting.transactionId,
            risk.severity,
            "TRANSFER_RISK_THRESHOLD",
            risk.reason,
            risk.score
          ]
        );
      }

      await connection.commit();

      response.status(201).json({
        transactionId: posting.transactionId,
        reference: posting.reference,
        risk
      });
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  })
);

transfersRouter.post(
  "/conversions/quote",
  asyncHandler(async (request, response) => {
    const payload = conversionQuoteSchema.parse(request.body);

    if (payload.fromCurrency === payload.toCurrency) {
      response.status(400).json({ message: "Currencies must differ" });
      return;
    }

    const quote = quoteConversion(payload.fromCurrency, payload.toCurrency, payload.amountIn);
    const quoteId = ulid();

    await pool.execute(
      `
        INSERT INTO conversion_quotes (
          id,
          user_id,
          from_currency,
          to_currency,
          fx_rate,
          amount_in,
          amount_out,
          fee_amount,
          expires_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, DATE_ADD(NOW(3), INTERVAL 120 SECOND))
      `,
      [
        quoteId,
        payload.userId,
        payload.fromCurrency,
        payload.toCurrency,
        quote.fxRate,
        payload.amountIn,
        quote.amountOut,
        quote.feeAmount
      ]
    );

    response.status(201).json({
      quoteId,
      expiresInSeconds: 120,
      ...quote
    });
  })
);

