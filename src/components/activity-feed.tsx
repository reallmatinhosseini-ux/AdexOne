import Link from "next/link";
import { TrendingUp, TrendingDown, Trophy, Users, Compass, UserPlus, ArrowRight } from "lucide-react";
import { Card, Avatar, Badge } from "@/components/ui";
import { VerifiedBadge } from "@/components/verified-badge";
import { getActivityFeed, getSuggestedTraders } from "@/lib/activity";
import { formatCurrency, formatR, cn } from "@/lib/utils";

function timeAgo(d: Date) {
  const s = Math.floor((Date.now() - new Date(d).getTime()) / 1000);
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
}

export async function ActivityFeed() {
  const [{ items, followingCount }, suggested] = await Promise.all([
    getActivityFeed(20),
    getSuggestedTraders(6),
  ]);

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1.7fr_1fr]">
      {/* Feed */}
      <Card className="p-5">
        <div className="flex items-center justify-between">
          <h2 className="text-[15px] font-semibold text-text">Community activity</h2>
          <Link href="/discover" className="text-[12.5px] text-muted hover:text-text">Discover →</Link>
        </div>

        {items.length === 0 ? (
          <div className="py-10 text-center">
            <Users size={22} className="mx-auto text-muted" />
            <div className="mt-3 text-[14px] font-semibold text-text">
              {followingCount === 0 ? "Follow traders to build your feed" : "No recent activity yet"}
            </div>
            <p className="mx-auto mt-1 max-w-sm text-[12.5px] text-muted">
              When traders you follow log trades or hit milestones, it shows up here.
            </p>
            <Link href="/discover" className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-border px-4 py-2 text-[13px] font-medium text-text hover:border-border-strong">
              <Compass size={14} /> Find traders to follow
            </Link>
          </div>
        ) : (
          <div className="mt-4 space-y-1">
            {items.map((it) => (
              <Link key={it.id} href={`/u/${it.user.handle}`} className="flex items-start gap-3 rounded-[var(--radius-md)] p-2.5 transition hover:bg-panel-2">
                <Avatar name={it.user.name} src={it.user.avatarUrl ?? undefined} size={38} />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[13px]">
                    <span className="font-semibold text-text">{it.user.name}</span>
                    {it.user.verified && <VerifiedBadge verified />}
                    <span className="text-muted">
                      {it.kind === "MILESTONE" ? it.milestone : "logged a trade"}
                    </span>
                    <span className="text-faint">· {timeAgo(it.at)}</span>
                  </div>

                  {it.kind === "TRADE" && (
                    <div className="mt-1.5 flex items-center gap-2 rounded-md border border-border bg-panel-2 px-3 py-2">
                      {it.direction === "LONG"
                        ? <TrendingUp size={14} className="text-[var(--positive)]" />
                        : <TrendingDown size={14} className="text-[var(--negative)]" />}
                      <span className="text-[13px] font-semibold text-text">{it.symbol}</span>
                      <span className="ml-auto flex items-center gap-2.5 tabular text-[12.5px]">
                        {it.rMultiple != null && (
                          <span className={cn("font-semibold", it.rMultiple >= 0 ? "text-[var(--positive)]" : "text-[var(--negative)]")}>{formatR(it.rMultiple)}</span>
                        )}
                        {it.pnl != null && (
                          <span className={cn("font-semibold", it.pnl >= 0 ? "text-[var(--positive)]" : "text-[var(--negative)]")}>{formatCurrency(it.pnl, { sign: true })}</span>
                        )}
                        {it.pnl == null && it.rMultiple == null && <span className="text-muted">shared privately</span>}
                      </span>
                    </div>
                  )}

                  {it.kind === "MILESTONE" && (
                    <div className="mt-1.5 flex items-center gap-2 rounded-md border border-[var(--accent)]/30 bg-[var(--accent-soft)] px-3 py-2 text-[12.5px] text-[var(--accent)]">
                      <Trophy size={13} /> Milestone unlocked
                    </div>
                  )}
                </div>
              </Link>
            ))}
          </div>
        )}
      </Card>

      {/* Suggested traders */}
      <Card className="p-5">
        <div className="flex items-center justify-between">
          <h2 className="text-[15px] font-semibold text-text">Suggested traders</h2>
        </div>
        {suggested.length === 0 ? (
          <p className="py-8 text-center text-[12.5px] text-muted">No public traders to suggest yet.</p>
        ) : (
          <div className="mt-4 space-y-3">
            {suggested.map((s) => (
              <div key={s.id} className="flex items-center gap-3">
                <Link href={`/u/${s.handle}`}><Avatar name={s.name} src={s.avatarUrl ?? undefined} size={36} /></Link>
                <Link href={`/u/${s.handle}`} className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="truncate text-[13px] font-semibold text-text">{s.name}</span>
                    {s.accounts.length > 0 && <VerifiedBadge verified />}
                  </div>
                  <div className="truncate text-[11.5px] text-muted">
                    {s._count.followers} follower{s._count.followers === 1 ? "" : "s"} · {s._count.trades} trades
                  </div>
                </Link>
                <Link href={`/u/${s.handle}`} className="grid h-8 w-8 place-items-center rounded-full border border-border text-muted transition hover:text-text" title="View profile">
                  <UserPlus size={14} />
                </Link>
              </div>
            ))}
            <Link href="/discover" className="mt-1 flex items-center justify-center gap-1.5 rounded-[var(--radius-md)] border border-border py-2 text-[12.5px] font-medium text-text hover:border-border-strong">
              See all <ArrowRight size={13} />
            </Link>
          </div>
        )}
      </Card>
    </div>
  );
}
