-- Run ONCE in Neon SQL Editor. Idempotent.
-- Adds: Backtesting tables, MT5 sync columns on TradingAccount and Trade.

/* ============ TradeSource enum + Trade columns ============ */
DO $$ BEGIN
  CREATE TYPE "TradeSource" AS ENUM ('MANUAL', 'MT5_IMPORT', 'MT5_SYNC', 'CTRADER_SYNC', 'BINANCE_SYNC');
EXCEPTION WHEN duplicate_object THEN null; END $$;

ALTER TABLE "Trade" ADD COLUMN IF NOT EXISTS "source"     "TradeSource" NOT NULL DEFAULT 'MANUAL';
ALTER TABLE "Trade" ADD COLUMN IF NOT EXISTS "externalId" TEXT;

CREATE INDEX IF NOT EXISTS "Trade_userId_source_idx" ON "Trade" ("userId", "source");
-- Dedupe key for the MT5 EA upsert path.
DO $$ BEGIN
  ALTER TABLE "Trade" ADD CONSTRAINT "Trade_accountId_externalId_key" UNIQUE ("accountId", "externalId");
EXCEPTION WHEN duplicate_object THEN null; EXCEPTION WHEN duplicate_table THEN null; END $$;

/* ============ TradingAccount sync fields ============ */
ALTER TABLE "TradingAccount" ADD COLUMN IF NOT EXISTS "server"      TEXT;
ALTER TABLE "TradingAccount" ADD COLUMN IF NOT EXISTS "syncToken"   TEXT;
ALTER TABLE "TradingAccount" ADD COLUMN IF NOT EXISTS "syncTokenAt" TIMESTAMP(3);

DO $$ BEGIN
  CREATE UNIQUE INDEX "TradingAccount_syncToken_key" ON "TradingAccount" ("syncToken");
EXCEPTION WHEN duplicate_table THEN null; END $$;

/* ============ Backtesting ============ */
DO $$ BEGIN
  CREATE TYPE "BacktestStatus" AS ENUM ('ACTIVE', 'PAUSED', 'ARCHIVED');
EXCEPTION WHEN duplicate_object THEN null; END $$;

CREATE TABLE IF NOT EXISTS "BacktestSession" (
  "id"              TEXT PRIMARY KEY,
  "userId"          TEXT NOT NULL,
  "name"            TEXT NOT NULL,
  "strategy"        TEXT,
  "market"          TEXT,
  "startingBalance" DOUBLE PRECISION NOT NULL DEFAULT 10000,
  "challengeStart"  TIMESTAMP(3),
  "challengeDays"   INTEGER,
  "status"          "BacktestStatus" NOT NULL DEFAULT 'ACTIVE',
  "notes"           TEXT,
  "createdAt"       TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt"       TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
DO $$ BEGIN
  ALTER TABLE "BacktestSession"
    ADD CONSTRAINT "BacktestSession_userId_fkey"
    FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN null; END $$;
CREATE INDEX IF NOT EXISTS "BacktestSession_userId_status_idx" ON "BacktestSession" ("userId", "status");

CREATE TABLE IF NOT EXISTS "BacktestTrade" (
  "id"         TEXT PRIMARY KEY,
  "sessionId"  TEXT NOT NULL,
  "symbol"     TEXT NOT NULL,
  "direction"  "TradeDirection" NOT NULL,
  "entry"      DOUBLE PRECISION NOT NULL,
  "exit"       DOUBLE PRECISION NOT NULL,
  "size"       DOUBLE PRECISION NOT NULL DEFAULT 1,
  "rMultiple"  DOUBLE PRECISION NOT NULL DEFAULT 0,
  "pnl"        DOUBLE PRECISION NOT NULL DEFAULT 0,
  "takenAt"    TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "setup"      TEXT,
  "note"       TEXT,
  "createdAt"  TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
DO $$ BEGIN
  ALTER TABLE "BacktestTrade"
    ADD CONSTRAINT "BacktestTrade_sessionId_fkey"
    FOREIGN KEY ("sessionId") REFERENCES "BacktestSession"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN null; END $$;
CREATE INDEX IF NOT EXISTS "BacktestTrade_sessionId_takenAt_idx" ON "BacktestTrade" ("sessionId", "takenAt");
