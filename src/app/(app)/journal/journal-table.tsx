"use client";

import { useEffect, useState } from "react";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import { TrendingUp, TrendingDown, Star, Plus, Pencil } from "lucide-react";
import { Button, Card } from "@/components/ui";
import { TradeModal, type TradeInitial } from "@/components/trade-modal";
import { formatCurrency, formatR, cn } from "@/lib/utils";

type Row = {
  id: string;
  symbol: string;
  assetClass: string;
  setup: string | null;
  direction: "LONG" | "SHORT";
  strategy: string | null;
  entry: number;
  exit: number | null;
  stopLoss: number | null;
  takeProfit: number | null;
  size: number;
  rMultiple: number;
  pnl: number;
  riskPct: number | null;
  rating: number | null;
  closedAt: Date | null;
  session: "LONDON" | "NEW_YORK" | "ASIA" | "SYDNEY" | null;
  emotion: string | null;
  note: string | null;
  chartUrl: string | null;
};

export function JournalTable({ trades }: { trades: Row[] }) {
  const [editing, setEditing] = useState<TradeInitial | null>(null);
  const [openNew, setOpenNew] = useState(false);
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (params.get("new") === "1") {
      setOpenNew(true);
      router.replace(pathname, { scroll: false });
    }
  }, [params, router, pathname]);

  if (trades.length === 0) return null;

  return (
    <>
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
                <th className="px-3 py-3 text-right font-medium"></th>
              </tr>
            </thead>
            <tbody>
              {trades.map((t) => (
                <tr
                  key={t.id}
                  onClick={() => setEditing(toInitial(t))}
                  className="cursor-pointer border-b border-border transition hover:bg-panel-2 last:border-0"
                >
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
                  <td className="px-3 py-3 text-right">
                    <Pencil size={13} className="text-faint" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <TradeModal open={openNew} onClose={() => setOpenNew(false)} />
      <TradeModal open={!!editing} onClose={() => setEditing(null)} initial={editing} />
    </>
  );
}

function toInitial(t: Row): TradeInitial {
  return {
    id: t.id,
    symbol: t.symbol,
    assetClass: t.assetClass,
    direction: t.direction,
    entry: t.entry,
    exit: t.exit,
    stopLoss: t.stopLoss,
    takeProfit: t.takeProfit,
    size: t.size,
    pnl: t.pnl,
    riskPct: t.riskPct,
    strategy: t.strategy,
    session: t.session,
    setup: t.setup,
    rating: t.rating,
    emotion: t.emotion,
    note: t.note,
    chartUrl: t.chartUrl,
  };
}

export function LogTradeFab() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="primary" className="gap-1.5" onClick={() => setOpen(true)}>
        <Plus size={15} /> Log trade
      </Button>
      <TradeModal open={open} onClose={() => setOpen(false)} />
    </>
  );
}
