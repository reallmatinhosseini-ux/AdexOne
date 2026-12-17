"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Search, PenSquare, Send, MoreHorizontal, Ban, Flag, Check, ArrowLeft, Phone, Video, Info,
} from "lucide-react";
import { Card, Avatar, Button, Badge } from "@/components/ui";
import { Verified } from "@/components/shared";
import { motion, AnimatePresence } from "@/components/motion";
import { conversations as seed, getPerson, type Conversation } from "@/lib/social";
import { cn } from "@/lib/utils";

export default function InboxPage() {
  const [convos, setConvos] = useState<Conversation[]>(seed);
  const [activeId, setActiveId] = useState<string>(seed[0].id);
  const [tab, setTab] = useState<"all" | "requests">("all");
  const [draft, setDraft] = useState("");
  const [menu, setMenu] = useState(false);

  const list = convos.filter((c) => (tab === "requests" ? c.request : !c.request));
  const active = convos.find((c) => c.id === activeId);
  const activeP = active ? getPerson(active.handle) : undefined;

  function send() {
    if (!draft.trim() || !active) return;
    setConvos((cs) => cs.map((c) => (c.id === active.id ? { ...c, messages: [...c.messages, { from: "me", text: draft, time: "now" }], time: "now" } : c)));
    setDraft("");
  }
  function accept(id: string) { setConvos((cs) => cs.map((c) => (c.id === id ? { ...c, request: false } : c))); setTab("all"); }

  return (
    <Card className="flex h-[calc(100vh-130px)] overflow-hidden p-0">
      {/* Conversation list */}
      <div className={cn("flex w-full flex-col border-r border-border md:w-[320px]", active && "hidden md:flex")}>
        <div className="flex items-center justify-between border-b border-border px-4 py-3.5">
          <h1 className="text-[16px] font-semibold tracking-tight text-text">Messages</h1>
          <button className="grid h-8 w-8 place-items-center rounded-md text-muted transition hover:bg-panel-3 hover:text-text"><PenSquare size={16} /></button>
        </div>
        <div className="px-3 pt-3">
          <div className="relative">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-faint" />
            <input placeholder="Search messages" className="h-9 w-full rounded-[var(--radius-md)] border border-border bg-panel-2 pl-9 pr-3 text-[13px] text-text placeholder:text-faint focus:border-border-strong focus:outline-none" />
          </div>
          <div className="mt-3 flex gap-1.5">
            {[["Primary", "all"], ["Requests", "requests"]].map(([l, v]) => (
              <button key={v} onClick={() => setTab(v as typeof tab)} className={cn("rounded-full px-3 py-1 text-[12.5px] font-medium transition", tab === v ? "bg-panel-3 text-text" : "text-muted hover:text-text")}>
                {l}{v === "requests" && convos.some((c) => c.request) && <span className="ml-1 rounded-full bg-[var(--negative)] px-1.5 text-[10px] font-bold text-white">{convos.filter((c) => c.request).length}</span>}
              </button>
            ))}
          </div>
        </div>
        <div className="mt-2 flex-1 overflow-y-auto">
          {list.map((c) => {
            const p = getPerson(c.handle);
            const last = c.messages[c.messages.length - 1];
            if (!p) return null;
            return (
              <button key={c.id} onClick={() => setActiveId(c.id)} className={cn("flex w-full items-center gap-3 px-4 py-3 text-left transition hover:bg-panel-2", activeId === c.id && "bg-panel-2")}>
                <div className="relative"><Avatar name={p.name} size={44} />{c.unread > 0 && <span className="absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full border-2 border-panel bg-[var(--positive)]" />}</div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1 text-[13.5px]"><span className={cn("truncate font-semibold", c.unread ? "text-text" : "text-text-2")}>{p.name}</span>{p.verified && <Verified size={11} />}<span className="ml-auto shrink-0 text-[11px] text-faint">{c.time}</span></div>
                  <div className={cn("truncate text-[12.5px]", c.unread ? "text-text-2" : "text-muted")}>{last.from === "me" ? "You: " : ""}{last.text}</div>
                </div>
              </button>
            );
          })}
          {list.length === 0 && <div className="px-4 py-12 text-center text-[13px] text-muted">No {tab === "requests" ? "requests" : "messages"} yet.</div>}
        </div>
      </div>

      {/* Chat */}
      {active && activeP ? (
        <div className="flex flex-1 flex-col">
          <div className="flex items-center justify-between border-b border-border px-4 py-2.5">
            <div className="flex items-center gap-3">
              <button onClick={() => setActiveId("")} className="grid h-8 w-8 place-items-center rounded-md text-muted md:hidden"><ArrowLeft size={16} /></button>
              <Link href={`/u/${activeP.handle}`}><Avatar name={activeP.name} size={38} /></Link>
              <div>
                <Link href={`/u/${activeP.handle}`} className="flex items-center gap-1 text-[14px] font-semibold text-text hover:underline">{activeP.name} {activeP.verified && <Verified size={12} />}</Link>
                <div className="text-[11.5px] text-muted">{activeP.flag} {activeP.country} · Active now</div>
              </div>
            </div>
            <div className="relative flex items-center gap-1 text-muted">
              <button className="grid h-9 w-9 place-items-center rounded-md transition hover:bg-panel-3 hover:text-text"><Phone size={16} /></button>
              <button className="grid h-9 w-9 place-items-center rounded-md transition hover:bg-panel-3 hover:text-text"><Video size={16} /></button>
              <button onClick={() => setMenu((m) => !m)} className="grid h-9 w-9 place-items-center rounded-md transition hover:bg-panel-3 hover:text-text"><MoreHorizontal size={18} /></button>
              <AnimatePresence>
                {menu && (
                  <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} className="absolute right-0 top-11 z-10 w-44 rounded-[var(--radius-md)] border border-border bg-elevated p-1 shadow-[var(--shadow-lg)]">
                    <Link href={`/u/${activeP.handle}`} className="flex items-center gap-2 rounded-md px-3 py-2 text-[13px] text-text-2 hover:bg-panel-3"><Info size={14} /> View profile</Link>
                    <button className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-[13px] text-text-2 hover:bg-panel-3"><Ban size={14} /> Block user</button>
                    <button className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-[13px] text-[var(--negative)] hover:bg-panel-3"><Flag size={14} /> Report</button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {active.request && (
            <div className="flex items-center justify-between gap-3 border-b border-border bg-panel-2 px-4 py-3">
              <span className="text-[12.5px] text-muted">{activeP.name} wants to send you a message.</span>
              <div className="flex gap-2"><Button variant="secondary" size="sm">Block</Button><Button variant="primary" size="sm" onClick={() => accept(active.id)}>Accept</Button></div>
            </div>
          )}

          <div className="flex flex-1 flex-col justify-end gap-2.5 overflow-y-auto p-5">
            {active.messages.map((m, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className={cn("flex", m.from === "me" && "justify-end")}>
                <div className={cn("max-w-[72%] rounded-2xl px-3.5 py-2 text-[13.5px] leading-snug", m.from === "me" ? "rounded-br-sm bg-[var(--primary)] text-[var(--primary-fg)]" : "rounded-bl-sm border border-border bg-panel-2 text-text-2")}>
                  {m.text}
                  <div className={cn("mt-1 text-[10px]", m.from === "me" ? "text-[var(--primary-fg)]/60" : "text-faint")}>{m.time}</div>
                </div>
              </motion.div>
            ))}
          </div>

          <div className="border-t border-border p-3">
            <div className="flex items-center gap-2 rounded-full border border-border bg-panel-2 px-3 focus-within:border-border-strong">
              <input value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send()} placeholder="Message…" className="h-10 flex-1 bg-transparent text-[14px] text-text placeholder:text-faint focus:outline-none" />
              <Button variant="primary" size="icon" className="h-8 w-8" onClick={send}><Send size={14} /></Button>
            </div>
          </div>
        </div>
      ) : (
        <div className="hidden flex-1 flex-col items-center justify-center text-center md:flex">
          <div className="grid h-14 w-14 place-items-center rounded-2xl bg-panel-3"><Send size={24} className="text-muted" /></div>
          <h3 className="mt-4 text-[16px] font-semibold text-text">Your messages</h3>
          <p className="mt-1 text-[13px] text-muted">Select a conversation to start chatting.</p>
        </div>
      )}
    </Card>
  );
}
