"use client";

import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Card } from "@/components/ui";
import { formatCurrency, cn } from "@/lib/utils";

export type DayPnl = { date: string; pnl: number; trades: number }; // date = YYYY-MM-DD

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const DOW = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export function TradingCalendar({ days }: { days: DayPnl[] }) {
  const map = useMemo(() => new Map(days.map((d) => [d.date, d])), [days]);
  const latest = days.length ? days[days.length - 1].date : new Date().toISOString().slice(0, 10);
  const [cursor, setCursor] = useState(() => {
    const d = new Date(latest + "T00:00:00Z");
    return { y: d.getUTCFullYear(), m: d.getUTCMonth() };
  });

  const { cells, monthPnl, monthTrades, winDays, lossDays } = useMemo(() => {
    const first = new Date(Date.UTC(cursor.y, cursor.m, 1));
    const startDow = (first.getUTCDay() + 6) % 7; // Mon=0
    const daysInMonth = new Date(Date.UTC(cursor.y, cursor.m + 1, 0)).getUTCDate();
    const arr: (DayPnl | null)[] = [];
    for (let i = 0; i < startDow; i++) arr.push(null);
    let mPnl = 0, mTrades = 0, w = 0, l = 0;
    for (let d = 1; d <= daysInMonth; d++) {
      const key = `${cursor.y}-${String(cursor.m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
      const entry = map.get(key) ?? { date: key, pnl: 0, trades: 0 };
      if (entry.trades > 0) { mPnl += entry.pnl; mTrades += entry.trades; if (entry.pnl >= 0) w++; else l++; }
      arr.push(entry);
    }
    return { cells: arr, monthPnl: mPnl, monthTrades: mTrades, winDays: w, lossDays: l };
  }, [cursor, map]);

  function shift(delta: number) {
    setCursor((c) => {
      const m = c.m + delta;
      return { y: c.y + Math.floor(m / 12), m: ((m % 12) + 12) % 12 };
    });
  }

  return (
    <Card className="p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button onClick={() => shift(-1)} className="grid h-8 w-8 place-items-center rounded-md border border-border text-muted hover:text-text"><ChevronLeft size={15} /></button>
          <div className="min-w-[140px] text-center text-[14px] font-semibold text-text">{MONTHS[cursor.m]} {cursor.y}</div>
          <button onClick={() => shift(1)} className="grid h-8 w-8 place-items-center rounded-md border border-border text-muted hover:text-text"><ChevronRight size={15} /></button>
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px]">
          <span className="text-muted">Month P&L <b className={cn("tabular", monthPnl >= 0 ? "text-[var(--positive)]" : "text-[var(--negative)]")}>{formatCurrency(monthPnl, { sign: true })}</b></span>
          <span className="text-muted">{monthTrades} trades</span>
          <span className="text-[var(--positive)]">{winDays}W</span>
          <span className="text-[var(--negative)]">{lossDays}L</span>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-7 gap-1 sm:gap-1.5">
        {DOW.map((d) => <div key={d} className="pb-1 text-center text-[10.5px] font-medium uppercase tracking-wide text-faint">{d}</div>)}
        {cells.map((c, i) => {
          if (!c) return <div key={`e${i}`} />;
          const day = Number(c.date.slice(-2));
          const active = c.trades > 0;
          const pos = c.pnl >= 0;
          return (
            <div
              key={c.date}
              title={active ? `${c.date}: ${formatCurrency(c.pnl, { sign: true })} · ${c.trades} trade${c.trades === 1 ? "" : "s"}` : c.date}
              className={cn(
                "flex min-h-[46px] flex-col rounded-md border p-1.5 transition sm:min-h-[62px]",
                active
                  ? pos
                    ? "border-[var(--positive)]/30 bg-[var(--positive-soft)]"
                    : "border-[var(--negative)]/30 bg-[var(--negative-soft)]"
                  : "border-border bg-panel-2"
              )}
            >
              <span className={cn("text-[10.5px] font-medium", active ? "text-text" : "text-faint")}>{day}</span>
              {active && (
                <span className="mt-auto">
                  <span className={cn("block truncate text-[10.5px] font-bold tabular sm:text-[11.5px]", pos ? "text-[var(--positive)]" : "text-[var(--negative)]")}>
                    {formatCurrency(c.pnl, { sign: true, decimals: 0 })}
                  </span>
                  <span className="hidden text-[9.5px] text-muted sm:block">{c.trades}t</span>
                </span>
              )}
            </div>
          );
        })}
      </div>
    </Card>
  );
}
