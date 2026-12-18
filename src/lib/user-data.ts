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

/**
 * Public profile data for /u/[handle]. Honors per-user `visibility` and the
 * fine-grained share flags. Returns null when the profile is PRIVATE and the
 * viewer isn't the owner. Shared trade details are filtered down to the
 * fields the owner has opted to expose.
 */
export async function getPublicProfile(handle: string) {
  const viewer = (await getSession())?.user ?? null;
  const target = await prisma.user.findUnique({
    where: { handle },
    include: {
      _count: { select: { followers: true, following: true, trades: true } },
    },
  });
  if (!target) return null;
  const isOwner = viewer?.id === target.id;
  if (target.visibility === "PRIVATE" && !isOwner) {
    return { target, isOwner: false, locked: true as const, counts: target._count };
  }

  const [closedTrades, followsMe] = await Promise.all([
    prisma.trade.findMany({
      where: { userId: target.id, status: { not: "OPEN" } },
      orderBy: { closedAt: "desc" },
      take: 50,
    }),
    viewer
      ? prisma.follow.findUnique({
          where: { followerId_followingId: { followerId: viewer.id, followingId: target.id } },
        })
      : null,
  ]);

  const stats = computeStats(closedTrades);
  const equity = equityCurve(closedTrades);

  // Open positions (shown only if the owner allows history sharing or is viewing self).
  const openPositions = (target.shareHistory || isOwner)
    ? await prisma.trade.findMany({
        where: { userId: target.id, status: "OPEN" },
        orderBy: { openedAt: "desc" },
        take: 20,
      })
    : [];

  // Per-field redaction based on privacy flags (owner always sees everything).
  const redactTrade = (t: typeof closedTrades[number]) => ({
    id: t.id,
    symbol: t.symbol,
    assetClass: t.assetClass,
    direction: t.direction,
    status: t.status,
    openedAt: t.openedAt,
    closedAt: t.closedAt,
    strategy: t.strategy,
    session: t.session,
    tags: t.tags,
    pnl: target.sharePnl || isOwner ? t.pnl : null,
    rMultiple: target.sharePnl || isOwner ? t.rMultiple : null,
    entry: target.shareHistory || isOwner ? t.entry : null,
    exit: target.shareHistory || isOwner ? t.exit : null,
    size: target.shareHistory || isOwner ? t.size : null,
  });

  return {
    target,
    viewer,
    isOwner,
    locked: false as const,
    isFollowing: !!followsMe,
    stats: {
      winRate: target.shareWinRate || isOwner ? stats.winRate : null,
      return: target.shareReturn || isOwner ? stats.netPnl : null,
      totalPnl: target.sharePnl || isOwner ? stats.netPnl : null,
      totalTrades: stats.totalTrades,
      profitFactor: target.shareWinRate || isOwner ? stats.profitFactor : null,
    },
    equity: target.shareReturn || isOwner ? equity : [],
    trades: (target.shareHistory || target.sharePnl || isOwner) ? closedTrades.slice(0, 25).map(redactTrade) : [],
    openPositions: openPositions.map(redactTrade),
    counts: target._count,
  };
}

/** List followers / following for a handle. Public only. */
export async function getFollowList(handle: string, kind: "followers" | "following") {
  const user = await prisma.user.findUnique({ where: { handle }, select: { id: true, visibility: true } });
  if (!user) return null;
  const viewer = (await getSession())?.user ?? null;
  const isOwner = viewer?.id === user.id;
  if (user.visibility === "PRIVATE" && !isOwner) return { locked: true as const, list: [] };

  if (kind === "followers") {
    const rows = await prisma.follow.findMany({
      where: { followingId: user.id },
      include: {
        follower: {
          select: {
            id: true, handle: true, name: true, avatarUrl: true, country: true, title: true,
            _count: { select: { followers: true, trades: true } },
          },
        },
      },
      orderBy: { createdAt: "desc" },
      take: 200,
    });
    return { locked: false as const, list: rows.map((r) => r.follower) };
  }
  const rows = await prisma.follow.findMany({
    where: { followerId: user.id },
    include: {
      following: {
        select: {
          id: true, handle: true, name: true, avatarUrl: true, country: true, title: true,
          _count: { select: { followers: true, trades: true } },
        },
      },
    },
    orderBy: { createdAt: "desc" },
    take: 200,
  });
  return { locked: false as const, list: rows.map((r) => r.following) };
}

/**
 * Active gift (if any) for the current user. Fail-soft: returns null on any
 * DB error (e.g. GiftedAccess table not migrated yet) so the dashboard still
 * renders.
 */
export async function getMyActiveGift() {
  try {
    const session = await getSession();
    if (!session) return null;
    const now = new Date();
    const gift = await prisma.giftedAccess.findFirst({
      where: { userId: session.userId, status: "ACTIVE", expiresAt: { gt: now } },
      include: { grantedBy: { select: { name: true, handle: true } } },
      orderBy: { expiresAt: "desc" },
    });
    if (!gift) return null;
    const msLeft = gift.expiresAt.getTime() - now.getTime();
    return {
      ...gift,
      daysLeft: Math.max(0, Math.ceil(msLeft / 86_400_000)),
    };
  } catch {
    return null;
  }
}

/** Full gift history for the current user (for Settings). Fail-soft. */
export async function getMyGiftHistory() {
  try {
    const session = await getSession();
    if (!session) return [];
    return await prisma.giftedAccess.findMany({
      where: { userId: session.userId },
      include: { grantedBy: { select: { name: true, handle: true } } },
      orderBy: { createdAt: "desc" },
      take: 50,
    });
  } catch {
    return [];
  }
}
