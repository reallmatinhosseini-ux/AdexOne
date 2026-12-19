"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Globe, Lock, Check, ChevronDown, Shield, X } from "lucide-react";
import { Button, Switch } from "@/components/ui";
import { hypeLines, motivationalLines } from "@/lib/social";
import { cn } from "@/lib/utils";

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
}

export function MotivationBanner({ firstName = "there" }: { firstName?: string }) {
  const [i, setI] = useState(0);
  const [bold, setBold] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    try { setBold(localStorage.getItem("adex_hype_bold") === "1"); } catch {}
  }, []);

  useEffect(() => {
    const t = setInterval(() => setI((x) => x + 1), 5200);
    return () => clearInterval(t);
  }, []);

  const lines = bold ? hypeLines : motivationalLines;
  const line = lines[i % lines.length];

  return (
    <div className="relative flex flex-wrap items-end justify-between gap-4 pb-1">
      <div className="min-w-0">
        <div className="text-[13px] font-medium text-muted">{mounted ? greeting() : "Welcome back"}, {firstName}</div>
        <div className="mt-1.5 h-auto min-h-[40px] overflow-hidden sm:h-[60px]">
          <AnimatePresence mode="wait">
            <motion.h1
              key={line}
              initial={{ y: "100%", opacity: 0, filter: "blur(6px)" }}
              animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
              exit={{ y: "-100%", opacity: 0, filter: "blur(6px)" }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              className="display text-[clamp(22px,6vw,52px)] font-bold leading-[1.05] tracking-tight text-text"
            >
              {line}
            </motion.h1>
          </AnimatePresence>
        </div>
      </div>
      <button
        onClick={() => { const nb = !bold; setBold(nb); try { localStorage.setItem("adex_hype_bold", nb ? "1" : "0"); } catch {} }}
        className="mb-1 shrink-0 rounded-full border border-border bg-panel-2 px-3 py-1 text-[11px] font-medium text-muted transition hover:text-text"
        title="Toggle tone"
      >
        {bold ? "Clean mode" : "Bold mode"}
      </button>
    </div>
  );
}

const SHARE_OPTIONS = [
  { id: "performance", label: "Trading performance" },
  { id: "winrate", label: "Win rate" },
  { id: "pnl", label: "Profit & loss statistics" },
  { id: "history", label: "Trading history" },
  { id: "achievements", label: "Achievements" },
  { id: "community", label: "Community activity" },
];

export function PrivacySetup() {
  const [show, setShow] = useState(false);
  const [choice, setChoice] = useState<"private" | "public" | null>(null);
  const [custom, setCustom] = useState(false);
  const [shares, setShares] = useState<Record<string, boolean>>({ achievements: true, winrate: true, performance: false, pnl: false, history: false, community: true });
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    try { if (localStorage.getItem("adex_privacy_set") !== "1") setShow(true); } catch { setShow(true); }
  }, []);

  function dismiss() { try { localStorage.setItem("adex_privacy_set", "1"); } catch {} setShow(false); }
  function save() {
    setSaved(true);
    setTimeout(dismiss, 900);
  }

  if (!show) return null;

  return (
    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
      <div className="rounded-[var(--radius-lg)] border border-border bg-panel-2">
        {/* Slim bar — stacks on phone so the heading never gets squished */}
        <div className="px-4 py-3">
          <div className="flex items-start gap-3">
            <div className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-panel-3"><Shield size={15} className="text-text" /></div>
            <div className="min-w-0 flex-1">
              <div className="text-[13.5px] font-semibold text-text">How would you like to share your trading journey?</div>
              <div className="text-[12px] text-muted">Private by default — you choose exactly what&apos;s public.</div>
            </div>
            <button onClick={dismiss} className="grid h-8 w-8 shrink-0 place-items-center rounded-md text-faint transition hover:bg-panel-3 hover:text-text"><X size={15} /></button>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button onClick={() => { setChoice("private"); setCustom(false); }} className={cn("flex items-center gap-1.5 rounded-[var(--radius-md)] border px-3 py-1.5 text-[12.5px] font-medium transition", choice === "private" ? "border-text bg-panel-3 text-text" : "border-border text-muted hover:text-text")}><Lock size={13} /> Private</button>
            <button onClick={() => { setChoice("public"); setCustom(true); }} className={cn("flex items-center gap-1.5 rounded-[var(--radius-md)] border px-3 py-1.5 text-[12.5px] font-medium transition", choice === "public" ? "border-text bg-panel-3 text-text" : "border-border text-muted hover:text-text")}><Globe size={13} /> Public</button>
            <Button variant="primary" size="sm" onClick={save} disabled={!choice} className="ml-auto">{saved ? <><Check size={14} /> Saved</> : "Save"}</Button>
          </div>
        </div>
        {/* Customize */}
        <AnimatePresence>
          {choice === "public" && custom && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden border-t border-border">
              <div className="grid grid-cols-2 gap-x-6 gap-y-1 px-4 py-3 sm:grid-cols-3">
                {SHARE_OPTIONS.map((s) => (
                  <label key={s.id} className="flex items-center justify-between gap-2 py-1.5">
                    <span className="text-[12.5px] text-text-2">{s.label}</span>
                    <Switch checked={!!shares[s.id]} onChange={(v) => setShares((sh) => ({ ...sh, [s.id]: v }))} />
                  </label>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
