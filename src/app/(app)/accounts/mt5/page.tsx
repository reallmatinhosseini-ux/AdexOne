import Link from "next/link";
import { Download, Shield, Zap, CheckCircle2, AlertTriangle, FolderOpen, FileCode, Globe, MousePointerClick, KeyRound, Terminal } from "lucide-react";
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

      {/* Installation guide — teaches every user, step by step */}
      <Card className="p-5 sm:p-6">
        <div className="flex items-center gap-2">
          <div className="text-[15px] font-semibold text-text">Step-by-step setup</div>
          <Badge tone="neutral">~5 min</Badge>
        </div>
        <p className="mt-1 text-[12.5px] text-muted">Follow these in order. You only do this once per MT5 account.</p>

        <div className="mt-5 space-y-4">
          <GuideStep n={1} icon={<Download size={16} />} title="Download the connector">
            Click <b>Download .mq5</b> above. It saves <code className="rounded bg-panel-3 px-1 text-[12px]">AdexSync.mq5</code> to your Downloads folder.
          </GuideStep>
          <GuideStep n={2} icon={<FolderOpen size={16} />} title="Open your MT5 data folder">
            In MetaTrader 5: <b>File → Open Data Folder</b>. In the window that opens, go into
            <code className="mx-1 rounded bg-panel-3 px-1 text-[12px]">MQL5 → Experts</code> and move the downloaded
            <code className="mx-1 rounded bg-panel-3 px-1 text-[12px]">AdexSync.mq5</code> into it.
          </GuideStep>
          <GuideStep n={3} icon={<FileCode size={16} />} title="Compile it">
            Press <b>F4</b> to open MetaEditor → double-click <code className="rounded bg-panel-3 px-1 text-[12px]">AdexSync.mq5</code> →
            press <b>F7</b>. You should see <b>0 errors</b> and a new <code className="rounded bg-panel-3 px-1 text-[12px]">AdexSync.ex5</code>.
          </GuideStep>
          <GuideStep n={4} icon={<Globe size={16} />} title="Allow the web address">
            MT5 → <b>Tools → Options → Expert Advisors</b> → tick <i>Allow WebRequest for listed URL</i> → add{" "}
            <code className="rounded bg-panel-3 px-1 text-[12px]">https://www.goadex.com</code>{" "}
            <span className="font-semibold text-[var(--warning)]">(must include www)</span>.
          </GuideStep>
          <GuideStep n={5} icon={<MousePointerClick size={16} />} title="Attach it to a chart">
            Press <b>Ctrl+N</b> (Navigator) → <b>Expert Advisors</b> → drag <b>AdexSync</b> onto any open chart. Make sure the{" "}
            <b>Algo Trading</b> button in the top toolbar is green.
          </GuideStep>
          <GuideStep n={6} icon={<KeyRound size={16} />} title="Paste your Sync Token" last>
            In the popup → <b>Inputs</b> tab → set <b>SyncToken</b> to the token shown on your connection below → <b>OK</b>.
            Within a minute your trades import and your badge turns <span className="font-semibold text-[var(--positive)]">Verified</span>.
          </GuideStep>
        </div>
      </Card>

      {/* Troubleshooting */}
      <Card className="p-5 sm:p-6">
        <div className="flex items-center gap-2 text-[14px] font-semibold text-text">
          <Terminal size={15} /> Not syncing? Check the Experts tab
        </div>
        <p className="mt-1 text-[12.5px] text-muted">
          In MT5 press <b>Ctrl+T</b> → <b>Experts</b> tab. The connector prints its status there.
        </p>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[520px] text-[12.5px]">
            <thead>
              <tr className="border-b border-border text-left text-[11px] uppercase tracking-wide text-faint">
                <th className="py-2 pr-4 font-medium">It says</th>
                <th className="py-2 pr-4 font-medium">Meaning</th>
                <th className="py-2 font-medium">Fix</th>
              </tr>
            </thead>
            <tbody className="text-text-2">
              {[
                ["synced N deal(s)", "Working", "Nothing — check your Journal"],
                ["HTTP 401", "Wrong or empty token", "Re-copy your token into the EA Inputs"],
                ["HTTP 0 / err 4014 / 4060", "WebRequest not allowed", "Add https://www.goadex.com in Options (step 4)"],
                ["Missing SyncToken", "Token left blank", "Paste the token in the Inputs tab"],
                ["(nothing prints)", "Algo Trading is off", "Click the green Algo Trading button"],
              ].map(([a, b, c]) => (
                <tr key={a} className="border-b border-border last:border-0">
                  <td className="py-2.5 pr-4"><code className="rounded bg-panel-3 px-1 text-[11.5px]">{a}</code></td>
                  <td className="py-2.5 pr-4 text-muted">{b}</td>
                  <td className="py-2.5">{c}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-4 text-[11.5px] text-faint">
          MetaTrader 5 runs on Windows; on Mac use the MetaQuotes Mac build (or MT5 under Parallels/CrossOver) — the steps are identical once MT5 is open.
        </p>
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

function GuideStep({ n, icon, title, children, last }: { n: number; icon: React.ReactNode; title: string; children: React.ReactNode; last?: boolean }) {
  return (
    <div className="relative flex gap-4">
      {!last && <span className="absolute left-[18px] top-10 bottom-0 w-px bg-border" />}
      <div className="relative z-10 grid h-9 w-9 shrink-0 place-items-center rounded-full border border-border bg-panel-2 text-text">
        {icon}
      </div>
      <div className="min-w-0 flex-1 pb-1">
        <div className="flex items-center gap-2">
          <span className="mono-tag text-[11px] font-bold text-faint">{String(n).padStart(2, "0")}</span>
          <span className="text-[13.5px] font-semibold text-text">{title}</span>
        </div>
        <div className="mt-1 text-[13px] leading-relaxed text-text-2">{children}</div>
      </div>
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
