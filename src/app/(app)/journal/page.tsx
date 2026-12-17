"use client";

import { useMemo, useState } from "react";
import {
  Search,
  SlidersHorizontal,
  TrendingUp,
  TrendingDown,
  LayoutGrid,
  Table2,
  X,
  Star,
  Image as ImageIcon,
  CalendarDays,
  ArrowUpDown,
} from "lucide-react";
import { Card, Badge, Button, Segmented, Input } from "@/components/ui";
import { Drawer } from "@/components/ui/modal";
import { SectionTitle, EmptyState } from "@/components/shared";
import { trades, type Trade, computeStats } from "@/lib/mock-data";
import { formatCurrency, formatR, cn } from "@/lib/utils";

const ASSET = ["All", "Forex", "Crypto", "Indices", "Stocks", "Commodities"];
const OUTCOME = ["All", "Wins", "Losses", "Breakeven"];

export default function JournalPage() {
  const [q, setQ] = useState("");
  const [asset, setAsset] = useState("All");
  const [outcome, setOutcome] = useState("All");
  const [dir, setDir] = useState<"all" | "long" | "short">("all");
  const [view, setView] = useState<"table" | "cards">("table");
  const [active, setActive] = useState<Trade | null>(null);
  const [sortDesc, setSortDesc] = useState(true);

  const filtered = useMemo(() => {
    let list = trades.filter((t) => {
      if (asset !== "All" && t.assetClass !== asset) return false;
      if (outcome === "Wins" && t.status !== "win") return false;
      if (outcome === "Losses" && t.status !== "loss") return false;
      if (outcome === "Breakeven" && t.status !== "breakeven") return false;
      if (dir !== "all" && t.direction !== dir) return false;
      if (q && !(`${t.symbol} ${t.strategy} ${t.setup} ${t.tags.join(" ")}`.toLowerCase().includes(q.toLowerCase()))) return false;
      return true;
    });
    list = [...list].sort((a, b) => (sortDesc ? +new Date(b.closedAt) - +new Date(a.closedAt) : +new Date(a.closedAt) - +new Date(b.closedAt)));
    return list;
  }, [q, asset, outcome, dir, sortDesc]);

  const s = computeStats(filtered.length ? filtered : trades);

  return (
    <div className="space-y-5">
      {/* Summary strip */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {[
          { l: "Trades", v: filtered.length.toString() },
          { l: "Win rate", v: `${s.winRate.toFixed(1)}%` },
          { l: "Net P&L", v: formatCurrency(s.netPnl), tone: s.netPnl >= 0 ? "pos" : "neg" },
          { l: "Avg R", v: formatR(s.avgR) },
        ].map((x) => (
          <Card key={x.l} className="px-4 py-3">
            <div className="text-[11.5px] text-muted">{x.l}</div>
            <div className={cn("display mt-1 text-[20px] font-bold tabular", x.tone === "pos" && "text-[var(--positive)]", x.tone === "neg" && "text-[var(--negative)]", !x.tone && "text-text")}>{x.v}</div>
          </Card>
        ))}
      </div>

      {/* Filter bar */}
      <Card className="p-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative min-w-[200px] flex-1">
            <Search size={15} className="absolute top-1/2 left-3 -translate-y-1/2 text-faint" />
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search symbol, strategy, tag…" className="h-9 pl-9" />
          </div>
          <select value={asset} onChange={(e) => setAsset(e.target.value)} className="h-9 rounded-[var(--radius-md)] border border-border bg-panel-2 px-3 text-[13px] text-text focus:outline-none">
            {ASSET.map((a) => <option key={a}>{a}</option>)}
          </select>
          <select value={outcome} onChange={(e) => setOutcome(e.target.value)} className="h-9 rounded-[var(--radius-md)] border border-border bg-panel-2 px-3 text-[13px] text-text focus:outline-none">
            {OUTCOME.map((a) => <option key={a}>{a}</option>)}
          </select>
          <Segmented options={[{ label: "All", value: "all" }, { label: "Long", value: "long" }, { label: "Short", value: "short" }]} value={dir} onChange={setDir} size="sm" />
          <button onClick={() => setSortDesc((s) => !s)} className="flex h-9 items-center gap-1.5 rounded-[var(--radius-md)] border border-border bg-panel-2 px-3 text-[13px] text-muted hover:text-text">
            <ArrowUpDown size={14} /> Date
          </button>
          <div className="ml-auto">
            <Segmented
              options={[{ label: "⊞", value: "cards" }, { label: "≣", value: "table" }]}
              value={view}
              onChange={setView}
              size="sm"
            />
          </div>
        </div>
      </Card>

      {/* Content */}
      {filtered.length === 0 ? (
        <EmptyState icon={<Search size={20} />} title="No trades match your filters" body="Try clearing a filter or adjusting your search." action={<Button variant="secondary" onClick={() => { setQ(""); setAsset("All"); setOutcome("All"); setDir("all"); }}>Clear filters</Button>} />
      ) : view === "table" ? (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-[13px]">
              <thead>
                <tr className="border-b border-border text-[11px] uppercase tracking-wide text-faint">
                  <th className="px-5 py-3 text-left font-medium">Symbol</th>
                  <th className="px-3 py-3 text-left font-medium">Dir</th>
                  <th className="px-3 py-3 text-left font-medium">Strategy</th>
                  <th className="px-3 py-3 text-right font-medium">Entry → Exit</th>
                  <th className="px-3 py-3 text-right font-medium">Risk</th>
                  <th className="px-3 py-3 text-right font-medium">R</th>
                  <th className="px-3 py-3 text-right font-medium">P&L</th>
                  <th className="px-3 py-3 text-center font-medium">Grade</th>
                  <th className="px-5 py-3 text-right font-medium">Date</th>
                </tr>
              </thead>
              <tbody>
                {filtered.slice(0, 40).map((t) => (
                  <tr key={t.id} onClick={() => setActive(t)} className="cursor-pointer border-b border-border last:border-0 transition hover:bg-panel-2">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-2.5">
                        <span className="font-semibold text-text">{t.symbol}</span>
                        {t.hasChart && <ImageIcon size={12.5} className="text-faint" />}
                      </div>
                      <div className="text-[11px] text-faint">{t.setup}</div>
                    </td>
                    <td className="px-3 py-3">
                      <span className={cn("inline-flex h-6 w-6 items-center justify-center rounded-md", t.direction === "long" ? "bg-[var(--positive-soft)] text-[var(--positive)]" : "bg-[var(--negative-soft)] text-[var(--negative)]")}>
                        {t.direction === "long" ? <TrendingUp size={13} /> : <TrendingDown size={13} />}
                      </span>
                    </td>
                    <td className="px-3 py-3 text-muted">{t.strategy}</td>
                    <td className="tabular px-3 py-3 text-right text-text-2">{t.entry} → {t.exit}</td>
                    <td className="tabular px-3 py-3 text-right text-muted">{t.riskPct}%</td>
                    <td className={cn("tabular px-3 py-3 text-right font-semibold", t.rMultiple >= 0 ? "text-[var(--positive)]" : "text-[var(--negative)]")}>{formatR(t.rMultiple)}</td>
                    <td className={cn("tabular px-3 py-3 text-right font-semibold", t.pnl >= 0 ? "text-[var(--positive)]" : "text-[var(--negative)]")}>{formatCurrency(t.pnl, { sign: true })}</td>
                    <td className="px-3 py-3 text-center">
                      <div className="flex justify-center gap-0.5">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star key={i} size={11} className={i < t.rating ? "fill-text text-text" : "text-border-strong"} />
                        ))}
                      </div>
                    </td>
                    <td className="px-5 py-3 text-right text-[12px] text-muted">{new Date(t.closedAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.slice(0, 24).map((t) => (
            <button key={t.id} onClick={() => setActive(t)} className="text-left">
              <Card className="p-4 transition hover:border-border-strong">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className={cn("grid h-8 w-8 place-items-center rounded-lg", t.direction === "long" ? "bg-[var(--positive-soft)] text-[var(--positive)]" : "bg-[var(--negative-soft)] text-[var(--negative)]")}>
                      {t.direction === "long" ? <TrendingUp size={15} /> : <TrendingDown size={15} />}
                    </span>
                    <div>
                      <div className="text-[14px] font-semibold text-text">{t.symbol}</div>
                      <div className="text-[11px] text-faint">{t.setup}</div>
                    </div>
                  </div>
                  <span className={cn("tabular text-[15px] font-bold", t.pnl >= 0 ? "text-[var(--positive)]" : "text-[var(--negative)]")}>{formatR(t.rMultiple)}</span>
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-border pt-3 text-[12px]">
                  <span className="text-muted">{t.strategy}</span>
                  <span className={cn("tabular font-semibold", t.pnl >= 0 ? "text-[var(--positive)]" : "text-[var(--negative)]")}>{formatCurrency(t.pnl, { sign: true })}</span>
                </div>
              </Card>
            </button>
          ))}
        </div>
      )}

      <TradeDetail trade={active} onClose={() => setActive(null)} />
    </div>
  );
}

function TradeDetail({ trade, onClose }: { trade: Trade | null; onClose: () => void }) {
  return (
    <Drawer open={!!trade} onClose={onClose} width={480}>
      {trade && (
        <>
          <div className="flex items-start justify-between border-b border-border px-5 py-4">
            <div className="flex items-center gap-3">
              <span className={cn("grid h-11 w-11 place-items-center rounded-xl", trade.direction === "long" ? "bg-[var(--positive-soft)] text-[var(--positive)]" : "bg-[var(--negative-soft)] text-[var(--negative)]")}>
                {trade.direction === "long" ? <TrendingUp size={20} /> : <TrendingDown size={20} />}
              </span>
              <div>
                <div className="flex items-center gap-2 text-[17px] font-semibold tracking-tight text-text">{trade.symbol} <Badge tone="neutral">{trade.direction.toUpperCase()}</Badge></div>
                <div className="text-[12px] text-muted">{trade.strategy} · {trade.setup}</div>
              </div>
            </div>
            <button onClick={onClose} className="grid h-8 w-8 place-items-center rounded-md text-faint hover:bg-panel-3 hover:text-text"><X size={17} /></button>
          </div>

          <div className="flex-1 overflow-y-auto px-5 py-5">
            {/* P&L hero */}
            <div className="rounded-[var(--radius-lg)] border border-border bg-panel-2 p-4">
              <div className="flex items-end justify-between">
                <div>
                  <div className="text-[12px] text-muted">Net P&L</div>
                  <div className={cn("display text-[28px] font-bold tabular", trade.pnl >= 0 ? "text-[var(--positive)]" : "text-[var(--negative)]")}>{formatCurrency(trade.pnl, { sign: true })}</div>
                </div>
                <div className="text-right">
                  <div className="text-[12px] text-muted">R-multiple</div>
                  <div className={cn("display text-[22px] font-bold tabular", trade.rMultiple >= 0 ? "text-[var(--positive)]" : "text-[var(--negative)]")}>{formatR(trade.rMultiple)}</div>
                </div>
              </div>
            </div>

            {/* Chart placeholder */}
            <div className="mt-4 grid aspect-[16/9] place-items-center rounded-[var(--radius-lg)] border border-dashed border-border bg-panel-2 text-faint">
              <div className="flex flex-col items-center gap-1.5">
                <ImageIcon size={22} />
                <span className="text-[12px]">{trade.hasChart ? "Chart annotation attached" : "No chart attached"}</span>
              </div>
            </div>

            {/* Levels grid */}
            <div className="mt-4 grid grid-cols-2 gap-2.5">
              {[
                ["Entry", trade.entry], ["Exit", trade.exit],
                ["Stop loss", trade.stopLoss], ["Take profit", trade.takeProfit],
                ["Size", `${trade.size} lots`], ["Risk", `${trade.riskPct}%`],
                ["Session", trade.session], ["Account", trade.account],
              ].map(([k, v]) => (
                <div key={k as string} className="rounded-[var(--radius-md)] border border-border bg-panel-2 px-3 py-2">
                  <div className="text-[11px] text-muted">{k}</div>
                  <div className="tabular text-[13.5px] font-semibold text-text">{v}</div>
                </div>
              ))}
            </div>

            {/* Tags & emotion */}
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <Badge tone="neutral">{trade.emotion}</Badge>
              {trade.tags.map((t) => <Badge key={t} tone="neutral">{t}</Badge>)}
            </div>

            {/* Note */}
            <div className="mt-4">
              <div className="mb-1.5 text-[12px] font-medium text-muted">Trade review</div>
              <p className="rounded-[var(--radius-md)] border border-border bg-panel-2 p-3 text-[13px] leading-relaxed text-text-2">{trade.note}</p>
            </div>

            {/* Execution grade */}
            <div className="mt-4 flex items-center justify-between rounded-[var(--radius-md)] border border-border bg-panel-2 px-3 py-2.5">
              <span className="text-[12.5px] font-medium text-muted">Execution grade</span>
              <div className="flex gap-0.5">
                {Array.from({ length: 5 }).map((_, i) => <Star key={i} size={14} className={i < trade.rating ? "fill-text text-text" : "text-border-strong"} />)}
              </div>
            </div>
          </div>

          <div className="flex gap-2.5 border-t border-border px-5 py-4">
            <Button variant="secondary" className="flex-1">Edit trade</Button>
            <Button variant="primary" className="flex-1 gap-1.5">Request AI review</Button>
          </div>
        </>
      )}
    </Drawer>
  );
}
