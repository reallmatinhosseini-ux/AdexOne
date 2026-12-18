"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { Check, TrendingUp, TrendingDown, Loader2, AlertCircle, Trash2 } from "lucide-react";
import { Modal, ModalHeader } from "@/components/ui/modal";
import { Button, Input, Label, Segmented } from "@/components/ui";
import { cn } from "@/lib/utils";
import { createTrade, updateTrade, deleteTrade } from "@/app/actions/trades";

const STRATEGIES = ["ICT Silver Bullet", "Breakout", "Trend Continuation", "Mean Reversion", "Order Block", "Liquidity Sweep"];
const EMOTIONS = ["Calm", "Confident", "Disciplined", "Anxious", "FOMO", "Revenge"];
const SESSIONS: Record<string, "LONDON" | "NEW_YORK" | "ASIA" | "SYDNEY"> = {
  "London": "LONDON", "New York": "NEW_YORK", "Asia": "ASIA", "Sydney": "SYDNEY",
};
const SESSION_LABEL: Record<string, string> = { LONDON: "London", NEW_YORK: "New York", ASIA: "Asia", SYDNEY: "Sydney" };

export type TradeInitial = {
  id: string;
  symbol: string;
  assetClass: string;
  direction: "LONG" | "SHORT";
  entry: number;
  exit: number | null;
  stopLoss: number | null;
  takeProfit: number | null;
  size: number;
  pnl: number;
  riskPct: number | null;
  strategy: string | null;
  session: "LONDON" | "NEW_YORK" | "ASIA" | "SYDNEY" | null;
  emotion: string | null;
  note: string | null;
};

export function TradeModal({
  open,
  onClose,
  initial,
}: {
  open: boolean;
  onClose: () => void;
  initial?: TradeInitial | null;
}) {
  const isEdit = !!initial;
  const [dir, setDir] = useState<"long" | "short">(initial?.direction === "SHORT" ? "short" : "long");
  const [strategy, setStrategy] = useState(initial?.strategy ?? STRATEGIES[0]);
  const [emotion, setEmotion] = useState(initial?.emotion ?? "Calm");
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const [deleting, startDelete] = useTransition();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  // Re-sync state when `initial` changes (e.g. opening modal for another trade).
  useEffect(() => {
    setDir(initial?.direction === "SHORT" ? "short" : "long");
    setStrategy(initial?.strategy ?? STRATEGIES[0]);
    setEmotion(initial?.emotion ?? "Calm");
    setError(null);
    setConfirmDelete(false);
  }, [initial]);

  function num(name: string, fallback = 0): number {
    const f = formRef.current;
    if (!f) return fallback;
    const v = parseFloat(String(new FormData(f).get(name) ?? ""));
    return isNaN(v) ? fallback : v;
  }
  function str(name: string): string | undefined {
    const f = formRef.current;
    if (!f) return undefined;
    const v = String(new FormData(f).get(name) ?? "").trim();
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
    if (!entry || !size) { setError("Entry and size are required."); return; }

    const stopLoss = num("stopLoss", NaN);
    const takeProfit = num("takeProfit", NaN);
    const riskPct = num("riskPct", NaN);
    const manualPnl = num("pnl", NaN);
    const now = new Date().toISOString();

    const hasExit = !isNaN(exit) && exit !== 0;
    const estPnl = hasExit ? +(((dir === "long" ? exit - entry : entry - exit)) * size).toFixed(2) : 0;
    const pnl = isNaN(manualPnl) ? estPnl : manualPnl;
    const riskPerUnit = !isNaN(stopLoss) && Math.abs(entry - stopLoss) > 0 ? Math.abs(entry - stopLoss) * size : 0;
    const r = riskPerUnit > 0 ? +(pnl / riskPerUnit).toFixed(2) : 0;

    const payload = {
      symbol,
      assetClass: (str("assetClass") ?? "FOREX") as "FOREX",
      direction: dir === "long" ? ("LONG" as const) : ("SHORT" as const),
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
      openedAt: isEdit ? undefined : now,
      closedAt: hasExit ? now : undefined,
    };

    startTransition(async () => {
      try {
        if (isEdit && initial) {
          await updateTrade(initial.id, payload);
        } else {
          await createTrade(payload);
        }
        setSaved(true);
        setTimeout(() => { setSaved(false); onClose(); if (!isEdit) f.reset(); }, 700);
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Could not save trade";
        setError(msg === "UNAUTHORIZED" ? "Please sign in." : msg);
      }
    });
  }

  function remove() {
    if (!initial) return;
    startDelete(async () => {
      try {
        await deleteTrade(initial.id);
        onClose();
      } catch (e) {
        setError(e instanceof Error ? e.message : "Could not delete trade");
      }
    });
  }

  return (
    <Modal open={open} onClose={onClose} size="lg">
      <ModalHeader
        title={isEdit ? "Edit trade" : "Log a trade"}
        subtitle={isEdit ? "Update the fields below and save." : "Record your execution while it's fresh."}
        onClose={onClose}
      />
      <form ref={formRef} onSubmit={(e) => { e.preventDefault(); save(); }} className="max-h-[70vh] overflow-y-auto px-4 py-4 sm:px-6 sm:py-5">
        {error && (
          <div className="mb-4 flex items-start gap-2 rounded-[var(--radius-md)] border border-[var(--negative)]/40 bg-[var(--negative-soft)] px-3 py-2 text-[13px] text-[var(--negative)]">
            <AlertCircle size={14} className="mt-0.5 shrink-0" /> {error}
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-[1fr_auto]">
          <div>
            <Label>Symbol</Label>
            <Input name="symbol" placeholder="e.g. EUR/USD" defaultValue={initial?.symbol ?? "EUR/USD"} required />
          </div>
          <div>
            <Label>Direction</Label>
            <div className="flex gap-2">
              <button type="button" onClick={() => setDir("long")} className={cn("flex h-10 flex-1 items-center justify-center gap-1.5 rounded-[var(--radius-md)] border px-4 text-[13.5px] font-semibold transition sm:flex-none", dir === "long" ? "border-transparent bg-[var(--positive-soft)] text-[var(--positive)]" : "border-border text-muted hover:text-text")}>
                <TrendingUp size={16} /> Long
              </button>
              <button type="button" onClick={() => setDir("short")} className={cn("flex h-10 flex-1 items-center justify-center gap-1.5 rounded-[var(--radius-md)] border px-4 text-[13.5px] font-semibold transition sm:flex-none", dir === "short" ? "border-transparent bg-[var(--negative-soft)] text-[var(--negative)]" : "border-border text-muted hover:text-text")}>
                <TrendingDown size={16} /> Short
              </button>
            </div>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
          <div><Label>Entry</Label><Input name="entry" type="number" step="any" required placeholder="0.0000" defaultValue={initial?.entry ?? ""} /></div>
          <div><Label>Exit <span className="text-faint">(blank = open)</span></Label><Input name="exit" type="number" step="any" placeholder="0.0000" defaultValue={initial?.exit ?? ""} /></div>
          <div><Label>Stop loss</Label><Input name="stopLoss" type="number" step="any" placeholder="0.0000" defaultValue={initial?.stopLoss ?? ""} /></div>
          <div><Label>Take profit</Label><Input name="takeProfit" type="number" step="any" placeholder="0.0000" defaultValue={initial?.takeProfit ?? ""} /></div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
          <div><Label>Size</Label><Input name="size" type="number" step="any" required placeholder="1.00" defaultValue={initial?.size ?? ""} /></div>
          <div><Label>Risk %</Label><Input name="riskPct" type="number" step="any" placeholder="1.0" defaultValue={initial?.riskPct ?? ""} /></div>
          <div><Label>Net P&L ($) <span className="text-faint">optional</span></Label><Input name="pnl" type="number" step="any" placeholder="Auto" defaultValue={initial?.pnl ?? ""} /></div>
          <div><Label>Asset</Label>
            <select name="assetClass" defaultValue={initial?.assetClass ?? "FOREX"} className="h-10 w-full rounded-[var(--radius-md)] border border-border bg-panel-2 px-3 text-[13.5px] text-text focus:outline-none">
              <option value="FOREX">Forex</option><option value="CRYPTO">Crypto</option><option value="INDICES">Indices</option>
              <option value="STOCKS">Stocks</option><option value="COMMODITIES">Commodities</option><option value="FUTURES">Futures</option><option value="OPTIONS">Options</option>
            </select>
          </div>
        </div>

        <div className="mt-4">
          <Label>Session <span className="text-faint">optional</span></Label>
          <select name="session" defaultValue={initial?.session ? SESSION_LABEL[initial.session] : ""} className="h-10 w-full rounded-[var(--radius-md)] border border-border bg-panel-2 px-3 text-[13.5px] text-text focus:outline-none">
            <option value="">—</option><option value="London">London</option><option value="New York">New York</option>
            <option value="Asia">Asia</option><option value="Sydney">Sydney</option>
          </select>
        </div>

        <div className="mt-5">
          <Label>Strategy</Label>
          <div className="flex flex-wrap gap-2">
            {STRATEGIES.map((s) => (
              <button key={s} type="button" onClick={() => setStrategy(s)} className={cn("rounded-full border px-3 py-1.5 text-[12.5px] font-medium transition", strategy === s ? "border-transparent bg-accent-soft text-accent" : "border-border text-muted hover:text-text")}>
                {s}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-5">
          <Label>How did you feel?</Label>
          <Segmented options={EMOTIONS.map((e) => ({ label: e, value: e }))} value={emotion} onChange={setEmotion} size="sm" />
        </div>

        <div className="mt-5">
          <Label>Trade notes & review</Label>
          <textarea name="note" rows={3} defaultValue={initial?.note ?? ""} placeholder="What was the setup? What did you do well? What would you change?"
            className="w-full resize-none rounded-[var(--radius-md)] border border-border bg-panel-2 px-3.5 py-2.5 text-[13.5px] text-text placeholder:text-faint focus:border-[var(--accent)] focus:outline-none" />
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
          {isEdit ? (
            confirmDelete ? (
              <div className="flex items-center gap-2 text-[12.5px] text-[var(--negative)]">
                Delete this trade?
                <Button type="button" variant="outline" size="sm" disabled={deleting} onClick={remove}>{deleting ? "Deleting…" : "Yes, delete"}</Button>
                <Button type="button" variant="ghost" size="sm" onClick={() => setConfirmDelete(false)}>Cancel</Button>
              </div>
            ) : (
              <Button type="button" variant="ghost" size="sm" onClick={() => setConfirmDelete(true)} className="gap-1.5 text-[var(--negative)] hover:text-[var(--negative)]">
                <Trash2 size={14} /> Delete
              </Button>
            )
          ) : <span className="text-[12px] text-faint">R-multiple estimated from your stop</span>}
          <div className="flex gap-2.5 sm:ml-auto">
            <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
            <Button type="submit" variant="primary" className="min-w-[120px]" disabled={pending}>
              {saved ? <><Check size={16} /> Saved</> : pending ? <Loader2 size={16} className="animate-spin" /> : isEdit ? "Save changes" : "Save trade"}
            </Button>
          </div>
        </div>
      </form>
    </Modal>
  );
}
