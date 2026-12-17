import "server-only";
import { prisma } from "./db";
import { requireUser } from "./auth";
import type { Trade } from "@prisma/client";

/** Per-user KPIs — computed from real trades only. */
export async function getUserStats(userId?: string) {
  const uid = userId ?? (await requireUser()).id;
  const trades = await prisma.trade.findMany({
    where: { userId: uid, status: { not: "OPEN" } },
    orderBy: { closedAt: "asc" },
  });
  return { ...computeStats(trades), trades };
}

export function computeStats(list: Trade[]) {
  if (list.length === 0) {
    return {
      netPnl: 0, totalTrades: 0, winRate: 0, profitFactor: 0,
      avgR: 0, expectancy: 0, avgWin: 0, avgLoss: 0,
      bestTrade: 0, worstTrade: 0, totalR: 0,
      wins: 0, losses: 0, breakeven: 0,
      grossWin: 0, grossLoss: 0,
    };
  }
  const wins = list.filter((t) => t.status === "WIN");
  const losses = list.filter((t) => t.status === "LOSS");
  const grossWin = wins.reduce((s, t) => s + t.pnl, 0);
  const grossLoss = Math.abs(losses.reduce((s, t) => s + t.pnl, 0));
  const netPnl = list.reduce((s, t) => s + t.pnl, 0);
  const totalR = list.reduce((s, t) => s + t.rMultiple, 0);
  return {
    netPnl,
    totalTrades: list.length,
    winRate: (wins.length / list.length) * 100,
    profitFactor: grossLoss === 0 ? grossWin : grossWin / grossLoss,
    avgR: totalR / list.length,
    expectancy: netPnl / list.length,
    avgWin: wins.length ? grossWin / wins.length : 0,
    avgLoss: losses.length ? grossLoss / losses.length : 0,
    bestTrade: Math.max(...list.map((t) => t.pnl)),
    worstTrade: Math.min(...list.map((t) => t.pnl)),
    totalR,
    wins: wins.length,
    losses: losses.length,
    breakeven: list.filter((t) => t.status === "BREAKEVEN").length,
    grossWin,
    grossLoss,
  };
}

export function equityCurve(list: Trade[], start = 100000) {
  const ordered = [...list].sort((a, b) => +(a.closedAt ?? 0) - +(b.closedAt ?? 0));
  let bal = start, peak = start;
  const points: Array<{ date: string; balance: number; drawdown: number; pnl: number }> = [];
  for (const t of ordered) {
    bal += t.pnl;
    peak = Math.max(peak, bal);
    points.push({
      date: (t.closedAt ?? t.openedAt).toISOString().slice(0, 10),
      balance: Math.round(bal),
      drawdown: +(((bal - peak) / peak) * 100).toFixed(2),
      pnl: t.pnl,
    });
  }
  return points.length ? [{ date: points[0].date, balance: start, drawdown: 0, pnl: 0 }, ...points] : [];
}

export function dailyPnlMap(list: Trade[]) {
  const map = new Map<string, { pnl: number; trades: number }>();
  for (const t of list) {
    const d = (t.closedAt ?? t.openedAt).toISOString().slice(0, 10);
    const cur = map.get(d) ?? { pnl: 0, trades: 0 };
    cur.pnl += t.pnl;
    cur.trades += 1;
    map.set(d, cur);
  }
  return map;
}
