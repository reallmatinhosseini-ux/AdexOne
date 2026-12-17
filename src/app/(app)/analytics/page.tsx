"use client";

import { useMemo, useState } from "react";
import { Card, CardHeader, Segmented, Badge } from "@/components/ui";
import { StatCard, SectionTitle } from "@/components/shared";
import { PnlBars, Gauge, CompareArea, EquityChart } from "@/components/charts";
import { trades, stats, breakdownBy, equity, maxDrawdown } from "@/lib/mock-data";
import { formatCurrency, formatR, cn, compact } from "@/lib/utils";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export default function AnalyticsPage() {
  const [tab, setTab] = useState("strategy");

  const byStrategy = breakdownBy("strategy");
  const bySession = breakdownBy("session");
  const byAsset = breakdownBy("assetClass");

  const weekday = useMemo(() => {
    const m = new Map<number, number>();
    trades.forEach((t) => {
      const d = new Date(t.closedAt).getDay();
      m.set(d, (m.get(d) ?? 0) + t.pnl);
    });
    return [1, 2, 3, 4, 5].map((i) => ({ name: WEEKDAYS[i - 1], pnl: Math.round(m.get(i) ?? 0) }));
  }, []);

  const rDist = useMemo(() => {
    const buckets = [-3, -2, -1, 0, 1, 2, 3, 4];
    return buckets.map((b) => ({
      name: b >= 0 ? `+${b}R` : `${b}R`,
      pnl: trades.filter((t) => Math.floor(t.rMultiple) === b).length,
    }));
  }, []);

  const compare = useMemo(() => {
    return equity.filter((_, i) => i % 8 === 0).map((e, i) => ({
      date: new Date(e.date).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      you: +(((e.balance - 100000) / 100000) * 100).toFixed(1),
      avg: +(i * 1.6).toFixed(1),
    }));
  }, []);

  const current = tab === "strategy" ? byStrategy : tab === "session" ? bySession : byAsset;

  return (
    <div className="space-y-5">
      {/* Top KPIs */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Expectancy" value={formatCurrency(stats.expectancy)} hint="Avg $ per trade" delta={6.1} />
        <StatCard label="Profit factor" value={stats.profitFactor.toFixed(2)} deltaSuffix="" delta={0.2} hint="Gross win ÷ loss" />
        <StatCard label="Payoff ratio" value={(stats.avgWin / stats.avgLoss).toFixed(2)} deltaSuffix="" hint="Avg win ÷ avg loss" />
        <StatCard label="Max drawdown" value={`${maxDrawdown.toFixed(1)}%`} tone="negative" hint="Peak-to-trough" />
      </div>

      {/* Growth vs benchmark + win rate */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1.9fr_1fr]">
        <Card className="p-5">
          <CardHeader title="Cumulative return vs. community avg" subtitle="Percentage growth over time" className="px-0 pt-0" action={<div className="flex items-center gap-3 text-[11.5px]"><span className="flex items-center gap-1.5 text-text"><span className="h-2 w-2 rounded-full bg-[var(--chart-ink)]" />You</span><span className="flex items-center gap-1.5 text-muted"><span className="h-2 w-2 rounded-full" style={{ background: "var(--chart-ink-2)" }} />Avg</span></div>} />
          <CompareArea data={compare} height={260} />
        </Card>
        <Card className="p-5">
          <CardHeader title="Win / loss split" className="px-0 pt-0" />
          <Gauge value={stats.winRate} label="win rate" sub={`${stats.wins}W · ${stats.losses}L`} />
          <div className="mt-4 space-y-2.5">
            {[
              ["Winning trades", stats.wins, "var(--positive)"],
              ["Losing trades", stats.losses, "var(--negative)"],
              ["Breakeven", stats.breakeven, "var(--muted)"],
            ].map(([l, v, c]) => (
              <div key={l as string} className="flex items-center justify-between text-[13px]">
                <span className="flex items-center gap-2 text-muted"><span className="h-2 w-2 rounded-full" style={{ background: c as string }} />{l}</span>
                <span className="tabular font-semibold text-text">{v as number}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Breakdown tabs */}
      <Card className="p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-[15px] font-semibold tracking-tight text-text">Performance breakdown</h2>
          <Segmented
            options={[{ label: "By strategy", value: "strategy" }, { label: "By session", value: "session" }, { label: "By asset", value: "asset" }]}
            value={tab}
            onChange={setTab}
            size="sm"
          />
        </div>
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_1fr]">
          <div className="overflow-hidden">
            <table className="w-full text-[13px]">
              <thead>
                <tr className="border-b border-border text-[11px] uppercase tracking-wide text-faint">
                  <th className="py-2.5 text-left font-medium">Name</th>
                  <th className="py-2.5 text-right font-medium">Trades</th>
                  <th className="py-2.5 text-right font-medium">Win %</th>
                  <th className="py-2.5 text-right font-medium">P&L</th>
                </tr>
              </thead>
              <tbody>
                {current.map((r) => (
                  <tr key={r.name} className="border-b border-border last:border-0">
                    <td className="py-2.5 font-medium text-text">{r.name}</td>
                    <td className="tabular py-2.5 text-right text-muted">{r.trades}</td>
                    <td className="tabular py-2.5 text-right text-muted">{r.winRate.toFixed(0)}%</td>
                    <td className={cn("tabular py-2.5 text-right font-semibold", r.pnl >= 0 ? "text-[var(--positive)]" : "text-[var(--negative)]")}>{formatCurrency(r.pnl, { sign: true })}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div>
            <PnlBars data={current.map((r) => ({ name: r.name.length > 10 ? r.name.slice(0, 9) + "…" : r.name, pnl: r.pnl }))} height={260} />
          </div>
        </div>
      </Card>

      {/* Weekday + R distribution */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Card className="p-5">
          <CardHeader title="P&L by weekday" subtitle="Which days you perform best" className="px-0 pt-0" />
          <PnlBars data={weekday} height={240} />
        </Card>
        <Card className="p-5">
          <CardHeader title="R-multiple distribution" subtitle="Count of trades per R bucket" className="px-0 pt-0" />
          <PnlBars data={rDist.map((r) => ({ name: r.name, pnl: r.pnl }))} height={240} />
        </Card>
      </div>
    </div>
  );
}
