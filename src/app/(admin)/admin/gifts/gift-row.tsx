"use client";

import { useState, useTransition } from "react";
import { Avatar, Badge, Button, Input, Label } from "@/components/ui";
import { extendGift, modifyGift, revokeGift } from "@/app/actions/gifts";

type Gift = {
  id: string;
  tier: "STARTER" | "PRO" | "ELITE";
  durationDays: number;
  startAt: Date;
  expiresAt: Date;
  status: "ACTIVE" | "EXPIRED" | "REVOKED";
  reason: string | null;
  note: string | null;
  createdAt: Date;
  revokedAt: Date | null;
  user: { id: string; name: string; handle: string; email: string; avatarUrl: string | null };
  grantedBy: { name: string; handle: string } | null;
};

export function GiftRow({ gift }: { gift: Gift }) {
  const [open, setOpen] = useState(false);
  const now = new Date();
  const liveStatus: "ACTIVE" | "EXPIRED" | "REVOKED" =
    gift.status === "ACTIVE" && gift.expiresAt < now ? "EXPIRED" : gift.status;

  const msLeft = gift.expiresAt.getTime() - now.getTime();
  const daysLeft = Math.max(0, Math.ceil(msLeft / 86_400_000));

  return (
    <div className="py-4">
      <div className="flex flex-wrap items-center gap-3">
        <Avatar name={gift.user.name} size={38} />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="truncate text-[13.5px] font-semibold text-text">{gift.user.name}</span>
            <span className="truncate text-[12px] text-muted">@{gift.user.handle}</span>
            <Badge tone={gift.tier === "ELITE" ? "warning" : gift.tier === "PRO" ? "info" : "neutral"}>{gift.tier}</Badge>
            <Badge
              tone={
                liveStatus === "ACTIVE" ? "positive" : liveStatus === "EXPIRED" ? "neutral" : "negative"
              }
            >
              {liveStatus}
            </Badge>
          </div>
          <div className="mt-0.5 text-[11.5px] text-muted">
            {gift.durationDays}d · started {gift.startAt.toLocaleDateString()} · expires {gift.expiresAt.toLocaleDateString()}
            {liveStatus === "ACTIVE" && ` · ${daysLeft}d left`}
            {gift.grantedBy && ` · by @${gift.grantedBy.handle}`}
          </div>
          {gift.reason && (
            <div className="mt-1 text-[12px] text-text-2">
              <span className="text-muted">Reason:</span> {gift.reason}
            </div>
          )}
        </div>
        <Button variant="ghost" size="sm" onClick={() => setOpen((o) => !o)}>
          {open ? "Hide" : "Manage"}
        </Button>
      </div>

      {open && <ManagePanel gift={gift} liveStatus={liveStatus} />}
    </div>
  );
}

function ManagePanel({ gift, liveStatus }: { gift: Gift; liveStatus: "ACTIVE" | "EXPIRED" | "REVOKED" }) {
  const [amount, setAmount] = useState(30);
  const [unit, setUnit] = useState<"days" | "weeks" | "months">("days");
  const [tier, setTier] = useState<Gift["tier"]>(gift.tier);
  const [note, setNote] = useState(gift.note ?? "");
  const [revokeReason, setRevokeReason] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [pending, start] = useTransition();

  function run(fn: () => Promise<unknown>) {
    setErr(null);
    start(async () => {
      try {
        await fn();
      } catch (e) {
        setErr(e instanceof Error ? e.message : "Action failed.");
      }
    });
  }

  return (
    <div className="mt-3 space-y-4 rounded-md border border-border bg-panel-2 p-4">
      <div>
        <div className="mb-2 text-[12px] font-semibold uppercase tracking-wide text-muted">Extend</div>
        <div className="flex flex-wrap items-end gap-2">
          <div className="w-24">
            <Label>Amount</Label>
            <Input type="number" min={1} value={amount} onChange={(e) => setAmount(Number(e.target.value) || 0)} />
          </div>
          <div>
            <Label>Unit</Label>
            <select
              value={unit}
              onChange={(e) => setUnit(e.target.value as "days" | "weeks" | "months")}
              className="h-10 rounded-[var(--radius-md)] border border-border bg-panel-2 px-3 text-[13.5px] text-text focus:border-[var(--accent)] focus:outline-none"
            >
              <option value="days">Days</option>
              <option value="weeks">Weeks</option>
              <option value="months">Months</option>
            </select>
          </div>
          <Button
            variant="secondary"
            size="sm"
            disabled={pending}
            onClick={() => run(async () => {
              const fd = new FormData();
              fd.set("giftId", gift.id);
              fd.set("amount", String(amount));
              fd.set("unit", unit);
              await extendGift(fd);
            })}
          >
            Extend
          </Button>
        </div>
      </div>

      <div>
        <div className="mb-2 text-[12px] font-semibold uppercase tracking-wide text-muted">Modify</div>
        <div className="flex flex-wrap items-end gap-2">
          <div>
            <Label>Tier</Label>
            <select
              value={tier}
              onChange={(e) => setTier(e.target.value as Gift["tier"])}
              className="h-10 rounded-[var(--radius-md)] border border-border bg-panel-2 px-3 text-[13.5px] text-text focus:border-[var(--accent)] focus:outline-none"
            >
              <option value="STARTER">Starter</option>
              <option value="PRO">Pro</option>
              <option value="ELITE">Elite</option>
            </select>
          </div>
          <div className="flex-1">
            <Label>Note (internal)</Label>
            <Input value={note} onChange={(e) => setNote(e.target.value)} />
          </div>
          <Button
            variant="secondary"
            size="sm"
            disabled={pending}
            onClick={() => run(async () => {
              const fd = new FormData();
              fd.set("giftId", gift.id);
              fd.set("tier", tier);
              fd.set("note", note);
              await modifyGift(fd);
            })}
          >
            Save
          </Button>
        </div>
      </div>

      {liveStatus === "ACTIVE" && (
        <div>
          <div className="mb-2 text-[12px] font-semibold uppercase tracking-wide text-[var(--negative)]">Revoke</div>
          <div className="flex flex-wrap items-end gap-2">
            <div className="flex-1">
              <Label>Reason</Label>
              <Input value={revokeReason} onChange={(e) => setRevokeReason(e.target.value)} placeholder="Optional reason for the audit log" />
            </div>
            <Button
              variant="outline"
              size="sm"
              disabled={pending}
              onClick={() => run(() => revokeGift(gift.id, revokeReason || undefined))}
            >
              Revoke
            </Button>
          </div>
        </div>
      )}

      {err && <div className="text-[12.5px] text-[var(--negative)]">{err}</div>}
    </div>
  );
}
