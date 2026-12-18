import Link from "next/link";
import { TrendingUp, TrendingDown, Plus, Sparkles, Wallet, NotebookPen } from "lucide-react";
import { Card, CardHeader, Button, Badge } from "@/components/ui";
import { EquityChart } from "@/components/charts";
import { MotivationBanner, PrivacySetup } from "@/components/dashboard-header";
import { GiftBanner } from "@/components/gift-banner";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { computeStats, equityCurve } from "@/lib/stats";
import { formatCurrency, formatR, cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

function Stat({ label, value, hint, tone = "default" }: { label: string; value: string; hint?: string; tone?: "default" | "pos" | "neg" }) {
  return (
    <div className="rounded-[var(--radius-lg)] border border-border bg-panel px-[18px] py-[18px]">
      <div className="text-[12px] font-medium text-muted">{label}</div>
      <div className={cn("display mt-2 text-[26px] font-bold leading-none", tone === "pos" && "text-[var(--positive)]", tone === "neg" && "text-[var(--negative)]", tone === "default" && "text-text")}>
        {value}
      </div>
      {hint && <div className="mt-1.5 text-[11.5px] text-faint">{hint}</div>}
    </div>
  );
}

export default async function DashboardPage() {
  const user = await requireUser();

  const [trades, accountCount] = await Promise.all([
    prisma.trade.findMany({
      where: { userId: user.id, status: { not: "OPEN" } },
      orderBy: { closedAt: "desc" },
    }),
    prisma.tradingAccount.count({ where: { userId: user.id } }),
  ]);

  const recent = trades.slice(0, 6);
  const stats = computeStats(trades);
  const equity = equityCurve(trades);
  const isNew = trades.length === 0;

  return (
    <div className="space-y-5">
      <MotivationBanner firstName={user.name.split(" ")[0] ?? "there"} />
      <GiftBanner />
      <PrivacySetup />

      {isNew ? (
        <EmptyDashboard hasAccount={accountCount > 0} />
      ) : (
        <>
          {/* KPIs — real */}
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
            <Stat label="Net P&L" value={formatCurrency(stats.netPnl)} hint={`${trades.length} trades`} tone={stats.netPnl >= 0 ? "pos" : "neg"} />
            <Stat label="Win rate" value={`${stats.winRate.toFixed(1)}%`} hint={`${stats.wins}W · ${stats.losses}L · ${stats.breakeven}BE`} />
            <Stat label="Profit factor" value={stats.profitFactor === Infinity ? "∞" : stats.profitFactor.toFixed(2)} hint="Gross win ÷ loss" />
            <Stat label="Avg R" value={formatR(stats.avgR)} hint="Per-trade expectancy" />
            <Stat label="Expectancy" value={formatCurrency(stats.expectancy)} hint="Avg $ per trade" />
          </div>

          {/* Equity + sessions */}
          <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1.9fr_1fr]">
            <Card className="overflow-hidden">
              <CardHeader title="Equity curve" subtitle="Your cumulative P&L" />
              <EquityChart data={equity} height={300} />
            </Card>

            <Card className="p-5">
              <CardHeader title="Session" className="px-0 pt-0" />
              <div className="mt-2 space-y-2.5">
                <div className="flex items-center justify-between text-[13px]">
                  <span className="text-muted">Avg win</span>
                  <span className="tabular font-semibold text-[var(--positive)]">{formatCurrency(stats.avgWin)}</span>
                </div>
                <div className="flex items-center justify-between text-[13px]">
                  <span className="text-muted">Avg loss</span>
                  <span className="tabular font-semibold text-[var(--negative)]">{formatCurrency(-stats.avgLoss)}</span>
                </div>
                <div className="flex items-center justify-between text-[13px]">
                  <span className="text-muted">Best trade</span>
                  <span className="tabular font-semibold text-text">{formatCurrency(stats.bestTrade, { sign: true })}</span>
                </div>
                <div className="flex items-center justify-between text-[13px]">
                  <span className="text-muted">Worst trade</span>
                  <span className="tabular font-semibold text-text">{formatCurrency(stats.worstTrade, { sign: true })}</span>
                </div>
                <div className="flex items-center justify-between text-[13px]">
                  <span className="text-muted">Total R</span>
                  <span className="tabular font-semibold text-text">{formatR(stats.totalR)}</span>
                </div>
              </div>
            </Card>
          </div>

          {/* Recent trades */}
          <Card>
            <CardHeader title="Recent trades" action={<Link href="/journal"><Button variant="ghost" size="sm">View all</Button></Link>} />
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-[13px]">
                <thead>
                  <tr className="border-y border-border text-[11.5px] uppercase tracking-wide text-faint">
                    <th className="px-5 py-2.5 text-left font-medium">Symbol</th>
                    <th className="px-3 py-2.5 text-left font-medium">Strategy</th>
                    <th className="px-3 py-2.5 text-right font-medium">R</th>
                    <th className="px-3 py-2.5 text-right font-medium">P&L</th>
                    <th className="px-5 py-2.5 text-right font-medium">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {recent.map((t) => (
                    <tr key={t.id} className="border-b border-border last:border-0">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-2.5">
                          <span className={cn("grid h-7 w-7 place-items-center rounded-lg text-[11px]", t.direction === "LONG" ? "bg-[var(--positive-soft)] text-[var(--positive)]" : "bg-[var(--negative-soft)] text-[var(--negative)]")}>
                            {t.direction === "LONG" ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                          </span>
                          <span className="font-semibold text-text">{t.symbol}</span>
                        </div>
                      </td>
                      <td className="px-3 py-3 text-muted">{t.strategy ?? "—"}</td>
                      <td className={cn("tabular px-3 py-3 text-right font-semibold", t.rMultiple >= 0 ? "text-[var(--positive)]" : "text-[var(--negative)]")}>{formatR(t.rMultiple)}</td>
                      <td className={cn("tabular px-3 py-3 text-right font-semibold", t.pnl >= 0 ? "text-[var(--positive)]" : "text-[var(--negative)]")}>{formatCurrency(t.pnl, { sign: true })}</td>
                      <td className="px-5 py-3 text-right text-[12px] text-muted">{t.closedAt ? new Date(t.closedAt).toLocaleDateString("en-US", { month: "short", day: "numeric" }) : "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </>
      )}
    </div>
  );
}

function EmptyDashboard({ hasAccount }: { hasAccount: boolean }) {
  return (
    <div className="grid gap-4">
      <Card className="p-10 text-center">
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-panel-3">
          <NotebookPen size={22} className="text-text" />
        </div>
        <h2 className="mt-5 text-[22px] font-medium tracking-tight text-text">Welcome to Adex ONE</h2>
        <p className="mx-auto mt-2 max-w-md text-[14px] text-muted">
          Your dashboard will come alive the moment you log your first trade. Every chart, metric and insight below is calculated from your real history — nothing fake, nothing shared.
        </p>
        <div className="mt-6 flex items-center justify-center gap-3">
          <Link href="/journal?new=1"><Button variant="primary" className="gap-1.5"><Plus size={15} /> Log your first trade</Button></Link>
          {!hasAccount && (
            <Link href="/accounts"><Button variant="secondary" className="gap-1.5"><Wallet size={15} /> Connect broker</Button></Link>
          )}
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {[
          { icon: NotebookPen, title: "Journal", body: "Record each trade with levels, strategy, screenshots and notes.", href: "/journal" },
          { icon: Wallet, title: "Connect account", body: "Sync MetaTrader 4/5, cTrader or Binance to auto-import trades.", href: "/accounts" },
          { icon: Sparkles, title: "AI intelligence", body: "The more trades you log, the sharper the insights AI pulls from your history.", href: "/ai" },
        ].map((f) => (
          <Link key={f.title} href={f.href}>
            <Card className="p-5 transition hover:border-border-strong">
              <div className="grid h-9 w-9 place-items-center rounded-lg bg-panel-3"><f.icon size={16} className="text-text" /></div>
              <div className="mt-3 text-[14px] font-semibold text-text">{f.title}</div>
              <p className="mt-1 text-[12.5px] leading-snug text-muted">{f.body}</p>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
