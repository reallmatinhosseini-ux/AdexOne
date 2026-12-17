import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { triggerPaymentSync, resolveException, forceActivateInvoice } from "@/app/actions/admin";
import { RefreshCw, AlertTriangle, CheckCircle2, Clock, DollarSign, XCircle } from "lucide-react";

export const dynamic = "force-dynamic";

const statusTone: Record<string, string> = {
  PENDING: "text-[var(--muted)]",
  PARTIAL: "text-[var(--warning)]",
  CONFIRMING: "text-[var(--info)]",
  PAID: "text-[var(--positive)]",
  OVERPAID: "text-[var(--warning)]",
  EXPIRED: "text-[var(--negative)]",
  CANCELED: "text-[var(--muted)]",
  REFUNDED: "text-[var(--muted)]",
};

const kindColors: Record<string, string> = {
  UNDERPAID: "bg-[var(--warning-soft)] text-[var(--warning)]",
  OVERPAID: "bg-[var(--warning-soft)] text-[var(--warning)]",
  WRONG_NETWORK: "bg-[var(--negative-soft)] text-[var(--negative)]",
  UNMATCHED: "bg-[var(--negative-soft)] text-[var(--negative)]",
  DUPLICATE: "bg-[var(--info-soft)] text-[var(--info)]",
  UNCONFIRMED_TIMEOUT: "bg-[var(--warning-soft)] text-[var(--warning)]",
  REFUND_REQUIRED: "bg-[var(--negative-soft)] text-[var(--negative)]",
};

export default async function AdminPaymentsPage() {
  await requireAdmin();

  const [exceptions, invoices, wallets, counts] = await Promise.all([
    prisma.paymentException.findMany({
      where: { status: "OPEN" },
      include: { invoice: { include: { user: true } } },
      orderBy: { createdAt: "desc" },
      take: 50,
    }),
    prisma.invoice.findMany({
      include: { user: { select: { email: true, name: true } }, plan: true, transactions: true },
      orderBy: { createdAt: "desc" },
      take: 50,
    }),
    prisma.receivingWallet.findMany(),
    prisma.invoice.groupBy({ by: ["status"], _count: true }),
  ]);

  const summary = Object.fromEntries(counts.map((c) => [c.status, c._count]));

  return (
    <div className="mx-auto max-w-6xl px-8 py-10">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="display text-[28px] text-text">Payments</h1>
          <p className="mt-1 text-[13px] text-muted">Reconcile USDT invoices, exceptions, and transactions.</p>
        </div>
        <form action={async () => { "use server"; await triggerPaymentSync(); }}>
          <button className="flex items-center gap-2 rounded-md border border-border bg-panel px-4 py-2 text-[13px] font-medium text-text hover:bg-panel-3">
            <RefreshCw size={14} /> Sync now
          </button>
        </form>
      </div>

      {/* Summary */}
      <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-6">
        {[
          { l: "Pending", v: summary.PENDING ?? 0, i: Clock },
          { l: "Partial", v: summary.PARTIAL ?? 0, i: AlertTriangle },
          { l: "Confirming", v: summary.CONFIRMING ?? 0, i: Clock },
          { l: "Paid", v: summary.PAID ?? 0, i: CheckCircle2 },
          { l: "Overpaid", v: summary.OVERPAID ?? 0, i: DollarSign },
          { l: "Expired", v: summary.EXPIRED ?? 0, i: XCircle },
        ].map((s) => (
          <div key={s.l} className="rounded-md border border-border bg-panel px-4 py-3">
            <div className="flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-muted"><s.i size={11} />{s.l}</div>
            <div className="mt-1 text-[22px] font-medium text-text">{s.v}</div>
          </div>
        ))}
      </div>

      {/* Wallet status */}
      <div className="mt-10">
        <h2 className="text-[14px] font-medium text-text">Receiving wallets</h2>
        <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-3">
          {wallets.length === 0 ? (
            <div className="col-span-full rounded-md border border-dashed border-border bg-panel-2/40 p-6 text-center text-[13px] text-muted">
              No receiving wallets configured. Add one on <a href="/admin/wallets" className="text-text underline">Wallets</a>.
            </div>
          ) : (
            wallets.map((w) => (
              <div key={w.id} className="rounded-md border border-border bg-panel p-4">
                <div className="flex items-center justify-between">
                  <div className="mono-tag text-[11px] uppercase tracking-wider text-muted">{w.network}</div>
                  <div className={w.active ? "text-[11px] text-[var(--positive)]" : "text-[11px] text-[var(--negative)]"}>
                    {w.active ? "active" : "inactive"}
                  </div>
                </div>
                <div className="mono-tag mt-2 break-all text-[12px] text-text">{w.address}</div>
                {w.label && <div className="mt-1 text-[11px] text-faint">{w.label}</div>}
              </div>
            ))
          )}
        </div>
      </div>

      {/* Open exceptions */}
      <div className="mt-10">
        <h2 className="text-[14px] font-medium text-text">Open exceptions</h2>
        <div className="mt-3 overflow-hidden rounded-md border border-border bg-panel">
          <table className="w-full text-[13px]">
            <thead className="bg-panel-2/40">
              <tr className="text-left text-[11px] uppercase tracking-wider text-faint">
                <th className="px-4 py-2.5 font-normal">Kind</th>
                <th className="px-4 py-2.5 font-normal">Severity</th>
                <th className="px-4 py-2.5 font-normal">Invoice</th>
                <th className="px-4 py-2.5 font-normal">Message</th>
                <th className="px-4 py-2.5 font-normal">Opened</th>
                <th className="px-4 py-2.5 text-right font-normal">Actions</th>
              </tr>
            </thead>
            <tbody>
              {exceptions.length === 0 && (
                <tr><td colSpan={6} className="px-4 py-10 text-center text-muted">No open exceptions — everything&apos;s clean.</td></tr>
              )}
              {exceptions.map((e) => (
                <tr key={e.id} className="border-t border-border">
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2 py-0.5 text-[10.5px] font-medium ${kindColors[e.kind] ?? ""}`}>{e.kind}</span>
                  </td>
                  <td className="px-4 py-3 text-muted">{e.severity}</td>
                  <td className="px-4 py-3">
                    {e.invoice ? (
                      <div>
                        <div className="text-text">{e.invoice.user.name}</div>
                        <div className="mono-tag text-[11px] text-faint">{e.invoice.id.slice(-10)}</div>
                      </div>
                    ) : <span className="text-faint">—</span>}
                  </td>
                  <td className="px-4 py-3 text-muted">{e.message}</td>
                  <td className="px-4 py-3 text-[11.5px] text-faint">{e.createdAt.toLocaleString()}</td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1.5">
                      {e.invoiceId && (
                        <form action={async () => { "use server"; await forceActivateInvoice(e.invoiceId!); }}>
                          <button className="rounded-md border border-border px-2.5 py-1 text-[11.5px] text-text hover:bg-panel-3">Activate</button>
                        </form>
                      )}
                      <form action={async () => { "use server"; await resolveException(e.id); }}>
                        <button className="rounded-md border border-border px-2.5 py-1 text-[11.5px] text-muted hover:bg-panel-3 hover:text-text">Resolve</button>
                      </form>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Recent invoices */}
      <div className="mt-10">
        <h2 className="text-[14px] font-medium text-text">Recent invoices</h2>
        <div className="mt-3 overflow-hidden rounded-md border border-border bg-panel">
          <table className="w-full text-[13px]">
            <thead className="bg-panel-2/40">
              <tr className="text-left text-[11px] uppercase tracking-wider text-faint">
                <th className="px-4 py-2.5 font-normal">Status</th>
                <th className="px-4 py-2.5 font-normal">User</th>
                <th className="px-4 py-2.5 font-normal">Plan</th>
                <th className="px-4 py-2.5 font-normal">Net</th>
                <th className="px-4 py-2.5 text-right font-normal">Expected</th>
                <th className="px-4 py-2.5 text-right font-normal">Received</th>
                <th className="px-4 py-2.5 text-right font-normal">Txs</th>
              </tr>
            </thead>
            <tbody>
              {invoices.length === 0 && (
                <tr><td colSpan={7} className="px-4 py-10 text-center text-muted">No invoices yet.</td></tr>
              )}
              {invoices.map((inv) => (
                <tr key={inv.id} className="border-t border-border">
                  <td className={`px-4 py-3 ${statusTone[inv.status] ?? "text-muted"}`}>{inv.status}</td>
                  <td className="px-4 py-3 text-text">{inv.user.name}</td>
                  <td className="px-4 py-3 text-muted">{inv.plan?.name ?? "—"}</td>
                  <td className="px-4 py-3 mono-tag text-[11px] uppercase text-muted">{inv.network}</td>
                  <td className="px-4 py-3 text-right mono-tag text-text">{inv.expectedAmount.toString()}</td>
                  <td className="px-4 py-3 text-right mono-tag text-text">{inv.receivedAmount.toString()}</td>
                  <td className="px-4 py-3 text-right text-muted">{inv.transactions.length}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
