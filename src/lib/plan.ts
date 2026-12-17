import "server-only";
import { prisma } from "./db";
import type { PlanTier } from "@prisma/client";

/**
 * Plan gating. Call this from any feature that should be plan-restricted.
 * Returns the user's effective tier (defaults to STARTER when no active sub).
 */
export async function getUserTier(userId: string): Promise<PlanTier> {
  const sub = await prisma.subscription.findUnique({
    where: { userId },
    include: { plan: true },
  });
  if (!sub || sub.status !== "ACTIVE") return "STARTER";
  return sub.plan.tier;
}

const RANK: Record<PlanTier, number> = { STARTER: 0, PRO: 1, ELITE: 2 };

/** Throws if the user is below the required tier. */
export async function requireTier(userId: string, minimum: PlanTier) {
  const tier = await getUserTier(userId);
  if (RANK[tier] < RANK[minimum]) {
    throw new Error(`UPGRADE_REQUIRED:${minimum}`);
  }
  return tier;
}

/** Non-throwing check. */
export async function hasTier(userId: string, minimum: PlanTier) {
  const tier = await getUserTier(userId);
  return RANK[tier] >= RANK[minimum];
}

/** Account-limit helper — Starter: 1, Pro: 5, Elite: unlimited. */
export async function canConnectAnotherAccount(userId: string) {
  const [tier, count] = await Promise.all([
    getUserTier(userId),
    prisma.tradingAccount.count({ where: { userId } }),
  ]);
  const max = tier === "STARTER" ? 1 : tier === "PRO" ? 5 : Infinity;
  return count < max;
}
