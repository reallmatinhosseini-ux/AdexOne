"use client";

import { useTransition } from "react";
import { Pause, Play, Archive, Trash2 } from "lucide-react";
import { Button } from "@/components/ui";
import { updateBacktestSession, deleteBacktestSession } from "@/app/actions/backtest";

export function SessionActions({ id, status }: { id: string; status: "ACTIVE" | "PAUSED" | "ARCHIVED" }) {
  const [pending, start] = useTransition();

  return (
    <div className="flex gap-1.5">
      {status === "ACTIVE" ? (
        <Button variant="ghost" size="sm" disabled={pending} onClick={() => start(() => updateBacktestSession(id, { status: "PAUSED" }))} className="gap-1"><Pause size={13} /> Pause</Button>
      ) : status === "PAUSED" ? (
        <Button variant="ghost" size="sm" disabled={pending} onClick={() => start(() => updateBacktestSession(id, { status: "ACTIVE" }))} className="gap-1"><Play size={13} /> Resume</Button>
      ) : null}
      {status !== "ARCHIVED" && (
        <Button variant="ghost" size="sm" disabled={pending} onClick={() => start(() => updateBacktestSession(id, { status: "ARCHIVED" }))} className="gap-1"><Archive size={13} /> Archive</Button>
      )}
      <Button
        variant="ghost" size="sm" disabled={pending}
        onClick={() => { if (confirm("Delete this session and all its trades?")) start(() => deleteBacktestSession(id)); }}
        className="gap-1 text-[var(--negative)] hover:text-[var(--negative)]"
      >
        <Trash2 size={13} /> Delete
      </Button>
    </div>
  );
}
