import { Gift, ShieldCheck, Clock } from "lucide-react";
import { Card, Badge } from "@/components/ui";
import { getMyActiveGift } from "@/lib/user-data";

/**
 * Server component. Renders nothing when no active gift. Makes it unmistakable
 * that this was granted by Adex admins, not a self-activated trial.
 */
export async function GiftBanner() {
  const gift = await getMyActiveGift();
  if (!gift) return null;

  const expiresLabel = gift.expiresAt.toLocaleDateString(undefined, {
    year: "numeric", month: "short", day: "numeric",
  });

  return (
    <Card className="relative overflow-hidden border-[var(--accent)]/40 bg-[var(--accent-soft)] p-5">
      <div className="grid-bg absolute inset-0 opacity-20" />
      <div className="relative flex flex-wrap items-start gap-4">
        <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[var(--accent)] text-[var(--accent-fg)]">
          <Gift size={20} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[13px] font-semibold text-text">
              An admin gifted you {gift.durationDays} days of free {gift.tier} access
            </span>
            <Badge tone="positive">Active · {gift.daysLeft}d left</Badge>
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-0.5 text-[12px] text-muted">
            <span className="flex items-center gap-1.5">
              <ShieldCheck size={11} /> Granted by Adex administration
              {gift.grantedBy?.handle ? ` (@${gift.grantedBy.handle})` : ""}
            </span>
            <span className="flex items-center gap-1.5">
              <Clock size={11} /> Expires {expiresLabel}
            </span>
            <span>Received {gift.startAt.toLocaleDateString()}</span>
          </div>
          {gift.reason && (
            <p className="mt-2 text-[12.5px] leading-relaxed text-text-2">
              <span className="text-muted">Message from the team:</span> &quot;{gift.reason}&quot;
            </p>
          )}
          <p className="mt-2 text-[11px] text-faint">
            This gifted access is independent of any subscription — your paid plan (if any) is unaffected.
          </p>
        </div>
      </div>
    </Card>
  );
}
