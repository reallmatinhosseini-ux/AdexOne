"use client";

import { useRef } from "react";
import { motion, useInView } from "motion/react";
import { LayoutGrid, NotebookPen, BarChart3, Sparkles, Trophy, Users, Settings } from "lucide-react";

const spark = (seed: number) => {
  let v = 50; const out: number[] = [];
  for (let i = 0; i < 20; i++) { v += Math.sin(seed + i * 0.7) * 6 + 1.2; out.push(+v.toFixed(1)); }
  const min = Math.min(...out), max = Math.max(...out);
  return out.map((p, i) => `${(i / 19) * 100},${28 - ((p - min) / (max - min || 1)) * 24}`).join(" ");
};

function Tile({ label, value, delta, seed, up = true }: { label: string; value: string; delta: string; seed: number; up?: boolean }) {
  return (
    <div className="rounded-[7px] border border-border bg-panel-2 p-2.5">
      <div className="flex items-center justify-between">
        <span className="text-[8px] text-muted">{label}</span>
        <span className={`text-[8px] font-semibold ${up ? "text-[var(--positive)]" : "text-[var(--negative)]"}`}>{delta}</span>
      </div>
      <div className="display mt-1 text-[14px] font-bold leading-none text-text">{value}</div>
      <svg viewBox="0 0 100 28" className="mt-1.5 h-4 w-full" preserveAspectRatio="none">
        <polyline points={spark(seed)} fill="none" stroke={up ? "var(--positive)" : "var(--negative)"} strokeWidth="1.4" />
      </svg>
    </div>
  );
}

const rows = [
  { s: "EUR/USD", d: "Long", r: "+2.1R", p: "+$1,840", up: true },
  { s: "NAS100", d: "Short", r: "+1.4R", p: "+$1,120", up: true },
  { s: "XAU/USD", d: "Long", r: "-0.8R", p: "-$640", up: false },
];

export function ProductShot({ className }: { className?: string }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-10%" });
  const eq = "M0,70 C40,64 70,58 110,42 C150,26 190,36 240,20 C290,6 330,14 400,4";

  return (
    <div ref={ref} className={`overflow-hidden rounded-[12px] border border-border bg-panel shadow-[var(--shadow-lg)] ${className ?? ""}`}>
      {/* chrome */}
      <div className="flex items-center gap-2 border-b border-border bg-panel-2 px-3 py-2">
        <div className="flex gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-border-strong" />
          <span className="h-2.5 w-2.5 rounded-full bg-border-strong" />
          <span className="h-2.5 w-2.5 rounded-full bg-border-strong" />
        </div>
        <div className="mx-auto flex items-center gap-1.5 rounded-md border border-border bg-panel px-3 py-1 text-[8.5px] text-muted">
          app.adex.one/dashboard
        </div>
      </div>
      {/* body */}
      <div className="flex">
        {/* rail */}
        <div className="flex w-9 flex-col items-center gap-3 border-r border-border bg-panel-2 py-3">
          <div className="grid h-5 w-5 place-items-center rounded-md bg-text text-bg text-[8px] font-bold">A</div>
          {[LayoutGrid, NotebookPen, BarChart3, Sparkles, Trophy, Users].map((Icon, i) => (
            <Icon key={i} size={13} className={i === 0 ? "text-text" : "text-faint"} />
          ))}
          <Settings size={13} className="mt-auto text-faint" />
        </div>
        {/* main */}
        <div className="min-w-0 flex-1 p-3">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-[7.5px] text-muted">Good morning, Ethan</div>
              <div className="text-[11px] font-semibold text-text">Dashboard</div>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="h-5 w-10 rounded-md bg-text" />
              <div className="h-5 w-5 rounded-full bg-[conic-gradient(from_0deg,#7c3aed,#2563eb)]" />
            </div>
          </div>

          <div className="mt-2.5 grid grid-cols-3 gap-2">
            <Tile label="Net P&L" value="$143K" delta="+12.4%" seed={1} />
            <Tile label="Win rate" value="66.2%" delta="+2.1%" seed={3} />
            <Tile label="Avg R" value="+1.0R" delta="-4.2%" seed={5} up={false} />
          </div>

          {/* equity */}
          <div className="mt-2.5 rounded-[7px] border border-border bg-panel-2 p-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[8px] text-muted">Portfolio equity</span>
              <span className="display text-[12px] font-bold text-text">$243,479</span>
            </div>
            <svg viewBox="0 0 400 80" className="mt-1 h-16 w-full" preserveAspectRatio="none">
              <defs><linearGradient id="psfill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="var(--text)" stopOpacity="0.16" /><stop offset="100%" stopColor="var(--text)" stopOpacity="0" /></linearGradient></defs>
              <motion.path d={`${eq} L400,80 L0,80 Z`} fill="url(#psfill)" initial={{ opacity: 0 }} animate={inView ? { opacity: 1 } : {}} transition={{ delay: 0.6 }} />
              <motion.path d={eq} fill="none" stroke="var(--text)" strokeWidth="1.6" initial={{ pathLength: 0 }} animate={inView ? { pathLength: 1 } : {}} transition={{ duration: 1.5, ease: [0.16, 1, 0.3, 1], delay: 0.2 }} />
            </svg>
          </div>

          {/* table */}
          <div className="mt-2.5 overflow-hidden rounded-[7px] border border-border">
            {rows.map((r, i) => (
              <div key={r.s} className={`flex items-center gap-2 px-2.5 py-1.5 text-[8.5px] ${i < rows.length - 1 ? "border-b border-border" : ""}`}>
                <span className={`h-1.5 w-1.5 rounded-full ${r.up ? "bg-[var(--positive)]" : "bg-[var(--negative)]"}`} />
                <span className="font-semibold text-text">{r.s}</span>
                <span className="text-muted">{r.d}</span>
                <span className={`ml-auto font-semibold ${r.up ? "text-[var(--positive)]" : "text-[var(--negative)]"}`}>{r.r}</span>
                <span className={`w-12 text-right font-semibold ${r.up ? "text-[var(--positive)]" : "text-[var(--negative)]"}`}>{r.p}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
