import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, TrendingUp, TrendingDown, Snowflake } from "lucide-react";
import { Card, Badge, Button, CardHeader } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { EquityChart } from "@/components/charts";
import { backtestStats, equityCurve } from "@/lib/backtest-stats";
import { formatCurrency, formatPercent, formatR, cn } from "@/lib/utils";
import { AddTradeForm } from "./add-trade-form";
import { SessionActions } from "./session-actions";

export const dynamic = "force-dynamic";

export default async function BacktestSessionPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;

  let session;
  try {
    session = await prisma.backtestSession.findFirst({
      where: { id, userId: user.id },
      include: { trades: { orderBy: { takenAt: "asc" } } },
    });
  } catch {
    notFound();
  }
  if (!session) notFound();

  const stats = backtestStats(session.trades);
  const curve = equityCurve(session.trades, session.startingBalance).map((p) => ({ date: p.at.toISOString(), balance: p.value }));

  const end = session.challengeDays && session.challengeStart
    ? new Date(session.challengeStart.getTime() + session.challengeDays * 86_400_000)
    : null;
  const daysLeft = end ? Math.max(0, Math.ceil((end.getTime() - Date.now()) / 86_400_000)) : null;
  const daysElapsed = session.challengeDays && session.challengeStart
    ? Math.min(session.challengeDays, Math.max(0, Math.floor((Date.now() - session.challengeStart.getTime()) / 86_400_000)))
    : null;

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <Link href="/backtesting">
          <Button variant="ghost" size="sm" className="gap-1.5"><ArrowLeft size={14} /> All sessions</Button>
        </Link>
        <h1 className="display text-[20px] font-bold tracking-tight text-text">{session.name}</h1>
        <Badge tone={session.status === "ACTIVE" ? "positive" : session.status === "PAUSED" ? "warning" : "neutral"}>{session.status}</Badge>
        {session.strategy && <span className="text-[12.5px] text-muted">· {session.strategy}</span>}
        {session.market && <span className="text-[12.5px] text-muted">· {session.market}</span>}
        <div className="ml-auto"><SessionActions id={session.id} status={session.status} /></div>
      </div>

      {daysElapsed !== null && session.challengeDays && (
        <Card className="p-5">
          <div className="flex items-center gap-3">
            <Snowflake size={16} className="text-[var(--accent)]" />
            <div className="flex-1">
              <div className="text-[13px] font-semibold text-text">15-day Christmas challenge · day {daysElapsed} of {session.challengeDays}</div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-panel-3">
                <div className="h-full rounded-full bg-[var(--accent)]" style={{ width: `${(daysElapsed / session.challengeDays) * 100}%` }} />
              </div>
            </div>
            <div className="text-[12.5px] font-semibold text-muted">{daysLeft} day{daysLeft === 1 ? "" : "s"} left</div>
          </div>
        </Card>
      )}

      <div className="grid grid-cols-2 gap-3 md:grid-cols-6">
        <Metric k="Trades" v={String(stats.total)} />
        <Metric k="Win rate" v={stats.total ? formatPercent(stats.winRate / 100) : "—"} />
        <Metric k="P&L" v={stats.total ? formatCurrency(stats.totalPnl, { sign: true }) : "—"} tone={stats.totalPnl >= 0 ? "pos" : "neg"} />
        <Metric k="PF" v={stats.total ? (stats.profitFactor === Infinity ? "∞" : stats.profitFactor.toFixed(2)) : "—"} />
        <Metric k="Avg R" v={stats.total ? stats.avgR.toFixed(2) : "—"} />
        <Metric k="Expectancy" v={stats.total ? formatCurrency(stats.expectancy, { sign: true }) : "—"} />
      </div>

      {curve.length > 1 && (
        <Card className="p-5">
          <CardHeader title="Equity curve" subtitle="Starting balance plus running P&L" className="px-0 pt-0" />
          <EquityChart data={curve} height={240} />
        </Card>
      )}

      <Card className="p-5">
        <CardHeader title="Add trade" className="px-0 pt-0" />
        <AddTradeForm sessionId={session.id} />
      </Card>

      <Card className="overflow-hidden">
        <CardHeader title="Trades" action={<Badge tone="neutral">{session.trades.length}</Badge>} />
        {session.trades.length === 0 ? (
          <div className="py-10 text-center text-[13px] text-muted">No trades yet. Add your first above.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-[13px]">
              <thead>
                <tr className="border-y border-border text-[11px] uppercase tracking-wide text-faint">
                  <th className="px-5 py-2.5 text-left font-medium">Date</th>
                  <th className="px-3 py-2.5 text-left font-medium">Symbol</th>
                  <th className="px-3 py-2.5 text-left font-medium">Setup</th>
                  <th className="px-3 py-2.5 text-right font-medium">Entry → Exit</th>
                  <th className="px-3 py-2.5 text-right font-medium">R</th>
                  <th className="px-5 py-2.5 text-right font-medium">P&L</th>
                </tr>
              </thead>
              <tbody>
                {session.trades.slice().reverse().map((t) => (
                  <tr key={t.id} className="border-b border-border last:border-0">
                    <td className="px-5 py-2.5 text-[12px] text-muted">{new Date(t.takenAt).toLocaleDateString()}</td>
                    <td className="px-3 py-2.5">
                      <div className="flex items-center gap-1.5">
                        {t.direction === "LONG" ? <TrendingUp size={12} className="text-[var(--positive)]" /> : <TrendingDown size={12} className="text-[var(--negative)]" />}
                        <span className="font-semibold text-text">{t.symbol}</span>
                      </div>
                    </td>
                    <td className="px-3 py-2.5 text-muted">{t.setup ?? "—"}</td>
                    <td className="tabular px-3 py-2.5 text-right text-text-2">{t.entry} → {t.exit}</td>
                    <td className={cn("tabular px-3 py-2.5 text-right font-semibold", t.rMultiple >= 0 ? "text-[var(--positive)]" : "text-[var(--negative)]")}>{formatR(t.rMultiple)}</td>
                    <td className={cn("tabular px-5 py-2.5 text-right font-semibold", t.pnl >= 0 ? "text-[var(--positive)]" : "text-[var(--negative)]")}>{formatCurrency(t.pnl, { sign: true })}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}

function Metric({ k, v, tone }: { k: string; v: string; tone?: "pos" | "neg" }) {
  return (
    <Card className="p-[14px]">
      <div className="text-[10.5px] uppercase tracking-wide text-faint">{k}</div>
      <div className={cn("tabular mt-1 text-[17px] font-bold", tone === "pos" && "text-[var(--positive)]", tone === "neg" && "text-[var(--negative)]", !tone && "text-text")}>{v}</div>
    </Card>
  );
}
