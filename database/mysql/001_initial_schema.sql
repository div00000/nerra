CREATE DATABASE IF NOT EXISTS nerra
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE nerra;

CREATE TABLE IF NOT EXISTS users (
  id CHAR(26) NOT NULL,
  email VARCHAR(191) NOT NULL,
  phone VARCHAR(20) NOT NULL,
  username VARCHAR(32) NOT NULL,
  full_name VARCHAR(120) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  kyc_tier TINYINT UNSIGNED NOT NULL DEFAULT 1,
  status ENUM('PENDING', 'ACTIVE', 'SUSPENDED', 'CLOSED') NOT NULL DEFAULT 'PENDING',
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uq_users_email (email),
  UNIQUE KEY uq_users_phone (phone),
  UNIQUE KEY uq_users_username (username)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS user_sessions (
  id CHAR(26) NOT NULL,
  user_id CHAR(26) NOT NULL,
  refresh_token_hash VARCHAR(255) NOT NULL,
  device_name VARCHAR(120) NULL,
  ip_address VARCHAR(64) NULL,
  expires_at DATETIME(3) NOT NULL,
  revoked_at DATETIME(3) NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  KEY idx_sessions_user (user_id),
  CONSTRAINT fk_sessions_user FOREIGN KEY (user_id) REFERENCES users (id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS wallets (
  id CHAR(26) NOT NULL,
  user_id CHAR(26) NOT NULL,
  currency ENUM('NGN', 'BTC', 'USDT') NOT NULL,
  wallet_type ENUM('FIAT', 'CRYPTO') NOT NULL,
  available_balance DECIMAL(24, 8) NOT NULL DEFAULT 0.00000000,
  pending_balance DECIMAL(24, 8) NOT NULL DEFAULT 0.00000000,
  status ENUM('ACTIVE', 'FROZEN', 'CLOSED') NOT NULL DEFAULT 'ACTIVE',
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uq_wallet_user_currency (user_id, currency),
  KEY idx_wallets_status_currency (status, currency),
  CONSTRAINT fk_wallets_user FOREIGN KEY (user_id) REFERENCES users (id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS ledger_accounts (
  id CHAR(26) NOT NULL,
  wallet_id CHAR(26) NULL,
  owner_type ENUM('PLATFORM', 'USER', 'WALLET', 'ESCROW', 'VAULT', 'SETTLEMENT') NOT NULL,
  owner_id CHAR(26) NULL,
  account_code VARCHAR(32) NOT NULL,
  account_name VARCHAR(120) NOT NULL,
  account_type ENUM('ASSET', 'LIABILITY', 'EQUITY', 'REVENUE', 'EXPENSE') NOT NULL,
  normal_side ENUM('DEBIT', 'CREDIT') NOT NULL,
  currency ENUM('NGN', 'BTC', 'USDT') NOT NULL,
  status ENUM('ACTIVE', 'INACTIVE') NOT NULL DEFAULT 'ACTIVE',
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uq_ledger_account_code (account_code),
  UNIQUE KEY uq_ledger_wallet (wallet_id),
  KEY idx_ledger_owner (owner_type, owner_id, currency),
  CONSTRAINT fk_ledger_wallet FOREIGN KEY (wallet_id) REFERENCES wallets (id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS journal_batches (
  id CHAR(26) NOT NULL,
  reference VARCHAR(64) NOT NULL,
  idempotency_key VARCHAR(64) NOT NULL,
  description VARCHAR(255) NOT NULL,
  status ENUM('POSTED', 'REVERSED') NOT NULL DEFAULT 'POSTED',
  created_by CHAR(26) NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uq_journal_reference (reference),
  UNIQUE KEY uq_journal_idempotency (idempotency_key),
  KEY idx_journal_created_at (created_at)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS journal_lines (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  batch_id CHAR(26) NOT NULL,
  account_id CHAR(26) NOT NULL,
  entry_type ENUM('DEBIT', 'CREDIT') NOT NULL,
  amount DECIMAL(24, 8) NOT NULL,
  currency ENUM('NGN', 'BTC', 'USDT') NOT NULL,
  narration VARCHAR(255) NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  KEY idx_journal_lines_batch (batch_id),
  KEY idx_journal_lines_account (account_id),
  KEY idx_journal_lines_currency (currency),
  CONSTRAINT fk_journal_lines_batch FOREIGN KEY (batch_id) REFERENCES journal_batches (id),
  CONSTRAINT fk_journal_lines_account FOREIGN KEY (account_id) REFERENCES ledger_accounts (id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS transactions (
  id CHAR(26) NOT NULL,
  user_id CHAR(26) NOT NULL,
  counterparty_user_id CHAR(26) NULL,
  transaction_type ENUM('DEPOSIT', 'WITHDRAWAL', 'BANK_TRANSFER', 'BANK_INFLOW', 'INTERNAL_TRANSFER', 'CRYPTO_SEND', 'CRYPTO_RECEIVE', 'BUY_CRYPTO', 'SELL_CRYPTO', 'CONVERSION', 'ESCROW_FUND', 'ESCROW_RELEASE') NOT NULL,
  channel ENUM('APP', 'BANK', 'CRYPTO', 'ESCROW', 'ADMIN', 'VAULT') NOT NULL,
  status ENUM('PENDING', 'PROCESSING', 'SUCCESS', 'FAILED', 'REVERSED') NOT NULL DEFAULT 'PENDING',
  currency ENUM('NGN', 'BTC', 'USDT') NOT NULL,
  amount DECIMAL(24, 8) NOT NULL,
  fee_amount DECIMAL(24, 8) NOT NULL DEFAULT 0.00000000,
  net_amount DECIMAL(24, 8) NOT NULL,
  external_reference VARCHAR(64) NULL,
  narration VARCHAR(255) NULL,
  metadata JSON NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uq_transactions_external_reference (external_reference),
  KEY idx_transactions_user_created (user_id, created_at),
  KEY idx_transactions_status_type (status, transaction_type),
  CONSTRAINT fk_transactions_user FOREIGN KEY (user_id) REFERENCES users (id),
  CONSTRAINT fk_transactions_counterparty FOREIGN KEY (counterparty_user_id) REFERENCES users (id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS bank_accounts (
  id CHAR(26) NOT NULL,
  user_id CHAR(26) NOT NULL,
  bank_name VARCHAR(120) NOT NULL,
  bank_code VARCHAR(16) NOT NULL,
  account_number VARCHAR(20) NOT NULL,
  account_name VARCHAR(120) NOT NULL,
  is_verified TINYINT(1) NOT NULL DEFAULT 0,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uq_bank_account_unique (user_id, bank_code, account_number),
  KEY idx_bank_accounts_user (user_id),
  CONSTRAINT fk_bank_accounts_user FOREIGN KEY (user_id) REFERENCES users (id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS virtual_bank_accounts (
  id CHAR(26) NOT NULL,
  user_id CHAR(26) NOT NULL,
  provider VARCHAR(64) NOT NULL,
  provider_reference VARCHAR(64) NOT NULL,
  bank_name VARCHAR(120) NOT NULL,
  account_number VARCHAR(20) NOT NULL,
  account_name VARCHAR(120) NOT NULL,
  status ENUM('ACTIVE', 'SUSPENDED', 'CLOSED') NOT NULL DEFAULT 'ACTIVE',
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uq_virtual_provider_reference (provider_reference),
  UNIQUE KEY uq_virtual_account_number (account_number),
  KEY idx_virtual_accounts_user (user_id),
  CONSTRAINT fk_virtual_accounts_user FOREIGN KEY (user_id) REFERENCES users (id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS username_payment_aliases (
  id CHAR(26) NOT NULL,
  user_id CHAR(26) NOT NULL,
  alias_value VARCHAR(32) NOT NULL,
  status ENUM('ACTIVE', 'DISABLED') NOT NULL DEFAULT 'ACTIVE',
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uq_username_payment_alias (alias_value),
  CONSTRAINT fk_alias_user FOREIGN KEY (user_id) REFERENCES users (id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS qr_payment_codes (
  id CHAR(26) NOT NULL,
  user_id CHAR(26) NOT NULL,
  alias_id CHAR(26) NULL,
  qr_payload TEXT NOT NULL,
  expires_at DATETIME(3) NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  KEY idx_qr_codes_user (user_id),
  CONSTRAINT fk_qr_codes_user FOREIGN KEY (user_id) REFERENCES users (id),
  CONSTRAINT fk_qr_codes_alias FOREIGN KEY (alias_id) REFERENCES username_payment_aliases (id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS crypto_wallets (
  id CHAR(26) NOT NULL,
  wallet_id CHAR(26) NOT NULL,
  network VARCHAR(32) NOT NULL,
  asset_symbol VARCHAR(16) NOT NULL,
  address VARCHAR(255) NOT NULL,
  custody_model ENUM('MPC', 'PROVIDER_MANAGED', 'SELF_CUSTODY', 'OMNIBUS') NOT NULL DEFAULT 'PROVIDER_MANAGED',
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uq_crypto_address (network, address),
  KEY idx_crypto_wallets_wallet (wallet_id),
  CONSTRAINT fk_crypto_wallets_wallet FOREIGN KEY (wallet_id) REFERENCES wallets (id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS crypto_transfers (
  id CHAR(26) NOT NULL,
  transaction_id CHAR(26) NOT NULL,
  network VARCHAR(32) NOT NULL,
  tx_hash VARCHAR(128) NULL,
  from_address VARCHAR(255) NULL,
  to_address VARCHAR(255) NOT NULL,
  blockchain_status ENUM('QUEUED', 'SUBMITTED', 'CONFIRMED', 'FAILED') NOT NULL DEFAULT 'QUEUED',
  confirmations INT UNSIGNED NOT NULL DEFAULT 0,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uq_crypto_transfer_transaction (transaction_id),
  UNIQUE KEY uq_crypto_transfer_hash (tx_hash),
  CONSTRAINT fk_crypto_transfers_transaction FOREIGN KEY (transaction_id) REFERENCES transactions (id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS conversion_quotes (
  id CHAR(26) NOT NULL,
  user_id CHAR(26) NOT NULL,
  from_currency ENUM('NGN', 'BTC', 'USDT') NOT NULL,
  to_currency ENUM('NGN', 'BTC', 'USDT') NOT NULL,
  fx_rate DECIMAL(24, 8) NOT NULL,
  amount_in DECIMAL(24, 8) NOT NULL,
  amount_out DECIMAL(24, 8) NOT NULL,
  fee_amount DECIMAL(24, 8) NOT NULL DEFAULT 0.00000000,
  expires_at DATETIME(3) NOT NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  KEY idx_conversion_quotes_user (user_id, created_at),
  CONSTRAINT fk_conversion_quotes_user FOREIGN KEY (user_id) REFERENCES users (id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS conversions (
  id CHAR(26) NOT NULL,
  transaction_id CHAR(26) NOT NULL,
  quote_id CHAR(26) NOT NULL,
  settlement_status ENUM('PENDING', 'SETTLED', 'FAILED') NOT NULL DEFAULT 'PENDING',
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uq_conversions_transaction (transaction_id),
  KEY idx_conversions_quote (quote_id),
  CONSTRAINT fk_conversions_transaction FOREIGN KEY (transaction_id) REFERENCES transactions (id),
  CONSTRAINT fk_conversions_quote FOREIGN KEY (quote_id) REFERENCES conversion_quotes (id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS escrow_accounts (
  id CHAR(26) NOT NULL,
  buyer_user_id CHAR(26) NOT NULL,
  seller_user_id CHAR(26) NOT NULL,
  currency ENUM('NGN', 'BTC', 'USDT') NOT NULL,
  amount DECIMAL(24, 8) NOT NULL,
  status ENUM('PENDING', 'FUNDED', 'RELEASED', 'DISPUTED', 'REFUNDED') NOT NULL DEFAULT 'PENDING',
  milestone_reference VARCHAR(64) NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  KEY idx_escrow_buyer (buyer_user_id),
  KEY idx_escrow_seller (seller_user_id),
  KEY idx_escrow_status (status),
  CONSTRAINT fk_escrow_buyer FOREIGN KEY (buyer_user_id) REFERENCES users (id),
  CONSTRAINT fk_escrow_seller FOREIGN KEY (seller_user_id) REFERENCES users (id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS liquidity_vaults (
  id CHAR(26) NOT NULL,
  currency ENUM('NGN', 'BTC', 'USDT') NOT NULL,
  vault_type ENUM('HOT', 'WARM', 'COLD', 'TREASURY') NOT NULL,
  balance DECIMAL(24, 8) NOT NULL DEFAULT 0.00000000,
  rebalance_threshold DECIMAL(24, 8) NOT NULL DEFAULT 0.00000000,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uq_vault_currency_type (currency, vault_type)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS liquidity_movements (
  id CHAR(26) NOT NULL,
  vault_id CHAR(26) NOT NULL,
  movement_type ENUM('FUNDING', 'REBALANCE', 'SETTLEMENT', 'LIQUIDATION') NOT NULL,
  amount DECIMAL(24, 8) NOT NULL,
  reference VARCHAR(64) NOT NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uq_liquidity_reference (reference),
  KEY idx_liquidity_vault (vault_id),
  CONSTRAINT fk_liquidity_vault FOREIGN KEY (vault_id) REFERENCES liquidity_vaults (id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS fraud_alerts (
  id CHAR(26) NOT NULL,
  user_id CHAR(26) NULL,
  transaction_id CHAR(26) NULL,
  severity ENUM('LOW', 'MEDIUM', 'HIGH', 'CRITICAL') NOT NULL,
  signal_type VARCHAR(64) NOT NULL,
  signal_payload JSON NOT NULL,
  status ENUM('OPEN', 'REVIEWING', 'RESOLVED', 'FALSE_POSITIVE') NOT NULL DEFAULT 'OPEN',
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  KEY idx_fraud_user_status (user_id, status),
  KEY idx_fraud_transaction (transaction_id),
  CONSTRAINT fk_fraud_user FOREIGN KEY (user_id) REFERENCES users (id),
  CONSTRAINT fk_fraud_transaction FOREIGN KEY (transaction_id) REFERENCES transactions (id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS notifications (
  id CHAR(26) NOT NULL,
  user_id CHAR(26) NOT NULL,
  channel ENUM('EMAIL', 'SMS', 'PUSH', 'IN_APP', 'WEBHOOK') NOT NULL,
  template_key VARCHAR(64) NOT NULL,
  payload JSON NOT NULL,
  delivery_status ENUM('QUEUED', 'SENT', 'DELIVERED', 'FAILED') NOT NULL DEFAULT 'QUEUED',
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  delivered_at DATETIME(3) NULL,
  PRIMARY KEY (id),
  KEY idx_notifications_user_status (user_id, delivery_status),
  CONSTRAINT fk_notifications_user FOREIGN KEY (user_id) REFERENCES users (id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS webhook_events (
  id CHAR(26) NOT NULL,
  provider VARCHAR(64) NOT NULL,
  event_type VARCHAR(128) NOT NULL,
  signature VARCHAR(255) NULL,
  payload JSON NOT NULL,
  processed_at DATETIME(3) NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  KEY idx_webhook_provider_event (provider, event_type),
  KEY idx_webhook_processed (processed_at)
) ENGINE=InnoDB;

INSERT IGNORE INTO liquidity_vaults (id, currency, vault_type, balance, rebalance_threshold)
VALUES
  ('01NERHOTNGN000000000000000', 'NGN', 'HOT', 0.00000000, 1000000.00000000),
  ('01NERHOTUSDT00000000000000', 'USDT', 'HOT', 0.00000000, 1000.00000000),
  ('01NERHOTBTC000000000000000', 'BTC', 'HOT', 0.00000000, 0.05000000);

