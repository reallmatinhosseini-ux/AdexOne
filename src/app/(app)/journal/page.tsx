import { NotebookPen } from "lucide-react";
import { Card } from "@/components/ui";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { computeStats } from "@/lib/stats";
import { formatCurrency, formatR, cn } from "@/lib/utils";
import { JournalTable, LogTradeFab } from "./journal-table";
import { Mt5PromoBanner } from "@/components/mt5-promo-banner";
import { TradingCalendar, type DayPnl } from "@/components/trading-calendar";

export const dynamic = "force-dynamic";

export default async function JournalPage() {
  const user = await requireUser();

  const trades = await prisma.trade.findMany({
    where: { userId: user.id },
    orderBy: [{ closedAt: "desc" }, { createdAt: "desc" }],
    take: 200,
    select: {
      id: true, symbol: true, assetClass: true, setup: true, direction: true,
      strategy: true, entry: true, exit: true, stopLoss: true, takeProfit: true,
      size: true, rMultiple: true, pnl: true, riskPct: true, rating: true,
      closedAt: true, session: true, emotion: true, note: true, status: true, chartUrl: true,
    },
  });
  const closed = trades.filter((t) => t.status !== "OPEN");
  const s = computeStats(closed as never);

  // Build daily P&L for the calendar.
  const dayMap = new Map<string, DayPnl>();
  for (const t of closed) {
    const key = (t.closedAt ?? new Date()).toISOString().slice(0, 10);
    const cur = dayMap.get(key) ?? { date: key, pnl: 0, trades: 0 };
    cur.pnl += t.pnl; cur.trades += 1;
    dayMap.set(key, cur);
  }
  const days = Array.from(dayMap.values()).sort((a, b) => a.date.localeCompare(b.date));

  return (
    <div className="space-y-5">
      <Mt5PromoBanner />

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-[22px] font-semibold tracking-tight text-text">Journal</h1>
          <p className="mt-1 text-[13px] text-muted">Tap a row to edit. Every trade you log is private by default.</p>
        </div>
        <LogTradeFab />
      </div>

      {trades.length > 0 && (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <MiniStat label="Trades" value={String(trades.length)} />
          <MiniStat label="Win rate" value={`${s.winRate.toFixed(1)}%`} />
          <MiniStat label="Net P&L" value={formatCurrency(s.netPnl)} tone={s.netPnl >= 0 ? "pos" : "neg"} />
          <MiniStat label="Avg R" value={formatR(s.avgR)} tone={s.avgR >= 0 ? "pos" : "neg"} />
        </div>
      )}

      {days.length > 0 && (
        <div>
          <div className="mb-2 text-[13px] font-semibold text-text">Trading calendar</div>
          <TradingCalendar days={days} />
        </div>
      )}

      {trades.length === 0 ? (
        <Card className="p-12 text-center">
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-panel-3">
            <NotebookPen size={22} className="text-text" />
          </div>
          <h2 className="mt-5 text-[18px] font-semibold text-text">No trades yet</h2>
          <p className="mx-auto mt-1.5 max-w-sm text-[13px] text-muted">
            Log your first trade to start building your private, measurable edge.
          </p>
          <div className="mt-6"><LogTradeFab /></div>
        </Card>
      ) : (
        <JournalTable trades={trades} />
      )}
    </div>
  );
}

function MiniStat({ label, value, tone }: { label: string; value: string; tone?: "pos" | "neg" }) {
  return (
    <Card className="px-4 py-3">
      <div className="text-[11.5px] text-muted">{label}</div>
      <div className={cn("display mt-1 text-[20px] font-bold tabular", tone === "pos" && "text-[var(--positive)]", tone === "neg" && "text-[var(--negative)]", !tone && "text-text")}>{value}</div>
    </Card>
  );
}
