import Link from "next/link";
import { Download, Shield, Zap, Copy, CheckCircle2, AlertTriangle, RefreshCw } from "lucide-react";
import { Card, Button, Badge } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { VerifiedBadge } from "@/components/verified-badge";
import { ConnectActions } from "./connect-actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "MT5 Connector · Adex ONE" };

export default async function Mt5Page() {
  const user = await requireUser();
  // Fail-soft on missing columns so the page always renders; user can still
  // install the EA, migration can be applied after.
  let accounts: Array<{
    id: string; broker: string; server: string | null; login: string;
    status: string; verified: boolean; balance: number; currency: string;
    lastSyncAt: Date | null; syncToken: string | null;
  }> = [];
  try {
    accounts = await prisma.tradingAccount.findMany({
      where: { userId: user.id, platform: "MT5" },
      orderBy: { createdAt: "desc" },
      select: {
        id: true, broker: true, server: true, login: true, status: true,
        verified: true, balance: true, currency: true, lastSyncAt: true, syncToken: true,
      },
    }) as never;
  } catch { accounts = []; }

  const anyVerified = accounts.some((a) => a.verified);

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="display text-[22px] font-bold tracking-tight text-text">MT5 Connector</h1>
          <p className="mt-1 text-[13px] text-muted">
            Connect your MetaTrader 5 account to automate journaling and unlock verified results. Free for everyone.
          </p>
        </div>
        {anyVerified ? <VerifiedBadge verified size="md" /> : <VerifiedBadge verified={false} size="md" />}
      </div>

      {/* Why no password — set expectations up front */}
      <Card className="flex items-start gap-3 border-[var(--accent)]/30 bg-[var(--accent-soft)] p-4">
        <Shield size={18} className="mt-0.5 shrink-0 text-[var(--accent)]" />
        <div className="text-[12.5px] leading-relaxed text-text-2">
          <span className="font-semibold text-text">We never ask for your MT5 password — that&apos;s the point.</span>{" "}
          Instead of handing over credentials, you install a small read-only tool (an Expert Advisor) inside
          <span className="font-semibold text-text"> your own</span> MetaTrader 5. It pushes your closed trades to Adex
          automatically. It can never place or cancel orders. Your connection turns{" "}
          <span className="font-semibold text-[var(--positive)]">Verified</span> the moment the tool sends its first trade.
        </div>
      </Card>

      {/* Three-step card */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Step n={1} title="Download" body="Grab the AdexSync Expert Advisor (.mq5)." icon={<Download size={16} />} />
        <Step n={2} title="Install" body="Drop it in MT5 → MQL5/Experts, compile, attach to a chart." icon={<Zap size={16} />} />
        <Step n={3} title="Paste token" body="Enter your Adex Sync Token in the EA inputs." icon={<Shield size={16} />} />
      </div>

      {/* EA download */}
      <Card className="flex flex-col items-start gap-4 p-5 sm:flex-row sm:items-center">
        <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-panel-3"><Download size={20} /></div>
        <div className="flex-1">
          <div className="text-[14px] font-semibold text-text">AdexSync Expert Advisor</div>
          <p className="mt-0.5 text-[12.5px] text-muted">Read-only. Never places or cancels orders. Source visible — compile yourself.</p>
        </div>
        <a href="/downloads/AdexSync.mq5" download>
          <Button variant="primary" className="gap-1.5"><Download size={14} /> Download .mq5</Button>
        </a>
      </Card>

      {/* Installation instructions */}
      <Card className="p-5">
        <div className="text-[14px] font-semibold text-text">Installation (5 minutes)</div>
        <ol className="mt-3 space-y-2 text-[13px] leading-relaxed text-text-2">
          <li><b>1.</b> In MT5 Terminal: <b>File → Open Data Folder</b> → open <code className="rounded bg-panel-3 px-1">MQL5/Experts/</code>. Copy <code className="rounded bg-panel-3 px-1">AdexSync.mq5</code> there.</li>
          <li><b>2.</b> In MetaEditor: open the file → press <b>F7</b> to compile. You should see <code className="rounded bg-panel-3 px-1">AdexSync.ex5</code> appear.</li>
          <li><b>3.</b> In MT5 → Tools → Options → <b>Expert Advisors</b> → check <i>Allow WebRequest for listed URL</i> → add <code className="rounded bg-panel-3 px-1">https://www.goadex.com</code> <span className="text-[var(--warning)]">(use www — the bare domain won&apos;t work)</span></li>
          <li><b>4.</b> Drag AdexSync from the Navigator onto any chart. In the dialog, open the <b>Inputs</b> tab. Paste your Sync Token below.</li>
          <li><b>5.</b> Done. Your trading history syncs within one minute and refreshes every 60s.</li>
        </ol>
      </Card>

      {/* Connections */}
      <div className="flex items-center justify-between">
        <h2 className="text-[16px] font-semibold text-text">Your connections</h2>
        <ConnectActions.NewButton />
      </div>

      {accounts.length === 0 ? (
        <Card className="p-8 text-center">
          <AlertTriangle size={20} className="mx-auto text-muted" />
          <div className="mt-3 text-[14px] font-semibold text-text">No connection yet</div>
          <p className="mt-1 text-[12.5px] text-muted">Click “New connection” to mint a Sync Token.</p>
        </Card>
      ) : (
        <div className="space-y-3">
          {accounts.map((a) => <ConnectionRow key={a.id} account={a} />)}
        </div>
      )}
    </div>
  );
}

function Step({ n, title, body, icon }: { n: number; title: string; body: string; icon: React.ReactNode }) {
  return (
    <Card className="p-4">
      <div className="flex items-center gap-2">
        <span className="rounded-md border border-border bg-panel-3 px-1.5 py-0.5 text-[10.5px] font-bold text-text">{String(n).padStart(2, "0")}</span>
        {icon}
        <span className="text-[13px] font-semibold text-text">{title}</span>
      </div>
      <p className="mt-2 text-[12px] text-muted">{body}</p>
    </Card>
  );
}

function ConnectionRow({ account }: { account: {
  id: string; broker: string; server: string | null; login: string; status: string;
  verified: boolean; balance: number; currency: string; lastSyncAt: Date | null; syncToken: string | null;
} }) {
  const fresh = account.lastSyncAt && Date.now() - account.lastSyncAt.getTime() < 30 * 86_400_000;
  return (
    <Card className="p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[14px] font-semibold text-text">{account.broker}</span>
            <VerifiedBadge verified={!!account.verified && !!fresh} />
            {account.status === "SYNCED" ? (
              <Badge tone="positive"><CheckCircle2 size={10} className="mr-1" /> Synced</Badge>
            ) : <Badge tone="warning">Awaiting first sync</Badge>}
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11.5px] text-muted">
            {account.server && <span>{account.server}</span>}
            <span>· Login {account.login}</span>
            {account.balance > 0 && <span>· {account.currency} {account.balance.toLocaleString()}</span>}
            {account.lastSyncAt && <span>· last {new Date(account.lastSyncAt).toLocaleString()}</span>}
          </div>
        </div>
        <ConnectActions.Row id={account.id} token={account.syncToken ?? ""} />
      </div>

      {account.syncToken && (
        <ConnectActions.TokenReveal token={account.syncToken} id={account.id} />
      )}
    </Card>
  );
}
