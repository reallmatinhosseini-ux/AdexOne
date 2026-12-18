import Link from "next/link";
import { Plus, TrendingUp, TrendingDown, NotebookPen, Star } from "lucide-react";
import { Card, Button } from "@/components/ui";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { computeStats } from "@/lib/stats";
import { formatCurrency, formatR, cn } from "@/lib/utils";
import { LogTradeButton } from "./log-trade-button";

export const dynamic = "force-dynamic";

export default async function JournalPage() {
  const user = await requireUser();

  const trades = await prisma.trade.findMany({
    where: { userId: user.id },
    orderBy: [{ closedAt: "desc" }, { createdAt: "desc" }],
    take: 200,
  });
  const closed = trades.filter((t) => t.status !== "OPEN");
  const s = computeStats(closed);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-[22px] font-semibold tracking-tight text-text">Journal</h1>
          <p className="mt-1 text-[13px] text-muted">Every trade you log is yours — private by default, visualized automatically.</p>
        </div>
        <LogTradeButton />
      </div>

      {/* Summary */}
      {trades.length > 0 && (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <MiniStat label="Trades" value={String(trades.length)} />
          <MiniStat label="Win rate" value={`${s.winRate.toFixed(1)}%`} />
          <MiniStat label="Net P&L" value={formatCurrency(s.netPnl)} tone={s.netPnl >= 0 ? "pos" : "neg"} />
          <MiniStat label="Avg R" value={formatR(s.avgR)} tone={s.avgR >= 0 ? "pos" : "neg"} />
        </div>
      )}

      {/* Trades */}
      {trades.length === 0 ? (
        <Card className="p-12 text-center">
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-panel-3">
            <NotebookPen size={22} className="text-text" />
          </div>
          <h2 className="mt-5 text-[18px] font-semibold text-text">No trades yet</h2>
          <p className="mx-auto mt-1.5 max-w-sm text-[13px] text-muted">
            Log your first trade to start building your private, measurable edge.
          </p>
          <div className="mt-6"><LogTradeButton /></div>
        </Card>
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-[13px]">
              <thead>
                <tr className="border-b border-border text-[11px] uppercase tracking-wide text-faint">
                  <th className="px-5 py-3 text-left font-medium">Symbol</th>
                  <th className="px-3 py-3 text-left font-medium">Dir</th>
                  <th className="px-3 py-3 text-left font-medium">Strategy</th>
                  <th className="px-3 py-3 text-right font-medium">Entry → Exit</th>
                  <th className="px-3 py-3 text-right font-medium">Size</th>
                  <th className="px-3 py-3 text-right font-medium">R</th>
                  <th className="px-3 py-3 text-right font-medium">P&L</th>
                  <th className="px-3 py-3 text-center font-medium">Grade</th>
                  <th className="px-5 py-3 text-right font-medium">Date</th>
                </tr>
              </thead>
              <tbody>
                {trades.map((t) => (
                  <tr key={t.id} className="border-b border-border transition hover:bg-panel-2 last:border-0">
                    <td className="px-5 py-3">
                      <div className="font-semibold text-text">{t.symbol}</div>
                      <div className="text-[11px] text-faint">{t.setup ?? t.assetClass}</div>
                    </td>
                    <td className="px-3 py-3">
                      <span className={cn("inline-flex h-6 w-6 items-center justify-center rounded-md", t.direction === "LONG" ? "bg-[var(--positive-soft)] text-[var(--positive)]" : "bg-[var(--negative-soft)] text-[var(--negative)]")}>
                        {t.direction === "LONG" ? <TrendingUp size={13} /> : <TrendingDown size={13} />}
                      </span>
                    </td>
                    <td className="px-3 py-3 text-muted">{t.strategy ?? "—"}</td>
                    <td className="tabular px-3 py-3 text-right text-text-2">{t.entry} → {t.exit ?? "—"}</td>
                    <td className="tabular px-3 py-3 text-right text-muted">{t.size}</td>
                    <td className={cn("tabular px-3 py-3 text-right font-semibold", t.rMultiple >= 0 ? "text-[var(--positive)]" : "text-[var(--negative)]")}>{formatR(t.rMultiple)}</td>
                    <td className={cn("tabular px-3 py-3 text-right font-semibold", t.pnl >= 0 ? "text-[var(--positive)]" : "text-[var(--negative)]")}>{formatCurrency(t.pnl, { sign: true })}</td>
                    <td className="px-3 py-3 text-center">
                      <div className="flex justify-center gap-0.5">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star key={i} size={11} className={t.rating && i < t.rating ? "fill-text text-text" : "text-border-strong"} />
                        ))}
                      </div>
                    </td>
                    <td className="px-5 py-3 text-right text-[12px] text-muted">
                      {t.closedAt ? new Date(t.closedAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "2-digit" }) : <span className="text-[var(--warning)]">OPEN</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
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
