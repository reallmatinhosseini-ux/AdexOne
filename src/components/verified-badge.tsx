import { BadgeCheck, CircleAlert } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Verified: user's active MT5 account has synced within 30 days.
 * Unverified: default — results are self-reported.
 *
 * Shown next to usernames, on the leaderboard, on public profiles,
 * on stat panels, and anywhere else trading results are displayed.
 */
export function VerifiedBadge({ verified, className, size = "sm" }: { verified: boolean; className?: string; size?: "sm" | "md" }) {
  const dim = size === "md" ? 13 : 11;
  if (verified) {
    return (
      <span
        title="Verified trader — results sourced from a connected MT5 account."
        className={cn(
          "inline-flex items-center gap-1 rounded-full border border-[var(--positive)]/40 bg-[var(--positive-soft)] font-semibold tracking-wide text-[var(--positive)]",
          size === "md" ? "px-2 py-0.5 text-[11px]" : "px-1.5 py-0.5 text-[10px]",
          className
        )}
      >
        <BadgeCheck size={dim} /> Verified
      </span>
    );
  }
  return (
    <span
      title="Unverified — manually entered. Connect MT5 to verify."
      className={cn(
        "inline-flex items-center gap-1 rounded-full border border-[var(--warning)]/40 bg-[var(--warning-soft,var(--panel-3))] font-semibold tracking-wide text-[var(--warning)]",
        size === "md" ? "px-2 py-0.5 text-[11px]" : "px-1.5 py-0.5 text-[10px]",
        className
      )}
    >
      <CircleAlert size={dim} /> Unverified
    </span>
  );
}
