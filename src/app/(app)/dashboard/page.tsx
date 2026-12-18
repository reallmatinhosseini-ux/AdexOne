import Link from "next/link";
import { TrendingUp, TrendingDown, Plus, Sparkles, Wallet, NotebookPen } from "lucide-react";
import { Card, CardHeader, Button } from "@/components/ui";
import { EquityChart } from "@/components/charts";
import { MotivationBanner, PrivacySetup } from "@/components/dashboard-header";
import { GiftBanner } from "@/components/gift-banner";
import { GoPublicPromo } from "@/components/go-public-promo";
import { ActivityFeed } from "@/components/activity-feed";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { computeStats, equityCurve } from "@/lib/stats";
import { formatCurrency, formatR, cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

function Stat({ label, value, hint, tone = "default" }: { label: string; value: string; hint?: string; tone?: "default" | "pos" | "neg" }) {
  return (
    <div className="rounded-[var(--radius-lg)] border border-border bg-panel px-4 py-4 sm:px-[18px] sm:py-[18px]">
      <div className="text-[11.5px] font-medium text-muted sm:text-[12px]">{label}</div>
      <div className={cn("display mt-1.5 text-[22px] font-bold leading-none sm:mt-2 sm:text-[26px]", tone === "pos" && "text-[var(--positive)]", tone === "neg" && "text-[var(--negative)]", tone === "default" && "text-text")}>
        {value}
      </div>
      {hint && <div className="mt-1.5 text-[11px] text-faint">{hint}</div>}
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
      <GoPublicPromo visibility={user.visibility} />
      <PrivacySetup />

      {isNew ? (
        <EmptyDashboard hasAccount={accountCount > 0} />
      ) : (
        <>
          {/* KPIs — 2-up on phone, 3-up tablet, 5-up desktop */}
          <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-5">
            <Stat label="Net P&L" value={formatCurrency(stats.netPnl)} hint={`${trades.length} trades`} tone={stats.netPnl >= 0 ? "pos" : "neg"} />
            <Stat label="Win rate" value={`${stats.winRate.toFixed(1)}%`} hint={`${stats.wins}W · ${stats.losses}L`} />
            <Stat label="Profit factor" value={stats.profitFactor === Infinity ? "∞" : stats.profitFactor.toFixed(2)} hint="Gross win ÷ loss" />
            <Stat label="Avg R" value={formatR(stats.avgR)} hint="Per-trade expectancy" />
            <Stat label="Expectancy" value={formatCurrency(stats.expectancy)} hint="Avg $ per trade" />
          </div>

          {/* Equity + session — stacks on phone/tablet, side-by-side on wide */}
          <div className="grid grid-cols-1 gap-4 sm:gap-5 xl:grid-cols-[1.9fr_1fr]">
            <Card className="overflow-hidden">
              <CardHeader title="Equity curve" subtitle="Your cumulative P&L" />
              <EquityChart data={equity} height={260} />
            </Card>

            <Card className="p-5">
              <CardHeader title="Session" className="px-0 pt-0" />
              <div className="mt-2 space-y-2.5">
                {[
                  ["Avg win", formatCurrency(stats.avgWin), "text-[var(--positive)]"],
                  ["Avg loss", formatCurrency(-stats.avgLoss), "text-[var(--negative)]"],
                  ["Best trade", formatCurrency(stats.bestTrade, { sign: true }), "text-text"],
                  ["Worst trade", formatCurrency(stats.worstTrade, { sign: true }), "text-text"],
                  ["Total R", formatR(stats.totalR), "text-text"],
                ].map(([k, v, c]) => (
                  <div key={k} className="flex items-center justify-between text-[13px]">
                    <span className="text-muted">{k}</span>
                    <span className={cn("tabular font-semibold", c)}>{v}</span>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          {/* Recent trades */}
          <Card>
            <CardHeader title="Recent trades" action={<Link href="/journal"><Button variant="ghost" size="sm">View all</Button></Link>} />
            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px] text-[13px]">
                <thead>
                  <tr className="border-y border-border text-[11px] uppercase tracking-wide text-faint">
                    <th className="px-4 py-2.5 text-left font-medium sm:px-5">Symbol</th>
                    <th className="px-3 py-2.5 text-left font-medium">Strategy</th>
                    <th className="px-3 py-2.5 text-right font-medium">R</th>
                    <th className="px-3 py-2.5 text-right font-medium">P&L</th>
                    <th className="px-4 py-2.5 text-right font-medium sm:px-5">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {recent.map((t) => (
                    <tr key={t.id} className="border-b border-border last:border-0">
                      <td className="px-4 py-3 sm:px-5">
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
                      <td className="px-4 py-3 text-right text-[12px] text-muted sm:px-5">{t.closedAt ? new Date(t.closedAt).toLocaleDateString("en-US", { month: "short", day: "numeric" }) : "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </>
      )}

      {/* Community feed — shows for everyone */}
      <ActivityFeed />
    </div>
  );
}

function EmptyDashboard({ hasAccount }: { hasAccount: boolean }) {
  return (
    <div className="grid gap-4">
      <Card className="p-8 text-center sm:p-10">
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-panel-3">
          <NotebookPen size={22} className="text-text" />
        </div>
        <h2 className="mt-5 text-[20px] font-medium tracking-tight text-text sm:text-[22px]">Welcome to Adex ONE</h2>
        <p className="mx-auto mt-2 max-w-md text-[13.5px] text-muted sm:text-[14px]">
          Your dashboard comes alive the moment you log your first trade — or connect MT5 to sync automatically.
        </p>
        <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link href="/journal?new=1" className="w-full sm:w-auto"><Button variant="primary" className="w-full gap-1.5 sm:w-auto"><Plus size={15} /> Log your first trade</Button></Link>
          <Link href="/accounts/mt5" className="w-full sm:w-auto"><Button variant="secondary" className="w-full gap-1.5 sm:w-auto"><Wallet size={15} /> Connect MT5</Button></Link>
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {[
          { icon: NotebookPen, title: "Journal", body: "Record each trade with levels, strategy, screenshots and notes.", href: "/journal" },
          { icon: Wallet, title: "Connect MT5", body: "Sync MetaTrader 5 automatically and earn a verified badge.", href: "/accounts/mt5" },
          { icon: Sparkles, title: "AI intelligence", body: "The more trades you log, the sharper the insights AI pulls from your history.", href: "/ai" },
        ].map((f) => (
          <Link key={f.title} href={f.href}>
            <Card className="h-full p-5 transition hover:border-border-strong">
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
