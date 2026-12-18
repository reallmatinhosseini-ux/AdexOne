import Link from "next/link";
import { Check, Wallet, Receipt, Clock, Gift } from "lucide-react";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { startUsdtCheckout } from "@/app/actions/checkout";
import { getMyGiftHistory, getMyActiveGift } from "@/lib/user-data";
import { Badge } from "@/components/ui";

export const dynamic = "force-dynamic";

const NETWORKS: Array<{ key: "TRC20" | "ERC20" | "BEP20"; label: string; sub: string }> = [
  { key: "TRC20", label: "Tron (TRC-20)", sub: "Cheapest fees — recommended" },
  { key: "ERC20", label: "Ethereum (ERC-20)", sub: "Most trusted" },
  { key: "BEP20", label: "BNB Chain (BEP-20)", sub: "Low fees, BSC wallets" },
];

export default async function BillingPage() {
  const user = await requireUser();
  const [subscription, plans, invoices, payments, activeGift, giftHistory] = await Promise.all([
    prisma.subscription.findUnique({ where: { userId: user.id }, include: { plan: true } }),
    prisma.plan.findMany({ where: { active: true }, orderBy: { priceMonthly: "asc" } }),
    prisma.invoice.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 10,
      include: { plan: true },
    }),
    prisma.payment.findMany({
      where: { userId: user.id, status: "succeeded" },
      orderBy: { createdAt: "desc" },
      take: 10,
    }),
    getMyActiveGift(),
    getMyGiftHistory(),
  ]);

  return (
    <div className="mx-auto max-w-4xl px-6 py-8">
      <h1 className="text-[22px] font-medium tracking-tight text-text">Billing</h1>
      <p className="mt-1 text-[13px] text-muted">Manage your subscription and USDT payments.</p>

      {/* Gifted access — admin-granted trials, kept entirely separate from paid billing */}
      {(activeGift || giftHistory.length > 0) && (
        <section className="mt-8 rounded-lg border border-border bg-panel p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-[14px] font-semibold text-text">
              <Gift size={14} /> Gifted access
            </div>
            {activeGift ? (
              <Badge tone="positive">Active · {activeGift.daysLeft}d left</Badge>
            ) : (
              <Badge tone="neutral">No active gift</Badge>
            )}
          </div>
          <p className="mt-1 text-[12px] text-muted">
            Trials granted directly by the Adex administration. Independent of any paid subscription.
          </p>

          {activeGift && (
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                ["Tier", activeGift.tier],
                ["Duration", `${activeGift.durationDays} days`],
                ["Received", activeGift.startAt.toLocaleDateString()],
                ["Expires", activeGift.expiresAt.toLocaleDateString()],
              ].map(([k, v]) => (
                <div key={k} className="rounded-md border border-border bg-panel-2 p-3">
                  <div className="text-[11px] text-muted">{k}</div>
                  <div className="mt-0.5 text-[13.5px] font-semibold text-text">{v}</div>
                </div>
              ))}
            </div>
          )}

          {giftHistory.length > 0 && (
            <div className="mt-5">
              <div className="text-[11.5px] font-semibold uppercase tracking-wide text-faint">History</div>
              <div className="mt-2 divide-y divide-border">
                {giftHistory.map((g) => {
                  const live = g.status === "ACTIVE" && g.expiresAt < new Date() ? "EXPIRED" : g.status;
                  return (
                    <div key={g.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-[12.5px]">
                      <div>
                        <span className="font-medium text-text">{g.durationDays}d · {g.tier}</span>
                        <span className="ml-2 text-muted">
                          {g.startAt.toLocaleDateString()} → {g.expiresAt.toLocaleDateString()}
                        </span>
                        {g.grantedBy && <span className="ml-2 text-faint">by @{g.grantedBy.handle}</span>}
                        {g.reason && <div className="mt-0.5 text-[11.5px] text-muted">&quot;{g.reason}&quot;</div>}
                      </div>
                      <Badge
                        tone={
                          live === "ACTIVE" ? "positive" : live === "EXPIRED" ? "neutral" : "negative"
                        }
                      >
                        {live}
                      </Badge>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </section>
      )}

      {/* Current plan */}
      <section className="mt-8 rounded-lg border border-border bg-panel p-5">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-[12px] uppercase tracking-wider text-faint">Current plan</div>
            <div className="mt-1 flex items-baseline gap-2">
              <div className="text-[20px] font-medium text-text">
                {subscription?.plan.name ?? "Starter"}
              </div>
              <span
                className={
                  subscription?.status === "ACTIVE"
                    ? "rounded-full bg-[var(--positive-soft)] px-2 py-0.5 text-[11px] font-medium text-[var(--positive)]"
                    : "rounded-full bg-panel-3 px-2 py-0.5 text-[11px] text-muted"
                }
              >
                {subscription?.status ?? "FREE"}
              </span>
            </div>
            {subscription?.currentPeriodEnd && (
              <div className="mt-1 text-[12px] text-muted">
                {subscription.cancelAtPeriodEnd ? "Ends" : "Renews"}{" "}
                {subscription.currentPeriodEnd.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" })}
              </div>
            )}
          </div>
          {subscription?.status === "ACTIVE" && (
            <Link href="/pricing" className="rounded-md border border-border px-3.5 py-2 text-[12.5px] text-text hover:bg-panel-3">
              Change plan
            </Link>
          )}
        </div>
      </section>

      {/* Upgrade — picker */}
      {(!subscription || subscription.status !== "ACTIVE") && (
        <section className="mt-8">
          <h2 className="text-[16px] font-medium text-text">Upgrade with USDT</h2>
          <p className="mt-1 text-[13px] text-muted">Pick a plan, pick a network, send USDT. We handle the rest.</p>

          <div className="mt-5 space-y-4">
            {plans
              .filter((p) => p.priceMonthly > 0)
              .map((plan) => (
                <div key={plan.id} className="rounded-lg border border-border bg-panel p-5">
                  <div className="flex items-baseline justify-between">
                    <div>
                      <div className="text-[15px] font-medium text-text">{plan.name}</div>
                      <div className="text-[12.5px] text-muted">{plan.description}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-[22px] font-medium text-text">${(plan.priceMonthly / 100).toFixed(0)}</div>
                      <div className="text-[11px] text-faint">per month</div>
                    </div>
                  </div>

                  <form action={startUsdtCheckout} className="mt-4 flex flex-wrap items-end gap-3">
                    <input type="hidden" name="planTier" value={plan.tier} />
                    <input type="hidden" name="cycle" value="monthly" />
                    <label className="flex-1">
                      <div className="mb-1.5 text-[11.5px] uppercase tracking-wider text-faint">Network</div>
                      <select name="network" defaultValue="TRC20"
                        className="h-10 w-full rounded-md border border-border bg-panel-2 px-3 text-[13px] text-text focus:border-border-strong focus:outline-none">
                        {NETWORKS.map((n) => (
                          <option key={n.key} value={n.key}>{n.label} — {n.sub}</option>
                        ))}
                      </select>
                    </label>
                    <button className="flex h-10 items-center gap-2 rounded-md bg-[var(--primary)] px-4 text-[13px] font-medium text-[var(--primary-fg)] hover:bg-[var(--primary-hover)]">
                      <Wallet size={14} /> Pay with USDT
                    </button>
                  </form>
                </div>
              ))}
          </div>
        </section>
      )}

      {/* Invoice history */}
      <section className="mt-10">
        <h2 className="text-[16px] font-medium text-text">Invoices</h2>
        <p className="mt-1 text-[13px] text-muted">Your payment history and outstanding invoices.</p>
        <div className="mt-4 overflow-hidden rounded-lg border border-border bg-panel">
          <table className="w-full text-[13px]">
            <thead className="bg-panel-2/40 text-[11px] uppercase tracking-wider text-faint">
              <tr>
                <th className="px-4 py-2.5 text-left font-normal">Created</th>
                <th className="px-4 py-2.5 text-left font-normal">Plan</th>
                <th className="px-4 py-2.5 text-left font-normal">Network</th>
                <th className="px-4 py-2.5 text-right font-normal">Expected</th>
                <th className="px-4 py-2.5 text-right font-normal">Received</th>
                <th className="px-4 py-2.5 text-right font-normal">Status</th>
                <th className="px-4 py-2.5 text-right font-normal"></th>
              </tr>
            </thead>
            <tbody>
              {invoices.length === 0 && (
                <tr><td colSpan={7} className="px-4 py-10 text-center text-muted">No invoices yet.</td></tr>
              )}
              {invoices.map((inv) => (
                <tr key={inv.id} className="border-t border-border">
                  <td className="px-4 py-3 text-[11.5px] text-faint">{inv.createdAt.toLocaleDateString()}</td>
                  <td className="px-4 py-3 text-text">{inv.plan?.name ?? "—"}</td>
                  <td className="px-4 py-3 text-muted">{inv.network}</td>
                  <td className="px-4 py-3 text-right font-mono text-[12px] text-text">{inv.expectedAmount.toString()}</td>
                  <td className="px-4 py-3 text-right font-mono text-[12px] text-text">{inv.receivedAmount.toString()}</td>
                  <td className="px-4 py-3 text-right">
                    <span className={
                      inv.status === "PAID" ? "text-[var(--positive)]" :
                      inv.status === "PARTIAL" || inv.status === "CONFIRMING" ? "text-[var(--warning)]" :
                      inv.status === "EXPIRED" || inv.status === "CANCELED" ? "text-[var(--negative)]" :
                      "text-muted"
                    }>
                      {inv.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    {inv.status === "PENDING" || inv.status === "PARTIAL" ? (
                      <Link href={`/checkout/${inv.id}`} className="text-[12px] text-text hover:underline">Pay →</Link>
                    ) : (
                      <span className="text-[11px] text-faint">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Successful payments */}
      {payments.length > 0 && (
        <section className="mt-8">
          <h2 className="text-[16px] font-medium text-text">Payments received</h2>
          <div className="mt-4 overflow-hidden rounded-lg border border-border bg-panel">
            <table className="w-full text-[13px]">
              <tbody>
                {payments.map((p) => (
                  <tr key={p.id} className="border-t border-border first:border-0">
                    <td className="px-4 py-3 text-[11.5px] text-faint">{p.createdAt.toLocaleDateString()}</td>
                    <td className="px-4 py-3 text-muted">{p.description ?? "Subscription"}</td>
                    <td className="px-4 py-3 text-right text-text">${p.amount.toString()} {p.currency.toUpperCase()}</td>
                    <td className="px-4 py-3 text-right">
                      {p.txHash ? (
                        <span className="font-mono text-[11px] text-faint">{p.txHash.slice(0, 10)}…{p.txHash.slice(-6)}</span>
                      ) : null}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
