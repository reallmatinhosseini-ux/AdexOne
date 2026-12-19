"use client";

import { useState, useTransition } from "react";
import { Copy, RefreshCw, Trash2, Plus, Eye, EyeOff, Check } from "lucide-react";
import { Button } from "@/components/ui";
import { createMt5Connection, rotateSyncToken, disconnectMt5 } from "@/app/actions/mt5-connect";

export const ConnectActions = {
  NewButton() {
    const [pending, start] = useTransition();
    const [err, setErr] = useState<string | null>(null);
    return (
      <div className="flex flex-col items-end gap-1">
        <Button
          variant="primary" size="sm" className="gap-1.5" disabled={pending}
          onClick={() => { setErr(null); start(async () => {
            try { await createMt5Connection(); }
            catch (e) { setErr(e instanceof Error ? e.message : "Could not create connection."); }
          }); }}
        >
          <Plus size={13} /> {pending ? "Creating…" : "New connection"}
        </Button>
        {err && <span className="text-[11.5px] text-[var(--negative)]">{err}</span>}
      </div>
    );
  },

  Row({ id }: { id: string; token: string }) {
    const [pending, start] = useTransition();
    return (
      <div className="flex gap-1.5">
        <Button
          variant="ghost" size="sm" disabled={pending}
          onClick={() => start(async () => { await rotateSyncToken(id); })}
          className="gap-1"
        >
          <RefreshCw size={12} /> Rotate
        </Button>
        <Button
          variant="ghost" size="sm" disabled={pending}
          onClick={() => {
            if (confirm("Disconnect this MT5 account? Verified status will be removed.")) {
              start(async () => { await disconnectMt5(id); });
            }
          }}
          className="gap-1 text-[var(--negative)] hover:text-[var(--negative)]"
        >
          <Trash2 size={12} /> Disconnect
        </Button>
      </div>
    );
  },

  TokenReveal({ token }: { token: string; id: string }) {
    const [show, setShow] = useState(false);
    const [copied, setCopied] = useState(false);
    const masked = token.slice(0, 6) + "…" + token.slice(-4);
    async function copy() {
      await navigator.clipboard.writeText(token);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    }
    return (
      <div className="mt-4 rounded-[var(--radius-md)] border border-border bg-panel-2 p-3">
        <div className="text-[11px] font-semibold uppercase tracking-wide text-muted">Sync Token</div>
        <div className="mt-2 flex items-center gap-2">
          <code className="flex-1 overflow-hidden text-ellipsis whitespace-nowrap rounded-md bg-panel-3 px-3 py-1.5 font-mono text-[12.5px] text-text">
            {show ? token : masked}
          </code>
          <Button variant="ghost" size="sm" onClick={() => setShow((s) => !s)} className="gap-1">
            {show ? <EyeOff size={12} /> : <Eye size={12} />}
          </Button>
          <Button variant="ghost" size="sm" onClick={copy} className="gap-1">
            {copied ? <><Check size={12} /> Copied</> : <><Copy size={12} /> Copy</>}
          </Button>
        </div>
        <p className="mt-2 text-[11.5px] text-muted">
          Paste this into the AdexSync EA inputs in MT5. Keep it secret — anyone with this token can push trades to your account.
        </p>
      </div>
    );
  },
};
