"use client";

import { useState, useTransition } from "react";
import { Trash2, ShieldCheck, BadgeCheck, Crown, Star } from "lucide-react";
import { setUserRole, deleteUser, setUserBadges } from "@/app/actions/admin";

type BadgeState = {
  verifiedBadge: boolean;
  featured: boolean;
  badgeLabel: string | null;
  badgeStyle: string | null;
};

export function UserRowActions({
  id, role, name, isSelf, badges,
}: { id: string; role: "USER" | "ADMIN"; name: string; isSelf: boolean; badges: BadgeState }) {
  const [pending, start] = useTransition();
  const [confirming, setConfirming] = useState(false);
  const [showBadges, setShowBadges] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  // local badge editor state
  const [verified, setVerified] = useState(badges.verifiedBadge);
  const [featured, setFeatured] = useState(badges.featured);
  const [label, setLabel] = useState(badges.badgeLabel ?? "");
  const [style, setStyle] = useState(badges.badgeStyle ?? "violet");
  const [saved, setSaved] = useState(false);

  function saveBadges() {
    setErr(null); setSaved(false);
    start(async () => {
      try {
        await setUserBadges({ userId: id, verifiedBadge: verified, featured, badgeLabel: label || null, badgeStyle: style });
        setSaved(true); setTimeout(() => setSaved(false), 2000);
      } catch (e) { setErr(e instanceof Error ? e.message : "Failed"); }
    });
  }

  return (
    <div className="flex flex-col items-end gap-2">
      {confirming ? (
        <div className="flex items-center gap-2">
          <span className="text-[11.5px] text-[var(--negative)]">Delete {name}?</span>
          <button disabled={pending} onClick={() => { setErr(null); start(async () => { try { await deleteUser(id); } catch (e) { setErr(e instanceof Error ? e.message : "Failed"); setConfirming(false); } }); }}
            className="rounded-md border border-[var(--negative)]/50 px-2.5 py-1 text-[11.5px] font-medium text-[var(--negative)] hover:bg-[var(--negative-soft)]">
            {pending ? "Deleting…" : "Yes, delete"}
          </button>
          <button onClick={() => setConfirming(false)} className="rounded-md border border-border px-2.5 py-1 text-[11.5px] text-muted hover:text-text">Cancel</button>
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-end gap-2">
          {err && <span className="text-[11px] text-[var(--negative)]">{err}</span>}
          <button onClick={() => setShowBadges((s) => !s)} className="flex items-center gap-1 rounded-md border border-border px-2.5 py-1 text-[11.5px] text-muted hover:bg-panel-3 hover:text-text">
            <BadgeCheck size={12} /> Badges
          </button>
          <button disabled={pending} onClick={() => start(async () => { await setUserRole(id, role === "ADMIN" ? "USER" : "ADMIN"); })}
            className="flex items-center gap-1 rounded-md border border-border px-2.5 py-1 text-[11.5px] text-muted hover:bg-panel-3 hover:text-text">
            <ShieldCheck size={12} /> {role === "ADMIN" ? "Revoke admin" : "Make admin"}
          </button>
          {!isSelf && (
            <button onClick={() => setConfirming(true)} className="flex items-center gap-1 rounded-md border border-border px-2.5 py-1 text-[11.5px] text-[var(--negative)] hover:bg-[var(--negative-soft)]">
              <Trash2 size={12} /> Remove
            </button>
          )}
        </div>
      )}

      {showBadges && (
        <div className="w-full max-w-sm rounded-md border border-border bg-panel-2 p-3 text-left">
          <div className="flex flex-wrap gap-2">
            <button onClick={() => setVerified((v) => !v)} className={toggle(verified)}><BadgeCheck size={12} /> Verified</button>
            <button onClick={() => setFeatured((v) => !v)} className={toggle(featured)}><Crown size={12} /> VIP / Featured</button>
          </div>
          <div className="mt-2 flex gap-2">
            <input value={label} onChange={(e) => setLabel(e.target.value)} placeholder="Custom badge (e.g. Founder)" maxLength={24}
              className="h-8 flex-1 rounded-md border border-border bg-panel-3 px-2 text-[12px] text-text focus:outline-none" />
            <select value={style} onChange={(e) => setStyle(e.target.value)} className="h-8 rounded-md border border-border bg-panel-3 px-2 text-[12px] text-text focus:outline-none">
              <option value="violet">Violet</option><option value="gold">Gold</option><option value="info">Blue</option><option value="positive">Green</option>
            </select>
          </div>
          <div className="mt-2 flex items-center justify-between">
            <span className="flex items-center gap-1 text-[11px] text-faint"><Star size={11} /> Shows across the platform</span>
            <div className="flex items-center gap-2">
              {saved && <span className="text-[11px] text-[var(--positive)]">Saved</span>}
              <button disabled={pending} onClick={saveBadges} className="rounded-md bg-[var(--primary)] px-3 py-1 text-[11.5px] font-medium text-[var(--primary-fg)]">
                {pending ? "Saving…" : "Save badges"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function toggle(active: boolean) {
  return [
    "flex items-center gap-1 rounded-md border px-2.5 py-1 text-[11.5px] font-medium transition",
    active ? "border-transparent bg-[var(--accent-soft)] text-[var(--accent)]" : "border-border text-muted hover:text-text",
  ].join(" ");
}
