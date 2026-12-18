import Link from "next/link";
import { Trophy, Users, TrendingUp, Shield, CircleAlert } from "lucide-react";
import { Card, CardHeader, Avatar, Badge } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { computeStats } from "@/lib/stats";
import { VerifiedBadge } from "@/components/verified-badge";
import { LeaderboardClient } from "./leaderboard-client";
import { formatCurrency, formatPercent, cn } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata = { title: "Leaderboards · Adex ONE" };

export type LbRow = {
  id: string;
  handle: string;
  name: string;
  avatarUrl: string | null;
  country: string | null;
  verified: boolean;
  totalPnl: number;
  winRate: number;
  totalTrades: number;
  profitFactor: number;
  avgR: number;
};

/**
 * Leaderboard is built from the users who have PUBLIC profiles and at least
 * one closed trade. `verified` is true iff they have a MT5 account with
 * verified=true AND lastSyncAt within 30 days. Stats here are computed from
 * all their closed trades (manual + synced) — the badge makes the provenance
 * clear to the viewer.
 */
export default async function LeaderboardsPage() {
  await requireUser();

  const cutoff = new Date(Date.now() - 30 * 86_400_000);
  let users: Array<{
    id: string; handle: string; name: string; avatarUrl: string | null; country: string | null;
    accounts: Array<{ id: string }>;
    trades: Array<{ pnl: number; rMultiple: number; status: string }>;
  }> = [];
  try {
    users = await prisma.user.findMany({
      where: { visibility: "PUBLIC" },
      select: {
        id: true, handle: true, name: true, avatarUrl: true, country: true,
        accounts: {
          where: { verified: true, platform: "MT5", lastSyncAt: { gte: cutoff } },
          select: { id: true },
          take: 1,
        },
        trades: {
          where: { status: { not: "OPEN" } },
          select: { pnl: true, rMultiple: true, status: true },
        },
      },
      take: 500,
    }) as never;
  } catch { users = []; }

  const rows: LbRow[] = users
    .map((u) => {
      const s = computeStats(u.trades as never);
      return {
        id: u.id,
        handle: u.handle,
        name: u.name,
        avatarUrl: u.avatarUrl,
        country: u.country,
        verified: u.accounts.length > 0,
        totalPnl: s.netPnl,
        winRate: s.winRate,
        totalTrades: s.totalTrades,
        profitFactor: Number.isFinite(s.profitFactor) ? s.profitFactor : 0,
        avgR: s.avgR,
      };
    })
    .filter((r) => r.totalTrades > 0)
    .sort((a, b) => b.totalPnl - a.totalPnl);

  const counts = {
    all: rows.length,
    verified: rows.filter((r) => r.verified).length,
    unverified: rows.filter((r) => !r.verified).length,
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="display text-[22px] font-bold tracking-tight text-text">Leaderboards</h1>
        <p className="mt-1 text-[13px] text-muted">
          Top public traders, ranked by net P&L. Verified badges mean results come from a connected MT5 account.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatCard k="All traders" v={String(counts.all)} icon={<Users size={14} />} />
        <StatCard k="Verified" v={String(counts.verified)} icon={<Shield size={14} />} tone="positive" />
        <StatCard k="Unverified" v={String(counts.unverified)} icon={<CircleAlert size={14} />} tone="warning" />
        <StatCard k="Total trades" v={String(rows.reduce((s, r) => s + r.totalTrades, 0))} icon={<TrendingUp size={14} />} />
      </div>

      {rows.length === 0 ? (
        <Card className="p-12 text-center">
          <Trophy size={22} className="mx-auto text-muted" />
          <div className="mt-3 text-[14px] font-semibold text-text">No public traders yet</div>
          <p className="mt-1 text-[12.5px] text-muted">Make your profile public in Settings → Privacy to appear here.</p>
        </Card>
      ) : (
        <LeaderboardClient rows={rows} />
      )}
    </div>
  );
}

function StatCard({ k, v, icon, tone }: { k: string; v: string; icon: React.ReactNode; tone?: "positive" | "warning" }) {
  return (
    <Card className="p-[18px]">
      <div className="flex items-center justify-between text-[12px] text-muted">
        {k}
        <Badge tone={tone ?? "neutral"}>{icon}</Badge>
      </div>
      <div className="display mt-2 text-[22px] font-bold tabular text-text">{v}</div>
    </Card>
  );
}
