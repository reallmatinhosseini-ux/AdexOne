import Link from "next/link";
import { Wallet, ShieldCheck, Plus, RefreshCw, Eye, EyeOff, CheckCircle2, AlertCircle, Zap, ArrowRight } from "lucide-react";
import { Card } from "@/components/ui";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { formatCurrency, formatPercent, cn } from "@/lib/utils";
import { ConnectAccountDialog } from "./connect-dialog";
import { Mt5ImportCard } from "./mt5-import-card";
import { syncAccount, updateAccountVisibility, disconnectAccount } from "@/app/actions/accounts";

export const dynamic = "force-dynamic";

const statusMeta: Record<string, { label: string; color: string; icon: typeof CheckCircle2 }> = {
  SYNCED: { label: "Synced", color: "var(--positive)", icon: CheckCircle2 },
  SYNCING: { label: "Syncing", color: "var(--info)", icon: RefreshCw },
  ERROR: { label: "Error", color: "var(--negative)", icon: AlertCircle },
  DISCONNECTED: { label: "Not connected", color: "var(--muted)", icon: AlertCircle },
};

const platformLabel: Record<string, string> = {
  MT4: "MetaTrader 4", MT5: "MetaTrader 5", CTRADER: "cTrader", BINANCE: "Binance", MANUAL: "Manual",
};

export default async function AccountsPage() {
  const user = await requireUser();
  let accounts: Array<Awaited<ReturnType<typeof prisma.tradingAccount.findMany>>[number] & { _count: { trades: number } }> = [];
  try {
    accounts = await prisma.tradingAccount.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "asc" },
      include: { _count: { select: { trades: true } } },
    }) as never;
  } catch { accounts = []; }

  const totalBalance = accounts.reduce((s, a) => s + a.balance, 0);
  const totalEquity = accounts.reduce((s, a) => s + a.equity, 0);
  const verified = accounts.filter((a) => a.verified).length;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-[22px] font-semibold tracking-tight text-text">Accounts</h1>
          <p className="mt-1 text-[13px] text-muted">Connect your broker to auto-sync trades, balance, and equity.</p>
        </div>
        <ConnectAccountDialog />
      </div>

      {/* Prominent MT5 connector — where the EA file + setup guide live */}
      <Link href="/accounts/mt5">
        <Card className="relative flex flex-wrap items-center gap-4 overflow-hidden border-[var(--accent)]/40 bg-gradient-to-br from-[var(--accent-soft)] to-transparent p-5 transition hover:border-[var(--accent)]">
          <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[var(--accent)] text-[var(--accent-fg)]"><Zap size={20} /></div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 text-[14px] font-semibold text-text">Connect MetaTrader 5 <span className="rounded-full bg-[var(--positive-soft)] px-2 py-0.5 text-[10px] font-semibold text-[var(--positive)]">FREE · VERIFIED</span></div>
            <div className="mt-0.5 text-[12.5px] text-muted">Download the connector, follow the step-by-step guide, auto-sync your trades. No password needed.</div>
          </div>
          <span className="flex items-center gap-1.5 rounded-full bg-[var(--primary)] px-4 py-2 text-[13px] font-medium text-[var(--primary-fg)]">Open connector <ArrowRight size={14} /></span>
        </Card>
      </Link>

      {accounts.length > 0 && (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <Card className="p-[18px]"><div className="text-[12px] text-muted">Total balance</div><div className="display mt-2 text-[22px] font-bold text-text">{formatCurrency(totalBalance, { decimals: 0 })}</div></Card>
          <Card className="p-[18px]"><div className="text-[12px] text-muted">Total equity</div><div className="display mt-2 text-[22px] font-bold text-text">{formatCurrency(totalEquity, { decimals: 0 })}</div></Card>
          <Card className="p-[18px]"><div className="text-[12px] text-muted">Connected</div><div className="display mt-2 text-[22px] font-bold text-text">{accounts.length}</div></Card>
          <Card className="p-[18px]"><div className="text-[12px] text-muted">Verified</div><div className="display mt-2 text-[22px] font-bold text-text">{verified}</div></Card>
        </div>
      )}

      {accounts.length === 0 ? (
        <Card className="p-12 text-center">
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-panel-3"><Wallet size={22} className="text-text" /></div>
          <h2 className="mt-5 text-[18px] font-semibold text-text">No accounts connected yet</h2>
          <p className="mx-auto mt-1.5 max-w-sm text-[13px] text-muted">
            Connect a broker to auto-sync your trades and track verified performance.
          </p>
          <div className="mt-6"><ConnectAccountDialog /></div>
        </Card>
      ) : null}

      {/* Always-available MT5 statement import — works without API credentials */}
      <Mt5ImportCard accounts={accounts.filter((a) => a.platform === "MT5").map((a) => ({ id: a.id, login: a.login, broker: a.broker }))} />

      {accounts.length > 0 && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {accounts.map((a) => {
            const sm = statusMeta[a.status];
            return (
              <Card key={a.id} className="p-5">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="grid h-11 w-11 place-items-center rounded-xl bg-panel-3 text-text"><Wallet size={19} /></div>
                    <div>
                      <div className="flex items-center gap-1.5 text-[15px] font-semibold text-text">{a.broker}</div>
                      <div className="text-[12px] text-muted">{platformLabel[a.platform]} · {a.login} · {a.leverage ?? "—"}</div>
                    </div>
                  </div>
                  <span className="rounded-full border border-border bg-panel-2 px-2 py-0.5 text-[10.5px] font-medium text-muted">{a.kind}</span>
                </div>

                <div className="mt-4 grid grid-cols-3 gap-3 border-y border-border py-4">
                  <div><div className="text-[11px] text-muted">Balance</div><div className="display mt-0.5 text-[17px] font-bold text-text">{formatCurrency(a.balance, { decimals: 0 })}</div></div>
                  <div><div className="text-[11px] text-muted">Equity</div><div className="display mt-0.5 text-[17px] font-bold text-text">{formatCurrency(a.equity, { decimals: 0 })}</div></div>
                  <div><div className="text-[11px] text-muted">Trades</div><div className="display mt-0.5 text-[17px] font-bold text-text">{a._count.trades}</div></div>
                </div>

                <div className="mt-4 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-[12px]">
                    <span className="flex items-center gap-1.5 font-medium" style={{ color: sm.color }}>
                      <sm.icon size={13} className={a.status === "SYNCING" ? "animate-spin" : ""} /> {sm.label}
                    </span>
                    {a.lastSyncAt && <span className="text-faint">· {new Date(a.lastSyncAt).toLocaleString()}</span>}
                  </div>
                  <div className="flex gap-1.5">
                    <form action={async () => { "use server"; await updateAccountVisibility(a.id, a.visibility === "PUBLIC" ? "PRIVATE" : "PUBLIC"); }}>
                      <button className="grid h-8 w-8 place-items-center rounded-md border border-border text-muted hover:text-text" title={a.visibility.toLowerCase()}>
                        {a.visibility === "PUBLIC" ? <Eye size={14} /> : <EyeOff size={14} />}
                      </button>
                    </form>
                    <form action={async () => { "use server"; await syncAccount(a.id); }}>
                      <button className="grid h-8 w-8 place-items-center rounded-md border border-border text-muted hover:text-text" title="Sync now">
                        <RefreshCw size={14} />
                      </button>
                    </form>
                    <form action={async () => { "use server"; await disconnectAccount(a.id); }}>
                      <button className="rounded-md border border-border px-2.5 py-1 text-[11.5px] text-muted hover:text-[var(--negative)]">Remove</button>
                    </form>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Card className="flex items-center gap-4 p-5">
        <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-panel-3"><ShieldCheck size={20} className="text-text" /></div>
        <div className="flex-1">
          <div className="text-[13.5px] font-semibold text-text">Read-only, bank-grade security</div>
          <p className="text-[12.5px] text-muted">Investor (read-only) credentials only. We never place trades or move funds. Encrypted at rest.</p>
        </div>
      </Card>
    </div>
  );
}
