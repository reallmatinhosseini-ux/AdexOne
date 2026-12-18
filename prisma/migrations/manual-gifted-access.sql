-- Run this ONCE against the Neon production database.
-- Creates the GiftedAccess table + indexes used by the admin gift/trial system.
-- Safe to re-run (uses IF NOT EXISTS).

DO $$ BEGIN
  CREATE TYPE "GiftStatus" AS ENUM ('ACTIVE', 'EXPIRED', 'REVOKED');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

CREATE TABLE IF NOT EXISTS "GiftedAccess" (
  "id"           TEXT PRIMARY KEY,
  "userId"       TEXT NOT NULL,
  "grantedById"  TEXT,
  "tier"         "PlanTier" NOT NULL DEFAULT 'PRO',
  "durationDays" INTEGER NOT NULL,
  "startAt"      TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "expiresAt"    TIMESTAMP(3) NOT NULL,
  "status"       "GiftStatus" NOT NULL DEFAULT 'ACTIVE',
  "reason"       TEXT,
  "note"         TEXT,
  "revokedAt"    TIMESTAMP(3),
  "revokedById"  TEXT,
  "createdAt"    TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt"    TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

DO $$ BEGIN
  ALTER TABLE "GiftedAccess"
    ADD CONSTRAINT "GiftedAccess_userId_fkey"
    FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
  ALTER TABLE "GiftedAccess"
    ADD CONSTRAINT "GiftedAccess_grantedById_fkey"
    FOREIGN KEY ("grantedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN null; END $$;

CREATE INDEX IF NOT EXISTS "GiftedAccess_userId_status_idx"       ON "GiftedAccess" ("userId", "status");
CREATE INDEX IF NOT EXISTS "GiftedAccess_status_expiresAt_idx"    ON "GiftedAccess" ("status", "expiresAt");
