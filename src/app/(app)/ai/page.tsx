import Link from "next/link";
import { Sparkles, AlertTriangle, TrendingUp, Zap, Brain, ArrowRight, NotebookPen } from "lucide-react";
import { Card, CardHeader, Badge } from "@/components/ui";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { generateInsights } from "@/lib/ai-insights";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

const toneIcon = { negative: AlertTriangle, positive: TrendingUp, warning: Zap, info: Brain } as const;
const toneColor = { negative: "var(--negative)", positive: "var(--positive)", warning: "var(--warning)", info: "var(--info)" } as const;

export default async function AIPage() {
  const user = await requireUser();
  const trades = await prisma.trade.findMany({
    where: { userId: user.id, status: { not: "OPEN" } },
    orderBy: { closedAt: "asc" },
  });
  const insights = generateInsights(trades);

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div className="flex items-start gap-3">
        <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-panel-3"><Sparkles size={18} className="text-text" /></div>
        <div>
          <h1 className="text-[22px] font-semibold tracking-tight text-text">AI Intelligence</h1>
          <p className="mt-1 text-[13px] text-muted">
            Insights are generated from <span className="font-semibold text-text">your {trades.length} closed trades</span> — grounded in real patterns, never generic advice.
          </p>
        </div>
      </div>

      {trades.length === 0 ? (
        <Card className="p-12 text-center">
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-panel-3"><NotebookPen size={22} className="text-text" /></div>
          <h2 className="mt-5 text-[18px] font-semibold text-text">AI has nothing to analyze yet</h2>
          <p className="mx-auto mt-1.5 max-w-sm text-[13px] text-muted">
            Log 5+ closed trades and AI will start detecting your real behavioral patterns, session edges, and risk-sizing drift.
          </p>
          <Link href="/journal" className="mt-6 inline-flex items-center gap-1.5 rounded-full bg-[var(--primary)] px-4 py-2 text-[13px] font-medium text-[var(--primary-fg)] hover:bg-[var(--primary-hover)]">
            Open Journal →
          </Link>
        </Card>
      ) : (
        <div className="space-y-3">
          {insights.map((ins) => {
            const Icon = toneIcon[ins.tone];
            const color = toneColor[ins.tone];
            return (
              <Card key={ins.id} className="p-5">
                <div className="flex items-start gap-3.5">
                  <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg" style={{ background: `color-mix(in srgb, ${color} 14%, transparent)` }}>
                    <Icon size={16} style={{ color }} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-3">
                      <div className="text-[14.5px] font-semibold text-text">{ins.title}</div>
                      {ins.impact && <span className="shrink-0 text-[11px] font-medium text-muted">{ins.impact}</span>}
                    </div>
                    <p className="mt-1.5 text-[13px] leading-relaxed text-text-2">{ins.body}</p>
                    {ins.action && (
                      <button className="mt-3 flex items-center gap-1 text-[12.5px] font-medium text-text hover:gap-1.5 transition-all">
                        {ins.action} <ArrowRight size={12} />
                      </button>
                    )}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
