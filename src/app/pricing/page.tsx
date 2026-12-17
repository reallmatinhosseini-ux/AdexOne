"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { Check, ArrowLeft, Sparkles } from "lucide-react";
import { Wordmark } from "@/components/brand";
import { ThemeToggle } from "@/components/theme-toggle";
import { Segmented } from "@/components/ui";
import { EASE } from "@/components/motion";
import { plans, pricingFaq } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

export default function PricingPage() {
  const [cycle, setCycle] = useState<"monthly" | "annual">("monthly");

  return (
    <div className="grain relative min-h-screen overflow-hidden bg-bg">
      <div className="aura h-[400px] w-[460px] bg-white/[0.05]" style={{ top: -160, left: "30%" }} />
      <div className="grid-bg pointer-events-none absolute inset-0 opacity-30" />

      <header className="relative z-10 mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <Link href="/"><Wordmark size={16} /></Link>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Link href="/login" className="rounded-[var(--radius-md)] bg-[var(--primary)] px-4 py-2 text-[13.5px] font-semibold text-[var(--primary-fg)] transition hover:bg-[var(--primary-hover)]">Sign in</Link>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-6xl px-6 pb-24">
        <Link href="/" className="inline-flex items-center gap-1.5 text-[13px] text-muted transition hover:text-text"><ArrowLeft size={14} /> Back</Link>

        <div className="mt-6 text-center">
          <motion.h1 initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: EASE }} className="display text-[clamp(32px,5vw,52px)] font-bold tracking-tight text-text">
            Pricing that scales with your edge
          </motion.h1>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.15 }} className="mt-4 text-[15.5px] text-muted">
            Start free. Upgrade when you&apos;re ready to prove your performance.
          </motion.p>
          <div className="mt-7 flex items-center justify-center gap-3">
            <Segmented options={[{ label: "Monthly", value: "monthly" }, { label: "Annual", value: "annual" }]} value={cycle} onChange={setCycle} />
            <span className="rounded-full bg-[var(--positive-soft)] px-2.5 py-1 text-[11.5px] font-semibold text-[var(--positive)]">Save 20%</span>
          </div>
        </div>

        {/* Plans */}
        <div className="mt-12 grid grid-cols-1 gap-5 lg:grid-cols-3">
          {plans.map((p, i) => {
            const price = cycle === "annual" ? Math.round(p.price * 0.8) : p.price;
            return (
              <motion.div key={p.id} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: EASE, delay: i * 0.1 }}
                className={cn("relative flex flex-col rounded-[var(--radius-xl)] border p-6", p.highlight ? "border-border-strong bg-panel-2 gradient-border" : "surface border-border")}>
                {p.highlight && (
                  <span className="absolute -top-3 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-full bg-[var(--primary)] px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-[var(--primary-fg)]">
                    <Sparkles size={11} /> Most popular
                  </span>
                )}
                <div className="text-[15px] font-semibold text-text">{p.name}</div>
                <div className="mt-1 text-[12.5px] text-muted">{p.tagline}</div>
                <div className="mt-5 flex items-baseline gap-1">
                  <span className="display text-[42px] font-bold text-text">${price}</span>
                  <span className="text-[13px] text-muted">/mo</span>
                </div>
                <div className="mt-1 text-[12px] text-faint">{p.accounts}{cycle === "annual" && p.price > 0 ? " · billed annually" : ""}</div>
                <Link href="/settings/billing" className={cn("mt-5 flex h-11 items-center justify-center rounded-[var(--radius-md)] text-[14px] font-semibold transition", p.highlight ? "bg-[var(--primary)] text-[var(--primary-fg)] hover:bg-[var(--primary-hover)]" : "border border-border-strong text-text hover:bg-panel-3")}>
                  {p.current ? "Current plan" : p.cta}
                </Link>
                <div className="mt-6 space-y-2.5 border-t border-border pt-5">
                  {p.features.map((f) => (
                    <div key={f} className="flex items-start gap-2.5 text-[13px] text-text-2">
                      <Check size={15} className="mt-0.5 shrink-0 text-text" /> {f}
                    </div>
                  ))}
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* FAQ */}
        <div className="mx-auto mt-20 max-w-2xl">
          <h2 className="text-center text-[24px] font-semibold tracking-tight text-text">Frequently asked questions</h2>
          <div className="mt-8 space-y-3">
            {pricingFaq.map((f) => (
              <div key={f.q} className="surface rounded-[var(--radius-lg)] border border-border p-5">
                <div className="text-[14px] font-semibold text-text">{f.q}</div>
                <p className="mt-1.5 text-[13.5px] leading-relaxed text-muted">{f.a}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="mx-auto mt-16 max-w-2xl rounded-[var(--radius-xl)] border border-border bg-panel-2 p-8 text-center">
          <h3 className="display text-[26px] font-bold tracking-tight text-text">Ready to prove your edge?</h3>
          <p className="mt-2 text-[14px] text-muted">Join 40,000+ traders building verified track records on Adex ONE.</p>
          <Link href="/register" className="mt-5 inline-flex h-11 items-center gap-1.5 rounded-[var(--radius-md)] bg-[var(--primary)] px-6 text-[14.5px] font-semibold text-[var(--primary-fg)] transition hover:bg-[var(--primary-hover)]">
            Get started free
          </Link>
        </div>
      </main>
    </div>
  );
}
