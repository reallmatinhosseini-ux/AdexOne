"use client";

import { useState, useTransition } from "react";
import { Plus, Loader2, AlertCircle, Check } from "lucide-react";
import { Button, Input, Label } from "@/components/ui";
import { Modal, ModalHeader } from "@/components/ui/modal";
import { createTradingAccount } from "@/app/actions/accounts";

export function ConnectAccountDialog() {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [pending, startTransition] = useTransition();

  function submit(formData: FormData) {
    setError(null);
    startTransition(async () => {
      try {
        await createTradingAccount(formData);
        setDone(true);
        setTimeout(() => { setDone(false); setOpen(false); }, 900);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Could not connect account");
      }
    });
  }

  return (
    <>
      <Button variant="primary" className="gap-1.5" onClick={() => setOpen(true)}>
        <Plus size={15} /> Connect account
      </Button>
      <Modal open={open} onClose={() => setOpen(false)} size="md">
        <ModalHeader title="Connect a trading account" subtitle="Add your broker to start tracking performance." onClose={() => setOpen(false)} />
        <form action={submit} className="space-y-4 px-6 py-5">
          {error && (
            <div className="flex items-start gap-2 rounded-[var(--radius-md)] border border-[var(--negative)]/40 bg-[var(--negative-soft)] px-3 py-2 text-[13px] text-[var(--negative)]">
              <AlertCircle size={14} className="mt-0.5 shrink-0" /> {error}
            </div>
          )}
          <div className="grid grid-cols-2 gap-3">
            <div><Label>Broker</Label><Input name="broker" required placeholder="e.g. FTMO" /></div>
            <div><Label>Platform</Label>
              <select name="platform" defaultValue="MT5" className="h-10 w-full rounded-[var(--radius-md)] border border-border bg-panel-2 px-3 text-[13.5px] text-text focus:border-border-strong focus:outline-none">
                <option value="MT5">MetaTrader 5</option>
                <option value="MT4">MetaTrader 4</option>
                <option value="CTRADER">cTrader</option>
                <option value="BINANCE">Binance</option>
                <option value="MANUAL">Manual / other</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><Label>Account login / ID</Label><Input name="login" required placeholder="e.g. 5109482" /></div>
            <div><Label>Type</Label>
              <select name="kind" defaultValue="LIVE" className="h-10 w-full rounded-[var(--radius-md)] border border-border bg-panel-2 px-3 text-[13.5px] text-text focus:border-border-strong focus:outline-none">
                <option value="LIVE">Live</option>
                <option value="DEMO">Demo</option>
                <option value="FUNDED">Funded</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><Label>Currency</Label><Input name="currency" defaultValue="USD" /></div>
            <div><Label>Leverage</Label><Input name="leverage" placeholder="e.g. 1:100" /></div>
          </div>
          <div>
            <Label>Visibility</Label>
            <select name="visibility" defaultValue="PRIVATE" className="h-10 w-full rounded-[var(--radius-md)] border border-border bg-panel-2 px-3 text-[13.5px] text-text focus:border-border-strong focus:outline-none">
              <option value="PRIVATE">Private — only you can see this account</option>
              <option value="PUBLIC">Public — appears on your public profile</option>
            </select>
          </div>
          <div className="flex items-center justify-end gap-2.5 border-t border-border pt-4">
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" variant="primary" className="min-w-[140px]" disabled={pending}>
              {done ? <><Check size={16} /> Added</> : pending ? <Loader2 size={16} className="animate-spin" /> : "Connect account"}
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
