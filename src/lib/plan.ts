import "server-only";
import { cache } from "react";
import { prisma } from "./db";
import type { PlanTier } from "@prisma/client";

const RANK: Record<PlanTier, number> = { STARTER: 0, PRO: 1, ELITE: 2 };

/**
 * Returns the user's EFFECTIVE tier. Takes the HIGHEST of:
 *   - active paid subscription
 *   - active unexpired admin gift
 * Falls back to STARTER.
 *
 * Billing records (Subscription / Invoice / Payment) are never touched by
 * gifts — a gifted user keeps whatever paid state they had independently.
 */
export const getUserTier = cache(async (userId: string): Promise<PlanTier> => {
  try {
    const [sub, gift] = await Promise.all([
      prisma.subscription.findUnique({ where: { userId }, include: { plan: true } }).catch(() => null),
      getActiveGift(userId),
    ]);
    let tier: PlanTier = "STARTER";
    if (sub && sub.status === "ACTIVE") tier = sub.plan.tier;
    if (gift && RANK[gift.tier] > RANK[tier]) tier = gift.tier;
    return tier;
  } catch {
    return "STARTER";
  }
});

/**
 * Return the active, non-expired gift for a user, if any.
 * Fail-soft: if the GiftedAccess table doesn't exist yet (pre-migration) or
 * any other DB error, treat as "no gift" so paid flow + the rest of the app
 * keep working.
 */
export async function getActiveGift(userId: string) {
  try {
    const now = new Date();
    const gift = await prisma.giftedAccess.findFirst({
      where: { userId, status: "ACTIVE", expiresAt: { gt: now } },
      orderBy: { expiresAt: "desc" },
    });
    return gift ?? null;
  } catch {
    return null;
  }
}

export async function requireTier(userId: string, minimum: PlanTier) {
  const tier = await getUserTier(userId);
  if (RANK[tier] < RANK[minimum]) throw new Error(`UPGRADE_REQUIRED:${minimum}`);
  return tier;
}

export async function hasTier(userId: string, minimum: PlanTier) {
  const tier = await getUserTier(userId);
  return RANK[tier] >= RANK[minimum];
}

export async function canConnectAnotherAccount(userId: string) {
  const [tier, count] = await Promise.all([
    getUserTier(userId),
    prisma.tradingAccount.count({ where: { userId } }),
  ]);
  const max = tier === "STARTER" ? 1 : tier === "PRO" ? 5 : Infinity;
  return count < max;
}
