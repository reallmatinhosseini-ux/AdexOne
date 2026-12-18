"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Check,
  ChevronRight,
  ChevronLeft,
  LineChart,
  Boxes,
  Timer,
  Target,
  Wallet,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { Logo, Wordmark } from "@/components/brand";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button, Input, Label } from "@/components/ui";
import { completeOnboarding, finishOnboardingWithTour } from "@/app/actions/auth";
import { cn } from "@/lib/utils";

const STEPS = ["Profile", "Experience", "Style", "Connect", "Done"];

const EXPERIENCE = [
  { id: "beginner", label: "Beginner", desc: "< 1 year, still learning the ropes", icon: LineChart },
  { id: "intermediate", label: "Intermediate", desc: "1–3 years, consistent process forming", icon: Target },
  { id: "advanced", label: "Advanced", desc: "3–5 years, refined edge", icon: TrendingUp },
  { id: "pro", label: "Professional", desc: "Funded / full-time trader", icon: Boxes },
];

const MARKETS = ["Forex", "Crypto", "Indices", "Stocks", "Commodities", "Futures", "Options"];
const STYLES = [
  { id: "scalp", label: "Scalper", desc: "Seconds to minutes", icon: Timer },
  { id: "day", label: "Day trader", desc: "Intraday, flat by close", icon: LineChart },
  { id: "swing", label: "Swing trader", desc: "Days to weeks", icon: TrendingUp },
  { id: "position", label: "Position", desc: "Weeks to months", icon: Target },
];
const BROKERS = [
  { id: "mt5", name: "MetaTrader 5", tag: "Most popular" },
  { id: "mt4", name: "MetaTrader 4", tag: "" },
  { id: "ctrader", name: "cTrader", tag: "" },
  { id: "binance", name: "Binance", tag: "Crypto" },
];

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [exp, setExp] = useState("advanced");
  const [markets, setMarkets] = useState<string[]>(["Forex", "Indices"]);
  const [style, setStyle] = useState("day");
  const [broker, setBroker] = useState<string | null>(null);

  const next = () => setStep((s) => Math.min(STEPS.length - 1, s + 1));
  const prev = () => setStep((s) => Math.max(0, s - 1));
  const toggleMarket = (m: string) => setMarkets((cur) => (cur.includes(m) ? cur.filter((x) => x !== m) : [...cur, m]));

  return (
    <div className="flex min-h-screen flex-col bg-bg">
      {/* Top */}
      <header className="flex items-center justify-between border-b border-border px-6 py-4">
        <Wordmark size={30} showTag={false} />
        <div className="flex items-center gap-3">
          <form action={completeOnboarding}>
            <button type="submit" className="text-[13px] font-medium text-muted hover:text-text">
              Skip for now
            </button>
          </form>
          <ThemeToggle />
        </div>
      </header>

      {/* Progress */}
      <div className="mx-auto w-full max-w-2xl px-6 pt-8">
        <div className="flex items-center gap-2">
          {STEPS.map((s, i) => (
            <div key={s} className="flex flex-1 items-center gap-2">
              <div className="flex items-center gap-2">
                <div
                  className={cn(
                    "grid h-7 w-7 place-items-center rounded-full text-[12px] font-semibold transition",
                    i < step ? "bg-[var(--accent)] text-[var(--accent-fg)]" : i === step ? "bg-[var(--primary)] text-[var(--primary-fg)]" : "bg-panel-3 text-faint"
                  )}
                >
                  {i < step ? <Check size={14} /> : i + 1}
                </div>
                <span className={cn("hidden text-[12.5px] font-medium sm:block", i === step ? "text-text" : "text-faint")}>{s}</span>
              </div>
              {i < STEPS.length - 1 && <div className={cn("h-px flex-1", i < step ? "bg-[var(--accent)]" : "bg-border")} />}
            </div>
          ))}
        </div>
      </div>

      {/* Body */}
      <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col px-6 py-8">
        <div key={step} className="animate-fade-up">
          {step === 0 && (
            <StepShell title="Set up your trading profile" sub="This personalizes your analytics and public identity.">
              <div className="grid grid-cols-2 gap-4">
                <div><Label>First name</Label><Input defaultValue="Ethan" /></div>
                <div><Label>Last name</Label><Input defaultValue="Reynolds" /></div>
              </div>
              <div><Label>Public handle</Label>
                <div className="flex items-center rounded-[var(--radius-md)] border border-border bg-panel-2 focus-within:border-[var(--accent)]">
                  <span className="pl-3.5 text-[14px] text-faint">adex.one/@</span>
                  <input defaultValue="ethan_reynolds" className="h-10 flex-1 bg-transparent px-1 text-[14px] text-text focus:outline-none" />
                </div>
              </div>
              <div><Label>Bio</Label>
                <textarea rows={3} defaultValue="ICT concepts · London & NY sessions. Trading funded capital with strict risk." className="w-full resize-none rounded-[var(--radius-md)] border border-border bg-panel-2 px-3.5 py-2.5 text-[13.5px] text-text focus:border-[var(--accent)] focus:outline-none" />
              </div>
            </StepShell>
          )}

          {step === 1 && (
            <StepShell title="What's your experience level?" sub="We'll calibrate insights and benchmarks to match.">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {EXPERIENCE.map((e) => (
                  <Selectable key={e.id} active={exp === e.id} onClick={() => setExp(e.id)} icon={<e.icon size={18} />} title={e.label} desc={e.desc} />
                ))}
              </div>
            </StepShell>
          )}

          {step === 2 && (
            <StepShell title="Your markets & style" sub="Select everything you trade — you can change this later.">
              <div>
                <Label>Markets</Label>
                <div className="flex flex-wrap gap-2">
                  {MARKETS.map((m) => (
                    <button key={m} onClick={() => toggleMarket(m)} className={cn("rounded-full border px-3.5 py-1.5 text-[13px] font-medium transition", markets.includes(m) ? "border-transparent bg-[var(--primary)] text-[var(--primary-fg)]" : "border-border text-muted hover:text-text")}>
                      {m}
                    </button>
                  ))}
                </div>
              </div>
              <div className="mt-5">
                <Label>Trading style</Label>
                <div className="grid grid-cols-2 gap-3">
                  {STYLES.map((s) => (
                    <Selectable key={s.id} active={style === s.id} onClick={() => setStyle(s.id)} icon={<s.icon size={18} />} title={s.label} desc={s.desc} />
                  ))}
                </div>
              </div>
            </StepShell>
          )}

          {step === 3 && (
            <StepShell title="Connect a trading account" sub="Sync trades automatically. Simulated for this demo — no credentials needed.">
              <div className="space-y-3">
                {BROKERS.map((b) => (
                  <button key={b.id} onClick={() => setBroker(b.id)} className={cn("flex w-full items-center gap-3 rounded-[var(--radius-md)] border p-3.5 text-left transition", broker === b.id ? "border-[var(--accent)] bg-[var(--accent-soft)]" : "border-border bg-panel-2 hover:border-border-strong")}>
                    <div className="grid h-10 w-10 place-items-center rounded-lg bg-panel-3 text-text"><Wallet size={18} /></div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 text-[14px] font-semibold text-text">{b.name}{b.tag && <span className="rounded-full bg-panel-3 px-2 py-0.5 text-[10.5px] font-medium text-muted">{b.tag}</span>}</div>
                      <div className="text-[12px] text-muted">Auto-sync trades, balance & equity</div>
                    </div>
                    <div className={cn("grid h-5 w-5 place-items-center rounded-full border", broker === b.id ? "border-transparent bg-[var(--accent)] text-[var(--accent-fg)]" : "border-border-strong")}>
                      {broker === b.id && <Check size={13} />}
                    </div>
                  </button>
                ))}
              </div>
            </StepShell>
          )}

          {step === 4 && (
            <div className="flex flex-col items-center py-6 text-center">
              <div className="grid h-16 w-16 place-items-center rounded-2xl bg-[var(--accent-soft)]">
                <Sparkles size={28} className="text-[var(--accent)]" />
              </div>
              <h2 className="mt-5 text-[24px] font-bold tracking-tight text-text">You&apos;re all set, Ethan</h2>
              <p className="mt-2 max-w-sm text-[14px] text-muted">
                Your workspace is ready. We&apos;ll start generating AI insights as soon as your trades sync.
              </p>
              <div className="mt-6 grid w-full max-w-sm grid-cols-3 gap-3">
                {[["Markets", markets.length.toString()], ["Style", style], ["Broker", broker ? "1" : "0"]].map(([k, v]) => (
                  <div key={k} className="rounded-[var(--radius-md)] border border-border bg-panel-2 p-3">
                    <div className="text-[11px] text-muted">{k}</div>
                    <div className="mt-0.5 text-[15px] font-semibold capitalize text-text">{v}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Nav */}
        <div className="mt-auto flex items-center justify-between pt-8">
          {step > 0 && step < 4 ? (
            <Button variant="ghost" onClick={prev} className="gap-1"><ChevronLeft size={16} /> Back</Button>
          ) : <span />}
          {step < 4 ? (
            <Button variant="primary" size="lg" onClick={next} className="gap-1.5">Continue <ChevronRight size={16} /></Button>
          ) : (
            <div className="ml-auto flex items-center gap-2.5">
              <form action={completeOnboarding}>
                <Button type="submit" variant="ghost" size="lg">Skip tour</Button>
              </form>
              <form action={finishOnboardingWithTour}>
                <Button type="submit" variant="primary" size="lg" className="gap-1.5">
                  Take the tour <ChevronRight size={16} />
                </Button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function StepShell({ title, sub, children }: { title: string; sub: string; children: React.ReactNode }) {
  return (
    <div>
      <h2 className="text-[22px] font-bold tracking-tight text-text">{title}</h2>
      <p className="mt-1.5 text-[14px] text-muted">{sub}</p>
      <div className="mt-6 space-y-4">{children}</div>
    </div>
  );
}

function Selectable({ active, onClick, icon, title, desc }: { active: boolean; onClick: () => void; icon: React.ReactNode; title: string; desc: string }) {
  return (
    <button onClick={onClick} className={cn("flex items-start gap-3 rounded-[var(--radius-md)] border p-3.5 text-left transition", active ? "border-[var(--accent)] bg-[var(--accent-soft)]" : "border-border bg-panel-2 hover:border-border-strong")}>
      <div className={cn("grid h-9 w-9 shrink-0 place-items-center rounded-lg", active ? "bg-[var(--accent)] text-[var(--accent-fg)]" : "bg-panel-3 text-text")}>{icon}</div>
      <div>
        <div className="text-[14px] font-semibold text-text">{title}</div>
        <div className="text-[12px] text-muted">{desc}</div>
      </div>
    </button>
  );
}
