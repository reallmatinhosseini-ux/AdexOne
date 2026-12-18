export type BtTrade = { pnl: number; rMultiple: number };

export function backtestStats(trades: BtTrade[]) {
  const total = trades.length;
  if (total === 0) {
    return { total: 0, wins: 0, losses: 0, winRate: 0, totalPnl: 0, avgR: 0, profitFactor: 0, expectancy: 0, bestR: 0, worstR: 0 };
  }
  const wins = trades.filter((t) => t.pnl > 0).length;
  const losses = trades.filter((t) => t.pnl < 0).length;
  const grossWin = trades.filter((t) => t.pnl > 0).reduce((s, t) => s + t.pnl, 0);
  const grossLoss = Math.abs(trades.filter((t) => t.pnl < 0).reduce((s, t) => s + t.pnl, 0));
  const totalPnl = trades.reduce((s, t) => s + t.pnl, 0);
  const avgR = trades.reduce((s, t) => s + t.rMultiple, 0) / total;
  const profitFactor = grossLoss === 0 ? (grossWin > 0 ? Infinity : 0) : grossWin / grossLoss;
  return {
    total, wins, losses,
    winRate: (wins / total) * 100,
    totalPnl, avgR, profitFactor,
    expectancy: totalPnl / total,
    bestR: Math.max(...trades.map((t) => t.rMultiple), 0),
    worstR: Math.min(...trades.map((t) => t.rMultiple), 0),
  };
}

export function equityCurve(trades: { pnl: number; takenAt: Date | string }[], start = 0) {
  const sorted = [...trades].sort((a, b) => new Date(a.takenAt).getTime() - new Date(b.takenAt).getTime());
  let eq = start;
  return sorted.map((t, i) => { eq += t.pnl; return { i, value: eq, at: new Date(t.takenAt) }; });
}
