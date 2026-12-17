"use client";

import { useRef, useState, useEffect } from "react";
import { Sparkles, Send, ArrowRight, FileText, TrendingUp, AlertTriangle, Brain, Zap } from "lucide-react";
import { Card, CardHeader, Button, Badge } from "@/components/ui";
import { Reveal, Stagger, StaggerItem, motion, AnimatePresence } from "@/components/motion";
import { aiInsights, aiReports } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

const SUGGESTED = [
  "What's my biggest recurring mistake?",
  "Which session should I focus on?",
  "Am I over-trading after losses?",
  "How consistent is my risk management?",
];

const ANSWERS: Record<string, string> = {
  default:
    "Based on your last 148 trades, your edge is clearest in the **London session** (2.9 profit factor, 68% win rate). Your single most costly pattern is **revenge trading** — after a loss, your next-trade win rate falls to 38% and your risk rises from 0.9% to 1.6%. If you'd enforced a 30-minute cooldown, I estimate you'd have saved roughly **$3,200 this quarter**. Want me to turn that into a rule?",
};

type Msg = { role: "user" | "ai"; text: string };

const toneIcon = { negative: AlertTriangle, positive: TrendingUp, warning: Zap, info: Brain } as const;
const toneColor = { negative: "var(--negative)", positive: "var(--positive)", warning: "var(--warning)", info: "var(--info)" } as const;

export default function AIPage() {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, typing]);

  function send(text: string) {
    if (!text.trim()) return;
    setMessages((m) => [...m, { role: "user", text }]);
    setInput("");
    setTyping(true);
    setTimeout(() => {
      setTyping(false);
      setMessages((m) => [...m, { role: "ai", text: ANSWERS.default }]);
    }, 1400);
  }

  return (
    <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1.4fr_1fr]">
      {/* Chat */}
      <Card className="flex h-[calc(100vh-130px)] flex-col overflow-hidden">
        <div className="flex items-center gap-3 border-b border-border px-5 py-4">
          <div className="grid h-9 w-9 place-items-center rounded-xl bg-panel-3">
            <Sparkles size={17} className="text-text" />
          </div>
          <div>
            <div className="flex items-center gap-2 text-[15px] font-semibold tracking-tight text-text">
              Adex Intelligence <Badge tone="neutral">Beta</Badge>
            </div>
            <div className="flex items-center gap-1.5 text-[12px] text-muted">
              <span className="live-dot h-1.5 w-1.5 rounded-full bg-[var(--positive)]" /> Trained on your 148 trades
            </div>
          </div>
        </div>

        <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto px-5 py-5">
          {messages.length === 0 && (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.6 }} className="grid h-16 w-16 place-items-center rounded-2xl bg-panel-3">
                <Sparkles size={28} className="text-text" />
              </motion.div>
              <h3 className="mt-4 text-[18px] font-semibold tracking-tight text-text">Ask anything about your trading</h3>
              <p className="mt-1.5 max-w-sm text-[13.5px] text-muted">I analyze your real history — not generic advice. Try one of these:</p>
              <div className="mt-5 grid w-full max-w-md grid-cols-1 gap-2.5 sm:grid-cols-2">
                {SUGGESTED.map((s, i) => (
                  <motion.button
                    key={s}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 + i * 0.08 }}
                    onClick={() => send(s)}
                    className="group flex items-center justify-between gap-2 rounded-[var(--radius-md)] border border-border bg-panel-2 px-3.5 py-3 text-left text-[13px] text-text-2 transition hover:border-border-strong hover:text-text"
                  >
                    {s}
                    <ArrowRight size={14} className="shrink-0 text-faint transition group-hover:translate-x-0.5 group-hover:text-text" />
                  </motion.button>
                ))}
              </div>
            </div>
          )}

          <AnimatePresence initial={false}>
            {messages.map((m, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                className={cn("flex gap-3", m.role === "user" && "flex-row-reverse")}
              >
                {m.role === "ai" && <div className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-panel-3"><Sparkles size={15} className="text-text" /></div>}
                <div
                  className={cn(
                    "max-w-[80%] rounded-2xl px-4 py-2.5 text-[13.5px] leading-relaxed",
                    m.role === "user" ? "bg-[var(--primary)] text-[var(--primary-fg)]" : "border border-border bg-panel-2 text-text-2"
                  )}
                  dangerouslySetInnerHTML={{ __html: m.text.replace(/\*\*(.+?)\*\*/g, '<strong class="text-text font-semibold">$1</strong>') }}
                />
              </motion.div>
            ))}
          </AnimatePresence>

          {typing && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-3">
              <div className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-panel-3"><Sparkles size={15} className="text-text" /></div>
              <div className="flex items-center gap-1 rounded-2xl border border-border bg-panel-2 px-4 py-3">
                {[0, 1, 2].map((i) => (
                  <motion.span key={i} animate={{ opacity: [0.3, 1, 0.3] }} transition={{ duration: 1, repeat: Infinity, delay: i * 0.2 }} className="h-1.5 w-1.5 rounded-full bg-muted" />
                ))}
              </div>
            </motion.div>
          )}
        </div>

        <div className="border-t border-border p-4">
          <div className="flex items-center gap-2 rounded-[var(--radius-md)] border border-border bg-panel-2 px-3 focus-within:border-border-strong">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && send(input)}
              placeholder="Ask about your performance…"
              className="h-11 flex-1 bg-transparent text-[14px] text-text placeholder:text-faint focus:outline-none"
            />
            <Button variant="primary" size="icon" onClick={() => send(input)} className="h-8 w-8"><Send size={15} /></Button>
          </div>
        </div>
      </Card>

      {/* Right: insights + reports */}
      <div className="space-y-5">
        <Reveal>
          <Card className="p-5">
            <CardHeader title="Behavioral insights" subtitle="Detected from your history" className="px-0 pt-0" />
            <Stagger className="space-y-2.5">
              {aiInsights.map((ins) => {
                const Icon = toneIcon[ins.tone as keyof typeof toneIcon] ?? Brain;
                return (
                  <StaggerItem key={ins.id}>
                    <div className="rounded-[var(--radius-md)] border border-border bg-panel-2 p-3.5 transition hover:border-border-strong">
                      <div className="flex items-start gap-3">
                        <div className="grid h-8 w-8 shrink-0 place-items-center rounded-lg" style={{ background: "color-mix(in srgb, " + toneColor[ins.tone as keyof typeof toneColor] + " 14%, transparent)" }}>
                          <Icon size={15} style={{ color: toneColor[ins.tone as keyof typeof toneColor] }} />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <div className="text-[13.5px] font-semibold text-text">{ins.title}</div>
                            <span className="shrink-0 text-[11px] font-medium text-muted">{ins.impact}</span>
                          </div>
                          <p className="mt-1 text-[12.5px] leading-snug text-muted">{ins.body}</p>
                          <button className="mt-2 flex items-center gap-1 text-[12px] font-medium text-text hover:gap-1.5 transition-all">{ins.action} <ArrowRight size={12} /></button>
                        </div>
                      </div>
                    </div>
                  </StaggerItem>
                );
              })}
            </Stagger>
          </Card>
        </Reveal>

        <Reveal delay={0.1}>
          <Card className="p-5">
            <CardHeader title="AI reports" subtitle="Weekly & monthly reviews" className="px-0 pt-0" action={<Button variant="secondary" size="sm" className="gap-1.5"><Sparkles size={13} /> Generate</Button>} />
            <div className="space-y-2.5">
              {aiReports.map((r) => (
                <div key={r.id} className="flex items-center gap-3 rounded-[var(--radius-md)] border border-border bg-panel-2 p-3 transition hover:border-border-strong cursor-pointer">
                  <div className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-panel-3"><FileText size={17} className="text-text" /></div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[13px] font-semibold text-text">{r.title}</div>
                    <div className="text-[11.5px] text-muted">{r.date} · {r.trades} trades</div>
                  </div>
                  <div className="text-right">
                    <div className={cn("tabular text-[13px] font-semibold", r.pnl >= 0 ? "text-[var(--positive)]" : "text-[var(--negative)]")}>{r.pnl >= 0 ? "+" : "-"}${Math.abs(r.pnl).toLocaleString()}</div>
                    <div className="text-[11px] font-bold text-text">{r.grade}</div>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </Reveal>
      </div>
    </div>
  );
}
