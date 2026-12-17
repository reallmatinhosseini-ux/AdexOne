"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Trophy, Crown, Minus, ArrowUp, ArrowDown, Flame, Globe2, Medal, Star,
  Users, Target, Shield, Flag, Gem, Zap, Sparkles, ChevronRight,
} from "lucide-react";
import { Card, CardHeader, Button, Badge, Segmented, Avatar } from "@/components/ui";
import { Verified } from "@/components/shared";
import { Reveal, Stagger, StaggerItem, motion } from "@/components/motion";
import {
  globalTraders, worldChampion, traderOfWeek, countryRanks, achievements, competitions, currentUser,
} from "@/lib/mock-data";
import { cn } from "@/lib/utils";

const PERIODS = [
  { label: "Weekly", value: "weekly" as const },
  { label: "Monthly", value: "monthly" as const },
  { label: "All-time", value: "all" as const },
];

const tierColor: Record<string, string> = {
  Legend: "var(--warning)",
  Master: "var(--violet)",
  Expert: "var(--info)",
  Pro: "var(--muted)",
};

const rarityColor: Record<string, string> = {
  legendary: "var(--warning)",
  epic: "var(--violet)",
  rare: "var(--info)",
  common: "var(--muted)",
};

const achIcons: Record<string, React.ComponentType<{ size?: number; className?: string; style?: React.CSSProperties }>> = {
  flag: Flag, flame: Flame, shield: Shield, target: Target, trophy: Trophy, gem: Gem, crown: Crown, users: Users,
};

function RankChange({ change }: { change: number }) {
  if (change > 0) return <span className="flex items-center gap-0.5 text-[11px] font-medium text-[var(--positive)]"><ArrowUp size={11} />{change}</span>;
  if (change < 0) return <span className="flex items-center gap-0.5 text-[11px] font-medium text-[var(--negative)]"><ArrowDown size={11} />{Math.abs(change)}</span>;
  return <Minus size={11} className="text-faint" />;
}

export default function LeaderboardsPage() {
  const [period, setPeriod] = useState<(typeof PERIODS)[number]["value"]>("monthly");
  const [tab, setTab] = useState<"global" | "country" | "achievements" | "competitions">("global");

  const me = globalTraders.find((t) => t.isMe)!;

  return (
    <div className="space-y-5">
      {/* Champion + Your rank */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1.7fr_1fr]">
        {/* #1 Worldwide */}
        <Reveal>
          <Card className="relative overflow-hidden">
            <div className="absolute inset-0" style={{ background: "radial-gradient(120% 120% at 100% 0%, color-mix(in srgb, var(--warning) 12%, transparent), transparent 55%)" }} />
            <div className="aura h-[260px] w-[300px]" style={{ background: "var(--warning)", opacity: 0.1, top: -100, right: -40 }} />
            <div className="relative p-6">
              <div className="flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.14em] text-[var(--warning)]">
                <Crown size={15} /> #1 Trader Worldwide
              </div>
              <div className="mt-5 flex flex-wrap items-center gap-5">
                <div className="relative">
                  <div className="absolute -inset-1 rounded-full opacity-60 blur-md" style={{ background: "var(--warning)" }} />
                  <div className="relative rounded-full border-2 border-[var(--warning)] p-1">
                    <Avatar name={worldChampion.name} size={76} />
                  </div>
                  <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 text-[22px]">{worldChampion.flag}</span>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-[22px] font-bold tracking-tight text-text">
                    {worldChampion.name} {worldChampion.verified && <Verified size={16} />}
                  </div>
                  <div className="flex items-center gap-2 text-[13px] text-muted">
                    @{worldChampion.handle} · {worldChampion.country}
                    <span className="rounded-full px-2 py-0.5 text-[11px] font-bold" style={{ background: "color-mix(in srgb, var(--warning) 15%, transparent)", color: "var(--warning)" }}>{worldChampion.tier}</span>
                  </div>
                  <div className="mt-4 grid grid-cols-4 gap-4">
                    {[["Return", `+${worldChampion.gain}%`], ["Win rate", `${worldChampion.winRate}%`], ["Consistency", worldChampion.consistency], ["Streak", `${worldChampion.streak}🔥`]].map(([k, v]) => (
                      <div key={k as string}>
                        <div className="text-[11px] text-muted">{k}</div>
                        <div className="display mt-0.5 text-[18px] font-bold text-text">{v}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </Card>
        </Reveal>

        {/* Your rank + Trader of week */}
        <div className="flex flex-col gap-4">
          <Reveal delay={0.05}>
            <Card className="relative overflow-hidden p-5">
              <div className="flex items-center justify-between">
                <span className="text-[12.5px] font-medium text-muted">Your global rank</span>
                <Badge tone="neutral">{me.flag} {me.country}</Badge>
              </div>
              <div className="mt-2 flex items-end gap-3">
                <span className="display text-[40px] font-bold leading-none text-text">#{me.rank}</span>
                <span className="mb-1 flex items-center gap-1 text-[12.5px] font-medium text-[var(--positive)]"><ArrowUp size={13} /> {me.change} this {period === "all" ? "month" : period.replace("ly", "")}</span>
              </div>
              <div className="mt-3 text-[12px] text-muted">6 spots from Top 5 · keep your streak alive</div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-panel-3"><div className="h-full rounded-full bg-text" style={{ width: "68%" }} /></div>
            </Card>
          </Reveal>
          <Reveal delay={0.1}>
            <Card className="flex items-center gap-3 p-4">
              <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl" style={{ background: "color-mix(in srgb, var(--violet) 14%, transparent)" }}><Star size={19} style={{ color: "var(--violet)" }} /></div>
              <div className="min-w-0 flex-1">
                <div className="text-[11px] font-semibold uppercase tracking-wide" style={{ color: "var(--violet)" }}>Trader of the Week</div>
                <div className="flex items-center gap-1 text-[14px] font-semibold text-text">{traderOfWeek.flag} {traderOfWeek.name} {traderOfWeek.verified && <Verified size={11} />}</div>
              </div>
              <div className="text-right">
                <div className="display text-[18px] font-bold text-[var(--positive)]">+{traderOfWeek.weekGain}%</div>
                <div className="text-[11px] text-muted">{traderOfWeek.weekWin}% win</div>
              </div>
            </Card>
          </Reveal>
        </div>
      </div>

      {/* Tabs + period */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-1.5 overflow-x-auto">
          {[
            { id: "global", label: "Global", icon: Globe2 },
            { id: "country", label: "By Country", icon: Flag },
            { id: "achievements", label: "Achievements", icon: Medal },
            { id: "competitions", label: "Competitions", icon: Trophy },
          ].map((t) => (
            <button key={t.id} onClick={() => setTab(t.id as typeof tab)} className={cn("relative flex items-center gap-2 whitespace-nowrap rounded-[var(--radius-md)] px-3.5 py-2 text-[13px] font-medium transition", tab === t.id ? "text-text" : "text-muted hover:text-text")}>
              {tab === t.id && <motion.span layoutId="lbTab" className="absolute inset-0 rounded-[var(--radius-md)] border border-border bg-panel-2" transition={{ type: "spring", stiffness: 320, damping: 26 }} />}
              <t.icon size={15} className="relative z-10" /><span className="relative z-10">{t.label}</span>
            </button>
          ))}
        </div>
        {(tab === "global" || tab === "country") && <Segmented options={PERIODS} value={period} onChange={setPeriod} size="sm" />}
      </div>

      {/* GLOBAL */}
      {tab === "global" && (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-[13px]">
              <thead>
                <tr className="border-b border-border text-[11px] uppercase tracking-wide text-faint">
                  <th className="px-5 py-3 text-left font-medium">Rank</th>
                  <th className="px-3 py-3 text-left font-medium">Trader</th>
                  <th className="px-3 py-3 text-left font-medium">Tier</th>
                  <th className="px-3 py-3 text-right font-medium">Return</th>
                  <th className="px-3 py-3 text-right font-medium">Win%</th>
                  <th className="px-3 py-3 text-right font-medium">Streak</th>
                  <th className="px-5 py-3 text-right font-medium">Consistency</th>
                </tr>
              </thead>
              <tbody>
                {globalTraders.map((t) => (
                  <tr key={t.handle} className={cn("border-b border-border last:border-0 transition hover:bg-panel-2", t.isMe && "bg-panel-2")}>
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-2">
                        <span className={cn("display w-6 text-[15px] font-bold", t.rank === 1 ? "text-[var(--warning)]" : t.rank <= 3 ? "text-text" : "text-muted")}>{t.rank}</span>
                        <RankChange change={t.change} />
                      </div>
                    </td>
                    <td className="px-3 py-3">
                      <Link href={`/u/${t.handle}`} className="flex items-center gap-2.5 transition hover:opacity-80">
                        <div className="relative"><Avatar name={t.name} size={32} /><span className="absolute -bottom-1 -right-1 text-[12px]">{t.flag}</span></div>
                        <div>
                          <div className="flex items-center gap-1 font-semibold text-text">{t.name} {t.verified && <Verified size={11} />} {t.isMe && <Badge tone="neutral">You</Badge>}</div>
                          <div className="text-[11px] text-faint">@{t.handle}</div>
                        </div>
                      </Link>
                    </td>
                    <td className="px-3 py-3"><span className="rounded-full px-2 py-0.5 text-[11px] font-bold" style={{ background: `color-mix(in srgb, ${tierColor[t.tier]} 14%, transparent)`, color: tierColor[t.tier] }}>{t.tier}</span></td>
                    <td className="tabular px-3 py-3 text-right font-semibold text-[var(--positive)]">+{t.gain}%</td>
                    <td className="tabular px-3 py-3 text-right text-muted">{t.winRate}%</td>
                    <td className="tabular px-3 py-3 text-right text-muted">{t.streak}🔥</td>
                    <td className="px-5 py-3">
                      <div className="flex items-center justify-end gap-2">
                        <div className="h-1.5 w-16 overflow-hidden rounded-full bg-panel-3"><div className="h-full rounded-full bg-text" style={{ width: `${t.consistency}%` }} /></div>
                        <span className="tabular text-[12px] font-medium text-text">{t.consistency}</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* COUNTRY */}
      {tab === "country" && (
        <Stagger className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {countryRanks.map((c) => (
            <StaggerItem key={c.country}>
              <Card className="relative overflow-hidden p-5">
                <div className="absolute right-4 top-3 text-[40px] opacity-20">{c.flag}</div>
                <div className="relative flex items-center gap-3">
                  <span className={cn("display grid h-9 w-9 place-items-center rounded-lg text-[15px] font-bold", c.rank === 1 ? "bg-[var(--warning-soft)] text-[var(--warning)]" : "bg-panel-3 text-text")}>{c.rank}</span>
                  <div>
                    <div className="flex items-center gap-1.5 text-[15px] font-semibold text-text">{c.flag} {c.country}</div>
                    <div className="text-[12px] text-muted">{c.traders.toLocaleString()} traders</div>
                  </div>
                  <div className="ml-auto"><RankChange change={c.change} /></div>
                </div>
                <div className="relative mt-4 grid grid-cols-3 gap-3 border-t border-border pt-4">
                  <div><div className="text-[11px] text-muted">Top trader</div><div className="truncate text-[12.5px] font-semibold text-text">{c.topTrader}</div></div>
                  <div><div className="text-[11px] text-muted">Best return</div><div className="tabular text-[12.5px] font-semibold text-[var(--positive)]">+{c.topGain}%</div></div>
                  <div><div className="text-[11px] text-muted">Avg win</div><div className="tabular text-[12.5px] font-semibold text-text">{c.avgWin}%</div></div>
                </div>
              </Card>
            </StaggerItem>
          ))}
        </Stagger>
      )}

      {/* ACHIEVEMENTS */}
      {tab === "achievements" && (
        <div className="space-y-5">
          <div className="flex items-center gap-4 rounded-[var(--radius-lg)] border border-border bg-panel-2 p-5">
            <div className="grid h-12 w-12 place-items-center rounded-xl bg-panel-3"><Medal size={22} className="text-text" /></div>
            <div className="flex-1">
              <div className="text-[14px] font-semibold text-text">{achievements.filter((a) => a.unlocked).length} of {achievements.length} unlocked</div>
              <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-panel-3"><div className="h-full rounded-full bg-text" style={{ width: `${(achievements.filter((a) => a.unlocked).length / achievements.length) * 100}%` }} /></div>
            </div>
          </div>
          <Stagger className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {achievements.map((a) => {
              const Icon = achIcons[a.icon] ?? Medal;
              return (
                <StaggerItem key={a.id}>
                  <Card className={cn("relative overflow-hidden p-5 text-center", !a.unlocked && "opacity-70")}>
                    {a.unlocked && <div className="aura h-24 w-24" style={{ background: rarityColor[a.rarity], opacity: 0.12, top: -20, left: "30%" }} />}
                    <div className="relative mx-auto grid h-14 w-14 place-items-center rounded-2xl border" style={{ borderColor: a.unlocked ? rarityColor[a.rarity] : "var(--border)", background: a.unlocked ? `color-mix(in srgb, ${rarityColor[a.rarity]} 12%, transparent)` : "var(--panel-3)" }}>
                      <Icon size={24} style={{ color: a.unlocked ? rarityColor[a.rarity] : "var(--faint)" }} />
                    </div>
                    <div className="relative mt-3 text-[14px] font-semibold text-text">{a.name}</div>
                    <div className="relative mt-0.5 text-[11.5px] text-muted">{a.desc}</div>
                    <div className="relative mt-3">
                      {a.unlocked ? (
                        <span className="text-[11px] font-bold uppercase tracking-wide" style={{ color: rarityColor[a.rarity] }}>{a.rarity} · unlocked</span>
                      ) : (
                        <>
                          <div className="h-1.5 overflow-hidden rounded-full bg-panel-3"><div className="h-full rounded-full" style={{ width: `${a.progress}%`, background: rarityColor[a.rarity] }} /></div>
                          <div className="mt-1 text-[11px] text-faint">{a.progress}% complete</div>
                        </>
                      )}
                    </div>
                  </Card>
                </StaggerItem>
              );
            })}
          </Stagger>
        </div>
      )}

      {/* COMPETITIONS */}
      {tab === "competitions" && (
        <Stagger className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          {competitions.map((c) => (
            <StaggerItem key={c.id}>
              <Card className="relative overflow-hidden p-5">
                <div className="aura h-28 w-28" style={{ background: c.color, opacity: 0.12, top: -30, right: -20 }} />
                <div className="relative flex items-center justify-between">
                  <div className="grid h-10 w-10 place-items-center rounded-xl" style={{ background: "color-mix(in srgb," + c.color + " 16%, transparent)" }}><Trophy size={18} style={{ color: c.color }} /></div>
                  <span className="flex items-center gap-1.5 text-[11.5px] font-medium" style={{ color: c.status === "live" ? "var(--positive)" : c.status === "upcoming" ? "var(--info)" : "var(--muted)" }}>
                    {c.status === "live" && <span className="live-dot h-1.5 w-1.5 rounded-full bg-[var(--positive)]" />}{c.status === "live" ? "Live" : c.status === "upcoming" ? "Upcoming" : "Ended"}
                  </span>
                </div>
                <h3 className="relative mt-3 text-[15px] font-semibold tracking-tight text-text">{c.name}</h3>
                <div className="relative mt-1 text-[12px] text-muted">{c.metric}</div>
                <div className="relative mt-3 flex items-end justify-between border-t border-border pt-3">
                  <div><div className="text-[11px] text-muted">Prize</div><div className="display text-[16px] font-bold text-text">{c.prize}</div></div>
                  <div className="text-right"><div className="flex items-center gap-1 text-[11.5px] text-muted"><Users size={12} /> {c.participants.toLocaleString()}</div><div className="text-[11px] text-faint">{c.ends}</div></div>
                </div>
                {c.joined ? (
                  <div className="relative mt-3 flex items-center justify-center gap-1.5 rounded-[var(--radius-md)] border border-border bg-panel-2 py-2 text-[12.5px] font-medium text-text"><Flame size={13} /> Joined · Rank #{c.rank}</div>
                ) : (
                  <Button variant="secondary" className="relative mt-3 w-full" disabled={c.status === "ended"}>{c.status === "upcoming" ? "Set reminder" : "Join challenge"}</Button>
                )}
              </Card>
            </StaggerItem>
          ))}
        </Stagger>
      )}
    </div>
  );
}
