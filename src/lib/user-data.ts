import "server-only";
import { prisma } from "./db";
import { getSession } from "./auth";
import { computeStats, equityCurve, dailyPnlMap } from "./stats";

/**
 * Read all the data needed to render the dashboard for the current user.
 * Returns null when not signed in — callers fall back to the marketing/demo view.
 */
export async function getDashboardData() {
  const session = await getSession();
  if (!session) return null;

  const [trades, accounts, user] = await Promise.all([
    prisma.trade.findMany({
      where: { userId: session.userId, status: { not: "OPEN" } },
      orderBy: { closedAt: "desc" },
    }),
    prisma.tradingAccount.findMany({
      where: { userId: session.userId },
      orderBy: { createdAt: "asc" },
    }),
    prisma.user.findUniqueOrThrow({ where: { id: session.userId } }),
  ]);

  const stats = computeStats(trades);
  const equity = equityCurve(trades);
  const calendar = dailyPnlMap(trades);

  return { user, trades, accounts, stats, equity, calendar };
}

export async function getUserTrades(limit = 100) {
  const session = await getSession();
  if (!session) return null;
  return prisma.trade.findMany({
    where: { userId: session.userId },
    orderBy: { closedAt: "desc" },
    take: limit,
  });
}
