"use client";

import { useState, useTransition } from "react";
import { Plus, Snowflake, FlaskConical } from "lucide-react";
import { Button, Input, Label } from "@/components/ui";
import { Modal, ModalHeader } from "@/components/ui/modal";
import { createBacktestSession } from "@/app/actions/backtest";

export function NewBacktestButton({ defaultChallenge }: { defaultChallenge?: boolean }) {
  const [open, setOpen] = useState(false);
  const [challenge, setChallenge] = useState(!!defaultChallenge);
  const [pending, start] = useTransition();
  const [err, setErr] = useState<string | null>(null);

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    if (challenge) fd.set("challengeDays", "15");
    else fd.delete("challengeDays");
    setErr(null);
    start(async () => {
      try {
        await createBacktestSession(fd);
        setOpen(false);
      } catch (e) {
        setErr(e instanceof Error ? e.message : "Could not create session.");
      }
    });
  }

  return (
    <>
      <Button type="button" variant="primary" className="gap-1.5" onClick={() => { setChallenge(!!defaultChallenge); setOpen(true); }}>
        {defaultChallenge ? <><Snowflake size={15} /> Start 15-day challenge</> : <><Plus size={15} /> New session</>}
      </Button>
      <Modal open={open} onClose={() => setOpen(false)} size="md">
        <ModalHeader
          title={challenge ? "Start the 15-day challenge" : "New backtest session"}
          subtitle={challenge ? "15 days, one strategy, one journal." : "Set up a workspace for a strategy you want to validate."}
          onClose={() => setOpen(false)}
        />
        <form onSubmit={submit} className="space-y-4 px-5 py-5 sm:px-6">
          <div><Label>Session name</Label><Input name="name" required placeholder="ICT Silver Bullet — EURUSD" /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><Label>Strategy</Label><Input name="strategy" placeholder="e.g. Order block" /></div>
            <div><Label>Market</Label><Input name="market" placeholder="e.g. Forex" /></div>
          </div>
          <div><Label>Starting balance ($)</Label><Input name="startingBalance" type="number" step="any" defaultValue={10000} /></div>
          <div>
            <Label>Notes</Label>
            <textarea name="notes" rows={2} placeholder="What are you trying to prove?" className="w-full resize-none rounded-[var(--radius-md)] border border-border bg-panel-2 px-3 py-2 text-[13px] text-text focus:border-[var(--accent)] focus:outline-none" />
          </div>
          <label className="flex items-start gap-2 rounded-[var(--radius-md)] border border-border bg-panel-2 p-3 text-[12.5px] text-text">
            <input type="checkbox" checked={challenge} onChange={(e) => setChallenge(e.target.checked)} className="mt-0.5 accent-[var(--accent)]" />
            <span>
              <span className="flex items-center gap-1 font-semibold"><Snowflake size={12} /> Join the 15-day Christmas challenge</span>
              <span className="mt-0.5 block text-faint">Count down from today for 15 days.</span>
            </span>
          </label>
          {err && <div className="rounded-md border border-[var(--negative)]/40 bg-[var(--negative-soft)] px-3 py-2 text-[12.5px] text-[var(--negative)]">{err}</div>}
          <div className="flex justify-end gap-2 border-t border-border pt-4">
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" variant="primary" disabled={pending} className="gap-1.5">
              {pending ? "Creating…" : <><FlaskConical size={13} /> Create session</>}
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
