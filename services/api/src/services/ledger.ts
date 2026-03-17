import type { PoolConnection, ResultSetHeader, RowDataPacket } from "mysql2/promise";
import { ulid } from "ulid";

type WalletRow = RowDataPacket & {
  wallet_id: string;
  ledger_account_id: string;
  user_id: string;
  currency: "NGN" | "BTC" | "USDT";
  available_balance: number;
};

export async function fetchWalletWithLedger(
  connection: PoolConnection,
  lookup: { userId?: string; username?: string; currency: "NGN" | "BTC" | "USDT" }
) {
  const [rows] = await connection.query<WalletRow[]>(
    `
      SELECT
        wallets.id AS wallet_id,
        wallets.user_id,
        wallets.currency,
        wallets.available_balance,
        ledger_accounts.id AS ledger_account_id
      FROM wallets
      INNER JOIN ledger_accounts ON ledger_accounts.wallet_id = wallets.id
      INNER JOIN users ON users.id = wallets.user_id
      WHERE wallets.currency = ?
        AND (? IS NULL OR wallets.user_id = ?)
        AND (? IS NULL OR users.username = ?)
      LIMIT 1
      FOR UPDATE
    `,
    [
      lookup.currency,
      lookup.userId ?? null,
      lookup.userId ?? null,
      lookup.username ?? null,
      lookup.username ?? null
    ]
  );

  return rows[0] ?? null;
}

export async function postDoubleEntryTransfer(
  connection: PoolConnection,
  input: {
    senderWallet: WalletRow;
    recipientWallet: WalletRow;
    amount: number;
    currency: "NGN" | "BTC" | "USDT";
    createdBy: string;
    narration: string;
    idempotencyKey: string;
  }
) {
  const transactionId = ulid();
  const batchId = ulid();
  const reference = `NER-TXN-${transactionId}`;

  const [transactionResult] = await connection.execute<ResultSetHeader>(
    `
      INSERT INTO transactions (
        id,
        user_id,
        counterparty_user_id,
        transaction_type,
        channel,
        status,
        currency,
        amount,
        fee_amount,
        net_amount,
        external_reference,
        narration,
        metadata
      ) VALUES (?, ?, ?, 'INTERNAL_TRANSFER', 'APP', 'PROCESSING', ?, ?, 0, ?, ?, ?, JSON_OBJECT('flow', 'wallet_to_wallet'))
    `,
    [
      transactionId,
      input.senderWallet.user_id,
      input.recipientWallet.user_id,
      input.currency,
      input.amount,
      input.amount,
      reference,
      input.narration
    ]
  );

  if (transactionResult.affectedRows !== 1) {
    throw new Error("Failed to create transaction record");
  }

  await connection.execute(
    `
      INSERT INTO journal_batches (
        id,
        reference,
        idempotency_key,
        description,
        created_by
      ) VALUES (?, ?, ?, ?, ?)
    `,
    [batchId, reference, input.idempotencyKey, input.narration, input.createdBy]
  );

  await connection.query(
    `
      INSERT INTO journal_lines (
        batch_id,
        account_id,
        entry_type,
        amount,
        currency,
        narration
      ) VALUES
        (?, ?, 'DEBIT', ?, ?, ?),
        (?, ?, 'CREDIT', ?, ?, ?)
    `,
    [
      batchId,
      input.senderWallet.ledger_account_id,
      input.amount,
      input.currency,
      input.narration,
      batchId,
      input.recipientWallet.ledger_account_id,
      input.amount,
      input.currency,
      input.narration
    ]
  );

  await connection.execute(
    `
      UPDATE wallets
      SET available_balance = available_balance - ?
      WHERE id = ?
    `,
    [input.amount, input.senderWallet.wallet_id]
  );

  await connection.execute(
    `
      UPDATE wallets
      SET available_balance = available_balance + ?
      WHERE id = ?
    `,
    [input.amount, input.recipientWallet.wallet_id]
  );

  await connection.execute(
    `
      UPDATE transactions
      SET status = 'SUCCESS'
      WHERE id = ?
    `,
    [transactionId]
  );

  return {
    transactionId,
    reference
  };
}

