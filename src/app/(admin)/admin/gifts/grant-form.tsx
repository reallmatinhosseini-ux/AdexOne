"use client";

import { useState, useTransition } from "react";
import { Gift, Search, Loader2, Check } from "lucide-react";
import { Input, Label, Button } from "@/components/ui";
import { grantGift } from "@/app/actions/gifts";
import { lookupUser } from "@/app/actions/admin-lookup";

type Lookup = {
  id: string;
  name: string;
  handle: string;
  email: string;
};

export function GiftGrantForm() {
  const [query, setQuery] = useState("");
  const [lookup, setLookup] = useState<Lookup | null>(null);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [pending, start] = useTransition();

  const [amount, setAmount] = useState(30);
  const [unit, setUnit] = useState<"days" | "weeks" | "months">("days");
  const [tier, setTier] = useState<"STARTER" | "PRO" | "ELITE">("PRO");
  const [reason, setReason] = useState("");
  const [note, setNote] = useState("");

  async function doLookup() {
    const term = query.trim();
    if (!term) return;
    setSearching(true);
    setError(null);
    try {
      const r = await lookupUser(term);
      if (!r) {
        setError("No user found for that ID, handle or email.");
        setLookup(null);
      } else {
        setLookup(r);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Lookup failed.");
    } finally {
      setSearching(false);
    }
  }

  function submit() {
    if (!lookup) return;
    setError(null);
    setSuccess(false);
    const fd = new FormData();
    fd.set("userId", lookup.id);
    fd.set("amount", String(amount));
    fd.set("unit", unit);
    fd.set("tier", tier);
    if (reason) fd.set("reason", reason);
    if (note) fd.set("note", note);
    start(async () => {
      try {
        await grantGift(fd);
        setSuccess(true);
        setQuery("");
        setLookup(null);
        setReason("");
        setNote("");
      } catch (e) {
        setError(e instanceof Error ? e.message : "Grant failed.");
      }
    });
  }

  return (
    <div className="space-y-4">
      <div>
        <Label>Find user by ID, @handle or email</Label>
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  doLookup();
                }
              }}
              placeholder="cu9x… / @ethan / user@example.com"
              className="pl-9"
            />
          </div>
          <Button variant="secondary" size="sm" onClick={doLookup} disabled={searching}>
            {searching ? <Loader2 size={14} className="animate-spin" /> : "Look up"}
          </Button>
        </div>
      </div>

      {lookup && (
        <div className="rounded-md border border-[var(--accent)] bg-[var(--accent-soft)] px-4 py-3 text-[13px]">
          <div className="flex items-center gap-2">
            <Check size={14} className="text-[var(--accent)]" />
            <span className="font-semibold text-text">{lookup.name}</span>
            <span className="text-muted">@{lookup.handle}</span>
            <span className="ml-auto font-mono text-[11px] text-faint">{lookup.email}</span>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div>
          <Label>Amount</Label>
          <Input type="number" min={1} value={amount} onChange={(e) => setAmount(Number(e.target.value) || 0)} />
        </div>
        <div>
          <Label>Unit</Label>
          <select
            value={unit}
            onChange={(e) => setUnit(e.target.value as "days" | "weeks" | "months")}
            className="h-10 w-full rounded-[var(--radius-md)] border border-border bg-panel-2 px-3 text-[13.5px] text-text focus:border-[var(--accent)] focus:outline-none"
          >
            <option value="days">Days</option>
            <option value="weeks">Weeks</option>
            <option value="months">Months</option>
          </select>
        </div>
        <div>
          <Label>Tier</Label>
          <select
            value={tier}
            onChange={(e) => setTier(e.target.value as "STARTER" | "PRO" | "ELITE")}
            className="h-10 w-full rounded-[var(--radius-md)] border border-border bg-panel-2 px-3 text-[13.5px] text-text focus:border-[var(--accent)] focus:outline-none"
          >
            <option value="STARTER">Starter</option>
            <option value="PRO">Pro</option>
            <option value="ELITE">Elite</option>
          </select>
        </div>
      </div>

      <div>
        <Label>Reason (shown to user)</Label>
        <Input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g. Welcome gift, Support compensation…" />
      </div>
      <div>
        <Label>Internal note (admins only)</Label>
        <Input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Why we granted this (internal)" />
      </div>

      <div className="flex items-center justify-between pt-1">
        {error && <span className="text-[12.5px] text-[var(--negative)]">{error}</span>}
        {success && <span className="text-[12.5px] text-[var(--positive)]">Gift granted.</span>}
        <Button variant="primary" size="md" onClick={submit} disabled={!lookup || pending} className="ml-auto gap-1.5">
          <Gift size={14} /> {pending ? "Granting…" : "Grant gift"}
        </Button>
      </div>
    </div>
  );
}
