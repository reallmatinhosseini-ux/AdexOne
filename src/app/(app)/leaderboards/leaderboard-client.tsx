"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Trophy, MapPin } from "lucide-react";
import { Card, Avatar, Segmented } from "@/components/ui";
import { VerifiedBadge } from "@/components/verified-badge";
import { formatCurrency, formatPercent, cn } from "@/lib/utils";
import type { LbRow } from "./page";

const FILTERS: Array<{ label: string; value: "all" | "verified" | "unverified" }> = [
  { label: "All", value: "all" },
  { label: "Verified", value: "verified" },
  { label: "Unverified", value: "unverified" },
];

export function LeaderboardClient({ rows }: { rows: LbRow[] }) {
  const [filter, setFilter] = useState<"all" | "verified" | "unverified">("all");

  const filtered = useMemo(() => {
    if (filter === "verified") return rows.filter((r) => r.verified);
    if (filter === "unverified") return rows.filter((r) => !r.verified);
    return rows;
  }, [rows, filter]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <Segmented options={FILTERS} value={filter} onChange={setFilter} />
        <span className="text-[12px] text-muted">{filtered.length} trader{filtered.length === 1 ? "" : "s"}</span>
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-[13px]">
            <thead>
              <tr className="border-b border-border text-[11px] uppercase tracking-wide text-faint">
                <th className="px-5 py-3 text-left font-medium">#</th>
                <th className="px-3 py-3 text-left font-medium">Trader</th>
                <th className="px-3 py-3 text-right font-medium">Net P&L</th>
                <th className="px-3 py-3 text-right font-medium">Win rate</th>
                <th className="px-3 py-3 text-right font-medium">Trades</th>
                <th className="px-3 py-3 text-right font-medium">PF</th>
                <th className="px-5 py-3 text-right font-medium">Avg R</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((r, i) => (
                <tr key={r.id} className="border-b border-border transition hover:bg-panel-2 last:border-0">
                  <td className="px-5 py-3">
                    <span className={cn(
                      "inline-flex h-6 w-6 items-center justify-center rounded-md text-[11px] font-bold",
                      i === 0 ? "bg-[var(--warning)] text-black" :
                      i === 1 ? "bg-panel-3 text-text" :
                      i === 2 ? "bg-panel-3 text-text" :
                      "text-muted"
                    )}>{i + 1}</span>
                  </td>
                  <td className="px-3 py-3">
                    <Link href={`/u/${r.handle}`} className="flex items-center gap-3 hover:underline">
                      <Avatar name={r.name} size={32} />
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="truncate font-semibold text-text">{r.name}</span>
                          <VerifiedBadge verified={r.verified} />
                        </div>
                        <div className="truncate text-[11.5px] text-muted">
                          @{r.handle}{r.country ? ` · ${r.country}` : ""}
                        </div>
                      </div>
                    </Link>
                  </td>
                  <td className={cn("tabular px-3 py-3 text-right font-semibold", r.totalPnl >= 0 ? "text-[var(--positive)]" : "text-[var(--negative)]")}>
                    {formatCurrency(r.totalPnl, { sign: true })}
                  </td>
                  <td className="tabular px-3 py-3 text-right text-text-2">{formatPercent(r.winRate / 100)}</td>
                  <td className="tabular px-3 py-3 text-right text-muted">{r.totalTrades}</td>
                  <td className="tabular px-3 py-3 text-right text-text-2">{r.profitFactor === Infinity ? "∞" : r.profitFactor.toFixed(2)}</td>
                  <td className="tabular px-5 py-3 text-right text-text-2">{r.avgR.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {filter === "unverified" && filtered.length > 0 && (
        <p className="text-center text-[12px] text-muted">
          Unverified results are self-reported manual entries. Encourage traders to connect MT5 for verification.
        </p>
      )}
    </div>
  );
}
