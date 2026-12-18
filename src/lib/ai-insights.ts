import "server-only";
import type { Trade } from "@prisma/client";

/**
 * Generate per-user, data-grounded insights from the user's actual trades.
 * No fake data — if a pattern can't be detected (too few trades), skip it.
 * This is the deterministic rules-based layer. LLM calls can be layered on top later.
 */

export interface Insight {
  id: string;
  kind: "pattern" | "strength" | "risk" | "info";
  tone: "positive" | "negative" | "warning" | "info";
  title: string;
  body: string;
  action?: string;
  impact?: string;
}

export function generateInsights(trades: Trade[]): Insight[] {
  const closed = trades.filter((t) => t.status !== "OPEN");
  if (closed.length < 5) {
    return [
      {
        id: "need-more",
        kind: "info",
        tone: "info",
        title: "Log a few more trades to unlock insights",
        body: `You have ${closed.length} closed ${closed.length === 1 ? "trade" : "trades"}. Pattern detection needs at least 5. Keep logging — every trade sharpens your edge.`,
      },
    ];
  }

  const insights: Insight[] = [];
  const wins = closed.filter((t) => t.status === "WIN");
  const losses = closed.filter((t) => t.status === "LOSS");
  const winRate = (wins.length / closed.length) * 100;

  // --- Revenge-trading pattern: performance in the 60 min after a loss ---
  const sorted = [...closed].sort((a, b) => +new Date(a.closedAt ?? 0) - +new Date(b.closedAt ?? 0));
  const after: { win: number; loss: number } = { win: 0, loss: 0 };
  for (let i = 0; i < sorted.length - 1; i++) {
    const cur = sorted[i], nxt = sorted[i + 1];
    if (cur.status !== "LOSS" || !cur.closedAt || !nxt.closedAt) continue;
    const gapMin = (+new Date(nxt.closedAt) - +new Date(cur.closedAt)) / 60000;
    if (gapMin <= 60 && gapMin >= 0) {
      if (nxt.status === "WIN") after.win++;
      else if (nxt.status === "LOSS") after.loss++;
    }
  }
  const afterSample = after.win + after.loss;
  if (afterSample >= 5) {
    const afterWR = (after.win / afterSample) * 100;
    if (afterWR < winRate - 10) {
      insights.push({
        id: "revenge",
        kind: "risk",
        tone: "negative",
        title: "Revenge-trading pattern detected",
        body: `After a losing trade, your next-trade win rate drops to ${afterWR.toFixed(0)}% (vs ${winRate.toFixed(0)}% baseline) when you re-enter within 60 min. The data suggests waiting longer between trades after a loss.`,
        action: "Set a 30-minute cooldown rule",
        impact: `${afterSample} back-to-back trades analyzed`,
      });
    }
  }

  // --- Session edge ---
  const bySession = new Map<string, { trades: number; pnl: number; wins: number }>();
  closed.forEach((t) => {
    if (!t.session) return;
    const cur = bySession.get(t.session) ?? { trades: 0, pnl: 0, wins: 0 };
    cur.trades += 1; cur.pnl += t.pnl;
    if (t.status === "WIN") cur.wins += 1;
    bySession.set(t.session, cur);
  });
  if (bySession.size >= 2) {
    const sessions = Array.from(bySession.entries()).map(([k, v]) => ({ name: k, wr: (v.wins / v.trades) * 100, pnl: v.pnl, trades: v.trades }));
    const best = sessions.sort((a, b) => b.pnl - a.pnl)[0];
    const worst = sessions[sessions.length - 1];
    if (best.trades >= 3 && best.pnl > 0) {
      insights.push({
        id: "session-edge",
        kind: "strength",
        tone: "positive",
        title: `${best.name} session is your edge`,
        body: `Your ${best.name} trades show a ${best.wr.toFixed(0)}% win rate and ${best.pnl >= 0 ? "+" : ""}$${Math.round(best.pnl).toLocaleString()} net P&L across ${best.trades} trades — the strongest session in your journal.`,
        action: worst.pnl < 0 ? `Review ${worst.name} filters` : undefined,
      });
    }
  }

  // --- Risk-sizing drift (after losses, does size go up?) ---
  if (losses.length >= 3) {
    const normalRisk = closed.reduce((s, t) => s + (t.riskPct ?? 0), 0) / closed.length;
    const afterLossRisk = (() => {
      let s = 0, n = 0;
      for (let i = 0; i < sorted.length - 1; i++) {
        if (sorted[i].status === "LOSS" && sorted[i + 1].riskPct != null) {
          s += sorted[i + 1].riskPct ?? 0;
          n++;
        }
      }
      return n > 0 ? s / n : 0;
    })();
    if (normalRisk > 0 && afterLossRisk > normalRisk * 1.3) {
      insights.push({
        id: "risk-drift",
        kind: "risk",
        tone: "warning",
        title: "Position sizing drifts up on tilt",
        body: `Your average risk is ${normalRisk.toFixed(2)}%, but after a loss it jumps to ${afterLossRisk.toFixed(2)}% — the opposite of what your rules should do.`,
        action: "Lock a max-risk guardrail",
      });
    }
  }

  // --- Avg R quality ---
  const avgR = closed.reduce((s, t) => s + t.rMultiple, 0) / closed.length;
  if (avgR > 0.5) {
    insights.push({
      id: "r-strong",
      kind: "strength",
      tone: "positive",
      title: `Healthy +${avgR.toFixed(2)}R expectancy`,
      body: `Across ${closed.length} trades, your average R-multiple is +${avgR.toFixed(2)} — a strong signal that your win/loss asymmetry is working.`,
    });
  } else if (avgR < -0.2) {
    insights.push({
      id: "r-weak",
      kind: "risk",
      tone: "negative",
      title: "Negative expectancy over your sample",
      body: `Your average R-multiple is ${avgR.toFixed(2)} — losses are outweighing wins. Review which setups are dragging this number down.`,
      action: "Open Analytics → by strategy",
    });
  }

  if (insights.length === 0) {
    insights.push({
      id: "neutral",
      kind: "info",
      tone: "info",
      title: "No strong patterns yet",
      body: `Your ${closed.length} trades don't show a dominant pattern yet. Keep logging consistently — behavioral insights sharpen fast once you pass ~30 trades.`,
    });
  }

  return insights;
}
