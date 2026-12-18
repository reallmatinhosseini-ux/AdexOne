import "server-only";
import { prisma } from "./db";
import { computeStats } from "./stats";

/**
 * A user is "verified" iff they have at least one TradingAccount that is
 *   - platform = MT5
 *   - verified = true  (set only when MT5_SYNC trades land successfully)
 *   - lastSyncAt within the last 30 days (freshness check)
 *
 * This is deliberately strict — hitting Connect is not enough; real sync'd
 * data must be flowing or recently have flowed.
 */
export async function isVerifiedTrader(userId: string): Promise<boolean> {
  try {
    const cutoff = new Date(Date.now() - 30 * 86_400_000);
    const row = await prisma.tradingAccount.findFirst({
      where: {
        userId, platform: "MT5", verified: true,
        lastSyncAt: { gte: cutoff },
      },
      select: { id: true },
    });
    return !!row;
  } catch { return false; }
}

/** Verified stats = trades with source == MT5_SYNC only. */
export async function verifiedStats(userId: string) {
  try {
    const trades = await prisma.trade.findMany({
      where: { userId, source: "MT5_SYNC", status: { not: "OPEN" } },
      select: { pnl: true, rMultiple: true, status: true },
    });
    return { count: trades.length, ...computeStats(trades as never) };
  } catch {
    return { count: 0, netPnl: 0, winRate: 0, profitFactor: 0, avgR: 0, totalTrades: 0 } as never;
  }
}

/** Manual (any non-MT5_SYNC) stats — what today's leaderboard uses. */
export async function manualStats(userId: string) {
  try {
    const trades = await prisma.trade.findMany({
      where: { userId, status: { not: "OPEN" }, source: { not: "MT5_SYNC" } },
      select: { pnl: true, rMultiple: true, status: true },
    });
    return { count: trades.length, ...computeStats(trades as never) };
  } catch {
    return { count: 0, netPnl: 0, winRate: 0, profitFactor: 0, avgR: 0, totalTrades: 0 } as never;
  }
}
