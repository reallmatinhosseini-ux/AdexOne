"use client";

import { useState, useTransition } from "react";
import { AlertTriangle, Loader2 } from "lucide-react";
import { Button, Input } from "@/components/ui";
import { deleteOwnAccount } from "@/app/actions/user";

export function DangerZone({ handle }: { handle: string }) {
  const [open, setOpen] = useState(false);
  const [confirm, setConfirm] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [pending, start] = useTransition();

  return (
    <div className="rounded-[var(--radius-lg)] border border-[var(--negative)]/40 bg-[var(--negative-soft)]/30 p-6">
      <div className="flex items-center gap-2 text-[16px] font-semibold text-[var(--negative)]">
        <AlertTriangle size={16} /> Danger zone
      </div>
      <p className="mt-1 text-[12.5px] text-muted">
        Permanently delete your account and all your data — trades, journal, MT5 connections, followers. This cannot be undone.
      </p>

      {!open ? (
        <Button variant="outline" size="sm" className="mt-4 border-[var(--negative)]/50 text-[var(--negative)]" onClick={() => setOpen(true)}>
          Delete my account
        </Button>
      ) : (
        <div className="mt-4 space-y-3">
          <div className="text-[12.5px] text-text-2">
            Type your handle <span className="font-mono font-semibold text-text">{handle}</span> to confirm:
          </div>
          <Input value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder={handle} className="max-w-xs" />
          {err && <div className="text-[12px] text-[var(--negative)]">{err}</div>}
          <div className="flex items-center gap-2">
            <Button
              variant="primary"
              size="sm"
              disabled={confirm !== handle || pending}
              className="bg-[var(--negative)] hover:opacity-90"
              onClick={() => { setErr(null); start(async () => { try { await deleteOwnAccount(); } catch (e) { setErr(e instanceof Error ? e.message : "Failed"); } }); }}
            >
              {pending ? <Loader2 size={14} className="animate-spin" /> : "Permanently delete"}
            </Button>
            <Button variant="ghost" size="sm" onClick={() => { setOpen(false); setConfirm(""); setErr(null); }}>Cancel</Button>
          </div>
        </div>
      )}
    </div>
  );
}
