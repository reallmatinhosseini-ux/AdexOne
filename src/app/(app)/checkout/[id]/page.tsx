import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

const NETWORK_NAMES: Record<string, string> = {
  TRC20: "Tron (TRC-20)",
  ERC20: "Ethereum (ERC-20)",
  BEP20: "BNB Smart Chain (BEP-20)",
};

export default async function CheckoutPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireUser();
  const inv = await prisma.invoice.findFirst({
    where: { id, userId: user.id },
    include: { plan: true, transactions: { orderBy: { createdAt: "desc" } } },
  });
  if (!inv) notFound();

  const remaining = Number(inv.expectedAmount) - Number(inv.receivedAmount);
  const statusTone: Record<string, string> = {
    PENDING: "text-muted",
    PARTIAL: "text-[var(--warning)]",
    CONFIRMING: "text-[var(--info)]",
    PAID: "text-[var(--positive)]",
    OVERPAID: "text-[var(--warning)]",
    EXPIRED: "text-[var(--negative)]",
    CANCELED: "text-muted",
    REFUNDED: "text-muted",
  };

  return (
    <div className="mx-auto max-w-xl px-6 py-10">
      <h1 className="text-[22px] font-medium text-text">Complete your payment</h1>
      <p className="mt-1 text-[13px] text-muted">
        Send exactly <span className="font-medium text-text">{inv.expectedAmount.toString()} USDT</span> on the {NETWORK_NAMES[inv.network]} network to the address below.
      </p>

      <div className="mt-6 overflow-hidden rounded-lg border border-border bg-panel">
        <div className="border-b border-border px-5 py-3 text-[11px] uppercase tracking-wider text-faint">Pay to</div>
        <div className="px-5 py-4">
          <div className="mono-tag break-all text-[14px] text-text">{inv.walletAddress}</div>
          <div className="mt-2 text-[12px] text-muted">Network: <span className="text-text">{NETWORK_NAMES[inv.network]}</span></div>
        </div>
      </div>

      <div className="mt-4 overflow-hidden rounded-lg border border-border bg-panel">
        <div className="grid grid-cols-2 divide-x divide-border">
          <div className="px-5 py-4">
            <div className="text-[11px] uppercase tracking-wider text-faint">Expected</div>
            <div className="mono-tag mt-1 text-[16px] text-text">{inv.expectedAmount.toString()} USDT</div>
          </div>
          <div className="px-5 py-4">
            <div className="text-[11px] uppercase tracking-wider text-faint">Received</div>
            <div className="mono-tag mt-1 text-[16px] text-text">{inv.receivedAmount.toString()} USDT</div>
          </div>
        </div>
        <div className="border-t border-border px-5 py-3 text-[12px]">
          <span className="text-faint">Status: </span>
          <span className={statusTone[inv.status]}>{inv.status}</span>
          {inv.status === "PARTIAL" && (
            <span className="ml-3 text-[var(--warning)]">{remaining.toFixed(6)} USDT remaining</span>
          )}
        </div>
      </div>

      <div className="mt-4 rounded-md border border-border bg-panel-2/50 p-4 text-[12.5px] leading-relaxed text-muted">
        ⚠️ Send the <b className="text-text">exact</b> amount. The sub-cents (e.g. {Number(inv.expectedAmount).toFixed(6).split(".")[1]}) uniquely identify your invoice.
        Underpayment keeps the invoice open — send the remaining amount to complete. Overpayment is flagged for manual review.
      </div>

      {inv.transactions.length > 0 && (
        <div className="mt-6">
          <h2 className="text-[13px] font-medium text-text">Transactions received</h2>
          <div className="mt-2 overflow-hidden rounded-md border border-border bg-panel">
            {inv.transactions.map((t) => (
              <div key={t.id} className="flex items-center justify-between border-b border-border px-4 py-2.5 text-[12px] last:border-0">
                <span className="mono-tag text-faint">{t.txHash.slice(0, 10)}…{t.txHash.slice(-6)}</span>
                <span className="mono-tag text-text">{t.amount.toString()} USDT</span>
                <span className="text-[11px] text-muted">{t.confirmations} conf</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
