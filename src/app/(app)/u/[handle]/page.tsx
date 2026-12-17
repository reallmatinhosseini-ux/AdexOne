"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  MapPin, Calendar, Link2, Award, Users, MessageCircle, UserPlus, Check, Settings2,
  TrendingUp, TrendingDown, Lock, Crown, Flame, Shield, Target, Trophy, Gem, Flag,
} from "lucide-react";
import { Card, CardHeader, Button, Badge, Avatar } from "@/components/ui";
import { Verified } from "@/components/shared";
import { EquityChart } from "@/components/charts";
import { Reveal, Stagger, StaggerItem, motion, AnimatePresence } from "@/components/motion";
import { getPerson, feedPosts, peopleList } from "@/lib/social";
import { equity, achievements, breakdownBy, trades } from "@/lib/mock-data";
import { formatCurrency, formatR, formatPercent, cn } from "@/lib/utils";

const tierColor: Record<string, string> = { Legend: "var(--warning)", Master: "var(--violet)", Expert: "var(--info)", Pro: "var(--muted)" };
const rarityColor: Record<string, string> = { legendary: "var(--warning)", epic: "var(--violet)", rare: "var(--info)", common: "var(--muted)" };
const achIcons: Record<string, React.ComponentType<{ size?: number; style?: React.CSSProperties }>> = { flag: Flag, flame: Flame, shield: Shield, target: Target, trophy: Trophy, gem: Gem, crown: Crown, users: Users };

export default function ProfilePage() {
  const params = useParams();
  const handle = String(params.handle);
  const person = getPerson(handle) ?? peopleList[0];
  const [following, setFollowing] = useState(!!person.isFollowing);
  const [tab, setTab] = useState<"overview" | "posts" | "achievements" | "communities">("overview");

  const isMe = person.isMe;
  const posts = feedPosts.filter((p) => p.handle === handle);
  const topStrats = breakdownBy("strategy").slice(0, 4);

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      {/* Header */}
      <Reveal>
        <Card className="overflow-hidden">
          <div className="relative h-36" style={{ background: `linear-gradient(120deg, ${person.cover[0]}, ${person.cover[1]})` }}>
            <div className="grid-bg absolute inset-0 opacity-25" />
            <span className="absolute right-5 top-4 text-[30px] opacity-90">{person.flag}</span>
          </div>
          <div className="px-5 pb-5 sm:px-6">
            <div className="-mt-12 flex flex-wrap items-end justify-between gap-4">
              <div className="flex items-end gap-4">
                <div className="rounded-full border-4 border-panel"><Avatar name={person.name} size={96} /></div>
                <div className="pb-1">
                  <div className="flex items-center gap-2 text-[22px] font-semibold tracking-tight text-text">{person.name} {person.verified && <Verified size={17} />}</div>
                  <div className="flex items-center gap-2 text-[13px] text-muted">@{person.handle}
                    <span className="rounded-full px-2 py-0.5 text-[11px] font-bold" style={{ background: `color-mix(in srgb, ${tierColor[person.tier]} 14%, transparent)`, color: tierColor[person.tier] }}>{person.tier}</span>
                  </div>
                </div>
              </div>
              <div className="flex gap-2 pb-1">
                {isMe ? (
                  <Button variant="secondary" size="sm" className="gap-1.5"><Settings2 size={14} /> Edit profile</Button>
                ) : (
                  <>
                    <Link href="/inbox"><Button variant="secondary" size="sm" className="gap-1.5"><MessageCircle size={14} /> Message</Button></Link>
                    <Button variant={following ? "outline" : "primary"} size="sm" className="gap-1.5" onClick={() => setFollowing((f) => !f)}>
                      {following ? <><Check size={14} /> Following</> : <><UserPlus size={14} /> Follow</>}
                    </Button>
                  </>
                )}
              </div>
            </div>

            <div className="mt-3 text-[13px] font-medium text-text-2">{person.title}</div>
            <p className="mt-2 max-w-xl text-[13.5px] leading-relaxed text-text-2">{person.bio}</p>

            <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-[12.5px] text-muted">
              <span className="flex items-center gap-1.5"><MapPin size={13} /> {person.country}</span>
              <span className="flex items-center gap-1.5"><Calendar size={13} /> Joined {person.joined}</span>
              <span className="flex items-center gap-1.5"><Award size={13} /> {person.experience} experience</span>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-5 text-[13px]">
              <span><b className="text-text">{person.following}</b> <span className="text-muted">Following</span></span>
              <span><b className="text-text">{person.followers.toLocaleString()}</b> <span className="text-muted">Followers</span></span>
              <span><b className="text-text">{person.trades}</b> <span className="text-muted">Trades</span></span>
            </div>
          </div>
        </Card>
      </Reveal>

      {/* Verified stats */}
      <Stagger className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          ["Verified return", formatPercent(person.gain), "pos"],
          ["Win rate", `${person.winRate}%`, ""],
          ["Consistency", String(person.consistency), ""],
          ["Trades", String(person.trades), ""],
        ].map(([k, v, t]) => (
          <StaggerItem key={k}>
            <Card className="p-[18px]">
              <div className="text-[12px] text-muted">{k}</div>
              <div className={cn("display mt-2 text-[24px] font-bold", t === "pos" ? "text-[var(--positive)]" : "text-text")}>{v}</div>
            </Card>
          </StaggerItem>
        ))}
      </Stagger>

      {/* Tabs */}
      <div className="flex gap-1 overflow-x-auto border-b border-border">
        {[["overview", "Overview"], ["posts", `Posts${posts.length ? ` (${posts.length})` : ""}`], ["achievements", "Achievements"], ["communities", "Communities"]].map(([v, l]) => (
          <button key={v} onClick={() => setTab(v as typeof tab)} className={cn("relative -mb-px px-4 py-2.5 text-[13.5px] font-medium transition", tab === v ? "text-text" : "text-muted hover:text-text")}>
            {l}{tab === v && <motion.span layoutId="profTab" className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-text" transition={{ type: "spring", stiffness: 320, damping: 26 }} />}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div key={tab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.25 }}>
          {tab === "overview" && (
            <div className="space-y-5">
              <Card className="p-5">
                <CardHeader title="Verified performance" subtitle="Broker-synced equity curve" className="px-0 pt-0" action={<Badge tone="neutral"><Verified size={11} /> Verified</Badge>} />
                <EquityChart data={equity} height={260} />
              </Card>
              <Card className="p-5">
                <CardHeader title="Top strategies" className="px-0 pt-0" />
                <div className="space-y-3.5">
                  {topStrats.map((s) => {
                    const max = Math.max(...topStrats.map((x) => Math.abs(x.pnl)));
                    return (
                      <div key={s.name}>
                        <div className="mb-1.5 flex items-center justify-between text-[12.5px]"><span className="font-medium text-text">{s.name}</span><span className="tabular text-muted">{s.winRate.toFixed(0)}% · {s.trades}t</span></div>
                        <div className="h-1.5 overflow-hidden rounded-full bg-panel-3"><div className="h-full rounded-full bg-text" style={{ width: `${(Math.abs(s.pnl) / max) * 100}%` }} /></div>
                      </div>
                    );
                  })}
                </div>
              </Card>
            </div>
          )}

          {tab === "posts" && (
            <div className="space-y-4">
              {posts.length === 0 ? (
                <Card className="p-12 text-center text-[13.5px] text-muted">No posts yet.</Card>
              ) : posts.map((p) => (
                <Card key={p.id} className="p-5">
                  <div className="flex items-center gap-2 text-[13px]"><Avatar name={person.name} size={32} /><span className="font-semibold text-text">{person.name}</span><span className="text-muted">· {p.time}</span></div>
                  <p className="mt-2.5 text-[14px] leading-relaxed text-text-2">{p.text}</p>
                  {p.type === "trade" && (
                    <div className="mt-3 flex items-center justify-between rounded-[var(--radius-md)] border border-border bg-panel-2 px-4 py-3">
                      <span className="flex items-center gap-2 font-semibold text-text">{p.direction === "long" ? <TrendingUp size={15} className="text-[var(--positive)]" /> : <TrendingDown size={15} className="text-[var(--negative)]" />}{p.symbol}</span>
                      <span className={cn("display font-bold", (p.rMultiple ?? 0) >= 0 ? "text-[var(--positive)]" : "text-[var(--negative)]")}>{formatR(p.rMultiple ?? 0)}</span>
                    </div>
                  )}
                  <div className="mt-3 flex gap-4 text-[12.5px] text-muted"><span>♥ {p.likes}</span><span>💬 {p.comments}</span></div>
                </Card>
              ))}
            </div>
          )}

          {tab === "achievements" && (
            <Stagger className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              {achievements.map((a) => {
                const Icon = achIcons[a.icon] ?? Award;
                return (
                  <StaggerItem key={a.id}>
                    <Card className={cn("p-5 text-center", !a.unlocked && "opacity-60")}>
                      <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl border" style={{ borderColor: a.unlocked ? rarityColor[a.rarity] : "var(--border)", background: a.unlocked ? `color-mix(in srgb, ${rarityColor[a.rarity]} 12%, transparent)` : "var(--panel-3)" }}>
                        <Icon size={22} style={{ color: a.unlocked ? rarityColor[a.rarity] : "var(--faint)" }} />
                      </div>
                      <div className="mt-2.5 text-[13px] font-semibold text-text">{a.name}</div>
                      <div className="mt-0.5 text-[11px] text-muted">{a.desc}</div>
                    </Card>
                  </StaggerItem>
                );
              })}
            </Stagger>
          )}

          {tab === "communities" && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {person.communities.map((c) => (
                <Link key={c} href="/community"><Card className="flex items-center gap-3 p-4 transition hover:border-border-strong">
                  <div className="grid h-11 w-11 place-items-center rounded-xl bg-panel-3 text-[16px] font-bold text-text">{c[0]}</div>
                  <div><div className="text-[14px] font-semibold text-text">{c}</div><div className="text-[12px] text-muted">Member</div></div>
                  <Users size={16} className="ml-auto text-muted" />
                </Card></Link>
              ))}
              {person.communities.length === 0 && <Card className="p-8 text-center text-[13px] text-muted sm:col-span-2">Not in any communities yet.</Card>}
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
