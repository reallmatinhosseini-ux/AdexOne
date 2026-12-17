"use client";

import { useState } from "react";
import {
  Plus, RefreshCw, CheckCircle2, AlertCircle, Loader2, Eye, EyeOff, Wallet, ShieldCheck, Check,
} from "lucide-react";
import { Card, CardHeader, Button, Badge, Input, Label } from "@/components/ui";
import { Modal, ModalHeader } from "@/components/ui/modal";
import { StatCard, Verified } from "@/components/shared";
import { Reveal, Stagger, StaggerItem } from "@/components/motion";
import { accounts as seedAccounts, type Account } from "@/lib/mock-data";
import { formatCurrency, formatPercent, cn } from "@/lib/utils";

const statusMeta = {
  synced: { label: "Synced", icon: CheckCircle2, color: "var(--positive)" },
  syncing: { label: "Syncing", icon: Loader2, color: "var(--info)" },
  error: { label: "Error", icon: AlertCircle, color: "var(--negative)" },
} as const;

const BROKERS = [
  { id: "mt5", name: "MetaTrader 5", tag: "Most popular" },
  { id: "mt4", name: "MetaTrader 4", tag: "" },
  { id: "ctrader", name: "cTrader", tag: "" },
  { id: "binance", name: "Binance", tag: "Crypto" },
];

export default function AccountsPage() {
  const [accounts, setAccounts] = useState<Account[]>(seedAccounts);
  const [addOpen, setAddOpen] = useState(false);

  const totalBalance = accounts.reduce((s, a) => s + a.balance, 0);
  const totalEquity = accounts.reduce((s, a) => s + a.equity, 0);
  const verified = accounts.filter((a) => a.verified).length;

  function toggleVis(id: string) {
    setAccounts((a) => a.map((x) => (x.id === id ? { ...x, visibility: x.visibility === "public" ? "private" : "public" } : x)));
  }
  function resync(id: string) {
    setAccounts((a) => a.map((x) => (x.id === id ? { ...x, status: "syncing", lastSync: "syncing…" } : x)));
    setTimeout(() => setAccounts((a) => a.map((x) => (x.id === id ? { ...x, status: "synced", lastSync: "just now" } : x))), 1600);
  }

  return (
    <div className="space-y-5">
      <Stagger className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StaggerItem><StatCard label="Total balance" numeric={totalBalance} format={(n) => formatCurrency(n, { decimals: 0 })} icon={<Wallet size={15} />} /></StaggerItem>
        <StaggerItem><StatCard label="Total equity" numeric={totalEquity} format={(n) => formatCurrency(n, { decimals: 0 })} delta={3.2} /></StaggerItem>
        <StaggerItem><StatCard label="Connected" numeric={accounts.length} format={(n) => Math.round(n).toString()} hint="Brokers linked" /></StaggerItem>
        <StaggerItem><StatCard label="Verified" numeric={verified} format={(n) => Math.round(n).toString()} hint="Tamper-proof sync" /></StaggerItem>
      </Stagger>

      <div className="flex items-center justify-between">
        <h2 className="text-[15px] font-semibold tracking-tight text-text">Connected accounts</h2>
        <Button variant="primary" className="gap-1.5" onClick={() => setAddOpen(true)}><Plus size={16} /> Connect account</Button>
      </div>

      <Stagger className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {accounts.map((a) => {
          const sm = statusMeta[a.status];
          return (
            <StaggerItem key={a.id}>
              <Card className="overflow-hidden p-5">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="grid h-11 w-11 place-items-center rounded-xl bg-panel-3 text-text"><Wallet size={19} /></div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-[15px] font-semibold text-text">{a.broker}</span>
                        {a.verified && <Verified size={13} />}
                      </div>
                      <div className="text-[12px] text-muted">{a.platform} · {a.login} · {a.leverage}</div>
                    </div>
                  </div>
                  <Badge tone="neutral">{a.type}</Badge>
                </div>

                <div className="mt-4 grid grid-cols-3 gap-3 border-y border-border py-4">
                  <div>
                    <div className="text-[11px] text-muted">Balance</div>
                    <div className="display mt-0.5 text-[17px] font-bold text-text">{formatCurrency(a.balance, { decimals: 0 })}</div>
                  </div>
                  <div>
                    <div className="text-[11px] text-muted">Equity</div>
                    <div className="display mt-0.5 text-[17px] font-bold text-text">{formatCurrency(a.equity, { decimals: 0 })}</div>
                  </div>
                  <div>
                    <div className="text-[11px] text-muted">Return</div>
                    <div className={cn("display mt-0.5 text-[17px] font-bold", a.gainPct >= 0 ? "text-[var(--positive)]" : "text-[var(--negative)]")}>{formatPercent(a.gainPct)}</div>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between">
                  <div className="flex items-center gap-3 text-[12px]">
                    <span className="flex items-center gap-1.5 font-medium" style={{ color: sm.color }}>
                      <sm.icon size={13} className={a.status === "syncing" ? "animate-spin" : ""} /> {sm.label}
                    </span>
                    <span className="text-faint">·</span>
                    <span className="text-muted">{a.openPositions} open</span>
                    <span className="text-faint">·</span>
                    <span className="text-muted">{a.lastSync}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button onClick={() => toggleVis(a.id)} title={a.visibility} className="grid h-8 w-8 place-items-center rounded-md border border-border text-muted hover:text-text">
                      {a.visibility === "public" ? <Eye size={15} /> : <EyeOff size={15} />}
                    </button>
                    <button onClick={() => resync(a.id)} className="grid h-8 w-8 place-items-center rounded-md border border-border text-muted hover:text-text">
                      <RefreshCw size={14} className={a.status === "syncing" ? "animate-spin" : ""} />
                    </button>
                  </div>
                </div>
              </Card>
            </StaggerItem>
          );
        })}
      </Stagger>

      {/* Security note */}
      <Reveal>
        <Card className="flex items-center gap-4 p-5">
          <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-panel-3"><ShieldCheck size={20} className="text-text" /></div>
          <div className="flex-1">
            <div className="text-[13.5px] font-semibold text-text">Read-only, bank-grade security</div>
            <p className="text-[12.5px] text-muted">Adex ONE uses investor (read-only) credentials. We can never place trades or withdraw funds. All data is encrypted at rest.</p>
          </div>
          <Badge tone="neutral">SOC 2 Type II</Badge>
        </Card>
      </Reveal>

      <ConnectModal open={addOpen} onClose={() => setAddOpen(false)} brokers={BROKERS} />
    </div>
  );
}

function ConnectModal({ open, onClose, brokers }: { open: boolean; onClose: () => void; brokers: { id: string; name: string; tag: string }[] }) {
  const [step, setStep] = useState(0);
  const [broker, setBroker] = useState<string | null>(null);
  const [connecting, setConnecting] = useState(false);

  function connect() {
    setConnecting(true);
    setTimeout(() => { setConnecting(false); setStep(2); }, 1800);
  }
  function close() { onClose(); setTimeout(() => { setStep(0); setBroker(null); }, 200); }

  return (
    <Modal open={open} onClose={close} size="md">
      <ModalHeader title="Connect a trading account" subtitle="Simulated — no real credentials needed." onClose={close} />
      <div className="px-6 py-5">
        {step === 0 && (
          <div className="space-y-3">
            {brokers.map((b) => (
              <button key={b.id} onClick={() => { setBroker(b.id); setStep(1); }} className="flex w-full items-center gap-3 rounded-[var(--radius-md)] border border-border bg-panel-2 p-3.5 text-left transition hover:border-border-strong">
                <div className="grid h-10 w-10 place-items-center rounded-lg bg-panel-3 text-text"><Wallet size={18} /></div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 text-[14px] font-semibold text-text">{b.name}{b.tag && <Badge tone="neutral">{b.tag}</Badge>}</div>
                  <div className="text-[12px] text-muted">Auto-sync trades, balance & equity</div>
                </div>
              </button>
            ))}
          </div>
        )}
        {step === 1 && (
          <div className="space-y-4">
            <div><Label>Account login</Label><Input placeholder="e.g. 5109482" /></div>
            <div><Label>Investor (read-only) password</Label><Input type="password" placeholder="••••••••" /></div>
            <div><Label>Server</Label><Input placeholder="e.g. FTMO-Server" defaultValue="FTMO-Demo" /></div>
            <Button variant="primary" size="lg" className="w-full gap-2" onClick={connect} disabled={connecting}>
              {connecting ? <><Loader2 size={16} className="animate-spin" /> Establishing secure sync…</> : "Connect account"}
            </Button>
          </div>
        )}
        {step === 2 && (
          <div className="flex flex-col items-center py-6 text-center">
            <div className="grid h-14 w-14 place-items-center rounded-full bg-[var(--positive-soft)]"><Check size={26} className="text-[var(--positive)]" /></div>
            <h3 className="mt-4 text-[18px] font-semibold text-text">Account connected</h3>
            <p className="mt-1.5 text-[13px] text-muted">Your trades are now syncing automatically.</p>
            <Button variant="primary" className="mt-5 w-full" onClick={close}>Done</Button>
          </div>
        )}
      </div>
    </Modal>
  );
}
