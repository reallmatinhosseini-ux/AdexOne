"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, useInView } from "motion/react";
import { useRef } from "react";
import { ArrowUpRight, Check, Minus, Plus } from "lucide-react";
import { Wordmark } from "@/components/brand";
import { ThemeToggle } from "@/components/theme-toggle";
import { ProductShot } from "@/components/product-shot";
import { Avatar } from "@/components/ui";
import { plans } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

const EASE = [0.16, 1, 0.3, 1] as const;

/* ---------- primitives ---------- */
function Reveal({ children, delay = 0, className }: { children: React.ReactNode; delay?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.15 });
  return (
    <motion.div ref={ref} initial={{ opacity: 0, y: 14 }} animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }} transition={{ duration: 0.9, ease: EASE, delay }} className={className}>
      {children}
    </motion.div>
  );
}

function LineRise({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.15 });
  return (
    <span ref={ref} className="block overflow-hidden pb-[0.15em]">
      <motion.span className="block" initial={{ y: "120%" }} animate={inView ? { y: 0 } : { y: "120%" }} transition={{ duration: 1.1, ease: EASE, delay }}>
        {children}
      </motion.span>
    </span>
  );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <Reveal>
      <div className="flex items-center gap-3 text-[11px] font-normal uppercase tracking-[0.22em] text-faint">
        <span className="h-px w-8 bg-border-strong" />
        {children}
      </div>
    </Reveal>
  );
}

/* ---------- Page ---------- */
export default function Landing() {
  const [email, setEmail] = useState("");
  const [joined, setJoined] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  return (
    <div className="relative min-h-screen bg-bg">
      {/* NAV — minimal, hairline */}
      <header className="sticky top-0 z-50 border-b border-border/60 bg-bg/80 backdrop-blur-xl">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-6">
          <Wordmark size={13} />
          <nav className="hidden items-center gap-8 text-[13px] font-normal text-muted md:flex">
            <a href="#product" className="transition hover:text-text">Product</a>
            <a href="#pricing" className="transition hover:text-text">Pricing</a>
            <a href="#faq" className="transition hover:text-text">FAQ</a>
          </nav>
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <Link href="/login" className="hidden text-[13px] font-normal text-muted transition hover:text-text sm:block">Sign in</Link>
            <Link href="/register" className="rounded-full bg-[var(--primary)] px-3.5 py-1.5 text-[13px] font-medium text-[var(--primary-fg)] transition hover:bg-[var(--primary-hover)]">Get started</Link>
          </div>
        </div>
      </header>

      {/* ===== HERO — Linear-style ===== */}
      <section className="relative overflow-hidden">
        {/* Drifting gradient mesh — Linear signature */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute inset-0 opacity-70">
            <div className="mesh-1 absolute left-1/2 top-[-20%] h-[900px] w-[900px] -translate-x-1/2 rounded-full" style={{ background: "radial-gradient(closest-side, rgba(255,255,255,0.09), transparent 70%)", filter: "blur(40px)" }} />
            <div className="mesh-2 absolute left-[20%] top-[10%] h-[560px] w-[560px] rounded-full" style={{ background: "radial-gradient(closest-side, rgba(255,255,255,0.05), transparent 70%)", filter: "blur(60px)" }} />
            <div className="mesh-3 absolute right-[15%] top-[20%] h-[500px] w-[500px] rounded-full" style={{ background: "radial-gradient(closest-side, rgba(255,255,255,0.04), transparent 70%)", filter: "blur(70px)" }} />
          </div>
          {/* Soft grid overlay */}
          <div className="absolute inset-0 opacity-[0.25]" style={{ backgroundImage: "linear-gradient(to right, rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.05) 1px, transparent 1px)", backgroundSize: "60px 60px", maskImage: "radial-gradient(70% 55% at 50% 0%, #000, transparent 85%)" }} />
          {/* Subtle noise */}
          <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")" }} />
        </div>

        <div className="relative mx-auto max-w-6xl px-6 pt-24 pb-10 sm:pt-32">
          {/* Social proof chip */}
          <Reveal>
            <div className="mx-auto flex w-fit items-center gap-2.5 rounded-full border border-border bg-panel-2/40 py-1 pl-1 pr-3.5 text-[11.5px] font-normal text-muted backdrop-blur-md">
              <span className="flex -space-x-2">
                {["Kenji", "Sofia", "Mei", "Daniel"].map((n) => (
                  <span key={n} className="rounded-full ring-2 ring-bg"><Avatar name={n} size={20} /></span>
                ))}
              </span>
              <span>Trusted by <span className="font-medium text-text">40,000+</span> traders worldwide</span>
            </div>
          </Reveal>

          {/* Headline */}
          <h1 className="display mx-auto mt-10 max-w-[18ch] text-center text-[clamp(48px,7.5vw,104px)] font-medium text-text" style={{ lineHeight: 0.96, letterSpacing: "-0.04em" }}>
            <LineRise delay={0.1}>Your edge,</LineRise>
            <LineRise delay={0.22}>
              <span className="serif-italic font-normal text-text">measured</span>
              <span className="text-muted"> &amp; proven.</span>
            </LineRise>
          </h1>

          <Reveal delay={0.4}>
            <p className="mx-auto mt-7 max-w-[46ch] text-center text-[16.5px] font-light leading-[1.6] text-muted">
              The trading journal that turns raw history into a verifiable performance
              record. Journal, analyze, prove — then compete on the global stage.
            </p>
          </Reveal>

          <Reveal delay={0.5}>
            <div className="mx-auto mt-10 flex max-w-[400px] flex-col items-center gap-3">
              {joined ? (
                <div className="flex h-12 w-full items-center justify-center gap-2 rounded-full border border-border bg-panel-2 text-[13.5px] font-normal text-text">
                  <Check size={15} className="text-[var(--positive)]" /> You&apos;re in. Welcome.
                </div>
              ) : (
                <form onSubmit={(e) => { e.preventDefault(); if (email) setJoined(true); }} className="relative w-full">
                  <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" required placeholder="you@email.com"
                    className="h-12 w-full rounded-full border border-border bg-panel-2/60 pl-5 pr-[138px] text-[14px] font-normal text-text placeholder:text-faint backdrop-blur-md focus:border-border-strong focus:outline-none" />
                  <button type="submit" className="absolute right-[5px] top-1/2 flex h-[38px] -translate-y-1/2 items-center gap-1.5 rounded-full bg-[var(--primary)] px-4 text-[13px] font-medium text-[var(--primary-fg)] transition hover:bg-[var(--primary-hover)]">
                    Get early access
                  </button>
                </form>
              )}
              <div className="text-[11.5px] font-light text-faint">No credit card · Free forever plan available</div>
            </div>
          </Reveal>
        </div>

        {/* Product shot — tilted, dramatic shadow, rich bezel */}
        <div className="relative mx-auto max-w-5xl px-6 pb-32">
          <Reveal delay={0.2}>
            <div className="product-tilt relative">
              {/* dramatic drop shadow */}
              <div className="pointer-events-none absolute -inset-x-10 -bottom-8 top-10 rounded-[24px]" style={{ background: "radial-gradient(60% 60% at 50% 50%, rgba(0,0,0,0.6), transparent 70%)", filter: "blur(40px)" }} />
              {/* bezel + inner frame */}
              <div className="relative rounded-[18px] border border-border-strong bg-gradient-to-b from-panel to-panel-2 p-2 shadow-[0_40px_120px_-20px_rgba(0,0,0,0.7),0_0_0_1px_rgba(255,255,255,0.04)_inset]">
                <div className="overflow-hidden rounded-[12px] ring-1 ring-white/[0.04]">
                  <ProductShot />
                </div>
              </div>
              {/* subtle reflection below */}
              <div className="pointer-events-none absolute inset-x-8 -bottom-10 h-16" style={{ background: "linear-gradient(to bottom, rgba(255,255,255,0.03), transparent 80%)", borderRadius: "50%", filter: "blur(16px)" }} />
            </div>
          </Reveal>
        </div>
      </section>

      {/* ===== TRUSTED ===== */}
      <section className="mx-auto max-w-5xl border-t border-border px-6 py-16">
        <Reveal>
          <div className="text-center text-[11px] font-normal uppercase tracking-[0.22em] text-faint">
            Connects with the brokers you already use
          </div>
        </Reveal>
        <Reveal delay={0.1}>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-x-12 gap-y-6 opacity-60">
            {["MetaTrader 5", "MetaTrader 4", "cTrader", "FTMO", "IC Markets", "Binance", "TradingView"].map((b) => (
              <span key={b} className="text-[15px] font-normal tracking-tight text-muted transition hover:text-text">{b}</span>
            ))}
          </div>
        </Reveal>
      </section>

      {/* ===== SECTION 1 — The problem ===== */}
      <section className="mx-auto max-w-5xl px-6 py-32 sm:py-40">
        <SectionLabel>01 — The problem</SectionLabel>
        <div className="mt-10 grid grid-cols-1 gap-16 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
          <h2 className="display text-[clamp(32px,4.5vw,52px)] font-medium text-text" style={{ letterSpacing: "-0.035em", lineHeight: 1.02 }}>
            <LineRise>Trading without</LineRise>
            <LineRise delay={0.08}>a <span className="serif-italic">record</span></LineRise>
            <LineRise delay={0.16}>is just <span className="serif-italic">hope.</span></LineRise>
          </h2>
          <Reveal delay={0.1} className="flex flex-col justify-end">
            <p className="text-[16px] font-light leading-[1.65] text-muted">
              Spreadsheets break. Memory lies. Screenshots get lost.
              Without a clean record of every decision, you can&apos;t see
              which patterns make you money — and which quietly bleed you.
            </p>
            <p className="mt-4 text-[16px] font-light leading-[1.65] text-muted">
              The best traders in the world treat every trade like data.
              So should you.
            </p>
          </Reveal>
        </div>
      </section>

      {/* ===== SECTION 2 — Intelligence ===== */}
      <section id="product" className="relative border-t border-border bg-bg-2">
        <div className="mx-auto max-w-6xl px-6 py-32 sm:py-40">
          <SectionLabel>02 — Intelligence</SectionLabel>
          <div className="mt-10 grid grid-cols-1 items-start gap-16 lg:grid-cols-2 lg:gap-24">
            <div>
              <h2 className="display text-[clamp(32px,4.5vw,56px)] font-medium text-text" style={{ letterSpacing: "-0.035em", lineHeight: 1.02 }}>
                <LineRise>An AI trained on</LineRise>
                <LineRise delay={0.08}><span className="serif-italic">your</span> trading, not</LineRise>
                <LineRise delay={0.16}>someone else&apos;s.</LineRise>
              </h2>
              <Reveal delay={0.2} className="mt-6 max-w-md text-[15.5px] font-light leading-[1.65] text-muted">
                Every insight is grounded in your actual trades. Find your session edge,
                catch the patterns you don&apos;t see yourself, and know exactly what to fix next.
              </Reveal>
              <div className="mt-10 space-y-5">
                {[
                  "Behavioral pattern detection",
                  "Session, strategy & R-multiple edge",
                  "Weekly reviews written for you",
                ].map((f, i) => (
                  <Reveal key={f} delay={0.3 + i * 0.08}>
                    <div className="flex items-start gap-3 text-[14.5px] font-normal text-text-2">
                      <span className="mt-1.5 h-px w-6 bg-border-strong" />
                      {f}
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>

            <Reveal delay={0.2}>
              <div className="rounded-[14px] border border-border bg-panel/80 p-6 backdrop-blur">
                <div className="flex items-center gap-2 border-b border-border pb-4 text-[11.5px] font-normal tracking-wide text-muted">
                  <div className="h-5 w-5 rounded-full bg-text/10" />
                  Adex Intelligence
                  <span className="ml-auto flex items-center gap-1.5 text-faint">
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[var(--positive)]" />
                    148 trades analyzed
                  </span>
                </div>
                <div className="mt-5 space-y-3.5">
                  <div className="ml-auto w-fit max-w-[75%] rounded-2xl rounded-tr-md bg-[var(--primary)] px-4 py-2 text-[13px] font-normal text-[var(--primary-fg)]">
                    What is costing me the most?
                  </div>
                  <div className="w-fit max-w-[88%] rounded-2xl rounded-tl-md border border-border bg-panel-2 px-4 py-3 text-[13px] font-light leading-[1.6] text-text-2">
                    Revenge trading. After a loss, your win rate drops to <span className="font-medium text-text">38%</span> and
                    risk rises <span className="font-medium text-text">1.8×</span>. A 30-minute cooldown rule would have
                    saved <span className="font-medium text-[var(--positive)]">$3,200</span> last quarter.
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ===== SECTION 3 — Compete ===== */}
      <section className="mx-auto max-w-6xl px-6 py-32 sm:py-40">
        <SectionLabel>03 — Compete</SectionLabel>
        <div className="mt-10 grid grid-cols-1 items-start gap-16 lg:grid-cols-2 lg:gap-24">
          <Reveal>
            <div className="overflow-hidden rounded-[14px] border border-border bg-panel">
              <div className="flex items-center justify-between border-b border-border px-5 py-3.5">
                <div className="text-[11.5px] font-normal uppercase tracking-wide text-faint">Global · All time</div>
                <div className="text-[11.5px] font-normal text-muted">Verified</div>
              </div>
              {[
                { r: 1, n: "Kenji Nakamura", f: "🇯🇵", g: "+148.2%" },
                { r: 2, n: "Sofia Marino", f: "🇮🇹", g: "+142.8%" },
                { r: 3, n: "Lucas Silva", f: "🇧🇷", g: "+131.4%" },
                { r: 8, n: "You", f: "🇬🇧", g: "+104.6%", me: true },
              ].map((x) => (
                <div key={x.r} className={cn("flex items-center gap-4 border-b border-border px-5 py-3.5 last:border-0", x.me && "bg-panel-2")}>
                  <span className={cn("w-5 font-normal tabular-nums", x.r === 1 ? "text-text" : "text-muted")}>{x.r}</span>
                  <span>{x.f}</span>
                  <span className="flex-1 text-[13.5px] font-normal text-text">{x.n}{x.me && <span className="ml-2 rounded-full bg-panel-3 px-2 py-0.5 text-[10px] text-muted">You</span>}</span>
                  <span className="text-[13.5px] font-normal tabular-nums text-[var(--positive)]">{x.g}</span>
                </div>
              ))}
            </div>
          </Reveal>
          <div>
            <h2 className="display text-[clamp(32px,4.5vw,56px)] font-medium text-text" style={{ letterSpacing: "-0.035em", lineHeight: 1.02 }}>
              <LineRise>Climb from</LineRise>
              <LineRise delay={0.08}>your country to</LineRise>
              <LineRise delay={0.16}><span className="serif-italic">number one.</span></LineRise>
            </h2>
            <Reveal delay={0.2} className="mt-6 max-w-md text-[15.5px] font-light leading-[1.65] text-muted">
              Weekly, monthly, all-time. Country and global. Rankings are
              verified, risk-adjusted, and impossible to fake. Earn your tier.
            </Reveal>
          </div>
        </div>
      </section>

      {/* ===== PRICING ===== */}
      <section id="pricing" className="border-t border-border">
        <div className="mx-auto max-w-6xl px-6 py-32 sm:py-40">
          <div className="text-center">
            <SectionLabel><span className="mx-auto">Pricing</span></SectionLabel>
            <h2 className="display mx-auto mt-8 max-w-[18ch] text-[clamp(32px,5vw,60px)] font-medium text-text" style={{ letterSpacing: "-0.035em", lineHeight: 1.02 }}>
              <LineRise>Start <span className="serif-italic">free.</span></LineRise>
              <LineRise delay={0.08}>Forever.</LineRise>
            </h2>
            <Reveal delay={0.2}>
              <p className="mx-auto mt-6 max-w-md text-[15px] font-light text-muted">
                Upgrade only when you need auto-sync, verified competitions, and unlimited AI.
              </p>
            </Reveal>
          </div>
          <div className="mx-auto mt-16 grid max-w-5xl grid-cols-1 gap-5 lg:grid-cols-3">
            {plans.map((p, i) => (
              <Reveal key={p.id} delay={i * 0.08}>
                <div className={cn("flex h-full flex-col rounded-[16px] border p-7", p.highlight ? "border-text/20 bg-panel-2" : "border-border bg-panel")}>
                  <div className="flex items-center justify-between">
                    <div className="text-[14px] font-medium text-text">{p.name}</div>
                    {p.highlight && <span className="rounded-full border border-border-strong bg-panel-3 px-2 py-0.5 text-[10.5px] font-normal text-text">Popular</span>}
                  </div>
                  <div className="mt-1 text-[12.5px] font-light text-muted">{p.tagline}</div>
                  <div className="mt-6 flex items-baseline gap-1.5">
                    <span className="display text-[44px] font-normal text-text" style={{ letterSpacing: "-0.04em" }}>${p.price}</span>
                    <span className="text-[12.5px] font-light text-muted">{p.price === 0 ? "forever" : "/ month"}</span>
                  </div>
                  <Link href="/register" className={cn("mt-6 flex h-10 items-center justify-center rounded-full text-[13.5px] font-medium transition", p.highlight ? "bg-[var(--primary)] text-[var(--primary-fg)] hover:bg-[var(--primary-hover)]" : "border border-border-strong text-text hover:bg-panel-3")}>
                    {p.price === 0 ? "Get started" : "Start trial"}
                  </Link>
                  <div className="mt-7 space-y-3 border-t border-border pt-6">
                    {p.features.map((f) => (
                      <div key={f} className="flex items-start gap-2.5 text-[13px] font-light text-text-2">
                        <Check size={14} className="mt-[3px] shrink-0 text-faint" /> {f}
                      </div>
                    ))}
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ===== FAQ ===== */}
      <section id="faq" className="mx-auto max-w-3xl border-t border-border px-6 py-32">
        <div className="text-center">
          <SectionLabel><span className="mx-auto">FAQ</span></SectionLabel>
          <h2 className="display mt-8 text-[clamp(30px,4vw,48px)] font-medium text-text" style={{ letterSpacing: "-0.035em" }}>
            <LineRise>Questions, <span className="serif-italic">answered.</span></LineRise>
          </h2>
        </div>
        <div className="mt-14 divide-y divide-border border-y border-border">
          {[
            { q: "Is Adex ONE really free?", a: "Yes. The Starter plan is free forever. No credit card required. Upgrade only when you want auto-sync, unlimited AI, and verified competitions." },
            { q: "How does broker sync work?", a: "We use read-only investor credentials. Adex ONE can never trade or withdraw — only read your history." },
            { q: "What makes performance verified?", a: "Verified stats come straight from your broker and cannot be edited. That is what makes your public profile trustworthy." },
            { q: "Which platforms do you support?", a: "MetaTrader 4, MetaTrader 5, cTrader, and major crypto exchanges. New integrations added monthly." },
          ].map((f, i) => (
            <div key={f.q}>
              <button onClick={() => setOpenFaq(openFaq === i ? null : i)} className="flex w-full items-center justify-between gap-4 py-6 text-left">
                <span className="text-[16px] font-normal text-text">{f.q}</span>
                <span className="text-muted">{openFaq === i ? <Minus size={16} /> : <Plus size={16} />}</span>
              </button>
              <motion.div initial={false} animate={{ height: openFaq === i ? "auto" : 0, opacity: openFaq === i ? 1 : 0 }} transition={{ duration: 0.3, ease: EASE }} className="overflow-hidden">
                <p className="pb-6 pr-12 text-[14.5px] font-light leading-[1.65] text-muted">{f.a}</p>
              </motion.div>
            </div>
          ))}
        </div>
      </section>

      {/* ===== FINAL CTA ===== */}
      <section className="relative overflow-hidden border-t border-border">
        <div className="mx-auto max-w-5xl px-6 py-40 text-center sm:py-48">
          <h2 className="display mx-auto max-w-[16ch] text-[clamp(44px,8vw,112px)] font-medium text-text" style={{ letterSpacing: "-0.04em", lineHeight: 0.96 }}>
            <LineRise>Trade with</LineRise>
            <LineRise delay={0.08}>a <span className="serif-italic">real</span> edge.</LineRise>
          </h2>
          <Reveal delay={0.2}>
            <Link href="/register" className="mt-12 inline-flex h-12 items-center gap-2 rounded-full bg-[var(--primary)] px-7 text-[14px] font-medium text-[var(--primary-fg)] transition hover:bg-[var(--primary-hover)]">
              Start free — no credit card <ArrowUpRight size={15} />
            </Link>
          </Reveal>
          <Reveal delay={0.3}>
            <div className="mt-5 text-[12px] font-light text-faint">Join 40,000+ traders building verified track records</div>
          </Reveal>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-6 py-10 sm:flex-row sm:items-center">
          <Wordmark size={11} tone="muted" />
          <div className="flex items-center gap-6 text-[12.5px] font-light text-faint">
            <a href="#product" className="hover:text-text">Product</a>
            <Link href="/pricing" className="hover:text-text">Pricing</Link>
            <Link href="/login" className="hover:text-text">Sign in</Link>
            <span>© 2027</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
