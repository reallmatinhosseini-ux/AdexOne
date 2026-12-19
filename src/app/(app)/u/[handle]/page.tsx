import Link from "next/link";
import { notFound } from "next/navigation";
import {
  MapPin, Calendar, Award, Lock, TrendingUp, TrendingDown, Target, Send, AtSign,
} from "lucide-react";
import { Card, CardHeader, Button, Badge, Avatar } from "@/components/ui";
import { EquityChart } from "@/components/charts";
import { requireUser } from "@/lib/auth";
import { getPublicProfile } from "@/lib/user-data";
import { isVerifiedTrader } from "@/lib/verified";
import { ProfileBadges } from "@/components/profile-badges";
import { formatCurrency, formatR, cn } from "@/lib/utils";
import { FollowButton } from "./follow-button";

export async function generateMetadata({ params }: { params: Promise<{ handle: string }> }) {
  const { handle } = await params;
  return { title: `@${handle} · Adex ONE` };
}

export default async function PublicProfilePage({ params }: { params: Promise<{ handle: string }> }) {
  await requireUser();
  const { handle } = await params;
  const data = await getPublicProfile(handle);
  if (!data) notFound();

  const { target, isOwner, locked, counts } = data;
  const mt5Verified = await isVerifiedTrader(target.id);
  const featured = target.featured;

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <Card className={cn("overflow-hidden", featured && "border-[var(--warning)]/40")}>
        {/* Cover */}
        <div className="relative h-28 bg-gradient-to-br from-panel-3 to-panel-2 sm:h-40">
          {target.coverUrl
            ? <img src={target.coverUrl} alt="" className="h-full w-full object-cover" />
            : <div className="grid-bg absolute inset-0 opacity-25" />}
        </div>
        <div className="px-4 pb-5 sm:px-6">
          <div className="-mt-12 flex flex-wrap items-end justify-between gap-4">
            <div className="flex items-end gap-4">
              <div className="rounded-full border-4 border-panel">
                {target.avatarUrl
                  ? <img src={target.avatarUrl} alt={target.name} className="h-20 w-20 rounded-full object-cover sm:h-24 sm:w-24" />
                  : <Avatar name={target.name} size={96} />}
              </div>
              <div className="pb-1">
                <div className="flex flex-wrap items-center gap-2 text-[20px] font-semibold tracking-tight text-text sm:text-[22px]">
                  {target.name}
                  <ProfileBadges data={{ mt5Verified, verifiedBadge: target.verifiedBadge, featured: target.featured, badgeLabel: target.badgeLabel, badgeStyle: target.badgeStyle }} />
                </div>
                <div className="text-[13px] text-muted">@{target.handle}</div>
              </div>
            </div>
            <div className="flex gap-2 pb-1">
              {isOwner ? (
                <Link href="/settings#profile"><Button variant="secondary" size="sm">Edit profile</Button></Link>
              ) : (
                <FollowButton
                  targetId={target.id}
                  initialFollowing={"isFollowing" in data ? !!data.isFollowing : false}
                />
              )}
            </div>
          </div>

          {target.title && <div className="mt-3 text-[13px] font-medium text-text-2">{target.title}</div>}
          {target.bio && <p className="mt-2 max-w-xl text-[13.5px] leading-relaxed text-text-2">{target.bio}</p>}

          <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-[12.5px] text-muted">
            {target.country && <span className="flex items-center gap-1.5"><MapPin size={13} /> {target.country}</span>}
            <span className="flex items-center gap-1.5">
              <Calendar size={13} /> Joined {target.createdAt.toLocaleDateString(undefined, { month: "short", year: "numeric" })}
            </span>
            {target.experience && <span className="flex items-center gap-1.5"><Award size={13} /> {target.experience}</span>}
          </div>

          {/* Social links */}
          {(target.telegram || target.instagram) && (
            <div className="mt-3 flex flex-wrap items-center gap-2">
              {target.telegram && (
                <a href={`https://t.me/${target.telegram}`} target="_blank" rel="noopener noreferrer"
                  className="flex items-center gap-1.5 rounded-full border border-border bg-panel-2 px-3 py-1.5 text-[12px] font-medium text-text-2 transition hover:border-border-strong hover:text-text">
                  <Send size={13} /> Telegram
                </a>
              )}
              {target.instagram && (
                <a href={`https://instagram.com/${target.instagram}`} target="_blank" rel="noopener noreferrer"
                  className="flex items-center gap-1.5 rounded-full border border-border bg-panel-2 px-3 py-1.5 text-[12px] font-medium text-text-2 transition hover:border-border-strong hover:text-text">
                  <AtSign size={13} /> Instagram
                </a>
              )}
            </div>
          )}

          <div className="mt-4 flex flex-wrap items-center gap-5 text-[13px]">
            <Link href={`/u/${target.handle}/following`} className="hover:text-text">
              <b className="text-text">{counts.following}</b> <span className="text-muted">Following</span>
            </Link>
            <Link href={`/u/${target.handle}/followers`} className="hover:text-text">
              <b className="text-text">{counts.followers}</b> <span className="text-muted">Followers</span>
            </Link>
            <span><b className="text-text">{counts.trades}</b> <span className="text-muted">Trades</span></span>
          </div>
        </div>
      </Card>

      {locked ? (
        <Card className="p-12 text-center">
          <Lock size={22} className="mx-auto text-muted" />
          <div className="mt-3 text-[15px] font-semibold text-text">This profile is private</div>
          <div className="mt-1 text-[12.5px] text-muted">
            @{target.handle} hasn&apos;t made their trading activity public.
          </div>
        </Card>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <Stat label="Win rate" value={data.stats.winRate != null ? `${(data.stats.winRate * 100).toFixed(1)}%` : "—"} />
            <Stat label="Total P&L" value={data.stats.totalPnl != null ? formatCurrency(data.stats.totalPnl) : "—"} tone={data.stats.totalPnl != null && data.stats.totalPnl >= 0 ? "pos" : data.stats.totalPnl != null ? "neg" : undefined} />
            <Stat label="Profit factor" value={data.stats.profitFactor != null ? data.stats.profitFactor.toFixed(2) : "—"} />
            <Stat label="Trades" value={String(data.stats.totalTrades)} />
          </div>

          {data.equity.length > 1 && (
            <Card className="p-5">
              <CardHeader title="Equity curve" subtitle="Closed trades, cumulative P&L" className="px-0 pt-0" />
              <EquityChart data={data.equity} height={240} />
            </Card>
          )}

          {data.openPositions.length > 0 && (
            <Card className="p-5">
              <CardHeader title="Open positions" subtitle={`${data.openPositions.length} live trade${data.openPositions.length === 1 ? "" : "s"}`} className="px-0 pt-0" />
              <div className="space-y-2">
                {data.openPositions.map((t) => (
                  <PositionRow key={t.id} t={t} />
                ))}
              </div>
            </Card>
          )}

          <Card className="p-5">
            <CardHeader title="Recent trades" className="px-0 pt-0" action={<Badge tone="neutral">{data.trades.length}</Badge>} />
            {data.trades.length === 0 ? (
              <div className="py-8 text-center text-[13px] text-muted">
                No shared trades yet.
              </div>
            ) : (
              <div className="divide-y divide-border">
                {data.trades.map((t) => (
                  <TradeRow key={t.id} t={t} />
                ))}
              </div>
            )}
          </Card>
        </>
      )}
    </div>
  );
}

function Stat({ label, value, tone }: { label: string; value: string; tone?: "pos" | "neg" }) {
  return (
    <Card className="p-[18px]">
      <div className="text-[12px] text-muted">{label}</div>
      <div
        className={cn(
          "display mt-2 text-[22px] font-bold tabular",
          tone === "pos" && "text-[var(--positive)]",
          tone === "neg" && "text-[var(--negative)]",
          !tone && "text-text"
        )}
      >
        {value}
      </div>
    </Card>
  );
}

type RedactedTrade = {
  id: string;
  symbol: string;
  direction: "LONG" | "SHORT";
  status: "WIN" | "LOSS" | "BREAKEVEN" | "OPEN";
  openedAt: Date;
  closedAt: Date | null;
  strategy: string | null;
  pnl: number | null;
  rMultiple: number | null;
};

function PositionRow({ t }: { t: RedactedTrade }) {
  const Icon = t.direction === "LONG" ? TrendingUp : TrendingDown;
  return (
    <div className="flex items-center justify-between rounded-md border border-border bg-panel-2 px-3.5 py-2.5">
      <div className="flex items-center gap-2.5">
        <Icon size={14} className={t.direction === "LONG" ? "text-[var(--positive)]" : "text-[var(--negative)]"} />
        <div>
          <div className="text-[13px] font-semibold text-text">{t.symbol}</div>
          <div className="text-[11.5px] text-muted">Opened {t.openedAt.toLocaleDateString()}</div>
        </div>
      </div>
      <Badge tone="neutral"><Target size={10} className="mr-1" /> Open</Badge>
    </div>
  );
}

function TradeRow({ t }: { t: RedactedTrade }) {
  const Icon = t.direction === "LONG" ? TrendingUp : TrendingDown;
  return (
    <div className="flex items-center justify-between py-2.5">
      <div className="flex min-w-0 items-center gap-2.5">
        <Icon size={14} className={t.direction === "LONG" ? "text-[var(--positive)]" : "text-[var(--negative)]"} />
        <div className="min-w-0">
          <div className="truncate text-[13px] font-semibold text-text">{t.symbol}</div>
          <div className="truncate text-[11.5px] text-muted">
            {t.closedAt?.toLocaleDateString() ?? "—"}{t.strategy ? ` · ${t.strategy}` : ""}
          </div>
        </div>
      </div>
      <div className="flex items-center gap-3 text-[12.5px] tabular">
        {t.rMultiple != null && (
          <span className={cn("font-semibold", t.rMultiple >= 0 ? "text-[var(--positive)]" : "text-[var(--negative)]")}>
            {formatR(t.rMultiple)}
          </span>
        )}
        {t.pnl != null && (
          <span className={cn("display font-semibold", t.pnl >= 0 ? "text-[var(--positive)]" : "text-[var(--negative)]")}>
            {formatCurrency(t.pnl)}
          </span>
        )}
        {t.pnl == null && t.rMultiple == null && (
          <Badge tone={t.status === "WIN" ? "positive" : t.status === "LOSS" ? "negative" : "neutral"}>
            {t.status}
          </Badge>
        )}
      </div>
    </div>
  );
}
