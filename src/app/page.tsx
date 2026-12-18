"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { motion, useInView } from "motion/react";
import {
  ArrowRight, ArrowUpRight, Check, Minus, Plus, BadgeCheck, LineChart,
  NotebookPen, Sparkles, Trophy, FlaskConical, Zap, ShieldCheck, Snowflake,
} from "lucide-react";
import { Wordmark } from "@/components/brand";
import { ThemeToggle } from "@/components/theme-toggle";
import { HeroChart } from "@/components/landing/hero-chart";
import { cn } from "@/lib/utils";

const EASE = [0.16, 1, 0.3, 1] as const;

function Reveal({ children, delay = 0, className }: { children: React.ReactNode; delay?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.15 });
  return (
    <motion.div ref={ref} initial={{ opacity: 0, y: 16 }} animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }} transition={{ duration: 0.85, ease: EASE, delay }} className={className}>
      {children}
    </motion.div>
  );
}

function LineRise({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.3 });
  return (
    <span ref={ref} className="block overflow-hidden pb-[0.12em]">
      <motion.span className="block" initial={{ y: "115%" }} animate={inView ? { y: 0 } : { y: "115%" }} transition={{ duration: 1.05, ease: EASE, delay }}>
        {children}
      </motion.span>
    </span>
  );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <Reveal>
      <div className="flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.22em] text-faint">
        <span className="h-px w-8 bg-border-strong" />
        {children}
      </div>
    </Reveal>
  );
}

const FEATURES = [
  { icon: NotebookPen, title: "Smart journal", body: "Log trades in seconds — or let MT5 sync them automatically. Every entry is private by default and instantly turned into metrics." },
  { icon: LineChart, title: "Real analytics", body: "Win rate, profit factor, expectancy, R-multiple, equity curve, session and strategy breakdowns — computed from your actual trades." },
  { icon: BadgeCheck, title: "Verified results", body: "Connect MetaTrader 5 with our read-only EA and earn a Verified badge. Prove your edge with authenticated, tamper-evident data." },
  { icon: Sparkles, title: "AI intelligence", body: "Pattern detection grounded in your own history — not generic advice. Find what's quietly costing you money." },
  { icon: FlaskConical, title: "Backtesting lab", body: "Validate a strategy trade-by-trade in a sandbox that never touches your live stats. Includes the 15-day challenge." },
  { icon: Trophy, title: "Verified leaderboard", body: "Rank against real traders worldwide. Verified and unverified clearly separated — no fake gurus." },
];

const STEPS = [
  { n: "01", title: "Create your account", body: "Sign up free in under a minute. Email verification, no card required." },
  { n: "02", title: "Log or connect", body: "Journal manually, import an MT5 report, or connect MT5 for automatic verified sync." },
  { n: "03", title: "Prove your edge", body: "Watch your analytics build, earn the Verified badge, and climb the leaderboard." },
];

const FAQS = [
  { q: "Is it really free?", a: "Yes. The core journal, analytics, backtesting, MT5 connection and leaderboard are free for everyone. Pro unlocks higher limits and advanced AI." },
  { q: "How does MT5 verification work?", a: "You install our read-only Expert Advisor in MetaTrader 5 and paste a sync token. It pushes your closed deals to us automatically — it can never place or cancel trades, and we never see your broker password." },
  { q: "What makes a result 'verified'?", a: "Only trades that arrive through the authenticated MT5 sync count toward verified stats and the Verified badge. Manually entered trades are always labelled unverified." },
  { q: "Do you store my broker password?", a: "Never. The MT5 connection uses an investor/read-only Expert Advisor and a token you can rotate or revoke anytime." },
  { q: "Can I keep my trades private?", a: "Yes — every profile is private by default. You control exactly which stats, if any, appear publicly and on the leaderboard." },
];

export default function Landing() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <div className="relative min-h-screen bg-bg">
      {/* NAV */}
      <header className="sticky top-0 z-50 border-b border-border/60 bg-bg/80 backdrop-blur-xl">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-6">
          <Wordmark size={13} />
          <nav className="hidden items-center gap-8 text-[13px] text-muted md:flex">
            <a href="#features" className="transition hover:text-text">Features</a>
            <a href="#verified" className="transition hover:text-text">Verified</a>
            <a href="#how" className="transition hover:text-text">How it works</a>
            <Link href="/pricing" className="transition hover:text-text">Pricing</Link>
            <a href="#faq" className="transition hover:text-text">FAQ</a>
          </nav>
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <Link href="/login" className="hidden text-[13px] text-muted transition hover:text-text sm:block">Sign in</Link>
            <Link href="/register" className="rounded-full bg-[var(--primary)] px-3.5 py-1.5 text-[13px] font-medium text-[var(--primary-fg)] transition hover:bg-[var(--primary-hover)]">Start free</Link>
          </div>
        </div>
      </header>

      {/* HERO */}
      <section className="relative overflow-hidden">
        <HeroChart />
        <div className="relative z-10 mx-auto max-w-6xl px-6 pt-24 pb-16 sm:pt-32">
          <Reveal>
            <div className="mx-auto flex w-fit items-center gap-2 rounded-full border border-border bg-bg/50 py-1 pl-1 pr-3 text-[11px] text-muted backdrop-blur-md">
              <span className="mono-tag rounded-full bg-[var(--positive-soft)] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[var(--positive)]">Live</span>
              <span>Free journal · Verified MT5 leaderboard</span>
            </div>
          </Reveal>

          <h1 className="display mx-auto mt-8 max-w-[18ch] text-center text-[clamp(36px,5.6vw,76px)] text-text" style={{ lineHeight: 1.0, letterSpacing: "-0.04em", fontWeight: 560 }}>
            <LineRise delay={0.05}>The trading record</LineRise>
            <LineRise delay={0.16}>that <span className="text-muted">proves</span> your edge.</LineRise>
          </h1>

          <Reveal delay={0.45}>
            <p className="mx-auto mt-7 max-w-[50ch] text-center text-[17px] leading-[1.55] text-muted">
              Journal every trade, analyze your real edge with AI, and connect MetaTrader 5
              for automatically verified results. Then prove it on a leaderboard that can't be faked.
            </p>
          </Reveal>

          <Reveal delay={0.55}>
            <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link href="/register" className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[var(--primary)] px-7 text-[14px] font-medium text-[var(--primary-fg)] transition hover:bg-[var(--primary-hover)] sm:w-auto">
                Start free <ArrowRight size={16} />
              </Link>
              <Link href="/login" className="flex h-12 w-full items-center justify-center gap-2 rounded-full border border-border bg-panel-2/50 px-7 text-[14px] font-medium text-text backdrop-blur-md transition hover:border-border-strong sm:w-auto">
                Sign in
              </Link>
            </div>
            <div className="mono-tag mt-4 text-center text-[10.5px] uppercase tracking-[0.15em] text-faint">No card · Free forever plan · Verified in minutes</div>
          </Reveal>
        </div>
      </section>

      {/* TRUST STRIP */}
      <section className="border-y border-border bg-panel/40">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-px px-6 py-0 sm:grid-cols-4">
          {[
            ["Read-only", "MT5 connection"],
            ["Verified", "tamper-evident stats"],
            ["Private", "by default"],
            ["Free", "core platform"],
          ].map(([a, b], i) => (
            <Reveal key={a} delay={i * 0.06} className="px-2 py-7 text-center">
              <div className="display text-[20px] font-bold text-text">{a}</div>
              <div className="mt-1 text-[12px] text-muted">{b}</div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* FEATURES */}
      <section id="features" className="mx-auto max-w-6xl px-6 py-24 sm:py-32">
        <SectionLabel>Everything in one place</SectionLabel>
        <Reveal delay={0.1}>
          <h2 className="display mt-5 max-w-[20ch] text-[clamp(28px,4vw,46px)] text-text" style={{ letterSpacing: "-0.03em", fontWeight: 540, lineHeight: 1.05 }}>
            A serious platform for serious traders.
          </h2>
        </Reveal>
        <div className="mt-14 grid grid-cols-1 gap-px overflow-hidden rounded-[var(--radius-xl)] border border-border bg-border sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f, i) => (
            <Reveal key={f.title} delay={(i % 3) * 0.08}>
              <div className="h-full bg-bg p-7 transition hover:bg-panel-2">
                <div className="grid h-11 w-11 place-items-center rounded-xl bg-panel-3 text-text">
                  <f.icon size={19} />
                </div>
                <h3 className="mt-5 text-[16px] font-semibold text-text">{f.title}</h3>
                <p className="mt-2 text-[13.5px] leading-relaxed text-muted">{f.body}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* VERIFIED — the differentiator */}
      <section id="verified" className="border-y border-border bg-panel/30">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-6 py-24 lg:grid-cols-2 sm:py-32">
          <div>
            <SectionLabel>The trust layer</SectionLabel>
            <Reveal delay={0.1}>
              <h2 className="display mt-5 text-[clamp(28px,4vw,46px)] text-text" style={{ letterSpacing: "-0.03em", fontWeight: 540, lineHeight: 1.05 }}>
                Verified results nobody can fake.
              </h2>
            </Reveal>
            <Reveal delay={0.2}>
              <p className="mt-5 max-w-[46ch] text-[15px] leading-relaxed text-muted">
                Anyone can type numbers into a journal. Connect MetaTrader 5 with our read-only
                Expert Advisor and your closed trades flow in automatically — authenticated,
                deduplicated, and marked <span className="font-semibold text-text">Verified</span>.
                Manual entries stay clearly labelled unverified.
              </p>
            </Reveal>
            <div className="mt-7 space-y-3">
              {[
                "No broker password — ever. Read-only EA only.",
                "Original MT5 deal IDs preserved, duplicates blocked.",
                "Verified badge next to your name, profile and leaderboard rank.",
                "Rotate or revoke your sync token anytime.",
              ].map((t, i) => (
                <Reveal key={t} delay={0.25 + i * 0.07}>
                  <div className="flex items-start gap-3 text-[13.5px] text-text-2">
                    <ShieldCheck size={16} className="mt-0.5 shrink-0 text-[var(--positive)]" /> {t}
                  </div>
                </Reveal>
              ))}
            </div>
            <Reveal delay={0.5}>
              <Link href="/register" className="mt-8 inline-flex items-center gap-2 text-[14px] font-medium text-text hover:underline">
                Get your verified badge <ArrowUpRight size={15} />
              </Link>
            </Reveal>
          </div>

          <Reveal delay={0.2}>
            <div className="rounded-[var(--radius-xl)] border border-border bg-bg p-6">
              <div className="flex items-center justify-between border-b border-border pb-4">
                <span className="text-[12px] font-medium uppercase tracking-wider text-faint">Leaderboard</span>
                <span className="flex items-center gap-1 rounded-full border border-[var(--positive)]/40 bg-[var(--positive-soft)] px-2 py-0.5 text-[10px] font-semibold text-[var(--positive)]"><BadgeCheck size={11} /> Verified filter</span>
              </div>
              <div className="mt-2 divide-y divide-border">
                {[
                  { r: 1, n: "Verified trader", pnl: "+$48,210", wr: "71%", v: true },
                  { r: 2, n: "Verified trader", pnl: "+$31,905", wr: "64%", v: true },
                  { r: 3, n: "Manual entry", pnl: "+$27,400", wr: "69%", v: false },
                  { r: 4, n: "Verified trader", pnl: "+$19,880", wr: "58%", v: true },
                ].map((row) => (
                  <div key={row.r} className="flex items-center gap-3 py-3">
                    <span className="w-5 text-[12px] font-bold text-muted">{row.r}</span>
                    <div className="h-8 w-8 rounded-full bg-panel-3" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className="truncate text-[13px] font-semibold text-text">{row.n}</span>
                        {row.v
                          ? <span className="flex items-center gap-0.5 rounded-full border border-[var(--positive)]/40 bg-[var(--positive-soft)] px-1.5 py-0.5 text-[9px] font-semibold text-[var(--positive)]"><BadgeCheck size={9} /> Verified</span>
                          : <span className="rounded-full border border-[var(--warning)]/40 px-1.5 py-0.5 text-[9px] font-semibold text-[var(--warning)]">Unverified</span>}
                      </div>
                      <div className="text-[11px] text-muted">Win rate {row.wr}</div>
                    </div>
                    <span className="tabular text-[13px] font-semibold text-[var(--positive)]">{row.pnl}</span>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how" className="mx-auto max-w-6xl px-6 py-24 sm:py-32">
        <SectionLabel>Three steps</SectionLabel>
        <Reveal delay={0.1}>
          <h2 className="display mt-5 text-[clamp(28px,4vw,46px)] text-text" style={{ letterSpacing: "-0.03em", fontWeight: 540 }}>
            From zero to verified in minutes.
          </h2>
        </Reveal>
        <div className="mt-14 grid gap-px overflow-hidden rounded-[var(--radius-xl)] border border-border bg-border md:grid-cols-3">
          {STEPS.map((s, i) => (
            <Reveal key={s.n} delay={i * 0.1}>
              <div className="h-full bg-bg p-8">
                <div className="mono-tag text-[13px] font-bold text-faint">{s.n}</div>
                <h3 className="mt-4 text-[17px] font-semibold text-text">{s.title}</h3>
                <p className="mt-2 text-[13.5px] leading-relaxed text-muted">{s.body}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* CHRISTMAS CHALLENGE */}
      <section className="border-y border-border bg-panel/30">
        <div className="mx-auto max-w-6xl px-6 py-20">
          <Reveal>
            <div className="relative overflow-hidden rounded-[var(--radius-xl)] border border-[var(--accent)]/40 bg-gradient-to-br from-[var(--accent-soft)] to-transparent p-8 sm:p-12">
              <div className="grid-bg absolute inset-0 opacity-20" />
              <div className="relative flex flex-wrap items-center gap-6">
                <div className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-[var(--accent)] text-[var(--accent-fg)]">
                  <Snowflake size={26} />
                </div>
                <div className="min-w-0 flex-1">
                  <h2 className="display text-[clamp(22px,3vw,34px)] font-bold text-text" style={{ letterSpacing: "-0.02em" }}>
                    The 15-Day Christmas Backtesting Challenge
                  </h2>
                  <p className="mt-2 max-w-[60ch] text-[14px] leading-relaxed text-text-2">
                    Take 15 days off live trading and backtest your strategy. Come back stronger,
                    more disciplined, and with data behind every decision.
                  </p>
                </div>
                <Link href="/register" className="flex h-11 items-center gap-2 rounded-full bg-[var(--primary)] px-6 text-[14px] font-medium text-[var(--primary-fg)] transition hover:bg-[var(--primary-hover)]">
                  Join the challenge <ArrowRight size={15} />
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* PRICING TEASER */}
      <section className="mx-auto max-w-6xl px-6 py-24 sm:py-32">
        <div className="grid gap-px overflow-hidden rounded-[var(--radius-xl)] border border-border bg-border md:grid-cols-3">
          {[
            { tier: "Starter", price: "$0", tag: "Free forever", feats: ["Unlimited manual journal", "Core analytics", "1 MT5 connection", "Backtesting", "Leaderboard"] },
            { tier: "Pro", price: "$29", tag: "Most popular", feats: ["Everything in Starter", "Unlimited AI insights", "5 MT5 connections", "Advanced analytics", "Priority sync"], hot: true },
            { tier: "Elite", price: "$79", tag: "For funded traders", feats: ["Everything in Pro", "Unlimited connections", "Verified competitions", "Early features", "Dedicated support"] },
          ].map((p) => (
            <Reveal key={p.tier}>
              <div className={cn("flex h-full flex-col bg-bg p-7", p.hot && "bg-panel-2")}>
                <div className="flex items-center justify-between">
                  <span className="text-[15px] font-semibold text-text">{p.tier}</span>
                  <span className={cn("rounded-full px-2 py-0.5 text-[10px] font-semibold", p.hot ? "bg-[var(--accent)] text-[var(--accent-fg)]" : "bg-panel-3 text-muted")}>{p.tag}</span>
                </div>
                <div className="mt-4 flex items-baseline gap-1">
                  <span className="display text-[34px] font-bold text-text">{p.price}</span>
                  <span className="text-[13px] text-muted">/mo</span>
                </div>
                <div className="mt-5 flex-1 space-y-2.5">
                  {p.feats.map((f) => (
                    <div key={f} className="flex items-center gap-2 text-[13px] text-text-2">
                      <Check size={14} className="shrink-0 text-[var(--positive)]" /> {f}
                    </div>
                  ))}
                </div>
                <Link href="/register" className={cn("mt-6 flex h-11 items-center justify-center rounded-full text-[13.5px] font-medium transition", p.hot ? "bg-[var(--primary)] text-[var(--primary-fg)] hover:bg-[var(--primary-hover)]" : "border border-border text-text hover:border-border-strong")}>
                  {p.price === "$0" ? "Start free" : `Choose ${p.tier}`}
                </Link>
              </div>
            </Reveal>
          ))}
        </div>
        <Reveal><p className="mt-5 text-center text-[12.5px] text-muted">Pay in USDT on-chain. No card required. Cancel anytime.</p></Reveal>
      </section>

      {/* FAQ */}
      <section id="faq" className="border-t border-border">
        <div className="mx-auto max-w-3xl px-6 py-24 sm:py-28">
          <SectionLabel>Questions</SectionLabel>
          <Reveal delay={0.1}>
            <h2 className="display mt-5 text-[clamp(26px,3.5vw,40px)] text-text" style={{ letterSpacing: "-0.03em", fontWeight: 540 }}>
              Everything you need to know.
            </h2>
          </Reveal>
          <div className="mt-12 divide-y divide-border border-y border-border">
            {FAQS.map((f, i) => (
              <div key={f.q}>
                <button onClick={() => setOpenFaq(openFaq === i ? null : i)} className="flex w-full items-center justify-between gap-4 py-5 text-left">
                  <span className="text-[15px] font-medium text-text">{f.q}</span>
                  {openFaq === i ? <Minus size={17} className="shrink-0 text-muted" /> : <Plus size={17} className="shrink-0 text-muted" />}
                </button>
                <motion.div initial={false} animate={{ height: openFaq === i ? "auto" : 0, opacity: openFaq === i ? 1 : 0 }} transition={{ duration: 0.3, ease: EASE }} className="overflow-hidden">
                  <p className="pb-5 text-[14px] leading-relaxed text-muted">{f.a}</p>
                </motion.div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="border-t border-border">
        <div className="mx-auto max-w-6xl px-6 py-28 text-center sm:py-36">
          <Reveal>
            <h2 className="display mx-auto max-w-[16ch] text-[clamp(32px,5vw,62px)] text-text" style={{ letterSpacing: "-0.04em", fontWeight: 560, lineHeight: 1.02 }}>
              Start proving your edge today.
            </h2>
          </Reveal>
          <Reveal delay={0.15}>
            <p className="mx-auto mt-6 max-w-[42ch] text-[16px] text-muted">
              Free to start. Verified in minutes. Built for traders who are done guessing.
            </p>
          </Reveal>
          <Reveal delay={0.25}>
            <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link href="/register" className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[var(--primary)] px-8 text-[14px] font-medium text-[var(--primary-fg)] transition hover:bg-[var(--primary-hover)] sm:w-auto">
                Create your free account <ArrowRight size={16} />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 py-10 sm:flex-row">
          <Wordmark size={12} />
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[12.5px] text-muted">
            <a href="#features" className="hover:text-text">Features</a>
            <Link href="/pricing" className="hover:text-text">Pricing</Link>
            <Link href="/login" className="hover:text-text">Sign in</Link>
            <Link href="/register" className="hover:text-text">Start free</Link>
          </div>
          <div className="mono-tag text-[10.5px] uppercase tracking-[0.15em] text-faint">© {new Date().getFullYear()} Adex ONE</div>
        </div>
      </footer>
    </div>
  );
}
