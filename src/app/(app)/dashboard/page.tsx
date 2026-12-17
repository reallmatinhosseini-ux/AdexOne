"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import {
  ArrowUpRight, Sparkles, TrendingUp, TrendingDown, Activity, Wallet,
  ChevronRight, Target, Flame, Clock,
} from "lucide-react";
import { Card, CardHeader, Badge, Segmented, Button, Delta } from "@/components/ui";
import { StatCard, Verified, TradingCalendar } from "@/components/shared";
import { EquityChart, Gauge, MiniArea } from "@/components/charts";
import { Reveal, Stagger, StaggerItem, AnimatedNumber } from "@/components/motion";
import { MotivationBanner, PrivacySetup } from "@/components/dashboard-header";
import {
  stats, equity, calendar, trades, aiInsights, breakdownBy, maxDrawdown,
  kpiSparks, markets,
} from "@/lib/mock-data";
import { formatCurrency, formatR, cn } from "@/lib/utils";

const RANGES = [
  { label: "1M", value: "1m" as const },
  { label: "3M", value: "3m" as const },
  { label: "6M", value: "6m" as const },
  { label: "1Y", value: "1y" as const },
  { label: "All", value: "all" as const },
];

export default function DashboardPage() {
  const [range, setRange] = useState<(typeof RANGES)[number]["value"]>("all");

  const eqData = useMemo(() => {
    const map = { "1m": 22, "3m": 60, "6m": 110, "1y": equity.length, all: equity.length } as const;
    return equity.slice(-map[range]);
  }, [range]);

  const sessionPerf = breakdownBy("session").slice(0, 4);
  const recent = trades.slice(0, 5);
  const start = eqData[0]?.balance ?? 100000;
  const end = eqData[eqData.length - 1]?.balance ?? 100000;
  const peak = Math.max(...eqData.map((e) => e.balance));
  const bestDay = Math.max(...trades.map((t) => t.pnl));
  const rangePnl = end - start;
  const rangePct = (rangePnl / start) * 100;

  return (
    <div className="space-y-5">
      <MotivationBanner />
      <PrivacySetup />

      {/* KPI row with sparklines */}
      <Stagger className="grid grid-cols-2 gap-4 lg:grid-cols-4 xl:grid-cols-5">
        <StaggerItem><StatCard label="Net P&L" numeric={stats.netPnl} format={(n) => formatCurrency(n)} delta={12.4} icon={<Activity size={14} />} hint="All accounts" spark={kpiSparks.netPnl} /></StaggerItem>
        <StaggerItem><StatCard label="Win rate" numeric={stats.winRate} format={(n) => `${n.toFixed(1)}%`} delta={2.1} hint={`${stats.wins}W · ${stats.losses}L`} spark={kpiSparks.winRate} /></StaggerItem>
        <StaggerItem><StatCard label="Profit factor" numeric={stats.profitFactor} format={(n) => n.toFixed(2)} delta={0.3} deltaSuffix="" hint="Gross win ÷ loss" spark={kpiSparks.profitFactor} /></StaggerItem>
        <StaggerItem><StatCard label="Avg R" numeric={stats.avgR} format={(n) => `${n > 0 ? "+" : ""}${n.toFixed(2)}R`} delta={-4.2} hint="Expectancy" spark={kpiSparks.avgR} /></StaggerItem>
        <StaggerItem className="col-span-2 lg:col-span-1"><StatCard label="Max drawdown" numeric={maxDrawdown} format={(n) => `${n.toFixed(1)}%`} tone="negative" hint="Peak-to-trough" spark={kpiSparks.drawdown} /></StaggerItem>
      </Stagger>

      {/* Hero equity + right column */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1.95fr_1fr]">
        <Card className="relative overflow-hidden">
          <div className="aura h-[300px] w-[60%]" style={{ background: "var(--text)", opacity: 0.03, top: -120, right: 0 }} />
          <div className="relative flex flex-wrap items-start justify-between gap-3 px-5 pt-[18px]">
            <div>
              <div className="flex items-center gap-2 text-[12.5px] font-medium text-muted">
                Portfolio equity <Verified size={13} />
                <span className="ml-1 flex items-center gap-1 text-[11px] text-faint"><span className="live-dot h-1.5 w-1.5 rounded-full bg-[var(--positive)]" /> Live</span>
              </div>
              <div className="mt-1.5 flex items-baseline gap-2.5">
                <span className="display text-[34px] font-bold leading-none text-text"><AnimatedNumber value={end} format={(n) => formatCurrency(n)} /></span>
                <Delta value={rangePct} />
              </div>
              <div className="tabular mt-1 text-[12.5px] text-muted">
                <span className={cn(rangePnl >= 0 ? "text-[var(--positive)]" : "text-[var(--negative)]")}>{formatCurrency(rangePnl, { sign: true })}</span> this period
              </div>
            </div>
            <Segmented options={RANGES} value={range} onChange={setRange} size="sm" />
          </div>
          <div className="relative mt-1"><EquityChart data={eqData} height={288} /></div>
          {/* Inner stats footer */}
          <div className="relative grid grid-cols-4 divide-x divide-border border-t border-border">
            {[
              ["Starting", formatCurrency(start, { decimals: 0 })],
              ["Peak equity", formatCurrency(peak, { decimals: 0 })],
              ["Best day", formatCurrency(bestDay, { sign: true, decimals: 0 })],
              ["Trades", stats.totalTrades.toString()],
            ].map(([k, v]) => (
              <div key={k} className="px-5 py-3">
                <div className="text-[11px] text-muted">{k}</div>
                <div className="tabular mt-0.5 text-[14px] font-semibold text-text">{v}</div>
              </div>
            ))}
          </div>
        </Card>

        {/* Right column: score + sessions */}
        <div className="flex flex-col gap-4">
          <Card className="p-5">
            <CardHeader title="Performance score" subtitle="Last 148 trades" className="px-0 pt-0" />
            <Gauge value={stats.winRate} label="win rate" sub={`${stats.wins}W · ${stats.losses}L`} />
            <div className="mt-3 grid grid-cols-2 gap-3 border-t border-border pt-3">
              <div>
                <div className="text-[11px] text-muted">Avg win</div>
                <div className="tabular text-[15px] font-semibold text-[var(--positive)]">{formatCurrency(stats.avgWin)}</div>
              </div>
              <div>
                <div className="text-[11px] text-muted">Avg loss</div>
                <div className="tabular text-[15px] font-semibold text-[var(--negative)]">{formatCurrency(-stats.avgLoss)}</div>
              </div>
            </div>
          </Card>

          <Card className="flex-1 p-5">
            <CardHeader title="By session" subtitle="Net P&L" className="px-0 pt-0" />
            <div className="space-y-3">
              {sessionPerf.map((s) => {
                const max = Math.max(...sessionPerf.map((x) => Math.abs(x.pnl)));
                return (
                  <div key={s.name}>
                    <div className="mb-1 flex items-center justify-between text-[12.5px]">
                      <span className="font-medium text-text">{s.name}</span>
                      <span className={cn("tabular font-semibold", s.pnl >= 0 ? "text-[var(--positive)]" : "text-[var(--negative)]")}>{formatCurrency(s.pnl, { sign: true })}</span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-panel-3">
                      <div className="h-full rounded-full" style={{ width: `${(Math.abs(s.pnl) / max) * 100}%`, background: s.pnl >= 0 ? "var(--positive)" : "var(--negative)" }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>
      </div>

      {/* Calendar + AI */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1.95fr_1fr]">
        <TradingCalendar calendar={calendar} />
        <Card className="flex flex-col p-5">
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="grid h-7 w-7 place-items-center rounded-lg bg-panel-3"><Sparkles size={15} className="text-text" /></div>
              <h2 className="text-[15px] font-semibold tracking-tight text-text">AI Insights</h2>
            </div>
            <Link href="/ai" className="text-[12.5px] font-medium text-muted hover:text-text">View all</Link>
          </div>
          <div className="space-y-2.5">
            {aiInsights.slice(0, 3).map((ins) => (
              <Link key={ins.id} href="/ai" className="block rounded-[var(--radius-md)] border border-border bg-panel-2 p-3 transition hover:border-border-strong">
                <div className="flex items-start gap-2.5">
                  <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full" style={{ background: ins.tone === "positive" ? "var(--positive)" : ins.tone === "negative" ? "var(--negative)" : ins.tone === "warning" ? "var(--warning)" : "var(--info)" }} />
                  <div className="min-w-0">
                    <div className="text-[13px] font-semibold text-text">{ins.title}</div>
                    <p className="mt-0.5 line-clamp-2 text-[12px] leading-snug text-muted">{ins.body}</p>
                    <div className="mt-1.5 flex items-center gap-1 text-[11.5px] font-medium text-text">{ins.action} <ChevronRight size={12} /></div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
          <Button variant="secondary" className="mt-3 w-full gap-1.5"><Sparkles size={14} /> Generate weekly report</Button>
        </Card>
      </div>

      {/* Recent trades + Markets watchlist */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1.95fr_1fr]">
        <Card className="overflow-hidden">
          <CardHeader title="Recent trades" subtitle="Latest executions" action={<Link href="/journal"><Button variant="ghost" size="sm" className="gap-1">Journal <ChevronRight size={14} /></Button></Link>} />
          <div className="overflow-x-auto">
            <table className="w-full min-w-[620px] text-[13px]">
              <thead>
                <tr className="border-y border-border text-[11px] uppercase tracking-wide text-faint">
                  <th className="px-5 py-2.5 text-left font-medium">Symbol</th>
                  <th className="px-3 py-2.5 text-left font-medium">Strategy</th>
                  <th className="px-3 py-2.5 text-right font-medium">R</th>
                  <th className="px-3 py-2.5 text-right font-medium">P&L</th>
                  <th className="px-5 py-2.5 text-right font-medium">Date</th>
                </tr>
              </thead>
              <tbody>
                {recent.map((t) => (
                  <tr key={t.id} className="border-b border-border last:border-0 transition hover:bg-panel-2">
                    <td className="px-5 py-2.5">
                      <div className="flex items-center gap-2.5">
                        <span className={cn("grid h-7 w-7 place-items-center rounded-lg", t.direction === "long" ? "bg-[var(--positive-soft)] text-[var(--positive)]" : "bg-[var(--negative-soft)] text-[var(--negative)]")}>
                          {t.direction === "long" ? <TrendingUp size={13} /> : <TrendingDown size={13} />}
                        </span>
                        <span className="font-semibold text-text">{t.symbol}</span>
                      </div>
                    </td>
                    <td className="px-3 py-2.5 text-muted">{t.strategy}</td>
                    <td className={cn("tabular px-3 py-2.5 text-right font-semibold", t.rMultiple >= 0 ? "text-[var(--positive)]" : "text-[var(--negative)]")}>{formatR(t.rMultiple)}</td>
                    <td className={cn("tabular px-3 py-2.5 text-right font-semibold", t.pnl >= 0 ? "text-[var(--positive)]" : "text-[var(--negative)]")}>{formatCurrency(t.pnl, { sign: true })}</td>
                    <td className="px-5 py-2.5 text-right text-[12px] text-muted">{new Date(t.closedAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <Card className="p-5">
          <CardHeader title="Markets" subtitle="Your watchlist" className="px-0 pt-0" action={<Badge tone="neutral"><span className="live-dot mr-1 h-1.5 w-1.5 rounded-full bg-[var(--positive)]" />Live</Badge>} />
          <div className="space-y-1">
            {markets.map((m) => (
              <div key={m.symbol} className="flex items-center gap-3 rounded-[var(--radius-md)] px-2 py-2 transition hover:bg-panel-2">
                <div className="min-w-0 flex-1">
                  <div className="text-[13px] font-semibold text-text">{m.symbol}</div>
                  <div className="truncate text-[11px] text-faint">{m.name}</div>
                </div>
                <div className="h-8 w-16 shrink-0"><MiniArea data={m.series} tone="auto" height={30} /></div>
                <div className="w-20 shrink-0 text-right">
                  <div className="tabular text-[12.5px] font-semibold text-text">{m.price.toLocaleString()}</div>
                  <div className={cn("tabular text-[11.5px] font-medium", m.changePct >= 0 ? "text-[var(--positive)]" : "text-[var(--negative)]")}>{m.changePct >= 0 ? "+" : ""}{m.changePct}%</div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
