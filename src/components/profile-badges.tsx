import { BadgeCheck, Crown, Star } from "lucide-react";
import { cn } from "@/lib/utils";

const STYLES: Record<string, string> = {
  gold: "border-[var(--warning)]/40 bg-[var(--warning)]/10 text-[var(--warning)]",
  violet: "border-[var(--violet)]/40 bg-[var(--violet)]/10 text-[var(--violet)]",
  info: "border-[var(--info)]/40 bg-[var(--info)]/10 text-[var(--info)]",
  positive: "border-[var(--positive)]/40 bg-[var(--positive-soft)] text-[var(--positive)]",
};

export type BadgeData = {
  mt5Verified?: boolean;    // results verified via MT5 sync
  verifiedBadge?: boolean;  // admin-granted verified tick
  featured?: boolean;       // VIP / featured
  badgeLabel?: string | null;
  badgeStyle?: string | null;
};

/** Inline badge cluster shown next to a username across the platform. */
export function ProfileBadges({ data, size = "sm", className }: { data: BadgeData; size?: "sm" | "md"; className?: string }) {
  const dim = size === "md" ? 13 : 11;
  const pad = size === "md" ? "px-2 py-0.5 text-[11px]" : "px-1.5 py-0.5 text-[10px]";
  const items: React.ReactNode[] = [];

  if (data.mt5Verified || data.verifiedBadge) {
    items.push(
      <span key="v" title={data.mt5Verified ? "Verified — results from a connected MT5 account" : "Verified by Adex"}
        className={cn("inline-flex items-center gap-1 rounded-full border font-semibold tracking-wide", pad, "border-[var(--positive)]/40 bg-[var(--positive-soft)] text-[var(--positive)]")}>
        <BadgeCheck size={dim} /> Verified
      </span>
    );
  }
  if (data.featured) {
    items.push(
      <span key="f" title="Featured member"
        className={cn("inline-flex items-center gap-1 rounded-full border font-semibold tracking-wide", pad, "border-[var(--warning)]/40 bg-[var(--warning)]/10 text-[var(--warning)]")}>
        <Crown size={dim} /> VIP
      </span>
    );
  }
  if (data.badgeLabel) {
    items.push(
      <span key="c" className={cn("inline-flex items-center gap-1 rounded-full border font-semibold tracking-wide", pad, STYLES[data.badgeStyle ?? "violet"] ?? STYLES.violet)}>
        <Star size={dim} /> {data.badgeLabel}
      </span>
    );
  }
  if (items.length === 0) return null;
  return <span className={cn("inline-flex flex-wrap items-center gap-1.5", className)}>{items}</span>;
}
