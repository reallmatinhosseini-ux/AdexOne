"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "motion/react";
import { X, ArrowRight, ArrowLeft, Compass } from "lucide-react";

export interface TourStep {
  selector?: string;
  title: string;
  body: string;
  placement?: "bottom" | "top" | "right" | "center";
}

const STEPS: TourStep[] = [
  { title: "Welcome to Adex ONE", body: "Let's take 60 seconds to show you how everything connects — from journaling to AI intelligence.", placement: "center" },
  { selector: '[data-tour="nav"]', title: "Your workspace", body: "Everything lives here: Dashboard, Journal, Analytics, AI, Accounts, and Community — one connected flow.", placement: "right" },
  { selector: '[data-tour="log-trade"]', title: "Log a trade in seconds", body: "Capture executions while they're fresh — levels, strategy, emotion, and a chart screenshot.", placement: "bottom" },
  { selector: '[data-tour="nav-ai"]', title: "AI that knows your history", body: "Ask anything about your trading. Insights are grounded in your real trades, not generic advice.", placement: "right" },
  { selector: '[data-tour="nav-community"]', title: "Trade transparently, together", body: "Create or join verified communities, share insights, and climb the leaderboards.", placement: "right" },
  { selector: '[data-tour="theme"]', title: "Make it yours", body: "Switch between a focused dark mode and a crisp light mode anytime.", placement: "bottom" },
  { title: "You're ready to trade", body: "That's the tour. Start by logging a trade or connecting a broker to unlock your analytics.", placement: "center" },
];

const EVENT = "adex:start-tour";
export function startTour() {
  window.dispatchEvent(new CustomEvent(EVENT));
}

export function Tour() {
  const [active, setActive] = React.useState(false);
  const [i, setI] = React.useState(0);
  const [rect, setRect] = React.useState<DOMRect | null>(null);
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => setMounted(true), []);

  React.useEffect(() => {
    const onStart = () => { setI(0); setActive(true); };
    window.addEventListener(EVENT, onStart);
    // auto-start from ?tour=1
    if (typeof window !== "undefined" && new URLSearchParams(window.location.search).get("tour") === "1") {
      setTimeout(onStart, 400);
    }
    return () => window.removeEventListener(EVENT, onStart);
  }, []);

  const step = STEPS[i];

  React.useEffect(() => {
    if (!active) return;
    function measure() {
      if (!step.selector) { setRect(null); return; }
      const el = document.querySelector(step.selector);
      if (el) {
        el.scrollIntoView({ block: "center", behavior: "smooth" });
        setTimeout(() => setRect(el.getBoundingClientRect()), 160);
      } else setRect(null);
    }
    measure();
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", measure, true);
    return () => { window.removeEventListener("resize", measure); window.removeEventListener("scroll", measure, true); };
  }, [i, active, step]);

  if (!mounted || !active) return null;

  const close = () => { setActive(false); try { localStorage.setItem("adex_tour_done", "1"); } catch {} };
  const next = () => (i < STEPS.length - 1 ? setI(i + 1) : close());
  const prev = () => setI(Math.max(0, i - 1));

  const pad = 8;
  const vw = window.innerWidth, vh = window.innerHeight;
  const cardW = 332;

  // card position
  let cardStyle: React.CSSProperties = { left: vw / 2 - cardW / 2, top: vh / 2 - 90 };
  if (rect && step.placement !== "center") {
    const p = step.placement ?? "bottom";
    if (p === "right") cardStyle = { left: Math.min(rect.right + 16, vw - cardW - 16), top: Math.max(16, Math.min(rect.top, vh - 220)) };
    else if (p === "top") cardStyle = { left: Math.max(16, Math.min(rect.left, vw - cardW - 16)), top: rect.top - 200 };
    else cardStyle = { left: Math.max(16, Math.min(rect.left, vw - cardW - 16)), top: rect.bottom + 14 };
  }

  return createPortal(
    <div className="fixed inset-0 z-[100]">
      {/* Spotlight */}
      <AnimatePresence>
        {rect ? (
          <motion.div
            key="hole"
            initial={false}
            animate={{ left: rect.left - pad, top: rect.top - pad, width: rect.width + pad * 2, height: rect.height + pad * 2 }}
            transition={{ type: "spring", stiffness: 260, damping: 28 }}
            className="pointer-events-none absolute rounded-[12px]"
            style={{ boxShadow: "0 0 0 9999px rgba(0,0,0,0.72)", border: "1.5px solid rgba(255,255,255,0.5)" }}
          />
        ) : (
          <div className="absolute inset-0 bg-black/72" />
        )}
      </AnimatePresence>

      <div className="absolute inset-0" onClick={close} />

      {/* Card */}
      <motion.div
        key={i}
        initial={{ opacity: 0, y: 10, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.3 }}
        className="absolute w-[332px] rounded-[var(--radius-lg)] border border-border bg-elevated p-5 shadow-[var(--shadow-lg)]"
        style={cardStyle}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-[11.5px] font-semibold uppercase tracking-wide text-muted">
            <Compass size={13} /> Tour · {i + 1}/{STEPS.length}
          </div>
          <button onClick={close} className="grid h-6 w-6 place-items-center rounded-md text-faint hover:text-text"><X size={15} /></button>
        </div>
        <h3 className="mt-3 text-[16px] font-semibold tracking-tight text-text">{step.title}</h3>
        <p className="mt-1.5 text-[13px] leading-relaxed text-muted">{step.body}</p>

        <div className="mt-4 flex items-center justify-between">
          <div className="flex gap-1">
            {STEPS.map((_, idx) => (
              <span key={idx} className={`h-1.5 rounded-full transition-all ${idx === i ? "w-5 bg-text" : "w-1.5 bg-border-strong"}`} />
            ))}
          </div>
          <div className="flex items-center gap-2">
            {i > 0 && <button onClick={prev} className="grid h-8 w-8 place-items-center rounded-md border border-border text-muted hover:text-text"><ArrowLeft size={15} /></button>}
            <button onClick={next} className="flex h-8 items-center gap-1.5 rounded-md bg-[var(--primary)] px-3.5 text-[13px] font-semibold text-[var(--primary-fg)] transition hover:bg-[var(--primary-hover)]">
              {i === STEPS.length - 1 ? "Finish" : "Next"} {i < STEPS.length - 1 && <ArrowRight size={14} />}
            </button>
          </div>
        </div>
      </motion.div>
    </div>,
    document.body
  );
}
