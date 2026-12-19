"use client";

import { useState, useTransition } from "react";
import { Trash2, ShieldCheck } from "lucide-react";
import { setUserRole, deleteUser } from "@/app/actions/admin";

export function UserRowActions({
  id, role, name, isSelf,
}: { id: string; role: "USER" | "ADMIN"; name: string; isSelf: boolean }) {
  const [pending, start] = useTransition();
  const [confirming, setConfirming] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  if (confirming) {
    return (
      <div className="flex items-center justify-end gap-2">
        <span className="text-[11.5px] text-[var(--negative)]">Delete {name}?</span>
        <button
          disabled={pending}
          onClick={() => { setErr(null); start(async () => {
            try { await deleteUser(id); } catch (e) { setErr(e instanceof Error ? e.message : "Failed"); setConfirming(false); }
          }); }}
          className="rounded-md border border-[var(--negative)]/50 px-2.5 py-1 text-[11.5px] font-medium text-[var(--negative)] hover:bg-[var(--negative-soft)]"
        >
          {pending ? "Deleting…" : "Yes, delete"}
        </button>
        <button onClick={() => setConfirming(false)} className="rounded-md border border-border px-2.5 py-1 text-[11.5px] text-muted hover:text-text">Cancel</button>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-end gap-2">
      {err && <span className="text-[11px] text-[var(--negative)]">{err}</span>}
      <button
        disabled={pending}
        onClick={() => start(async () => { await setUserRole(id, role === "ADMIN" ? "USER" : "ADMIN"); })}
        className="flex items-center gap-1 rounded-md border border-border px-2.5 py-1 text-[11.5px] text-muted hover:bg-panel-3 hover:text-text"
      >
        <ShieldCheck size={12} /> {role === "ADMIN" ? "Revoke admin" : "Make admin"}
      </button>
      {!isSelf && (
        <button
          onClick={() => setConfirming(true)}
          className="flex items-center gap-1 rounded-md border border-border px-2.5 py-1 text-[11.5px] text-[var(--negative)] hover:bg-[var(--negative-soft)]"
        >
          <Trash2 size={12} /> Remove
        </button>
      )}
    </div>
  );
}
