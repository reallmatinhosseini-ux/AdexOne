import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import Link from "next/link";

export const dynamic = "force-dynamic";

function Stat({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="rounded-lg border border-border bg-panel p-5">
      <div className="text-[12px] text-muted">{label}</div>
      <div className="display mt-2 text-[28px] text-text">{value}</div>
      {hint && <div className="mt-1 text-[11.5px] text-faint">{hint}</div>}
    </div>
  );
}

export default async function AdminOverviewPage() {
  await requireAdmin();

  const [
    userCount,
    tradesCount,
    subs,
    revenueSum,
    openExceptions,
    recent,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.trade.count(),
    prisma.subscription.groupBy({ by: ["status"], _count: true }),
    prisma.payment.aggregate({ _sum: { amount: true }, where: { status: "succeeded" } }),
    prisma.paymentException.count({ where: { status: "OPEN" } }),
    prisma.user.findMany({ take: 10, orderBy: { createdAt: "desc" }, select: { id: true, email: true, name: true, createdAt: true, role: true } }),
  ]);
  const active = subs.find((s) => s.status === "ACTIVE")?._count ?? 0;
  const total = (revenueSum._sum.amount ?? 0).toString();

  return (
    <div className="mx-auto max-w-6xl px-8 py-10">
      <h1 className="display text-[28px] text-text">Overview</h1>
      <p className="mt-1 text-[13px] text-muted">Live platform metrics from the database.</p>

      <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4">
        <Stat label="Users" value={userCount.toLocaleString()} />
        <Stat label="Active subscriptions" value={active.toLocaleString()} />
        <Stat label="Revenue (USDT)" value={total} />
        <Stat label="Open payment issues" value={String(openExceptions)} hint={openExceptions > 0 ? "Needs attention" : "All clear"} />
      </div>

      <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-lg border border-border bg-panel p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-[14px] font-medium text-text">Recent signups</h2>
            <Link href="/admin/users" className="text-[12px] text-muted hover:text-text">All users →</Link>
          </div>
          <table className="mt-4 w-full text-[13px]">
            <tbody>
              {recent.map((u) => (
                <tr key={u.id} className="border-t border-border">
                  <td className="py-2.5 text-text">{u.name}</td>
                  <td className="py-2.5 text-muted">{u.email}</td>
                  <td className="py-2.5 text-right text-[11.5px] text-faint">{u.createdAt.toLocaleDateString()}</td>
                </tr>
              ))}
              {recent.length === 0 && (
                <tr><td className="py-4 text-center text-[12px] text-muted">No users yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="rounded-lg border border-border bg-panel p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-[14px] font-medium text-text">Subscriptions by status</h2>
          </div>
          <table className="mt-4 w-full text-[13px]">
            <tbody>
              {subs.length === 0 && (
                <tr><td className="py-4 text-center text-[12px] text-muted">No subscriptions yet.</td></tr>
              )}
              {subs.map((s) => (
                <tr key={s.status} className="border-t border-border">
                  <td className="py-2.5 text-muted">{s.status}</td>
                  <td className="py-2.5 text-right text-text">{s._count}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="mt-10 rounded-lg border border-border bg-panel p-5">
        <div className="flex items-center justify-between">
          <h2 className="text-[14px] font-medium text-text">Platform</h2>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-6 text-[13px] md:grid-cols-4">
          <div><div className="text-muted">Trades logged</div><div className="mt-1 text-text">{tradesCount.toLocaleString()}</div></div>
        </div>
      </div>
    </div>
  );
}
