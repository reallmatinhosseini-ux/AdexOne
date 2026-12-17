"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { motion, useScroll, useTransform } from "motion/react";
import {
  ArrowRight, ArrowUpRight, Check, Sparkles, Crown, TrendingUp, TrendingDown,
  Trophy, Users, LineChart, ShieldCheck, Flame, Target, Gem, Medal, Plus, Minus,
} from "lucide-react";
import { Wordmark } from "@/components/brand";
import { ThemeToggle } from "@/components/theme-toggle";
import { ProductShot } from "@/components/product-shot";
import { Avatar } from "@/components/ui";
import { RiseLine, Fade, Parallax, Counter, Eyebrow, EASE } from "@/components/landing/bits";
import { plans } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

const FLAGS = ["🇺🇸", "🇬🇧", "🇯🇵", "🇧🇷", "🇩🇪", "🇸🇬", "🇮🇳", "🇳🇬", "🇮🇹", "🇪🇸", "🇨🇦", "🇦🇺", "🇫🇷", "🇰🇷", "🇿🇦", "🇦🇪"];

/* ---------- inline visuals ---------- */
function AIPanel() {
  return (
    <div className="surface w-full overflow-hidden rounded-[14px] border border-border p-5 shadow-[var(--shadow-lg)]">
      <div className="flex items-center gap-2 border-b border-border pb-3">
        <div className="grid h-8 w-8 place-items-center rounded-lg bg-panel-3"><Sparkles size={15} className="text-text" /></div>
        <span className="text-[13px] font-semibold text-text">Adex Intelligence</span>
        <span className="ml-auto flex items-center gap-1.5 text-[11px] text-muted"><span className="live-dot h-1.5 w-1.5 rounded-full bg-[var(--positive)]" /> Analyzing 148 trades</span>
      </div>
      <div className="mt-4 space-y-3">
        <div className="ml-auto w-fit max-w-[75%] rounded-2xl rounded-tr-sm bg-[var(--primary)] px-3.5 py-2 text-[12.5px] text-[var(--primary-fg)]">What&apos;s costing me the most?</div>
        <div className="w-fit max-w-[88%] rounded-2xl rounded-tl-sm border border-border bg-panel-2 px-3.5 py-2.5 text-[12.5px] leading-relaxed text-text-2">
          Revenge trading. After a loss your win rate collapses to <b className="text-text">38%</b> and risk jumps <b className="text-text">1.8×</b>. A 30-minute cooldown would have saved <b className="text-[var(--positive)]">$3,200</b> this quarter.
        </div>
      </div>
    </div>
  );
}

const leaders = [
  { r: 1, n: "Kenji Nakamura", f: "🇯🇵", g: 148.2, t: "Legend" },
  { r: 2, n: "Sofia Marino", f: "🇮🇹", g: 142.8, t: "Legend" },
  { r: 3, n: "Lucas Silva", f: "🇧🇷", g: 131.4, t: "Master" },
  { r: 8, n: "You", f: "🇬🇧", g: 104.6, t: "Expert", me: true },
];

export default function Landing() {
  const [email, setEmail] = useState("");
  const [joined, setJoined] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);

  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll();
  const bar = scrollYProgress;
  const { scrollYProgress: heroP } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const heroShotY = useTransform(heroP, [0, 1], [0, 140]);
  const heroShotScale = useTransform(heroP, [0, 1], [1, 1.06]);
  const heroTextY = useTransform(heroP, [0, 1], [0, -60]);

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-bg">
      <motion.div className="fixed inset-x-0 top-0 z-[60] h-[2px] origin-left bg-text" style={{ scaleX: bar }} />

      {/* NAV */}
      <header className="sticky top-0 z-50 px-4 pt-4">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <Wordmark size={15} />
          <nav className="glass absolute left-1/2 hidden -translate-x-1/2 items-center gap-0.5 rounded-full border border-border p-1 lg:flex">
            {[["Edge", "#edge"], ["Performance", "#performance"], ["Compete", "#compete"], ["Pricing", "#pricing"]].map(([l, h]) => (
              <a key={l} href={h} className="rounded-full px-3.5 py-1.5 text-[13px] font-medium text-muted transition hover:bg-panel-3 hover:text-text">{l}</a>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Link href="/login" className="hidden text-[13px] font-medium text-muted transition hover:text-text sm:block">Sign in</Link>
            <Link href="/register" className="rounded-full bg-[var(--primary)] px-4 py-2 text-[13px] font-semibold text-[var(--primary-fg)] transition hover:bg-[var(--primary-hover)]">Get started</Link>
          </div>
        </div>
      </header>

      {/* ===== HERO ===== */}
      <section ref={heroRef} className="relative overflow-hidden px-6 pt-20 pb-28 sm:pt-28">
        {/* Light beam / god-ray */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          {/* starfield */}
          <div className="absolute inset-0" style={{
            backgroundImage: "radial-gradient(1.4px 1.4px at 18% 22%, color-mix(in srgb,var(--text) 55%,transparent), transparent), radial-gradient(1px 1px at 33% 42%, color-mix(in srgb,var(--text) 40%,transparent), transparent), radial-gradient(1.6px 1.6px at 62% 18%, color-mix(in srgb,var(--text) 50%,transparent), transparent), radial-gradient(1px 1px at 78% 36%, color-mix(in srgb,var(--text) 42%,transparent), transparent), radial-gradient(1.2px 1.2px at 88% 14%, color-mix(in srgb,var(--text) 45%,transparent), transparent), radial-gradient(1px 1px at 48% 10%, color-mix(in srgb,var(--text) 38%,transparent), transparent), radial-gradient(1.3px 1.3px at 8% 48%, color-mix(in srgb,var(--text) 40%,transparent), transparent), radial-gradient(1px 1px at 92% 52%, color-mix(in srgb,var(--text) 36%,transparent), transparent)",
            maskImage: "radial-gradient(75% 65% at 50% 0%, #000, transparent 80%)",
          }} />
          <div className="grid-bg absolute inset-0 opacity-[0.2]" style={{ maskImage: "radial-gradient(70% 60% at 50% 0%, #000, transparent 75%)" }} />
          {/* source bloom */}
          <div className="absolute left-1/2 top-[-120px] h-[820px] w-[1200px] -translate-x-1/2" style={{ background: "radial-gradient(42% 54% at 50% 0%, color-mix(in srgb, var(--text) 22%, transparent), transparent 70%)" }} />
          <div className="absolute left-1/2 top-[-30px] h-10 w-[420px] -translate-x-1/2 rounded-full blur-[40px]" style={{ background: "color-mix(in srgb, var(--text) 55%, transparent)" }} />
          {/* beam */}
          <div className="absolute left-1/2 top-0 h-[660px] w-[230px] -translate-x-1/2 blur-[80px]" style={{ background: "linear-gradient(to bottom, color-mix(in srgb, var(--text) 40%, transparent), transparent 66%)" }} />
          <div className="absolute left-1/2 top-0 h-[640px] w-[3px] -translate-x-1/2 blur-[1.5px]" style={{ background: "linear-gradient(to bottom, color-mix(in srgb, var(--text) 100%, transparent), color-mix(in srgb, var(--text) 20%, transparent) 52%, transparent 84%)" }} />
          <div className="absolute left-1/2 top-[320px] h-[380px] w-[680px] -translate-x-1/2 blur-[100px]" style={{ background: "radial-gradient(50% 50% at 50% 50%, color-mix(in srgb, var(--text) 11%, transparent), transparent 70%)" }} />
        </div>

        {/* Floating market cards */}
        {[
          { cls: "left-[3%] top-[120px]", name: "Bitcoin", sym: "BTC", price: "$68,284", up: true },
          { cls: "left-[7%] top-[300px]", name: "Ethereum", sym: "ETH", price: "$3,542", up: false },
          { cls: "right-[3%] top-[120px]", name: "Gold", sym: "XAU", price: "$2,341", up: true },
          { cls: "right-[7%] top-[300px]", name: "Nasdaq", sym: "NAS", price: "18,642", up: true },
        ].map((c, i) => (
          <motion.div key={c.name} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: EASE, delay: 0.6 + i * 0.12 }}
            className={cn("absolute z-10 hidden items-center gap-2.5 rounded-xl border border-border bg-panel/60 px-3 py-2 backdrop-blur-md xl:flex", c.cls)}>
            <div className="grid h-8 w-8 place-items-center rounded-lg bg-panel-3 text-[11px] font-bold text-text">{c.sym[0]}</div>
            <div><div className="text-[12.5px] font-semibold text-text">{c.name}</div><div className="flex items-center gap-1 text-[11px] text-muted"><span className="tabular">{c.price}</span>{c.up ? <TrendingUp size={11} className="text-[var(--positive)]" /> : <TrendingDown size={11} className="text-[var(--negative)]" />}</div></div>
          </motion.div>
        ))}

        <motion.div style={{ y: heroTextY }} className="relative z-10 mx-auto max-w-5xl text-center">
          <Fade>
            <div className="mx-auto flex w-fit items-center gap-2 rounded-full border border-border bg-panel-2 px-3.5 py-1.5 text-[12px] font-medium text-muted">
              <span className="live-dot h-1.5 w-1.5 rounded-full bg-[var(--positive)]" /> The trading intelligence platform
            </div>
          </Fade>

          <h1 className="display mt-7 text-[clamp(56px,13vw,150px)] font-bold uppercase leading-[0.84] tracking-[-0.03em] text-text">
            <RiseLine delay={0.05}>Your edge.</RiseLine>
            <RiseLine delay={0.15}><span className="text-shimmer">Measured.</span></RiseLine>
          </h1>

          <Fade delay={0.3} className="mx-auto mt-8 max-w-xl text-[17px] leading-relaxed text-muted">
            Stop guessing. Adex ONE turns your raw trading history into a measurable, verifiable
            edge — then puts you on the global stage.
          </Fade>

          <Fade delay={0.42}>
            <form onSubmit={(e) => { e.preventDefault(); if (email) setJoined(true); }} className="mx-auto mt-9 flex max-w-md flex-col gap-2.5 sm:flex-row">
              {joined ? (
                <div className="flex h-12 flex-1 items-center justify-center gap-2 rounded-full border border-border bg-panel-2 text-[14px] font-medium text-text"><Check size={16} className="text-[var(--positive)]" /> You&apos;re in. Welcome.</div>
              ) : (
                <>
                  <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" required placeholder="you@email.com" className="h-12 flex-1 rounded-full border border-border bg-panel-2 px-5 text-[14.5px] text-text placeholder:text-faint focus:border-border-strong focus:outline-none" />
                  <button type="submit" className="flex h-12 items-center justify-center gap-1.5 rounded-full bg-[var(--primary)] px-6 text-[14px] font-semibold text-[var(--primary-fg)] transition hover:bg-[var(--primary-hover)]">Claim your edge <ArrowRight size={16} /></button>
                </>
              )}
            </form>
          </Fade>
        </motion.div>

        {/* hero product */}
        <motion.div style={{ y: heroShotY, scale: heroShotScale }} initial={{ opacity: 0, y: 60 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1.1, ease: EASE, delay: 0.4 }} className="relative z-10 mx-auto mt-16 max-w-5xl">
          <div className="pointer-events-none absolute -inset-x-10 -top-10 bottom-0" style={{ background: "radial-gradient(55% 45% at 50% 20%, color-mix(in srgb, var(--text) 10%, transparent), transparent 70%)" }} />
          <div className="relative"><ProductShot /></div>
          <motion.div animate={{ y: [0, -9, 0] }} transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }} className="absolute -left-5 top-20 hidden items-center gap-2 rounded-xl border border-border bg-elevated px-3 py-2 shadow-[var(--shadow-lg)] lg:flex">
            <Crown size={15} className="text-[var(--warning)]" /><div><div className="text-[10px] text-muted">World rank</div><div className="display text-[14px] font-bold text-text">#8 ↑4</div></div>
          </motion.div>
          <motion.div animate={{ y: [0, 9, 0] }} transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }} className="absolute -right-5 bottom-24 hidden rounded-xl border border-border bg-elevated px-3 py-2 shadow-[var(--shadow-lg)] lg:block">
            <div className="text-[10px] text-muted">Verified gain</div><div className="display text-[16px] font-bold text-[var(--positive)]">+143.5%</div>
          </motion.div>
        </motion.div>
      </section>

      {/* ===== TRUSTED BY ===== */}
      <section className="relative z-10 mx-auto max-w-5xl px-6 py-14">
        <Fade className="text-center text-[12px] font-medium uppercase tracking-[0.2em] text-faint">Syncs with the platforms you already trade on</Fade>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-x-10 gap-y-5 opacity-70">
          {["MetaTrader 5", "MetaTrader 4", "cTrader", "FTMO", "IC Markets", "Binance", "TradingView"].map((b, i) => (
            <Fade key={b} delay={i * 0.05}><span className="text-[16px] font-semibold tracking-tight text-muted transition hover:text-text">{b}</span></Fade>
          ))}
        </div>
      </section>

      {/* ===== STATS STRIP ===== */}
      <section className="relative z-10 border-y border-border">
        <div className="mx-auto grid max-w-6xl grid-cols-2 divide-x divide-y divide-border sm:grid-cols-4 sm:divide-y-0">
          {[
            { v: <Counter to={40} suffix="K+" />, k: "Active traders" },
            { v: <Counter to={2.4} prefix="$" suffix="B" decimals={1} />, k: "Volume journaled" },
            { v: <Counter to={190} />, k: "Countries" },
            { v: <Counter to={11.2} suffix="M" decimals={1} />, k: "Trades analyzed" },
          ].map((s, i) => (
            <Fade key={i} delay={i * 0.08} className="px-6 py-8 text-center">
              <div className="display text-[clamp(28px,4vw,40px)] font-bold text-text">{s.v}</div>
              <div className="mt-1 text-[12.5px] uppercase tracking-wide text-muted">{s.k}</div>
            </Fade>
          ))}
        </div>
      </section>

      {/* ===== THE PROBLEM ===== */}
      <section className="relative mx-auto max-w-6xl px-6 py-28 sm:py-36">
        <Eyebrow n="01">The problem</Eyebrow>
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1.3fr_1fr] lg:items-end">
          <h2 className="display text-[clamp(38px,7vw,92px)] font-bold uppercase leading-[0.9] tracking-tight text-text">
            <RiseLine>Stop guessing.</RiseLine>
            <RiseLine delay={0.1}><span className="text-muted">Start executing.</span></RiseLine>
          </h2>
          <Fade delay={0.2} className="max-w-md text-[16px] leading-relaxed text-muted">
            Most traders never review their trades. The ones who win treat every position like
            data. Spreadsheets break. Memory lies. Screenshots get lost. You need a system that
            holds you accountable — and proves what actually works.
          </Fade>
        </div>
        <div className="mt-14 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {[
            { k: "Scattered everywhere", v: "Trades in 5 apps, insights in none." },
            { k: "No accountability", v: "No record of why you entered — or why you broke your rules." },
            { k: "Zero proof", v: "A screenshot isn't a track record. It's a claim." },
          ].map((c, i) => (
            <Fade key={c.k} delay={i * 0.1}>
              <div className="h-full rounded-[var(--radius-lg)] border border-border bg-panel-2/40 p-6">
                <div className="font-mono text-[12px] text-faint">0{i + 1}</div>
                <div className="mt-6 text-[17px] font-semibold text-text">{c.k}</div>
                <div className="mt-1.5 text-[13.5px] leading-relaxed text-muted">{c.v}</div>
              </div>
            </Fade>
          ))}
        </div>
      </section>

      {/* ===== THE EDGE (AI) ===== */}
      <section id="edge" className="relative overflow-hidden border-y border-border bg-bg-2 py-28 sm:py-36">
        <div className="aurora-a aura absolute h-[420px] w-[420px] bg-white/[0.05]" style={{ top: "10%", left: "-5%" }} />
        <div className="relative mx-auto grid max-w-6xl grid-cols-1 items-center gap-14 px-6 lg:grid-cols-2">
          <div>
            <Eyebrow n="02">The edge</Eyebrow>
            <h2 className="display text-[clamp(38px,6vw,80px)] font-bold uppercase leading-[0.9] tracking-tight text-text">
              <RiseLine>Intelligence</RiseLine>
              <RiseLine delay={0.1}>that knows</RiseLine>
              <RiseLine delay={0.2}><span className="text-shimmer">your game.</span></RiseLine>
            </h2>
            <Fade delay={0.2} className="mt-7 max-w-md text-[16px] leading-relaxed text-muted">
              Our AI studies your actual history — not generic advice. It finds your edge, exposes
              your leaks, and tells you exactly what to fix next. Grounded in your real trades,
              every single time.
            </Fade>
            <div className="mt-7 space-y-3">
              {["Behavioral pattern detection", "Session & strategy edge analysis", "Weekly performance reviews, written for you"].map((f, i) => (
                <Fade key={f} delay={0.3 + i * 0.08}><div className="flex items-center gap-3 text-[14.5px] text-text-2"><span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-panel-3"><Check size={13} className="text-text" /></span>{f}</div></Fade>
              ))}
            </div>
          </div>
          <Parallax range={40}><Fade delay={0.2}><AIPanel /></Fade></Parallax>
        </div>
      </section>

      {/* ===== YOUR PERFORMANCE ===== */}
      <section id="performance" className="relative mx-auto max-w-6xl px-6 py-28 sm:py-36">
        <div className="text-center">
          <Eyebrow n="03"><span className="mx-auto">Your performance</span></Eyebrow>
          <h2 className="display text-[clamp(38px,7vw,92px)] font-bold uppercase leading-[0.9] tracking-tight text-text">
            <RiseLine>Every trade</RiseLine>
            <RiseLine delay={0.1}>has a <span className="text-shimmer">story.</span></RiseLine>
          </h2>
          <Fade delay={0.2} className="mx-auto mt-6 max-w-xl text-[16px] leading-relaxed text-muted">
            Equity curves, R-multiples, drawdown, expectancy, session breakdowns — the full
            anatomy of your edge, visualized beautifully.
          </Fade>
        </div>
        <Parallax range={50} className="mt-14">
          <Fade><div className="relative mx-auto max-w-4xl">
            <div className="pointer-events-none absolute -inset-x-10 -top-10 bottom-0" style={{ background: "radial-gradient(50% 45% at 50% 10%, color-mix(in srgb, var(--text) 8%, transparent), transparent 70%)" }} />
            <div className="relative"><ProductShot /></div>
          </div></Fade>
        </Parallax>
        <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {[["Win rate", 66.2, "%"], ["Profit factor", 5.0, ""], ["Avg R", 1.0, "R"], ["Consistency", 91, ""]].map(([k, n, s], i) => (
            <Fade key={k as string} delay={i * 0.08} className="rounded-[var(--radius-lg)] border border-border bg-panel-2/40 p-5 text-center">
              <div className="display text-[clamp(24px,3.4vw,34px)] font-bold text-text"><Counter to={n as number} suffix={s as string} decimals={(n as number) % 1 ? 1 : 0} /></div>
              <div className="mt-1 text-[12px] uppercase tracking-wide text-muted">{k}</div>
            </Fade>
          ))}
        </div>
      </section>

      {/* ===== THE COMPETITION ===== */}
      <section id="compete" className="relative overflow-hidden border-y border-border bg-bg-2 py-28 sm:py-36">
        <div className="relative mx-auto grid max-w-6xl grid-cols-1 items-center gap-14 px-6 lg:grid-cols-2">
          <div>
            <Eyebrow n="04">The competition</Eyebrow>
            <h2 className="display text-[clamp(38px,6vw,82px)] font-bold uppercase leading-[0.9] tracking-tight text-text">
              <RiseLine>The next level</RiseLine>
              <RiseLine delay={0.1}>is <span className="text-shimmer">earned.</span></RiseLine>
            </h2>
            <Fade delay={0.2} className="mt-7 max-w-md text-[16px] leading-relaxed text-muted">
              Climb from your country leaderboard to #1 Trader Worldwide. Verified, risk-adjusted,
              impossible to fake. Weekly, monthly, all-time. Earn your tier.
            </Fade>
            <div className="mt-7 flex flex-wrap gap-2.5">
              {["Legend", "Master", "Expert", "Pro"].map((t) => <span key={t} className="rounded-full border border-border bg-panel px-3 py-1 text-[12px] font-semibold text-text-2">{t}</span>)}
            </div>
          </div>
          <Parallax range={40}>
            <Fade delay={0.15}>
              <div className="surface overflow-hidden rounded-[14px] border border-border shadow-[var(--shadow-lg)]">
                <div className="flex items-center gap-2 border-b border-border px-4 py-3 text-[12px] font-semibold uppercase tracking-wide text-[var(--warning)]"><Crown size={14} /> Global rankings · all-time</div>
                {leaders.map((l) => (
                  <div key={l.r} className={cn("flex items-center gap-3 border-b border-border px-4 py-3 last:border-0", l.me && "bg-panel-2")}>
                    <span className={cn("display w-6 text-[16px] font-bold", l.r === 1 ? "text-[var(--warning)]" : "text-muted")}>{l.r}</span>
                    <span className="text-[16px]">{l.f}</span>
                    <Avatar name={l.n} size={30} />
                    <span className="flex-1 text-[13.5px] font-semibold text-text">{l.n}{l.me && <span className="ml-1.5 rounded-full bg-panel-3 px-1.5 py-0.5 text-[10px] text-muted">You</span>}</span>
                    <span className="rounded-full bg-panel-3 px-2 py-0.5 text-[10.5px] font-semibold text-muted">{l.t}</span>
                    <span className="tabular w-16 text-right text-[14px] font-bold text-[var(--positive)]">+{l.g}%</span>
                  </div>
                ))}
              </div>
            </Fade>
          </Parallax>
        </div>
      </section>

      {/* ===== THE COMMUNITY ===== */}
      <section className="relative mx-auto max-w-6xl px-6 py-28 text-center sm:py-36">
        <Eyebrow n="05"><span className="mx-auto">The community</span></Eyebrow>
        <h2 className="display text-[clamp(44px,9vw,120px)] font-bold uppercase leading-[0.86] tracking-tight text-text">
          <RiseLine><Counter to={40} suffix="K" className="text-shimmer" /> traders.</RiseLine>
          <RiseLine delay={0.1}>One standard.</RiseLine>
        </h2>
        <Fade delay={0.2} className="mx-auto mt-7 max-w-xl text-[16px] leading-relaxed text-muted">
          Join verified, country-based communities. Share insights, follow the best, and prove your
          performance to a global network that only respects real results.
        </Fade>
      </section>
      <div className="relative overflow-hidden border-y border-border py-8">
        <div className="marquee flex w-max gap-12 text-[34px]">{[...FLAGS, ...FLAGS].map((f, i) => <span key={i} className="opacity-70">{f}</span>)}</div>
        <div className="pointer-events-none absolute inset-y-0 left-0 w-28 bg-gradient-to-r from-bg to-transparent" />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-28 bg-gradient-to-l from-bg to-transparent" />
      </div>

      {/* ===== PROGRESSION ===== */}
      <section className="relative mx-auto max-w-6xl px-6 py-28 sm:py-36">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1fr_1.1fr] lg:items-center">
          <div>
            <Eyebrow n="06">The future</Eyebrow>
            <h2 className="display text-[clamp(38px,6vw,82px)] font-bold uppercase leading-[0.9] tracking-tight text-text">
              <RiseLine>Outperform</RiseLine>
              <RiseLine delay={0.1}><span className="text-shimmer">yourself.</span></RiseLine>
            </h2>
            <Fade delay={0.2} className="mt-7 max-w-md text-[16px] leading-relaxed text-muted">
              Unlock achievements, build streaks, and climb prestige tiers as your discipline
              compounds. Progression that rewards the process — never the gamble.
            </Fade>
          </div>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            {([[Flame, "90-Day Streak"], [ShieldCheck, "Risk Master"], [Target, "Top 1%"], [Trophy, "Century"], [Gem, "Diamond Hands"], [Crown, "Country #1"]] as const).map(([Icon, name], i) => (
              <Fade key={name} delay={i * 0.06}>
                <div className="flex flex-col items-center rounded-[var(--radius-lg)] border border-border bg-panel-2/40 p-5 text-center">
                  <div className="grid h-11 w-11 place-items-center rounded-xl bg-panel-3"><Icon size={19} className="text-text" /></div>
                  <div className="mt-2.5 text-[12.5px] font-semibold text-text">{name}</div>
                </div>
              </Fade>
            ))}
          </div>
        </div>
      </section>

      {/* ===== PRICING ===== */}
      <section id="pricing" className="relative mx-auto max-w-6xl px-6 py-24">
        <div className="text-center">
          <Eyebrow n="07"><span className="mx-auto">Pricing</span></Eyebrow>
          <h2 className="display text-[clamp(38px,7vw,88px)] font-bold uppercase leading-[0.9] tracking-tight text-text"><RiseLine>Start free. Forever.</RiseLine></h2>
          <Fade delay={0.15} className="mx-auto mt-5 text-[15.5px] text-muted">No card to start. Upgrade when you&apos;re ready to prove it.</Fade>
        </div>
        <div className="mt-14 grid grid-cols-1 gap-5 lg:grid-cols-3">
          {plans.map((p, i) => (
            <Fade key={p.id} delay={i * 0.1}>
              <div className={cn("relative flex h-full flex-col rounded-[var(--radius-xl)] border p-7", p.highlight ? "border-transparent bg-panel-2 gradient-border shadow-[var(--shadow-lg)] lg:-mt-3 lg:pb-10" : "surface border-border")}>
                {p.highlight && <span className="absolute -top-3 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-full bg-[var(--primary)] px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-[var(--primary-fg)]"><Sparkles size={11} /> Most popular</span>}
                <div className="text-[16px] font-semibold text-text">{p.name}</div>
                <div className="mt-1 text-[12.5px] text-muted">{p.tagline}</div>
                <div className="mt-5 flex items-baseline gap-1.5"><span className="display text-[48px] font-bold text-text">${p.price}</span><span className="text-[13px] text-muted">{p.price === 0 ? "forever" : "/mo"}</span></div>
                <Link href="/register" className={cn("mt-6 flex h-11 items-center justify-center rounded-full text-[14px] font-semibold transition", p.highlight ? "bg-[var(--primary)] text-[var(--primary-fg)] hover:bg-[var(--primary-hover)]" : "border border-border-strong text-text hover:bg-panel-3")}>{p.price === 0 ? "Get started free" : p.cta}</Link>
                <div className="mt-6 space-y-2.5 border-t border-border pt-6">{p.features.map((f) => <div key={f} className="flex items-start gap-2.5 text-[13px] text-text-2"><Check size={15} className="mt-0.5 shrink-0 text-text" /> {f}</div>)}</div>
              </div>
            </Fade>
          ))}
        </div>
      </section>

      {/* ===== FINAL CTA ===== */}
      <section className="relative overflow-hidden px-6 py-32 sm:py-44">
        <div className="aurora-a aura absolute h-[520px] w-[640px] bg-white/[0.07]" style={{ top: "0%", left: "20%" }} />
        <div className="grid-bg pointer-events-none absolute inset-0 opacity-[0.3]" />
        <div className="relative z-10 mx-auto max-w-4xl text-center">
          <h2 className="display text-[clamp(52px,12vw,150px)] font-bold uppercase leading-[0.84] tracking-tight text-text">
            <RiseLine>Built to</RiseLine>
            <RiseLine delay={0.1}><span className="text-shimmer">dominate.</span></RiseLine>
          </h2>
          <Fade delay={0.25} className="mx-auto mt-8 max-w-lg text-[16.5px] text-muted">The only trading journal built for traders who refuse to stay average. Your edge starts now.</Fade>
          <Fade delay={0.38}>
            <Link href="/register" className="mt-9 inline-flex h-[52px] items-center gap-2 rounded-full bg-[var(--primary)] px-8 text-[15px] font-semibold text-[var(--primary-fg)] transition hover:bg-[var(--primary-hover)]">Claim your edge — free <ArrowRight size={17} /></Link>
          </Fade>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-6 py-8 text-[12.5px] text-faint sm:flex-row">
          <Wordmark size={12} tone="muted" />
          <div className="flex items-center gap-5">
            <a href="#edge" className="hover:text-text">Edge</a>
            <a href="#compete" className="hover:text-text">Compete</a>
            <Link href="/pricing" className="hover:text-text">Pricing</Link>
            <Link href="/login" className="hover:text-text">Sign in</Link>
            <span>© 2027 Adex ONE</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
