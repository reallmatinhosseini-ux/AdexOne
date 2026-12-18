import Link from "next/link";
import { Eye, ArrowRight, Users, Trophy, Flame } from "lucide-react";
import { Card } from "@/components/ui";

/**
 * Bold "make your profile public" growth promo. Server component — pass the
 * viewer's current visibility. Renders nothing for users who are already
 * public (we never nag them). Non-intrusive: it's an inline card, not a popup.
 */
export function GoPublicPromo({ visibility }: { visibility: "PUBLIC" | "PRIVATE" }) {
  if (visibility === "PUBLIC") return null;
  return (
    <Card className="relative overflow-hidden border-[var(--accent)]/40 bg-gradient-to-br from-[var(--accent-soft)] via-[var(--accent-soft)]/30 to-transparent p-5 sm:p-7">
      <div className="grid-bg absolute inset-0 opacity-20" />
      <div className="relative">
        <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">
          <Flame size={13} /> Grow your reputation
        </div>
        <h2 className="display mt-3 max-w-[22ch] text-[clamp(20px,3.4vw,28px)] font-bold leading-[1.1] text-text" style={{ letterSpacing: "-0.02em" }}>
          Your trading journey deserves to be seen.
        </h2>
        <p className="mt-2 max-w-[52ch] text-[13.5px] leading-relaxed text-text-2">
          Make your profile public, showcase your journal, and let other traders follow your progress.
          You stay in full control of exactly which stats are shown.
        </p>

        <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-3">
          {[
            { icon: Users, t: "Grow your followers" },
            { icon: Trophy, t: "Appear on the leaderboard" },
            { icon: Eye, t: "Build a public track record" },
          ].map((b) => (
            <div key={b.t} className="flex items-center gap-2 text-[12.5px] text-text-2">
              <b.icon size={14} className="shrink-0 text-[var(--accent)]" /> {b.t}
            </div>
          ))}
        </div>

        <Link
          href="/settings#privacy"
          className="mt-5 inline-flex h-11 items-center gap-2 rounded-full bg-[var(--primary)] px-6 text-[14px] font-medium text-[var(--primary-fg)] transition hover:bg-[var(--primary-hover)]"
        >
          Make my profile public <ArrowRight size={15} />
        </Link>
        <p className="mt-2.5 text-[11.5px] text-muted">
          Private financial amounts stay hidden unless you choose to share them. You can switch back to private anytime.
        </p>
      </div>
    </Card>
  );
}
