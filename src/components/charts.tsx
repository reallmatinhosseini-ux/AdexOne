"use client";

import * as React from "react";
import { useTheme } from "next-themes";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  Cell,
  Line,
  LineChart,
  ReferenceDot,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  CartesianGrid,
  RadialBar,
  RadialBarChart,
  PolarAngleAxis,
} from "recharts";
import { formatCurrency, compact } from "@/lib/utils";

/* Resolve real colors from CSS vars so SVG renders reliably & re-reads on theme change. */
function useColors() {
  const { theme } = useTheme();
  const [c, setC] = React.useState({
    ink: "#fafafa",
    ink2: "#56565e",
    grid: "rgba(255,255,255,0.05)",
    pos: "#3ecf8e",
    neg: "#f06b6b",
    panel: "#0f0f11",
    faint: "#56565e",
  });
  React.useEffect(() => {
    const s = getComputedStyle(document.documentElement);
    const g = (n: string, f: string) => s.getPropertyValue(n).trim() || f;
    setC({
      ink: g("--chart-ink", "#fafafa"),
      ink2: g("--chart-ink-2", "#56565e"),
      grid: g("--chart-grid", "rgba(255,255,255,0.05)"),
      pos: g("--positive", "#3ecf8e"),
      neg: g("--negative", "#f06b6b"),
      panel: g("--panel", "#0f0f11"),
      faint: g("--faint", "#56565e"),
    });
  }, [theme]);
  return c;
}

function TipBox({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-[10px] border border-border bg-elevated px-3 py-2 shadow-[var(--shadow-lg)]">{children}</div>
  );
}

/* ---------- Equity / balance area ---------- */
export function EquityChart({
  data,
  height = 300,
  tone = "ink",
  showAxis = true,
}: {
  data: { date: string; balance: number }[];
  height?: number;
  tone?: "ink" | "pos" | "neg";
  showAxis?: boolean;
}) {
  const c = useColors();
  const color = tone === "pos" ? c.pos : tone === "neg" ? c.neg : c.ink;
  const gid = React.useId().replace(/:/g, "");
  const min = Math.min(...data.map((d) => d.balance));
  const max = Math.max(...data.map((d) => d.balance));
  const pad = (max - min) * 0.12 || 1000;
  const last = data[data.length - 1];

  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ top: 10, right: 8, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity={0.42} />
            <stop offset="45%" stopColor={color} stopOpacity={0.14} />
            <stop offset="100%" stopColor={color} stopOpacity={0} />
          </linearGradient>
          <filter id={`${gid}glow`} x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="3" result="b" />
            <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>
        <CartesianGrid stroke={c.grid} vertical={false} />
        {showAxis && (
          <XAxis
            dataKey="date"
            tickLine={false}
            axisLine={false}
            minTickGap={54}
            tick={{ fill: c.faint, fontSize: 11 }}
            tickFormatter={(d: string) => new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
          />
        )}
        {showAxis && (
          <YAxis
            orientation="right"
            domain={[min - pad, max + pad]}
            tickLine={false}
            axisLine={false}
            width={54}
            tick={{ fill: c.faint, fontSize: 11 }}
            tickFormatter={(v: number) => "$" + compact(v)}
          />
        )}
        <Tooltip
          cursor={{ stroke: c.ink2, strokeDasharray: "4 4" }}
          content={({ active, payload, label }) =>
            active && payload?.length ? (
              <TipBox>
                <div className="text-[11px] text-muted">{new Date(label as string).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</div>
                <div className="tabular mt-0.5 text-[15px] font-semibold text-text">{formatCurrency(payload[0].value as number)}</div>
              </TipBox>
            ) : null
          }
        />
        <Area
          type="monotone"
          dataKey="balance"
          stroke={color}
          strokeWidth={2.4}
          fill={`url(#${gid})`}
          dot={false}
          activeDot={{ r: 4, fill: color, stroke: c.panel, strokeWidth: 2 }}
          isAnimationActive
          animationDuration={900}
          style={{ filter: `url(#${gid}glow)` }}
        />
        {last && (
          <ReferenceDot x={last.date} y={last.balance} r={4} fill={color} stroke={c.panel} strokeWidth={2} />
        )}
      </AreaChart>
    </ResponsiveContainer>
  );
}

/* ---------- Filled mini area (for cards / markets) ---------- */
export function MiniArea({
  data,
  tone = "ink",
  height = 40,
  width = "100%",
}: {
  data: number[];
  tone?: "ink" | "pos" | "neg" | "auto";
  height?: number;
  width?: number | `${number}%`;
}) {
  const c = useColors();
  const trendUp = data[data.length - 1] >= data[0];
  const color = tone === "pos" ? c.pos : tone === "neg" ? c.neg : tone === "auto" ? (trendUp ? c.pos : c.neg) : c.ink;
  const gid = React.useId().replace(/:/g, "");
  const d = data.map((v, i) => ({ i, v }));
  return (
    <ResponsiveContainer width={width} height={height}>
      <AreaChart data={d} margin={{ top: 3, right: 0, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity={0.3} />
            <stop offset="100%" stopColor={color} stopOpacity={0} />
          </linearGradient>
        </defs>
        <Area type="monotone" dataKey="v" stroke={color} strokeWidth={1.8} fill={`url(#${gid})`} dot={false} isAnimationActive={false} />
      </AreaChart>
    </ResponsiveContainer>
  );
}

/* ---------- Sparkline ---------- */
export function Sparkline({ data, up, width = 96, height = 34 }: { data: number[]; up?: boolean; width?: number; height?: number }) {
  const c = useColors();
  const d = data.map((v, i) => ({ i, v }));
  const trendUp = up ?? data[data.length - 1] >= data[0];
  return (
    <ResponsiveContainer width={width} height={height}>
      <LineChart data={d} margin={{ top: 4, right: 2, left: 2, bottom: 4 }}>
        <Line type="monotone" dataKey="v" stroke={trendUp ? c.pos : c.neg} strokeWidth={1.6} dot={false} isAnimationActive={false} />
      </LineChart>
    </ResponsiveContainer>
  );
}

/* ---------- P&L bars ---------- */
export function PnlBars({ data, height = 220, labelKey = "name" }: { data: { name?: string; day?: string; pnl: number }[]; height?: number; labelKey?: string }) {
  const c = useColors();
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={{ top: 8, right: 4, left: 0, bottom: 0 }}>
        <CartesianGrid stroke={c.grid} vertical={false} />
        <XAxis dataKey={labelKey} tickLine={false} axisLine={false} tick={{ fill: c.faint, fontSize: 11 }} />
        <YAxis tickLine={false} axisLine={false} width={46} tick={{ fill: c.faint, fontSize: 11 }} tickFormatter={(v: number) => "$" + compact(v)} />
        <Tooltip
          cursor={{ fill: c.grid }}
          content={({ active, payload, label }) =>
            active && payload?.length ? (
              <TipBox>
                <div className="text-[11px] text-muted">{label}</div>
                <div className={`tabular mt-0.5 text-[14px] font-semibold ${(payload[0].value as number) >= 0 ? "text-[var(--positive)]" : "text-[var(--negative)]"}`}>{formatCurrency(payload[0].value as number, { sign: true })}</div>
              </TipBox>
            ) : null
          }
        />
        <Bar dataKey="pnl" radius={[4, 4, 0, 0]} maxBarSize={38}>
          {data.map((d, i) => (
            <Cell key={i} fill={d.pnl >= 0 ? c.pos : c.neg} fillOpacity={0.92} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

/* ---------- Radial gauge ---------- */
export function Gauge({ value, label, sub }: { value: number; label: string; sub?: string }) {
  const c = useColors();
  return (
    <div className="relative">
      <ResponsiveContainer width="100%" height={150}>
        <RadialBarChart innerRadius="74%" outerRadius="100%" data={[{ value }]} startAngle={90} endAngle={90 - (value / 100) * 360}>
          <PolarAngleAxis type="number" domain={[0, 100]} tick={false} />
          <RadialBar background={{ fill: c.grid }} dataKey="value" cornerRadius={20} fill={c.ink} />
        </RadialBarChart>
      </ResponsiveContainer>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="display text-[26px] font-bold text-text">{value.toFixed(0)}%</span>
        <span className="text-[11.5px] font-medium text-muted">{label}</span>
        {sub && <span className="mt-0.5 text-[10.5px] text-faint">{sub}</span>}
      </div>
    </div>
  );
}

/* ---------- Dual area compare ---------- */
export function CompareArea({ data, height = 240 }: { data: { date: string; you: number; avg: number }[]; height?: number }) {
  const c = useColors();
  const gid = React.useId().replace(/:/g, "");
  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ top: 8, right: 6, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={c.ink} stopOpacity={0.22} />
            <stop offset="100%" stopColor={c.ink} stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke={c.grid} vertical={false} />
        <XAxis dataKey="date" tickLine={false} axisLine={false} tick={{ fill: c.faint, fontSize: 11 }} />
        <YAxis tickLine={false} axisLine={false} width={44} tick={{ fill: c.faint, fontSize: 11 }} />
        <Tooltip
          cursor={{ stroke: c.ink2, strokeDasharray: "4 4" }}
          content={({ active, payload, label }) =>
            active && payload?.length ? (
              <TipBox>
                <div className="text-[11px] text-muted">{label}</div>
                {payload.map((p) => (
                  <div key={String(p.dataKey)} className="tabular mt-0.5 flex items-center gap-2 text-[12.5px]">
                    <span className="h-2 w-2 rounded-full" style={{ background: p.color as string }} />
                    <span className="capitalize text-muted">{String(p.dataKey)}</span>
                    <span className="ml-auto font-semibold text-text">{(p.value as number).toFixed(1)}%</span>
                  </div>
                ))}
              </TipBox>
            ) : null
          }
        />
        <Area type="monotone" dataKey="you" stroke={c.ink} strokeWidth={2.2} fill={`url(#${gid})`} dot={false} />
        <Area type="monotone" dataKey="avg" stroke={c.ink2} strokeWidth={1.6} strokeDasharray="5 4" fill="none" dot={false} />
      </AreaChart>
    </ResponsiveContainer>
  );
}
