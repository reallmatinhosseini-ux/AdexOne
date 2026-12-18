import Link from "next/link";
import { MapPin, Calendar, Shield, Settings2, Lock, Globe } from "lucide-react";
import { Card, CardHeader, Button, Avatar } from "@/components/ui";
import { EquityChart } from "@/components/charts";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { computeStats, equityCurve } from "@/lib/stats";
import { formatCurrency, formatPercent, cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const user = await requireUser();
  const [trades, subscription] = await Promise.all([
    prisma.trade.findMany({
      where: { userId: user.id, status: { not: "OPEN" } },
      orderBy: { closedAt: "asc" },
    }),
    prisma.subscription.findUnique({ where: { userId: user.id }, include: { plan: true } }),
  ]);

  const stats = computeStats(trades);
  const equity = equityCurve(trades);
  const joined = new Date(user.createdAt).toLocaleDateString("en-US", { month: "short", year: "numeric" });

  return (
    <div className="space-y-5">
      {/* Header */}
      <Card className="overflow-hidden">
        <div className="relative h-24 bg-gradient-to-br from-panel-3 to-panel-2" />
        <div className="px-6 pb-6">
          <div className="-mt-12 flex flex-wrap items-end justify-between gap-4">
            <div className="flex items-end gap-4">
              <div className="rounded-full border-4 border-panel">
                <Avatar name={user.name} size={92} />
              </div>
              <div className="pb-1">
                <div className="flex items-center gap-2 text-[22px] font-semibold tracking-tight text-text">{user.name}</div>
                <div className="text-[13px] text-muted">@{user.handle} · {user.title ?? "Trader"}</div>
              </div>
            </div>
            <Link href="/settings"><Button variant="secondary" size="sm" className="gap-1.5"><Settings2 size={14} /> Edit profile</Button></Link>
          </div>

          {user.bio && <p className="mt-4 max-w-2xl text-[13.5px] leading-relaxed text-text-2">{user.bio}</p>}

          <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-[12.5px] text-muted">
            {user.country && <span className="flex items-center gap-1.5"><MapPin size={13} /> {user.country}</span>}
            <span className="flex items-center gap-1.5"><Calendar size={13} /> Joined {joined}</span>
            <span className="flex items-center gap-1.5">
              {user.visibility === "PUBLIC" ? <Globe size={13} /> : <Lock size={13} />}
              {user.visibility === "PUBLIC" ? "Public profile" : "Private profile"}
            </span>
            {subscription?.status === "ACTIVE" && (
              <span className="flex items-center gap-1.5 text-text"><Shield size={13} /> {subscription.plan.name}</span>
            )}
          </div>
        </div>
      </Card>

      {/* Real stats */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Card className="p-[18px]">
          <div className="text-[12px] text-muted">Return</div>
          <div className={cn("display mt-2 text-[22px] font-bold", stats.netPnl >= 0 ? "text-[var(--positive)]" : "text-[var(--negative)]")}>{formatCurrency(stats.netPnl)}</div>
          <div className="mt-1 text-[11px] text-faint">{trades.length} trades</div>
        </Card>
        <Card className="p-[18px]">
          <div className="text-[12px] text-muted">Win rate</div>
          <div className="display mt-2 text-[22px] font-bold text-text">{trades.length ? `${stats.winRate.toFixed(1)}%` : "—"}</div>
        </Card>
        <Card className="p-[18px]">
          <div className="text-[12px] text-muted">Profit factor</div>
          <div className="display mt-2 text-[22px] font-bold text-text">{trades.length ? (stats.profitFactor === Infinity ? "∞" : stats.profitFactor.toFixed(2)) : "—"}</div>
        </Card>
        <Card className="p-[18px]">
          <div className="text-[12px] text-muted">Total R</div>
          <div className="display mt-2 text-[22px] font-bold text-text">{trades.length ? stats.totalR.toFixed(2) + "R" : "—"}</div>
        </Card>
      </div>

      {/* Equity */}
      {trades.length > 0 ? (
        <Card className="p-5">
          <CardHeader title="Your equity curve" subtitle="From your real trading history" className="px-0 pt-0" />
          <EquityChart data={equity} height={280} />
        </Card>
      ) : (
        <Card className="p-10 text-center">
          <p className="text-[14px] text-muted">
            Your profile stats fill in as you log trades.{" "}
            <Link href="/journal" className="font-medium text-text hover:underline">Start your journal →</Link>
          </p>
        </Card>
      )}
    </div>
  );
}
