"use client";

import * as React from "react";
import { BadgeCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import { Card, Delta } from "@/components/ui";
import { SpotlightCard, AnimatedNumber } from "@/components/motion";
import { MiniArea } from "@/components/charts";

/* ---------- Verified tick ---------- */
export function Verified({ size = 14, className }: { size?: number; className?: string }) {
  return <BadgeCheck size={size} className={cn("text-[var(--accent)]", className)} fill="var(--accent-soft)" />;
}

/* ---------- Stat card ---------- */
export function StatCard({
  label,
  value,
  numeric,
  format,
  delta,
  deltaSuffix = "%",
  hint,
  tone = "default",
  icon,
  spark,
}: {
  label: string;
  value?: React.ReactNode;
  numeric?: number;
  format?: (n: number) => string;
  delta?: number;
  deltaSuffix?: string;
  hint?: string;
  tone?: "default" | "positive" | "negative";
  icon?: React.ReactNode;
  spark?: number[];
}) {
  return (
    <SpotlightCard className="relative overflow-hidden p-[18px] pb-0">
      <div className="flex items-center justify-between">
        <span className="text-[12px] font-medium tracking-wide text-muted">{label}</span>
        {icon && <span className="text-faint">{icon}</span>}
      </div>
      <div className="mt-2.5 flex items-end justify-between gap-2">
        <span
          className={cn(
            "display text-[26px] font-bold leading-none",
            tone === "positive" && "text-[var(--positive)]",
            tone === "negative" && "text-[var(--negative)]",
            tone === "default" && "text-text"
          )}
        >
          {numeric !== undefined ? <AnimatedNumber value={numeric} format={format} /> : value}
        </span>
        {delta !== undefined && <Delta value={delta} suffix={deltaSuffix} className="mb-0.5" />}
      </div>
      {hint && <div className="mt-1.5 text-[11px] text-faint">{hint}</div>}
      {spark ? (
        <div className="mt-2.5 -mx-[18px] h-9 opacity-70">
          <MiniArea data={spark} height={36} tone={tone === "negative" ? "neg" : "ink"} />
        </div>
      ) : (
        <div className="pb-[18px]" />
      )}
    </SpotlightCard>
  );
}

/* ---------- Section title ---------- */
export function SectionTitle({ title, action }: { title: string; action?: React.ReactNode }) {
  return (
    <div className="mb-3 flex items-center justify-between">
      <h2 className="text-[15px] font-semibold tracking-tight text-text">{title}</h2>
      {action}
    </div>
  );
}

/* ---------- Empty state ---------- */
export function EmptyState({ icon, title, body, action }: { icon?: React.ReactNode; title: string; body?: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-[var(--radius-lg)] border border-dashed border-border px-6 py-14 text-center">
      {icon && <div className="mb-3 grid h-12 w-12 place-items-center rounded-full bg-panel-3 text-muted">{icon}</div>}
      <h3 className="text-[15px] font-semibold text-text">{title}</h3>
      {body && <p className="mt-1 max-w-sm text-[13px] text-muted">{body}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

/* ---------- Trading calendar heatmap ---------- */
export function TradingCalendar({ calendar }: { calendar: Map<string, { pnl: number; trades: number }> }) {
  // Build last ~3 months grid of the current displayed month (Dec 2026)
  const [monthOffset, setMonthOffset] = React.useState(0);
  const base = new Date(2026, 11, 1); // Dec 2026
  const month = new Date(base.getFullYear(), base.getMonth() + monthOffset, 1);
  const monthName = month.toLocaleDateString("en-US", { month: "long", year: "numeric" });
  const firstDay = (month.getDay() + 6) % 7; // Mon-first
  const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();

  const cells: ({ day: number; key: string } | null)[] = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) {
    const key = `${month.getFullYear()}-${String(month.getMonth() + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
    cells.push({ day: d, key });
  }

  const monthTotal = cells.reduce((s, c) => (c && calendar.get(c.key) ? s + calendar.get(c.key)!.pnl : s), 0);

  function tone(pnl: number) {
    const mag = Math.min(1, Math.abs(pnl) / 2500);
    if (pnl === 0) return {};
    const c = pnl > 0 ? "var(--positive)" : "var(--negative)";
    return { background: `color-mix(in srgb, ${c} ${18 + mag * 55}%, transparent)`, color: "var(--text)" };
  }

  return (
    <Card className="p-5">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-[15px] font-semibold tracking-tight text-text">{monthName}</h2>
          <span className={cn("tabular text-[12.5px] font-medium", monthTotal >= 0 ? "text-[var(--positive)]" : "text-[var(--negative)]")}>
            {monthTotal >= 0 ? "+" : "-"}${Math.abs(monthTotal).toLocaleString()} this month
          </span>
        </div>
        <div className="flex gap-1">
          <button onClick={() => setMonthOffset((o) => o - 1)} className="grid h-7 w-7 place-items-center rounded-md border border-border text-muted hover:text-text">‹</button>
          <button onClick={() => setMonthOffset((o) => Math.min(0, o + 1))} className="grid h-7 w-7 place-items-center rounded-md border border-border text-muted hover:text-text disabled:opacity-40" disabled={monthOffset >= 0}>›</button>
        </div>
      </div>
      <div className="grid grid-cols-7 gap-1.5 text-center">
        {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => (
          <div key={i} className="pb-1 text-[10.5px] font-medium text-faint">{d}</div>
        ))}
        {cells.map((c, i) => {
          if (!c) return <div key={i} />;
          const data = calendar.get(c.key);
          return (
            <div
              key={i}
              className="group relative aspect-square rounded-[7px] border border-border text-[11px] tabular"
              style={data ? tone(data.pnl) : {}}
              title={data ? `${c.key}: ${data.pnl >= 0 ? "+" : ""}$${data.pnl} · ${data.trades} trades` : c.key}
            >
              <span className="absolute left-1.5 top-1 text-[10px] text-muted">{c.day}</span>
              {data && (
                <span className={cn("absolute inset-x-0 bottom-1 text-[9.5px] font-semibold", data.pnl >= 0 ? "text-[var(--positive)]" : "text-[var(--negative)]")}>
                  {data.pnl >= 0 ? "+" : "-"}{Math.abs(data.pnl) >= 1000 ? (Math.abs(data.pnl) / 1000).toFixed(1) + "k" : Math.abs(data.pnl)}
                </span>
              )}
            </div>
          );
        })}
      </div>
    </Card>
  );
}
