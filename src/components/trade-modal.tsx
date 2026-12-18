"use client";

import { useRef, useState, useTransition } from "react";
import { Check, TrendingUp, TrendingDown, ImagePlus, Loader2, AlertCircle } from "lucide-react";
import { Modal, ModalHeader } from "@/components/ui/modal";
import { Button, Input, Label, Segmented } from "@/components/ui";
import { cn } from "@/lib/utils";
import { createTrade } from "@/app/actions/trades";

const STRATEGIES = ["ICT Silver Bullet", "Breakout", "Trend Continuation", "Mean Reversion", "Order Block", "Liquidity Sweep"];
const EMOTIONS = ["Calm", "Confident", "Disciplined", "Anxious", "FOMO", "Revenge"];
const SESSIONS: Record<string, "LONDON" | "NEW_YORK" | "ASIA" | "SYDNEY"> = {
  "London": "LONDON", "New York": "NEW_YORK", "Asia": "ASIA", "Sydney": "SYDNEY",
};

export function TradeModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [dir, setDir] = useState<"long" | "short">("long");
  const [strategy, setStrategy] = useState(STRATEGIES[0]);
  const [emotion, setEmotion] = useState("Calm");
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);

  function num(name: string, fallback = 0): number {
    const f = formRef.current;
    if (!f) return fallback;
    const raw = new FormData(f).get(name);
    const v = parseFloat(String(raw ?? ""));
    return isNaN(v) ? fallback : v;
  }
  function str(name: string): string | undefined {
    const f = formRef.current;
    if (!f) return undefined;
    const raw = new FormData(f).get(name);
    const v = String(raw ?? "").trim();
    return v || undefined;
  }

  function save() {
    setError(null);
    const f = formRef.current;
    if (!f) return;

    const symbol = str("symbol");
    if (!symbol) { setError("Symbol is required."); return; }

    const entry = num("entry");
    const exit = num("exit", NaN);
    const size = num("size");
    if (!entry || !size) { setError("Entry price and size are required."); return; }

    const stopLoss = num("stopLoss", NaN);
    const takeProfit = num("takeProfit", NaN);
    const riskPct = num("riskPct", NaN);
    const manualPnl = num("pnl", NaN);
    const now = new Date().toISOString();

    const hasExit = !isNaN(exit) && exit !== 0;
    // Prefer the user-entered P&L. Fall back to estimate (price-move × size).
    const estPnl = hasExit ? +(((dir === "long" ? exit - entry : entry - exit)) * size).toFixed(2) : 0;
    const pnl = isNaN(manualPnl) ? estPnl : manualPnl;
    const riskPerUnit = !isNaN(stopLoss) && Math.abs(entry - stopLoss) > 0 ? Math.abs(entry - stopLoss) * size : 0;
    const r = riskPerUnit > 0 ? +(pnl / riskPerUnit).toFixed(2) : 0;

    startTransition(async () => {
      try {
        await createTrade({
          symbol,
          assetClass: (str("assetClass") ?? "FOREX") as "FOREX",
          direction: dir === "long" ? "LONG" : "SHORT",
          entry,
          exit: hasExit ? exit : undefined,
          stopLoss: !isNaN(stopLoss) ? stopLoss : undefined,
          takeProfit: !isNaN(takeProfit) ? takeProfit : undefined,
          size,
          pnl,
          rMultiple: r,
          riskPct: !isNaN(riskPct) ? riskPct : undefined,
          strategy,
          emotion,
          session: SESSIONS[str("session") ?? ""] ?? undefined,
          note: str("note"),
          openedAt: now,
          closedAt: hasExit ? now : undefined,
        });
        setSaved(true);
        setTimeout(() => { setSaved(false); onClose(); f.reset(); }, 900);
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Could not save trade";
        setError(
          msg === "UNAUTHORIZED" ? "Please sign in to log a trade."
          : msg.includes("Invalid") ? "Please check the fields and try again."
          : msg
        );
      }
    });
  }

  return (
    <Modal open={open} onClose={onClose} size="lg">
      <ModalHeader title="Log a trade" subtitle="Record your execution while it's fresh." onClose={onClose} />
      <form ref={formRef} onSubmit={(e) => { e.preventDefault(); save(); }} className="max-h-[70vh] overflow-y-auto px-6 py-5">
        {error && (
          <div className="mb-4 flex items-start gap-2 rounded-[var(--radius-md)] border border-[var(--negative)]/40 bg-[var(--negative-soft)] px-3 py-2 text-[13px] text-[var(--negative)]">
            <AlertCircle size={14} className="mt-0.5 shrink-0" /> {error}
          </div>
        )}
        {/* Direction + symbol */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-[1fr_auto]">
          <div>
            <Label>Symbol</Label>
            <Input name="symbol" placeholder="e.g. EUR/USD" defaultValue="EUR/USD" required />
          </div>
          <div>
            <Label>Direction</Label>
            <div className="flex gap-2">
              <button type="button" onClick={() => setDir("long")} className={cn("flex h-10 items-center gap-1.5 rounded-[var(--radius-md)] border px-4 text-[13.5px] font-semibold transition", dir === "long" ? "border-transparent bg-[var(--positive-soft)] text-[var(--positive)]" : "border-border text-muted hover:text-text")}>
                <TrendingUp size={16} /> Long
              </button>
              <button type="button" onClick={() => setDir("short")} className={cn("flex h-10 items-center gap-1.5 rounded-[var(--radius-md)] border px-4 text-[13.5px] font-semibold transition", dir === "short" ? "border-transparent bg-[var(--negative-soft)] text-[var(--negative)]" : "border-border text-muted hover:text-text")}>
                <TrendingDown size={16} /> Short
              </button>
            </div>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div><Label>Entry</Label><Input name="entry" type="number" step="any" required placeholder="0.0000" /></div>
          <div><Label>Exit <span className="text-faint">(leave blank if open)</span></Label><Input name="exit" type="number" step="any" placeholder="0.0000" /></div>
          <div><Label>Stop loss</Label><Input name="stopLoss" type="number" step="any" placeholder="0.0000" /></div>
          <div><Label>Take profit</Label><Input name="takeProfit" type="number" step="any" placeholder="0.0000" /></div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div><Label>Size</Label><Input name="size" type="number" step="any" required placeholder="1.00" /></div>
          <div><Label>Risk %</Label><Input name="riskPct" type="number" step="any" placeholder="1.0" /></div>
          <div><Label>Net P&L ($) <span className="text-faint">optional</span></Label><Input name="pnl" type="number" step="any" placeholder="Auto" /></div>
          <div><Label>Asset</Label>
            <select name="assetClass" defaultValue="FOREX" className="h-10 w-full rounded-[var(--radius-md)] border border-border bg-panel-2 px-3 text-[13.5px] text-text focus:border-border-strong focus:outline-none">
              <option value="FOREX">Forex</option>
              <option value="CRYPTO">Crypto</option>
              <option value="INDICES">Indices</option>
              <option value="STOCKS">Stocks</option>
              <option value="COMMODITIES">Commodities</option>
              <option value="FUTURES">Futures</option>
              <option value="OPTIONS">Options</option>
            </select>
          </div>
        </div>

        <div className="mt-4">
          <Label>Session <span className="text-faint">optional</span></Label>
          <select name="session" defaultValue="" className="h-10 w-full rounded-[var(--radius-md)] border border-border bg-panel-2 px-3 text-[13.5px] text-text focus:border-border-strong focus:outline-none">
            <option value="">—</option>
            <option value="London">London</option>
            <option value="New York">New York</option>
            <option value="Asia">Asia</option>
            <option value="Sydney">Sydney</option>
          </select>
        </div>

        {/* Strategy chips */}
        <div className="mt-5">
          <Label>Strategy</Label>
          <div className="flex flex-wrap gap-2">
            {STRATEGIES.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setStrategy(s)}
                className={cn(
                  "rounded-full border px-3 py-1.5 text-[12.5px] font-medium transition",
                  strategy === s ? "border-transparent bg-accent-soft text-accent" : "border-border text-muted hover:text-text"
                )}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {/* Emotion */}
        <div className="mt-5">
          <Label>How did you feel?</Label>
          <Segmented
            options={EMOTIONS.map((e) => ({ label: e, value: e }))}
            value={emotion}
            onChange={setEmotion}
            size="sm"
          />
        </div>

        {/* Notes */}
        <div className="mt-5">
          <Label>Trade notes & review</Label>
          <textarea
            name="note"
            rows={3}
            placeholder="What was the setup? What did you do well? What would you change?"
            className="w-full resize-none rounded-[var(--radius-md)] border border-border bg-panel-2 px-3.5 py-2.5 text-[13.5px] text-text placeholder:text-faint focus:border-[var(--accent)] focus:outline-none"
          />
        </div>

        {/* Chart upload (coming soon) */}
        <div className="mt-4">
          <Label>Chart screenshot</Label>
          <button type="button" className="flex w-full flex-col items-center justify-center gap-2 rounded-[var(--radius-lg)] border border-dashed border-border-strong bg-panel-2 py-7 text-muted transition hover:border-[var(--accent)] hover:text-text">
            <ImagePlus size={22} />
            <span className="text-[13px] font-medium">Drop a chart image or click to upload</span>
            <span className="text-[11.5px] text-faint">PNG, JPG up to 10MB (coming soon)</span>
          </button>
        </div>

        <div className="mt-6 flex items-center justify-between gap-3 border-t border-border pt-4">
          <span className="text-[12px] text-faint">R-multiple estimated from your stop</span>
          <div className="flex gap-2.5">
            <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
            <Button type="submit" variant="primary" className="min-w-[120px]" disabled={pending}>
              {saved ? <><Check size={16} /> Saved</> : pending ? <Loader2 size={16} className="animate-spin" /> : "Save trade"}
            </Button>
          </div>
        </div>
      </form>
    </Modal>
  );
}
