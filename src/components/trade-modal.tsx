"use client";

import { useState } from "react";
import { Check, TrendingUp, TrendingDown, ImagePlus } from "lucide-react";
import { Modal, ModalHeader } from "@/components/ui/modal";
import { Button, Input, Label, Segmented } from "@/components/ui";
import { cn } from "@/lib/utils";

const STRATEGIES = ["ICT Silver Bullet", "Breakout", "Trend Continuation", "Mean Reversion", "Order Block", "Liquidity Sweep"];
const EMOTIONS = ["Calm", "Confident", "Disciplined", "Anxious", "FOMO", "Revenge"];

export function TradeModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [dir, setDir] = useState<"long" | "short">("long");
  const [strategy, setStrategy] = useState(STRATEGIES[0]);
  const [emotion, setEmotion] = useState("Calm");
  const [saved, setSaved] = useState(false);

  function save() {
    setSaved(true);
    setTimeout(() => {
      setSaved(false);
      onClose();
    }, 1100);
  }

  return (
    <Modal open={open} onClose={onClose} size="lg">
      <ModalHeader title="Log a trade" subtitle="Record your execution while it's fresh." onClose={onClose} />
      <div className="max-h-[70vh] overflow-y-auto px-6 py-5">
        {/* Direction + symbol */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-[1fr_auto]">
          <div>
            <Label>Symbol</Label>
            <Input placeholder="e.g. EUR/USD" defaultValue="EUR/USD" />
          </div>
          <div>
            <Label>Direction</Label>
            <div className="flex gap-2">
              <button
                onClick={() => setDir("long")}
                className={cn(
                  "flex h-10 items-center gap-1.5 rounded-[var(--radius-md)] border px-4 text-[13.5px] font-semibold transition",
                  dir === "long" ? "border-transparent bg-[var(--positive-soft)] text-[var(--positive)]" : "border-border text-muted hover:text-text"
                )}
              >
                <TrendingUp size={16} /> Long
              </button>
              <button
                onClick={() => setDir("short")}
                className={cn(
                  "flex h-10 items-center gap-1.5 rounded-[var(--radius-md)] border px-4 text-[13.5px] font-semibold transition",
                  dir === "short" ? "border-transparent bg-[var(--negative-soft)] text-[var(--negative)]" : "border-border text-muted hover:text-text"
                )}
              >
                <TrendingDown size={16} /> Short
              </button>
            </div>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div><Label>Entry</Label><Input defaultValue="1.0850" /></div>
          <div><Label>Exit</Label><Input defaultValue="1.0920" /></div>
          <div><Label>Stop loss</Label><Input defaultValue="1.0820" /></div>
          <div><Label>Take profit</Label><Input defaultValue="1.0940" /></div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3">
          <div><Label>Size (lots)</Label><Input defaultValue="1.50" /></div>
          <div><Label>Risk %</Label><Input defaultValue="1.0" /></div>
          <div><Label>Account</Label>
            <select className="h-10 w-full rounded-[var(--radius-md)] border border-border bg-panel-2 px-3 text-[14px] text-text focus:border-[var(--accent)] focus:outline-none">
              <option>FTMO 100K</option>
              <option>Live · IC Markets</option>
              <option>Blueberry Funded</option>
            </select>
          </div>
        </div>

        {/* Strategy chips */}
        <div className="mt-5">
          <Label>Strategy</Label>
          <div className="flex flex-wrap gap-2">
            {STRATEGIES.map((s) => (
              <button
                key={s}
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
            rows={3}
            placeholder="What was the setup? What did you do well? What would you change?"
            className="w-full resize-none rounded-[var(--radius-md)] border border-border bg-panel-2 px-3.5 py-2.5 text-[13.5px] text-text placeholder:text-faint focus:border-[var(--accent)] focus:outline-none"
          />
        </div>

        {/* Chart upload */}
        <div className="mt-4">
          <Label>Chart screenshot</Label>
          <button className="flex w-full flex-col items-center justify-center gap-2 rounded-[var(--radius-lg)] border border-dashed border-border-strong bg-panel-2 py-7 text-muted transition hover:border-[var(--accent)] hover:text-text">
            <ImagePlus size={22} />
            <span className="text-[13px] font-medium">Drop a chart image or click to upload</span>
            <span className="text-[11.5px] text-faint">PNG, JPG up to 10MB</span>
          </button>
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-border px-6 py-4">
        <span className="text-[12px] text-faint">Risk/Reward auto-calculated from your levels</span>
        <div className="flex gap-2.5">
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button variant="primary" onClick={save} className="min-w-[120px]">
            {saved ? <><Check size={16} /> Saved</> : "Save trade"}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
