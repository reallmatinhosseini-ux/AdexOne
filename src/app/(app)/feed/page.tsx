"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Heart, MessageCircle, Repeat2, Share2, TrendingUp, TrendingDown, Award,
  Image as ImageIcon, BarChart3, Trophy, Sparkles, Hash, UserPlus, Check, Send,
} from "lucide-react";
import { Card, Button, Avatar, Badge } from "@/components/ui";
import { Verified } from "@/components/shared";
import { Reveal, motion, AnimatePresence } from "@/components/motion";
import { feedPosts as seed, people, getPerson, suggestedTraders, trendingTopics, type FeedPost } from "@/lib/social";
import { currentUser } from "@/lib/mock-data";
import { cn, formatCurrency, formatR } from "@/lib/utils";

function UserLink({ handle, children, className }: { handle: string; children: React.ReactNode; className?: string }) {
  return <Link href={`/u/${handle}`} className={cn("transition hover:underline", className)}>{children}</Link>;
}

function PostCard({ post }: { post: FeedPost }) {
  const p = getPerson(post.handle);
  const [liked, setLiked] = useState(!!post.liked);
  const [likes, setLikes] = useState(post.likes);
  const [showComment, setShowComment] = useState(false);
  if (!p) return null;

  function toggleLike() { setLiked((l) => { setLikes((n) => n + (l ? -1 : 1)); return !l; }); }

  return (
    <article className="border-b border-border px-5 py-4 transition-colors hover:bg-panel-2/40">
      <div className="flex gap-3">
        <UserLink handle={p.handle}><Avatar name={p.name} size={44} /></UserLink>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 text-[13.5px]">
            <UserLink handle={p.handle} className="font-semibold text-text">{p.name}</UserLink>
            {p.verified && <Verified size={13} />}
            <span className="text-muted">@{p.handle} · {post.time}</span>
            <span className="ml-1">{p.flag}</span>
            {post.tag && <span className="ml-auto rounded-full border border-border bg-panel-2 px-2 py-0.5 text-[10.5px] text-muted">{post.tag}</span>}
          </div>

          <p className="mt-1.5 text-[14px] leading-relaxed text-text-2">{post.text}</p>

          {/* trade card */}
          {post.type === "trade" && (
            <div className="mt-3 overflow-hidden rounded-[var(--radius-md)] border border-border bg-panel-2">
              <div className="flex items-center justify-between px-4 py-3">
                <div className="flex items-center gap-2.5">
                  <span className={cn("grid h-9 w-9 place-items-center rounded-lg", post.direction === "long" ? "bg-[var(--positive-soft)] text-[var(--positive)]" : "bg-[var(--negative-soft)] text-[var(--negative)]")}>
                    {post.direction === "long" ? <TrendingUp size={17} /> : <TrendingDown size={17} />}
                  </span>
                  <div>
                    <div className="text-[14px] font-semibold text-text">{post.symbol}</div>
                    <div className="text-[11.5px] text-muted uppercase">{post.direction}</div>
                  </div>
                </div>
                <div className="flex items-center gap-5 text-right">
                  <div><div className="text-[11px] text-muted">R</div><div className={cn("display text-[16px] font-bold", (post.rMultiple ?? 0) >= 0 ? "text-[var(--positive)]" : "text-[var(--negative)]")}>{formatR(post.rMultiple ?? 0)}</div></div>
                  <div><div className="text-[11px] text-muted">P&L</div><div className={cn("display text-[16px] font-bold", (post.pnl ?? 0) >= 0 ? "text-[var(--positive)]" : "text-[var(--negative)]")}>{formatCurrency(post.pnl ?? 0, { sign: true, decimals: 0 })}</div></div>
                </div>
              </div>
              <div className="flex items-center gap-1.5 border-t border-border bg-panel px-4 py-2 text-[11px] text-muted"><Verified size={11} /> Verified from connected account</div>
            </div>
          )}

          {/* achievement card */}
          {(post.type === "achievement" || post.type === "milestone") && (
            <div className="mt-3 flex items-center gap-3 rounded-[var(--radius-md)] border border-border bg-panel-2 px-4 py-3">
              <div className="grid h-10 w-10 place-items-center rounded-xl bg-[var(--warning-soft)]"><Trophy size={19} className="text-[var(--warning)]" /></div>
              <div><div className="text-[11px] text-muted uppercase tracking-wide">{post.type === "achievement" ? "Achievement unlocked" : "Milestone"}</div><div className="text-[14px] font-semibold text-text">{post.achievement ?? post.tag}</div></div>
            </div>
          )}

          {/* actions */}
          <div className="mt-3 flex items-center gap-1 text-muted">
            <button onClick={toggleLike} className={cn("flex items-center gap-1.5 rounded-md px-2 py-1 text-[12.5px] transition hover:bg-panel-3", liked && "text-[var(--negative)]")}>
              <Heart size={15} className={liked ? "fill-[var(--negative)]" : ""} /> {likes.toLocaleString()}
            </button>
            <button onClick={() => setShowComment((s) => !s)} className="flex items-center gap-1.5 rounded-md px-2 py-1 text-[12.5px] transition hover:bg-panel-3 hover:text-text"><MessageCircle size={15} /> {post.comments}</button>
            <button className="flex items-center gap-1.5 rounded-md px-2 py-1 text-[12.5px] transition hover:bg-panel-3 hover:text-text"><Repeat2 size={15} /> {post.shares}</button>
            <button className="ml-auto flex items-center gap-1.5 rounded-md px-2 py-1 text-[12.5px] transition hover:bg-panel-3 hover:text-text"><Share2 size={14} /></button>
          </div>

          <AnimatePresence>
            {showComment && (
              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                <div className="mt-2 flex items-center gap-2">
                  <Avatar name={currentUser.name} size={30} />
                  <input placeholder="Write a comment…" className="h-9 flex-1 rounded-full border border-border bg-panel-2 px-3.5 text-[13px] text-text placeholder:text-faint focus:border-border-strong focus:outline-none" />
                  <Button variant="secondary" size="icon" className="h-9 w-9"><Send size={14} /></Button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </article>
  );
}

function Composer({ onPost }: { onPost: (text: string) => void }) {
  const [text, setText] = useState("");
  return (
    <div className="border-b border-border p-5">
      <div className="flex gap-3">
        <Avatar name={currentUser.name} size={44} />
        <div className="flex-1">
          <textarea value={text} onChange={(e) => setText(e.target.value)} rows={2} placeholder="Share a trade, insight, or win…" className="w-full resize-none bg-transparent text-[15px] text-text placeholder:text-faint focus:outline-none" />
          <div className="mt-2 flex items-center justify-between">
            <div className="flex gap-1 text-muted">
              {[BarChart3, ImageIcon, Award, Hash].map((Icon, i) => (
                <button key={i} className="grid h-8 w-8 place-items-center rounded-md transition hover:bg-panel-3 hover:text-text"><Icon size={16} /></button>
              ))}
            </div>
            <Button variant="primary" size="sm" disabled={!text.trim()} onClick={() => { onPost(text); setText(""); }}>Post</Button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function FeedPage() {
  const [posts, setPosts] = useState<FeedPost[]>(seed);
  const [tab, setTab] = useState<"following" | "foryou">("foryou");
  const [follows, setFollows] = useState<Record<string, boolean>>({});

  function addPost(text: string) {
    setPosts((p) => [{ id: "me" + Date.now(), handle: "ethan_reynolds", time: "now", type: "text", text, likes: 0, comments: 0, shares: 0, tag: "Update" }, ...p]);
  }

  return (
    <div className="mx-auto grid max-w-6xl grid-cols-1 gap-5 lg:grid-cols-[1fr_300px]">
      {/* Feed column */}
      <div>
        <Card className="overflow-hidden p-0">
          <div className="flex border-b border-border">
            {[["For you", "foryou"], ["Following", "following"]].map(([l, v]) => (
              <button key={v} onClick={() => setTab(v as typeof tab)} className={cn("relative flex-1 py-3.5 text-[13.5px] font-medium transition", tab === v ? "text-text" : "text-muted hover:text-text")}>
                {l}
                {tab === v && <motion.span layoutId="feedTab" className="absolute inset-x-[35%] bottom-0 h-0.5 rounded-full bg-text" transition={{ type: "spring", stiffness: 320, damping: 26 }} />}
              </button>
            ))}
          </div>
          <Composer onPost={addPost} />
          <div>
            {posts.map((p) => <PostCard key={p.id} post={p} />)}
          </div>
        </Card>
      </div>

      {/* Right rail */}
      <div className="hidden space-y-4 lg:block">
        <Card className="p-4">
          <div className="text-[14px] font-semibold text-text">Suggested traders</div>
          <div className="mt-3 space-y-3">
            {suggestedTraders.map((h) => {
              const p = people[h];
              const f = follows[h];
              return (
                <div key={h} className="flex items-center gap-2.5">
                  <UserLink handle={h}><Avatar name={p.name} size={36} /></UserLink>
                  <div className="min-w-0 flex-1">
                    <UserLink handle={h} className="flex items-center gap-1 text-[13px] font-semibold text-text">{p.name} {p.verified && <Verified size={10} />}</UserLink>
                    <div className="truncate text-[11px] text-muted">{p.flag} +{p.gain}% · {p.winRate}% win</div>
                  </div>
                  <button onClick={() => setFollows((s) => ({ ...s, [h]: !s[h] }))} className={cn("rounded-full px-3 py-1 text-[12px] font-semibold transition", f ? "border border-border text-muted" : "bg-[var(--primary)] text-[var(--primary-fg)] hover:bg-[var(--primary-hover)]")}>
                    {f ? "Following" : "Follow"}
                  </button>
                </div>
              );
            })}
          </div>
        </Card>

        <Card className="p-4">
          <div className="text-[14px] font-semibold text-text">Trending</div>
          <div className="mt-3 space-y-3">
            {trendingTopics.map((t) => (
              <button key={t.tag} className="block w-full text-left">
                <div className="flex items-center gap-1 text-[13px] font-semibold text-text"><Hash size={13} className="text-muted" />{t.tag}</div>
                <div className="pl-[18px] text-[11.5px] text-muted">{t.posts}</div>
              </button>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
