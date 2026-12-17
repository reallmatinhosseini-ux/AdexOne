"use client";

import { Wordmark } from "@/components/brand";
import { ThemeToggle } from "@/components/theme-toggle";
import { motion } from "motion/react";
import { EASE } from "@/components/motion";

const metrics = [
  { k: "Win rate", v: "66.2%", d: "+2.1%" },
  { k: "Profit factor", v: "5.00", d: "+0.3" },
  { k: "Verified P&L", v: "$143K", d: "+143%" },
];

function MiniEquity() {
  const d = "M0,120 C40,110 60,118 90,96 C120,74 150,88 180,70 C210,52 240,60 270,44 C300,28 330,36 360,16";
  return (
    <svg viewBox="0 0 360 140" className="h-full w-full" preserveAspectRatio="none">
      <defs>
        <linearGradient id="authFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--text)" stopOpacity="0.16" />
          <stop offset="100%" stopColor="var(--text)" stopOpacity="0" />
        </linearGradient>
      </defs>
      <motion.path
        d={`${d} L360,140 L0,140 Z`}
        fill="url(#authFill)"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1.2, delay: 0.6 }}
      />
      <motion.path
        d={d}
        fill="none"
        stroke="var(--text)"
        strokeWidth="1.6"
        strokeLinecap="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 1.8, ease: EASE, delay: 0.3 }}
      />
    </svg>
  );
}

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grain relative flex min-h-screen overflow-hidden bg-bg">
      {/* Ambient auras */}
      <div className="aura h-[420px] w-[420px] bg-white/[0.06]" style={{ top: -120, left: -80 }} />
      <div className="aura h-[360px] w-[360px] bg-white/[0.04]" style={{ bottom: -140, left: "32%" }} />

      {/* Left showcase */}
      <aside className="relative hidden w-[48%] flex-col justify-between overflow-hidden border-r border-border p-12 lg:flex xl:w-[44%]">
        <div className="grid-bg pointer-events-none absolute inset-0 opacity-40" />

        <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: EASE }} className="relative z-10">
          <Wordmark size={17} />
        </motion.div>

        <div className="relative z-10 max-w-lg">
          <motion.h1
            initial={{ opacity: 0, y: 20, filter: "blur(8px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{ duration: 0.9, ease: EASE, delay: 0.1 }}
            className="display text-[42px] font-semibold leading-[1.05] tracking-tight text-text"
          >
            Trade with an edge
            <br />
            you can <span className="text-muted">prove.</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: EASE, delay: 0.25 }}
            className="mt-5 max-w-md text-[15.5px] leading-relaxed text-muted"
          >
            Journal, analytics, verified performance, and AI intelligence — unified into one
            workflow the world&apos;s best traders rely on every day.
          </motion.p>

          {/* Floating card with live chart */}
          <motion.div
            initial={{ opacity: 0, y: 28, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.9, ease: EASE, delay: 0.4 }}
            className="surface mt-9 overflow-hidden rounded-2xl border border-border p-5"
          >
            <div className="flex items-center justify-between">
              <div>
                <div className="text-[12px] text-muted">Portfolio equity</div>
                <div className="display text-[24px] font-bold text-text">$243,479.00</div>
              </div>
              <span className="rounded-full bg-[var(--positive-soft)] px-2 py-1 text-[12px] font-semibold text-[var(--positive)]">+143.5%</span>
            </div>
            <div className="mt-3 h-24">
              <MiniEquity />
            </div>
          </motion.div>

          {/* Metric chips */}
          <div className="mt-5 grid grid-cols-3 gap-3">
            {metrics.map((m, i) => (
              <motion.div
                key={m.k}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease: EASE, delay: 0.55 + i * 0.1 }}
                className="surface rounded-xl border border-border px-3 py-3"
              >
                <div className="text-[11px] text-muted">{m.k}</div>
                <div className="display mt-1 text-[17px] font-bold text-text">{m.v}</div>
                <div className="text-[11px] font-medium text-[var(--positive)]">{m.d}</div>
              </motion.div>
            ))}
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.9 }}
          className="relative z-10 flex items-center gap-5 text-[12px] text-faint"
        >
          <span className="flex items-center gap-1.5"><span className="live-dot h-1.5 w-1.5 rounded-full bg-[var(--positive)]" /> 40,000+ traders</span>
          <span>·</span>
          <span>$2.4B volume journaled</span>
          <span>·</span>
          <span>SOC 2 Type II</span>
        </motion.div>
      </aside>

      {/* Right form */}
      <main className="relative z-10 flex flex-1 flex-col">
        <div className="flex items-center justify-between p-5">
          <div className="lg:hidden"><Wordmark size={15} /></div>
          <div className="ml-auto"><ThemeToggle /></div>
        </div>
        <div className="flex flex-1 items-center justify-center px-5 pb-20">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: EASE, delay: 0.15 }}
            className="w-full max-w-[400px]"
          >
            {children}
          </motion.div>
        </div>
      </main>
    </div>
  );
}
