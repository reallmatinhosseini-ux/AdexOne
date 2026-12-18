"use client";

import { useState, useTransition } from "react";
import { Plus, TrendingUp, TrendingDown, AlertCircle } from "lucide-react";
import { Input, Label, Button } from "@/components/ui";
import { addBacktestTrade } from "@/app/actions/backtest";
import { cn } from "@/lib/utils";

export function AddTradeForm({ sessionId }: { sessionId: string }) {
  const [dir, setDir] = useState<"LONG" | "SHORT">("LONG");
  const [err, setErr] = useState<string | null>(null);
  const [pending, start] = useTransition();

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    fd.set("sessionId", sessionId);
    fd.set("direction", dir);
    setErr(null);
    start(async () => {
      try {
        await addBacktestTrade(fd);
        (e.target as HTMLFormElement).reset();
      } catch (e) {
        setErr(e instanceof Error ? e.message : "Could not add trade.");
      }
    });
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-6">
        <div className="col-span-2 md:col-span-1">
          <Label>Symbol</Label>
          <Input name="symbol" required placeholder="EUR/USD" />
        </div>
        <div className="col-span-2 md:col-span-1">
          <Label>Dir</Label>
          <div className="flex gap-1.5">
            <button type="button" onClick={() => setDir("LONG")} className={cn("flex h-10 flex-1 items-center justify-center gap-1 rounded-[var(--radius-md)] border text-[13px] font-semibold transition", dir === "LONG" ? "border-transparent bg-[var(--positive-soft)] text-[var(--positive)]" : "border-border text-muted hover:text-text")}>
              <TrendingUp size={13} /> Long
            </button>
            <button type="button" onClick={() => setDir("SHORT")} className={cn("flex h-10 flex-1 items-center justify-center gap-1 rounded-[var(--radius-md)] border text-[13px] font-semibold transition", dir === "SHORT" ? "border-transparent bg-[var(--negative-soft)] text-[var(--negative)]" : "border-border text-muted hover:text-text")}>
              <TrendingDown size={13} /> Short
            </button>
          </div>
        </div>
        <div><Label>Entry</Label><Input name="entry" type="number" step="any" required /></div>
        <div><Label>Exit</Label><Input name="exit" type="number" step="any" required /></div>
        <div><Label>Size</Label><Input name="size" type="number" step="any" defaultValue={1} /></div>
        <div><Label>R</Label><Input name="rMultiple" type="number" step="any" placeholder="2.5" /></div>
      </div>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        <div><Label>P&L ($)</Label><Input name="pnl" type="number" step="any" placeholder="Auto from entry/exit" /></div>
        <div><Label>Setup</Label><Input name="setup" placeholder="FVG + OB" /></div>
        <div><Label>Date</Label><Input name="takenAt" type="date" /></div>
      </div>
      <div>
        <Label>Notes</Label>
        <textarea name="note" rows={2} placeholder="Why was this a valid setup?" className="w-full resize-none rounded-[var(--radius-md)] border border-border bg-panel-2 px-3 py-2 text-[13px] text-text focus:border-[var(--accent)] focus:outline-none" />
      </div>
      {err && (
        <div className="flex items-start gap-2 rounded-md border border-[var(--negative)]/40 bg-[var(--negative-soft)] px-3 py-2 text-[12.5px] text-[var(--negative)]">
          <AlertCircle size={13} className="mt-0.5 shrink-0" /> {err}
        </div>
      )}
      <div className="flex justify-end">
        <Button type="submit" variant="primary" disabled={pending} className="gap-1.5">
          <Plus size={13} /> {pending ? "Adding…" : "Add trade"}
        </Button>
      </div>
    </form>
  );
}
