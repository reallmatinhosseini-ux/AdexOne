"use client";

import { useState, useTransition } from "react";
import { Check, Loader2, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui";
import { updatePrivacy } from "@/app/actions/user";

type Viewer = {
  visibility: "PUBLIC" | "PRIVATE";
  shareWinRate: boolean;
  shareReturn: boolean;
  sharePnl: boolean;
  shareHistory: boolean;
  shareAchievements: boolean;
  shareCommunity: boolean;
};

const TOGGLES: { key: keyof Viewer; title: string; desc: string }[] = [
  { key: "shareWinRate", title: "Share win rate", desc: "Your overall win %." },
  { key: "shareReturn", title: "Share total return", desc: "Your cumulative P&L as a percentage." },
  { key: "sharePnl", title: "Share P&L statistics", desc: "Average win/loss, profit factor, expectancy." },
  { key: "shareHistory", title: "Share trading history", desc: "Equity curve and historical trades." },
  { key: "shareAchievements", title: "Share achievements", desc: "Badges, streaks, and milestones." },
  { key: "shareCommunity", title: "Share community activity", desc: "Posts and interactions." },
];

export function PrivacyForm({ viewer }: { viewer: Viewer }) {
  const [visibility, setVisibility] = useState<"PUBLIC" | "PRIVATE">(viewer.visibility);
  const [flags, setFlags] = useState<Record<string, boolean>>({
    shareWinRate: viewer.shareWinRate,
    shareReturn: viewer.shareReturn,
    sharePnl: viewer.sharePnl,
    shareHistory: viewer.shareHistory,
    shareAchievements: viewer.shareAchievements,
    shareCommunity: viewer.shareCommunity,
  });
  const [pending, start] = useTransition();
  const [saved, setSaved] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  function save() {
    setErr(null);
    setSaved(false);
    const fd = new FormData();
    fd.set("visibility", visibility);
    for (const t of TOGGLES) if (flags[t.key]) fd.set(t.key, "on");
    start(async () => {
      try {
        await updatePrivacy(fd);
        setSaved(true);
        setTimeout(() => setSaved(false), 2500);
      } catch (e) {
        setErr(e instanceof Error ? e.message : "Could not save.");
      }
    });
  }

  return (
    <div className="mt-5">
      <Row title="Profile visibility" desc={visibility === "PUBLIC" ? "Anyone can discover your profile and see it on the leaderboard." : "Only you can see your profile."}>
        <select
          value={visibility}
          onChange={(e) => setVisibility(e.target.value as "PUBLIC" | "PRIVATE")}
          className="h-9 rounded-[var(--radius-md)] border border-border bg-panel-2 px-3 text-[13px] text-text focus:border-border-strong focus:outline-none"
        >
          <option value="PRIVATE">Private</option>
          <option value="PUBLIC">Public</option>
        </select>
      </Row>

      {TOGGLES.map((o) => (
        <Row key={o.key} title={o.title} desc={o.desc}>
          <button
            type="button"
            role="switch"
            aria-checked={flags[o.key]}
            onClick={() => setFlags((f) => ({ ...f, [o.key]: !f[o.key] }))}
            className="relative inline-flex h-6 w-11 items-center rounded-full transition-colors"
            style={{ background: flags[o.key] ? "var(--text)" : "var(--panel-3)" }}
          >
            <span className={`absolute left-0.5 h-5 w-5 rounded-full bg-white transition-transform ${flags[o.key] ? "translate-x-5" : ""}`} />
          </button>
        </Row>
      ))}

      <div className="mt-5 flex items-center justify-end gap-3">
        {err && <span className="flex items-center gap-1 text-[12.5px] text-[var(--negative)]"><AlertCircle size={13} /> {err}</span>}
        {saved && <span className="flex items-center gap-1 text-[12.5px] text-[var(--positive)]"><Check size={13} /> Saved</span>}
        <Button type="button" variant="primary" onClick={save} disabled={pending}>
          {pending ? <Loader2 size={15} className="animate-spin" /> : "Save privacy"}
        </Button>
      </div>
    </div>
  );
}

function Row({ title, desc, children }: { title: string; desc?: string; children?: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-border py-4 last:border-0">
      <div>
        <div className="text-[13.5px] font-medium text-text">{title}</div>
        {desc && <div className="mt-0.5 text-[12.5px] text-muted">{desc}</div>}
      </div>
      {children}
    </div>
  );
}
