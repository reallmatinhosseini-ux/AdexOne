import { Card, CardHeader } from "@/components/ui";
import { EquityChart, PnlBars, Gauge } from "@/components/charts";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { computeStats, equityCurve } from "@/lib/stats";
import { formatCurrency, formatR, cn } from "@/lib/utils";
import Link from "next/link";
import { ChartNoAxesCombined } from "lucide-react";

export const dynamic = "force-dynamic";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default async function AnalyticsPage() {
  const user = await requireUser();

  const trades = await prisma.trade.findMany({
    where: { userId: user.id, status: { not: "OPEN" } },
    orderBy: { closedAt: "asc" },
  });

  if (trades.length === 0) {
    return (
      <div className="mx-auto max-w-3xl">
        <h1 className="text-[22px] font-semibold tracking-tight text-text">Analytics</h1>
        <p className="mt-1 text-[13px] text-muted">Deep performance breakdowns from your real history.</p>
        <Card className="mt-6 p-12 text-center">
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-panel-3">
            <ChartNoAxesCombined size={22} className="text-text" />
          </div>
          <h2 className="mt-5 text-[18px] font-semibold text-text">Nothing to analyze yet</h2>
          <p className="mx-auto mt-1.5 max-w-sm text-[13px] text-muted">
            Analytics unlock the moment you log your first closed trade. Everything you see here is calculated from your real P&L — no fake data.
          </p>
          <Link href="/journal" className="mt-6 inline-flex items-center gap-1.5 rounded-full bg-[var(--primary)] px-4 py-2 text-[13px] font-medium text-[var(--primary-fg)] hover:bg-[var(--primary-hover)]">
            Go to Journal →
          </Link>
        </Card>
      </div>
    );
  }

  const stats = computeStats(trades);
  const equity = equityCurve(trades);

  // By-group aggregations
  const by = <K extends keyof (typeof trades)[number]>(key: K) => {
    const map = new Map<string, { pnl: number; trades: number; wins: number }>();
    trades.forEach((t) => {
      const k = String(t[key] ?? "—");
      const cur = map.get(k) ?? { pnl: 0, trades: 0, wins: 0 };
      cur.pnl += t.pnl;
      cur.trades += 1;
      if (t.status === "WIN") cur.wins += 1;
      map.set(k, cur);
    });
    return Array.from(map.entries())
      .map(([name, v]) => ({ name, ...v, winRate: (v.wins / v.trades) * 100 }))
      .sort((a, b) => b.pnl - a.pnl);
  };

  const strategyBreakdown = by("strategy").filter((x) => x.name !== "—");
  const sessionBreakdown = by("session").filter((x) => x.name !== "—");
  const assetBreakdown = by("assetClass");

  // By weekday
  const weekday = Array.from({ length: 7 }, (_, i) => ({ name: WEEKDAYS[i], pnl: 0 }));
  trades.forEach((t) => {
    const d = t.closedAt ?? t.openedAt;
    if (!d) return;
    weekday[new Date(d).getDay()].pnl += t.pnl;
  });

  // R distribution
  const buckets = [-3, -2, -1, 0, 1, 2, 3, 4, 5];
  const rDist = buckets.map((b) => ({
    name: b >= 0 ? `+${b}R` : `${b}R`,
    pnl: trades.filter((t) => Math.floor(t.rMultiple) === b).length,
  }));

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-[22px] font-semibold tracking-tight text-text">Analytics</h1>
        <p className="mt-1 text-[13px] text-muted">Deep performance breakdowns from your {trades.length} closed trades.</p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          ["Expectancy", formatCurrency(stats.expectancy), "Per-trade avg"],
          ["Profit factor", stats.profitFactor === Infinity ? "∞" : stats.profitFactor.toFixed(2), "Gross win ÷ loss"],
          ["Payoff ratio", stats.avgLoss > 0 ? (stats.avgWin / stats.avgLoss).toFixed(2) : "—", "Avg win ÷ avg loss"],
          ["Total R", formatR(stats.totalR), `${trades.length} trades`],
        ].map(([l, v, h]) => (
          <Card key={l} className="px-4 py-4">
            <div className="text-[12px] text-muted">{l}</div>
            <div className="display mt-2 text-[22px] font-bold text-text">{v}</div>
            <div className="mt-1 text-[11px] text-faint">{h}</div>
          </Card>
        ))}
      </div>

      {/* Equity + win rate */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1.9fr_1fr]">
        <Card className="p-5">
          <CardHeader title="Equity curve" subtitle="Cumulative P&L over time" className="px-0 pt-0" />
          <EquityChart data={equity} height={260} />
        </Card>
        <Card className="p-5">
          <CardHeader title="Win / loss split" className="px-0 pt-0" />
          <Gauge value={stats.winRate} label="win rate" sub={`${stats.wins}W · ${stats.losses}L · ${stats.breakeven}BE`} />
        </Card>
      </div>

      {/* Breakdowns */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {[
          { title: "By strategy", rows: strategyBreakdown },
          { title: "By session", rows: sessionBreakdown },
          { title: "By asset class", rows: assetBreakdown },
          { title: "By weekday", rows: weekday.map((w) => ({ name: w.name, pnl: w.pnl, trades: 0, wins: 0, winRate: 0 })) },
        ].map((block) => (
          <Card key={block.title} className="p-5">
            <CardHeader title={block.title} className="px-0 pt-0" />
            <div className="overflow-x-auto">
              <table className="w-full text-[13px]">
                <tbody>
                  {block.rows.length === 0 ? (
                    <tr><td className="py-6 text-center text-muted">No data</td></tr>
                  ) : block.rows.map((r) => (
                    <tr key={r.name} className="border-b border-border last:border-0">
                      <td className="py-2.5 font-medium text-text">{r.name}</td>
                      {("trades" in r && (r as { trades: number }).trades > 0) && (
                        <td className="tabular py-2.5 pr-3 text-right text-muted">{(r as { trades: number }).trades}t</td>
                      )}
                      <td className={cn("tabular py-2.5 text-right font-semibold", r.pnl >= 0 ? "text-[var(--positive)]" : "text-[var(--negative)]")}>
                        {formatCurrency(r.pnl, { sign: true })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        ))}
      </div>

      {/* R distribution */}
      <Card className="p-5">
        <CardHeader title="R-multiple distribution" subtitle="How your trades cluster by R" className="px-0 pt-0" />
        <PnlBars data={rDist} height={220} />
      </Card>
    </div>
  );
}
