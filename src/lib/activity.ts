import "server-only";
import { prisma } from "./db";
import { getSession } from "./auth";

/**
 * Social activity feed — derived entirely from REAL data, no mock rows.
 *
 * Privacy rules (strict):
 *  - Only activity from PUBLIC profiles the viewer FOLLOWS.
 *  - Trade P&L / R shown only when the author opted in (sharePnl).
 *  - We never surface private journals, private backtests, or hidden amounts.
 */

export type FeedItem = {
  id: string;
  kind: "TRADE" | "MILESTONE";
  at: Date;
  user: { handle: string; name: string; avatarUrl: string | null; verified: boolean };
  // trade
  symbol?: string;
  direction?: "LONG" | "SHORT";
  pnl?: number | null;
  rMultiple?: number | null;
  // milestone
  milestone?: string;
};

export async function getActivityFeed(limit = 25): Promise<{ items: FeedItem[]; followingCount: number }> {
  const session = await getSession();
  if (!session) return { items: [], followingCount: 0 };
  const me = session.userId;

  // Who do I follow that is PUBLIC?
  const follows = await prisma.follow.findMany({
    where: { followerId: me, following: { visibility: "PUBLIC" } },
    select: {
      following: {
        select: {
          id: true, handle: true, name: true, avatarUrl: true,
          sharePnl: true, shareHistory: true,
          _count: { select: { trades: true } },
          accounts: {
            where: { verified: true, platform: "MT5", lastSyncAt: { gte: new Date(Date.now() - 30 * 86_400_000) } },
            select: { id: true }, take: 1,
          },
        },
      },
    },
  });

  const authors = follows.map((f) => f.following);
  if (authors.length === 0) return { items: [], followingCount: 0 };

  const authorIds = authors.map((a) => a.id);
  const meta = new Map(authors.map((a) => [a.id, a]));

  // Recent closed trades from followed public users (respecting share flags).
  const trades = await prisma.trade.findMany({
    where: { userId: { in: authorIds }, status: { not: "OPEN" } },
    orderBy: { closedAt: "desc" },
    take: 60,
    select: { id: true, userId: true, symbol: true, direction: true, pnl: true, rMultiple: true, closedAt: true, createdAt: true },
  });

  const items: FeedItem[] = [];

  for (const t of trades) {
    const a = meta.get(t.userId);
    if (!a) continue;
    const canShowNumbers = a.sharePnl || a.shareHistory;
    items.push({
      id: `trade-${t.id}`,
      kind: "TRADE",
      at: t.closedAt ?? t.createdAt,
      user: { handle: a.handle, name: a.name, avatarUrl: a.avatarUrl, verified: a.accounts.length > 0 },
      symbol: t.symbol,
      direction: t.direction,
      pnl: canShowNumbers && a.sharePnl ? t.pnl : null,
      rMultiple: canShowNumbers ? t.rMultiple : null,
    });
  }

  // Milestones — round-number trade counts.
  for (const a of authors) {
    const c = a._count.trades;
    const milestone = [1000, 500, 250, 100, 50, 25, 10].find((m) => c >= m);
    if (milestone && (c === milestone || c === milestone + 0)) {
      items.push({
        id: `ms-${a.id}-${milestone}`,
        kind: "MILESTONE",
        at: new Date(),
        user: { handle: a.handle, name: a.name, avatarUrl: a.avatarUrl, verified: a.accounts.length > 0 },
        milestone: `reached ${milestone} recorded trades`,
      });
    }
  }

  items.sort((x, y) => y.at.getTime() - x.at.getTime());
  return { items: items.slice(0, limit), followingCount: authors.length };
}

/** Popular public traders to follow (not me, not already followed), by followers. */
export async function getSuggestedTraders(take = 6) {
  const session = await getSession();
  if (!session) return [];
  const me = session.userId;
  const followed = await prisma.follow.findMany({ where: { followerId: me }, select: { followingId: true } });
  const excluded = [me, ...followed.map((f) => f.followingId)];
  return prisma.user.findMany({
    where: { visibility: "PUBLIC", id: { notIn: excluded } },
    orderBy: [{ followers: { _count: "desc" } }, { createdAt: "desc" }],
    take,
    select: {
      id: true, handle: true, name: true, avatarUrl: true, title: true,
      _count: { select: { followers: true, trades: true } },
      accounts: {
        where: { verified: true, platform: "MT5", lastSyncAt: { gte: new Date(Date.now() - 30 * 86_400_000) } },
        select: { id: true }, take: 1,
      },
    },
  });
}
