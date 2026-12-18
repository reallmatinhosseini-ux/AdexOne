import Link from "next/link";
import { Zap, BadgeCheck, ArrowRight, Check } from "lucide-react";
import { Card, Button } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";

/**
 * Journal-top promo for MT5. Flips into a connection-status card once
 * the user has a verified MT5 account syncing.
 */
export async function Mt5PromoBanner() {
  const user = await requireUser();
  // Fail-soft: if the migration hasn't added the new columns yet, show the
  // promo state rather than crashing the whole Journal page.
  let mt5: { id: string; broker: string; verified: boolean; lastSyncAt: Date | null } | null = null;
  try {
    mt5 = await prisma.tradingAccount.findFirst({
      where: { userId: user.id, platform: "MT5" },
      orderBy: { updatedAt: "desc" },
      select: { id: true, broker: true, verified: true, lastSyncAt: true },
    });
  } catch { mt5 = null; }

  const fresh = mt5?.verified && mt5.lastSyncAt && Date.now() - mt5.lastSyncAt.getTime() < 30 * 86_400_000;

  if (fresh && mt5) {
    let syncedCount = 0;
    try {
      syncedCount = await prisma.trade.count({ where: { userId: user.id, source: "MT5_SYNC" } });
    } catch { syncedCount = 0; }
    return (
      <Card className="flex flex-wrap items-center gap-4 border-[var(--positive)]/40 bg-[var(--positive-soft)] p-4">
        <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[var(--positive)] text-[var(--positive-fg,white)]">
          <BadgeCheck size={18} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2 text-[13px] font-semibold text-text">
            MT5 connected · <span className="text-[var(--positive)]">verified</span>
          </div>
          <div className="mt-0.5 text-[12px] text-muted">
            {mt5.broker} · {syncedCount} trade{syncedCount === 1 ? "" : "s"} synced · last {new Date(mt5.lastSyncAt!).toLocaleString()}
          </div>
        </div>
        <Link href="/accounts/mt5"><Button variant="ghost" size="sm" className="gap-1">Manage <ArrowRight size={12} /></Button></Link>
      </Card>
    );
  }

  return (
    <Card className="relative overflow-hidden border-[var(--accent)]/40 bg-gradient-to-br from-[var(--accent-soft)] via-transparent to-transparent p-5">
      <div className="grid-bg absolute inset-0 opacity-20" />
      <div className="relative flex flex-wrap items-start gap-4">
        <div className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-[var(--accent)] text-[var(--accent-fg)]">
          <Zap size={20} />
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="text-[16px] font-bold tracking-tight text-text">Stop logging trades manually. Connect your MT5.</h3>
          <p className="mt-1.5 max-w-2xl text-[13px] leading-relaxed text-text-2">
            Connect your MetaTrader 5 account and let us automatically import your trading history, record new trades, and keep your performance statistics up to date.
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11.5px] text-muted">
            <span className="flex items-center gap-1"><Check size={11} className="text-[var(--positive)]" /> Free for all users</span>
            <span className="flex items-center gap-1"><Check size={11} className="text-[var(--positive)]" /> Verified leaderboard badge</span>
            <span className="flex items-center gap-1"><Check size={11} className="text-[var(--positive)]" /> No password required (read-only EA)</span>
          </div>
        </div>
        <Link href="/accounts/mt5"><Button variant="primary" className="gap-1.5"><Zap size={13} /> Connect MetaTrader 5</Button></Link>
      </div>
    </Card>
  );
}
