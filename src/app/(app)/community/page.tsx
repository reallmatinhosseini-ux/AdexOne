"use client";

import { useState } from "react";
import {
  Users, Plus, Globe, Lock, Shield, TrendingUp, Flame, MessageSquare, Crown, Settings2,
  ArrowLeft, Search, Heart, Reply, Pin, Send, UserPlus, Check, Sparkles, MapPin,
} from "lucide-react";
import { Card, CardHeader, Button, Badge, Segmented, Avatar, Input, Label } from "@/components/ui";
import { Modal, ModalHeader } from "@/components/ui/modal";
import { Verified } from "@/components/shared";
import { Reveal, Stagger, StaggerItem, motion, AnimatePresence } from "@/components/motion";
import {
  countryCommunities, discussions as seedDiscussions, communityMembers, pendingInvites,
  activityFeed, currentUser, type CountryCommunity, type Discussion,
} from "@/lib/mock-data";
import { cn } from "@/lib/utils";

const FILTERS = [
  { label: "Trending", value: "trending" },
  { label: "Most active", value: "active" },
  { label: "My communities", value: "mine" },
  { label: "All", value: "all" },
];

const roleTone: Record<string, string> = { owner: "var(--warning)", admin: "var(--violet)", moderator: "var(--info)", member: "var(--muted)" };

function Banner({ c, h = 80 }: { c: CountryCommunity; h?: number }) {
  return (
    <div className="relative overflow-hidden" style={{ height: h, background: `linear-gradient(120deg, ${c.gradient[0]}, ${c.gradient[1]})` }}>
      <div className="grid-bg absolute inset-0 opacity-30" />
      <div className="absolute inset-0" style={{ background: "radial-gradient(120% 140% at 85% -20%, rgba(255,255,255,0.14), transparent 55%)" }} />
      <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[44px] opacity-90 drop-shadow-lg">{c.flag}</span>
      {c.trending && <span className="absolute left-4 top-3 flex items-center gap-1 rounded-full bg-black/40 px-2 py-0.5 text-[11px] font-semibold text-white backdrop-blur"><Flame size={11} /> Trending</span>}
    </div>
  );
}

export default function CommunityPage() {
  const [communities, setCommunities] = useState<CountryCommunity[]>(countryCommunities);
  const [filter, setFilter] = useState("trending");
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);

  const selected = communities.find((c) => c.id === selectedId) ?? null;

  const filtered = communities.filter((c) => {
    if (query && !c.name.toLowerCase().includes(query.toLowerCase()) && !c.country.toLowerCase().includes(query.toLowerCase())) return false;
    if (filter === "trending") return c.trending;
    if (filter === "mine") return c.joined;
    return true;
  }).sort((a, b) => (filter === "active" ? b.weeklyActive - a.weeklyActive : b.members - a.members));

  const featured = communities.find((c) => c.trending) ?? communities[0];

  function toggleJoin(id: string) {
    setCommunities((cs) => cs.map((c) => (c.id === id ? { ...c, joined: !c.joined, members: c.members + (c.joined ? -1 : 1) } : c)));
  }

  if (selected) return <CommunityDetail community={selected} onBack={() => setSelectedId(null)} onJoin={() => toggleJoin(selected.id)} />;

  return (
    <div className="space-y-6">
      {/* Featured */}
      <Reveal>
        <Card className="overflow-hidden">
          <Banner c={featured} h={120} />
          <div className="flex flex-wrap items-end justify-between gap-4 p-5">
            <div className="-mt-12 flex items-end gap-4">
              <div className="grid h-16 w-16 place-items-center rounded-2xl border-4 border-panel text-[30px]" style={{ background: `linear-gradient(135deg, ${featured.gradient[0]}, ${featured.gradient[1]})` }}>{featured.flag}</div>
              <div className="pb-1">
                <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wide text-muted"><Sparkles size={12} /> Featured community</div>
                <div className="flex items-center gap-1.5 text-[19px] font-semibold tracking-tight text-text">{featured.name} {featured.verified && <Verified size={15} />}</div>
                <div className="text-[12.5px] text-muted">{featured.members.toLocaleString()} members · {featured.online} online · {featured.avgWin}% avg win</div>
              </div>
            </div>
            <div className="flex gap-2">
              <Button variant="secondary" onClick={() => setSelectedId(featured.id)}>View</Button>
              <Button variant="primary" onClick={() => toggleJoin(featured.id)}>{featured.joined ? "Joined" : "Join"}</Button>
            </div>
          </div>
        </Card>
      </Reveal>

      {/* Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <h2 className="text-[16px] font-semibold tracking-tight text-text">Discover communities</h2>
        </div>
        <div className="flex flex-1 items-center justify-end gap-2.5">
          <div className="relative w-full max-w-[220px]">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-faint" />
            <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by country…" className="h-9 pl-9" />
          </div>
          <Button variant="primary" className="gap-1.5" onClick={() => setCreateOpen(true)}><Plus size={16} /> Create</Button>
        </div>
      </div>

      <Segmented options={FILTERS} value={filter} onChange={setFilter} />

      {/* Grid */}
      {filtered.length === 0 ? (
        <Card className="p-12 text-center text-[13.5px] text-muted">No communities match. <button onClick={() => { setFilter("all"); setQuery(""); }} className="font-medium text-text underline">Clear filters</button></Card>
      ) : (
        <Stagger className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((c) => (
            <StaggerItem key={c.id}>
              <Card className="group overflow-hidden transition hover:border-border-strong">
                <button onClick={() => setSelectedId(c.id)} className="block w-full text-left">
                  <Banner c={c} />
                </button>
                <div className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[14.5px] font-semibold text-text">{c.name}</span>
                      {c.verified && <Verified size={12} />}
                    </div>
                    <span className="text-[11px] text-muted">{c.flag} {c.country}</span>
                  </div>
                  <div className="mt-3 grid grid-cols-3 gap-2 border-y border-border py-3 text-center">
                    <div><div className="display text-[15px] font-bold text-text">{(c.members / 1000).toFixed(1)}k</div><div className="text-[10.5px] text-muted">Members</div></div>
                    <div><div className="display text-[15px] font-bold text-text">{c.online}</div><div className="text-[10.5px] text-muted">Online</div></div>
                    <div><div className="display text-[15px] font-bold text-[var(--positive)]">{c.avgWin}%</div><div className="text-[10.5px] text-muted">Avg win</div></div>
                  </div>
                  <div className="mt-3 flex items-center gap-2">
                    <Crown size={13} className="shrink-0 text-[var(--warning)]" />
                    <span className="flex-1 truncate text-[12px] text-muted">Champion: <span className="font-medium text-text">{c.champion.name}</span></span>
                    <span className="tabular text-[12px] font-semibold text-[var(--positive)]">+{c.champion.gain}%</span>
                  </div>
                  <div className="mt-3 flex gap-2">
                    <Button variant="secondary" size="sm" className="flex-1" onClick={() => setSelectedId(c.id)}>View</Button>
                    <Button variant={c.joined ? "outline" : "primary"} size="sm" className="flex-1" onClick={() => toggleJoin(c.id)}>{c.joined ? "Joined ✓" : "Join"}</Button>
                  </div>
                </div>
              </Card>
            </StaggerItem>
          ))}
        </Stagger>
      )}

      <CreateCommunityModal open={createOpen} onClose={() => setCreateOpen(false)} />
    </div>
  );
}

/* ---------------- Detail ---------------- */
function CommunityDetail({ community, onBack, onJoin }: { community: CountryCommunity; onBack: () => void; onJoin: () => void }) {
  const [tab, setTab] = useState<"overview" | "discussions" | "members" | "insights">("overview");
  const [inviteOpen, setInviteOpen] = useState(false);
  const [posts, setPosts] = useState<Discussion[]>(seedDiscussions);
  const [draft, setDraft] = useState("");
  const [members, setMembers] = useState(communityMembers);
  const isOwner = true;

  function post() {
    if (!draft.trim()) return;
    setPosts((p) => [{ id: "new" + Date.now(), author: currentUser.name, handle: currentUser.handle, verified: true, role: "owner", time: "now", title: draft.slice(0, 60), body: draft, likes: 0, replies: 0, tag: "Discussion" }, ...p]);
    setDraft("");
  }
  function like(id: string) {
    setPosts((p) => p.map((x) => (x.id === id ? { ...x, liked: !x.liked, likes: x.likes + (x.liked ? -1 : 1) } : x)));
  }

  return (
    <div className="space-y-5">
      <button onClick={onBack} className="flex items-center gap-1.5 text-[13px] text-muted transition hover:text-text"><ArrowLeft size={15} /> All communities</button>

      {/* Banner header */}
      <Reveal>
        <Card className="overflow-hidden">
          <Banner c={community} h={140} />
          <div className="px-5 pb-5">
            <div className="-mt-12 flex flex-wrap items-end justify-between gap-4">
              <div className="flex items-end gap-4">
                <div className="grid h-20 w-20 place-items-center rounded-2xl border-4 border-panel text-[38px]" style={{ background: `linear-gradient(135deg, ${community.gradient[0]}, ${community.gradient[1]})` }}>{community.flag}</div>
                <div className="pb-1">
                  <div className="flex items-center gap-2 text-[22px] font-semibold tracking-tight text-text">{community.name} {community.verified && <Verified size={16} />}</div>
                  <div className="flex items-center gap-2 text-[12.5px] text-muted">
                    <MapPin size={12} /> {community.country} · {community.members.toLocaleString()} members · <span className="flex items-center gap-1"><span className="live-dot h-1.5 w-1.5 rounded-full bg-[var(--positive)]" /> {community.online} online</span>
                  </div>
                </div>
              </div>
              <div className="flex gap-2 pb-1">
                <Button variant="secondary" size="sm" className="gap-1.5" onClick={() => setInviteOpen(true)}><UserPlus size={14} /> Invite</Button>
                {isOwner && <Button variant="secondary" size="sm" className="gap-1.5"><Settings2 size={14} /> Manage</Button>}
                <Button variant="primary" size="sm" onClick={onJoin}>{community.joined ? "Joined" : "Join"}</Button>
              </div>
            </div>
          </div>
        </Card>
      </Reveal>

      {/* Tabs */}
      <div className="flex gap-1.5 overflow-x-auto border-b border-border">
        {[
          { id: "overview", label: "Overview" },
          { id: "discussions", label: "Discussions" },
          { id: "members", label: "Members" },
          { id: "insights", label: "Shared insights" },
        ].map((t) => (
          <button key={t.id} onClick={() => setTab(t.id as typeof tab)} className={cn("relative -mb-px px-4 py-2.5 text-[13.5px] font-medium transition", tab === t.id ? "text-text" : "text-muted hover:text-text")}>
            {t.label}
            {tab === t.id && <motion.span layoutId="commTab" className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-text" transition={{ type: "spring", stiffness: 320, damping: 26 }} />}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div key={tab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.25 }}>
          {tab === "overview" && (
            <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1fr_1.4fr]">
              <div className="space-y-4">
                <Card className="relative overflow-hidden p-5">
                  <div className="aura h-24 w-24" style={{ background: "var(--warning)", opacity: 0.1, top: -10, right: -10 }} />
                  <div className="relative flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wide text-[var(--warning)]"><Crown size={13} /> Community champion</div>
                  <div className="relative mt-3 flex items-center gap-3">
                    <Avatar name={community.champion.name} size={48} />
                    <div><div className="text-[15px] font-semibold text-text">{community.champion.name}</div><div className="text-[12px] text-muted">@{community.champion.handle}</div></div>
                    <div className="ml-auto display text-[20px] font-bold text-[var(--positive)]">+{community.champion.gain}%</div>
                  </div>
                </Card>
                <Card className="p-5">
                  <CardHeader title="Community stats" className="px-0 pt-0" />
                  <div className="grid grid-cols-2 gap-3">
                    {[["Avg win rate", `${community.avgWin}%`], ["Weekly active", `${community.weeklyActive}%`], ["Members", community.members.toLocaleString()], ["Verified", "92%"]].map(([k, v]) => (
                      <div key={k} className="rounded-[var(--radius-md)] border border-border bg-panel-2 p-3"><div className="text-[11px] text-muted">{k}</div><div className="display mt-0.5 text-[16px] font-bold text-text">{v}</div></div>
                    ))}
                  </div>
                </Card>
              </div>
              <Card className="p-5">
                <CardHeader title="Recent activity" className="px-0 pt-0" />
                <div className="space-y-3.5">
                  {activityFeed.map((f) => (
                    <div key={f.id} className="flex gap-3">
                      <Avatar name={f.user} size={32} />
                      <div className="min-w-0 flex-1">
                        <div className="text-[12.5px] text-text-2"><span className="font-semibold text-text">{f.user}</span> {f.action}</div>
                        <div className="mt-0.5 text-[11.5px] text-muted">{f.detail} · {f.time}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          )}

          {tab === "discussions" && (
            <div className="mx-auto max-w-3xl space-y-4">
              <Card className="p-4">
                <div className="flex gap-3">
                  <Avatar name={currentUser.name} size={38} />
                  <div className="flex-1">
                    <textarea value={draft} onChange={(e) => setDraft(e.target.value)} rows={2} placeholder="Share an insight, setup, or question with the community…" className="w-full resize-none rounded-[var(--radius-md)] border border-border bg-panel-2 px-3.5 py-2.5 text-[13.5px] text-text placeholder:text-faint focus:border-border-strong focus:outline-none" />
                    <div className="mt-2 flex justify-end"><Button variant="primary" size="sm" className="gap-1.5" onClick={post}><Send size={14} /> Post</Button></div>
                  </div>
                </div>
              </Card>
              {posts.map((d) => (
                <Card key={d.id} className="p-5">
                  <div className="flex items-start gap-3">
                    <Avatar name={d.author} size={40} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-[13.5px] font-semibold text-text">{d.author}</span>
                        {d.verified && <Verified size={11} />}
                        <span className="rounded-full px-1.5 py-0.5 text-[10px] font-semibold" style={{ background: `color-mix(in srgb, ${roleTone[d.role]} 14%, transparent)`, color: roleTone[d.role] }}>{d.role}</span>
                        <span className="text-[11.5px] text-faint">· {d.time}</span>
                        {d.pinned && <Pin size={12} className="text-muted" />}
                        <span className="ml-auto rounded-full border border-border bg-panel-2 px-2 py-0.5 text-[10.5px] text-muted">{d.tag}</span>
                      </div>
                      <h3 className="mt-2 text-[15px] font-semibold tracking-tight text-text">{d.title}</h3>
                      <p className="mt-1 text-[13px] leading-relaxed text-text-2">{d.body}</p>
                      <div className="mt-3 flex items-center gap-4 text-[12.5px] text-muted">
                        <button onClick={() => like(d.id)} className={cn("flex items-center gap-1.5 transition hover:text-text", d.liked && "text-[var(--negative)]")}>
                          <Heart size={14} className={d.liked ? "fill-[var(--negative)]" : ""} /> {d.likes}
                        </button>
                        <button className="flex items-center gap-1.5 transition hover:text-text"><Reply size={14} /> {d.replies}</button>
                      </div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}

          {tab === "members" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="text-[13px] text-muted">{members.length} members shown · {pendingInvites.length} pending invites</div>
                <Button variant="primary" size="sm" className="gap-1.5" onClick={() => setInviteOpen(true)}><UserPlus size={14} /> Invite members</Button>
              </div>
              <Card className="overflow-hidden">
                <table className="w-full text-[13px]">
                  <thead>
                    <tr className="border-b border-border text-[11px] uppercase tracking-wide text-faint">
                      <th className="px-5 py-3 text-left font-medium">Member</th>
                      <th className="px-3 py-3 text-right font-medium">30D</th>
                      <th className="px-3 py-3 text-right font-medium">Win%</th>
                      <th className="px-5 py-3 text-right font-medium">Role</th>
                    </tr>
                  </thead>
                  <tbody>
                    {members.map((m, idx) => (
                      <tr key={m.handle} className="border-b border-border last:border-0 hover:bg-panel-2">
                        <td className="px-5 py-3"><div className="flex items-center gap-2.5"><Avatar name={m.name} size={30} /><div className="flex items-center gap-1 font-medium text-text">{m.name} {m.verified && <Verified size={10} />}</div></div></td>
                        <td className={cn("tabular px-3 py-3 text-right font-semibold", m.pnl30 >= 0 ? "text-[var(--positive)]" : "text-[var(--negative)]")}>{m.pnl30 >= 0 ? "+" : ""}{m.pnl30}%</td>
                        <td className="tabular px-3 py-3 text-right text-muted">{m.winRate}%</td>
                        <td className="px-5 py-3 text-right">
                          <select value={m.role} onChange={(e) => setMembers((ms) => ms.map((x, i) => (i === idx ? { ...x, role: e.target.value } : x)))} className="rounded-md border border-border bg-panel-2 px-2 py-1 text-[12px] text-text focus:outline-none">
                            {["admin", "moderator", "member"].map((r) => <option key={r} value={r}>{r}</option>)}
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </Card>
              {pendingInvites.length > 0 && (
                <Card className="p-4">
                  <div className="text-[12.5px] font-semibold text-text">Pending invites</div>
                  <div className="mt-2 space-y-2">
                    {pendingInvites.map((p) => (
                      <div key={p.email} className="flex items-center justify-between rounded-[var(--radius-md)] border border-border bg-panel-2 px-3 py-2 text-[12.5px]">
                        <span className="text-text-2">{p.email}</span>
                        <span className="flex items-center gap-2 text-muted"><Badge tone="neutral">{p.role}</Badge> sent {p.sent}</span>
                      </div>
                    ))}
                  </div>
                </Card>
              )}
            </div>
          )}

          {tab === "insights" && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[["Community P&L", "+$184K", "pos"], ["Avg win rate", `${community.avgWin}%`, ""], ["Best trader", `+${community.champion.gain}%`, "pos"], ["Shared trades", "1,284", ""]].map(([k, v, t]) => (
                <Card key={k} className="p-5"><div className="text-[12px] text-muted">{k}</div><div className={cn("display mt-2 text-[24px] font-bold", t === "pos" ? "text-[var(--positive)]" : "text-text")}>{v}</div></Card>
              ))}
              <Card className="p-5 sm:col-span-2 lg:col-span-4">
                <CardHeader title="Top shared setups this week" subtitle="Aggregated, verified from members" className="px-0 pt-0" />
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {[["XAU/USD", "Order Block", 72], ["NAS100", "Liquidity Sweep", 68], ["EUR/USD", "FVG Retest", 64]].map(([s, setup, wr]) => (
                    <div key={s as string} className="rounded-[var(--radius-md)] border border-border bg-panel-2 p-3.5">
                      <div className="flex items-center justify-between"><span className="text-[14px] font-semibold text-text">{s}</span><span className="tabular text-[13px] font-semibold text-[var(--positive)]">{wr}%</span></div>
                      <div className="mt-1 text-[12px] text-muted">{setup}</div>
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      <InviteModal open={inviteOpen} onClose={() => setInviteOpen(false)} community={community.name} />
    </div>
  );
}

/* ---------------- Modals ---------------- */
function CreateCommunityModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [done, setDone] = useState(false);
  const [vis, setVis] = useState<"public" | "private">("public");
  function create() { setDone(true); setTimeout(() => { setDone(false); onClose(); }, 1200); }
  return (
    <Modal open={open} onClose={onClose} size="md">
      <ModalHeader title="Create a community" subtitle="Build a verified trading room around real performance." onClose={onClose} />
      <div className="px-6 py-5">
        {done ? (
          <div className="flex flex-col items-center py-6 text-center">
            <div className="grid h-14 w-14 place-items-center rounded-full bg-[var(--positive-soft)]"><Check size={26} className="text-[var(--positive)]" /></div>
            <h3 className="mt-4 text-[18px] font-semibold text-text">Community created</h3>
            <p className="mt-1.5 text-[13px] text-muted">Invite your first members to get started.</p>
          </div>
        ) : (
          <div className="space-y-4">
            <div><Label>Community name</Label><Input placeholder="e.g. London Session Lab" /></div>
            <div className="grid grid-cols-2 gap-4">
              <div><Label>Country</Label>
                <select className="h-10 w-full rounded-[var(--radius-md)] border border-border bg-panel-2 px-3 text-[14px] text-text focus:outline-none">
                  {["United Kingdom", "Japan", "United States", "Brazil", "India", "Germany", "Singapore", "Nigeria"].map((c) => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div><Label>Visibility</Label>
                <div className="flex gap-2">
                  <button onClick={() => setVis("public")} className={cn("flex h-10 flex-1 items-center justify-center gap-1.5 rounded-[var(--radius-md)] border text-[13px] font-medium transition", vis === "public" ? "border-border-strong bg-panel-3 text-text" : "border-border text-muted")}><Globe size={14} /> Public</button>
                  <button onClick={() => setVis("private")} className={cn("flex h-10 flex-1 items-center justify-center gap-1.5 rounded-[var(--radius-md)] border text-[13px] font-medium transition", vis === "private" ? "border-border-strong bg-panel-3 text-text" : "border-border text-muted")}><Lock size={14} /> Private</button>
                </div>
              </div>
            </div>
            <div><Label>Description</Label><textarea rows={3} placeholder="What's this community about?" className="w-full resize-none rounded-[var(--radius-md)] border border-border bg-panel-2 px-3.5 py-2.5 text-[13.5px] text-text placeholder:text-faint focus:border-border-strong focus:outline-none" /></div>
            <Button variant="primary" size="lg" className="w-full" onClick={create}>Create community</Button>
          </div>
        )}
      </div>
    </Modal>
  );
}

function InviteModal({ open, onClose, community }: { open: boolean; onClose: () => void; community: string }) {
  const [emails, setEmails] = useState("");
  const [sent, setSent] = useState(false);
  function send() { setSent(true); setTimeout(() => { setSent(false); setEmails(""); onClose(); }, 1100); }
  return (
    <Modal open={open} onClose={onClose} size="sm">
      <ModalHeader title="Invite members" subtitle={`to ${community}`} onClose={onClose} />
      <div className="px-6 py-5">
        {sent ? (
          <div className="flex flex-col items-center py-4 text-center">
            <div className="grid h-12 w-12 place-items-center rounded-full bg-[var(--positive-soft)]"><Check size={22} className="text-[var(--positive)]" /></div>
            <p className="mt-3 text-[14px] font-medium text-text">Invites sent</p>
          </div>
        ) : (
          <div className="space-y-4">
            <div><Label>Email addresses</Label><textarea value={emails} onChange={(e) => setEmails(e.target.value)} rows={3} placeholder="jane@email.com, john@email.com" className="w-full resize-none rounded-[var(--radius-md)] border border-border bg-panel-2 px-3.5 py-2.5 text-[13.5px] text-text placeholder:text-faint focus:border-border-strong focus:outline-none" /></div>
            <div><Label>Role</Label>
              <select className="h-10 w-full rounded-[var(--radius-md)] border border-border bg-panel-2 px-3 text-[14px] text-text focus:outline-none">
                {["member", "moderator", "admin"].map((r) => <option key={r}>{r}</option>)}
              </select>
            </div>
            <div className="flex items-center gap-2 rounded-[var(--radius-md)] border border-border bg-panel-2 p-3 text-[12px] text-muted">
              <Share2Icon /> Or share invite link: <span className="font-medium text-text">adex.one/c/{community.toLowerCase().replace(/\s+/g, "-")}</span>
            </div>
            <Button variant="primary" size="lg" className="w-full gap-1.5" onClick={send}><UserPlus size={15} /> Send invites</Button>
          </div>
        )}
      </div>
    </Modal>
  );
}

function Share2Icon() {
  return <MessageSquare size={14} className="shrink-0 text-faint" />;
}
