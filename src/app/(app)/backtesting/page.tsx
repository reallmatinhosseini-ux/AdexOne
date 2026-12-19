import Link from "next/link";
import { FlaskConical, Snowflake, Target, TrendingUp, Clock } from "lucide-react";
import { Card, Badge } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { backtestStats } from "@/lib/backtest-stats";
import { formatCurrency, formatPercent, cn } from "@/lib/utils";
import { NewBacktestButton } from "./new-session-button";

export const dynamic = "force-dynamic";
export const metadata = { title: "Backtesting · Adex ONE" };

type RawSession = {
  id: string; name: string; strategy: string | null; market: string | null;
  status: "ACTIVE" | "PAUSED" | "ARCHIVED";
  challengeStart: Date | null; challengeDays: number | null;
  startingBalance: number; createdAt: Date;
  trades: { pnl: number; rMultiple: number }[];
};

async function loadSessions(userId: string): Promise<RawSession[]> {
  try {
    return await prisma.backtestSession.findMany({
      where: { userId },
      include: { trades: { select: { pnl: true, rMultiple: true } } },
      orderBy: { createdAt: "desc" },
      take: 50,
    });
  } catch {
    return [];
  }
}

export default async function BacktestingPage() {
  const user = await requireUser();
  const sessions = await loadSessions(user.id);
  const active = sessions.filter((s) => s.status === "ACTIVE");

  return (
    <div className="space-y-6">
      <ChallengeBanner activeSessions={active.length} />

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="display text-[22px] font-bold tracking-tight text-text">Backtesting</h1>
          <p className="mt-1 text-[13px] text-muted">
            Run disciplined backtests. Every trade here is sandboxed — it never affects your live stats.
          </p>
        </div>
        <NewBacktestButton />
      </div>

      {sessions.length === 0 ? (
        <Card className="p-12 text-center">
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-panel-3">
            <FlaskConical size={22} className="text-text" />
          </div>
          <h2 className="mt-5 text-[18px] font-semibold text-text">No backtest sessions yet</h2>
          <p className="mx-auto mt-1.5 max-w-md text-[13px] text-muted">
            Start a session for each strategy you want to validate. Log results trade by trade.
          </p>
          <div className="mt-6 flex justify-center"><NewBacktestButton /></div>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {sessions.map((s) => <SessionCard key={s.id} s={s} />)}
        </div>
      )}
    </div>
  );
}

function ChallengeBanner({ activeSessions }: { activeSessions: number }) {
  return (
    <Card className="relative overflow-hidden border-[var(--accent)]/40 bg-gradient-to-br from-[var(--accent-soft)] to-transparent p-6">
      <div className="grid-bg absolute inset-0 opacity-25" />
      <div className="relative flex flex-wrap items-start gap-5">
        <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-[var(--accent)] text-[var(--accent-fg)]">
          <Snowflake size={24} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="display text-[18px] font-bold text-text">The 15-Day Christmas Backtesting Challenge</h2>
            <Badge tone="accent">Dec 20 → Jan 3</Badge>
          </div>
          <p className="mt-2 max-w-2xl text-[13.5px] leading-relaxed text-text-2">
            Take the next 15 days off from live trading and focus on backtesting your strategy.
            Come back stronger, more disciplined, and with data behind every decision.
          </p>
          <div className="mt-4 flex flex-wrap gap-4 text-[12px] text-muted">
            <span className="flex items-center gap-1.5"><Target size={12} /> Build conviction before you risk capital</span>
            <span className="flex items-center gap-1.5"><TrendingUp size={12} /> Measure win rate, R-multiple, profit factor</span>
            <span className="flex items-center gap-1.5"><Clock size={12} /> One strategy per session</span>
          </div>
          {activeSessions === 0 && (
            <div className="mt-5"><NewBacktestButton defaultChallenge /></div>
          )}
        </div>
      </div>
    </Card>
  );
}

function SessionCard({ s }: { s: RawSession }) {
  const stats = backtestStats(s.trades);
  const end = s.challengeDays && s.challengeStart
    ? new Date(s.challengeStart.getTime() + s.challengeDays * 86_400_000)
    : null;
  const daysLeft = end ? Math.max(0, Math.ceil((end.getTime() - Date.now()) / 86_400_000)) : null;

  return (
    <Link href={`/backtesting/${s.id}`}>
      <Card className="p-5 transition hover:border-border-strong">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="truncate text-[15px] font-semibold text-text">{s.name}</h3>
              <Badge tone={s.status === "ACTIVE" ? "positive" : s.status === "PAUSED" ? "warning" : "neutral"}>{s.status}</Badge>
              {daysLeft !== null && <Badge tone="accent">{daysLeft}d left</Badge>}
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[12px] text-muted">
              {s.strategy && <span>{s.strategy}</span>}
              {s.market && <span>· {s.market}</span>}
              <span>· {s.trades.length} trade{s.trades.length === 1 ? "" : "s"}</span>
            </div>
          </div>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Metric k="Win rate" v={stats.total ? formatPercent(stats.winRate / 100) : "—"} />
          <Metric k="P&L" v={stats.total ? formatCurrency(stats.totalPnl, { sign: true }) : "—"} tone={stats.totalPnl >= 0 ? "pos" : "neg"} />
          <Metric k="PF" v={stats.total ? (stats.profitFactor === Infinity ? "∞" : stats.profitFactor.toFixed(2)) : "—"} />
          <Metric k="Avg R" v={stats.total ? stats.avgR.toFixed(2) : "—"} />
        </div>
      </Card>
    </Link>
  );
}

function Metric({ k, v, tone }: { k: string; v: string; tone?: "pos" | "neg" }) {
  return (
    <div>
      <div className="text-[10.5px] uppercase tracking-wide text-faint">{k}</div>
      <div className={cn("tabular mt-0.5 text-[15px] font-semibold", tone === "pos" && "text-[var(--positive)]", tone === "neg" && "text-[var(--negative)]", !tone && "text-text")}>{v}</div>
    </div>
  );
}
