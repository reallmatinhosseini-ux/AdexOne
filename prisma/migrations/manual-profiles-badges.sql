-- Run ONCE in Neon SQL Editor. Idempotent. Premium profiles + admin badges.
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "coverUrl"      TEXT;
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "telegram"      TEXT;
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "instagram"     TEXT;
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "verifiedBadge" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "featured"      BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "badgeLabel"    TEXT;
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "badgeStyle"    TEXT;

-- New accounts become public by default going forward.
ALTER TABLE "User" ALTER COLUMN "visibility" SET DEFAULT 'PUBLIC';

-- Make all EXISTING profiles public too (per product decision).
UPDATE "User" SET "visibility" = 'PUBLIC' WHERE "visibility" = 'PRIVATE';
