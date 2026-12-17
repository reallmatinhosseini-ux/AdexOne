import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AdminAuditPage() {
  await requireAdmin();
  const logs = await prisma.auditLog.findMany({
    include: { actor: { select: { email: true, name: true } } },
    orderBy: { createdAt: "desc" },
    take: 200,
  });
  return (
    <div className="mx-auto max-w-6xl px-8 py-10">
      <h1 className="display text-[28px] text-text">Audit log</h1>
      <p className="mt-1 text-[13px] text-muted">Most recent 200 actions. Immutable.</p>
      <div className="mt-6 overflow-hidden rounded-md border border-border bg-panel">
        <table className="w-full text-[13px]">
          <thead className="bg-panel-2/40">
            <tr className="text-left text-[11px] uppercase tracking-wider text-faint">
              <th className="px-4 py-2.5 font-normal">When</th>
              <th className="px-4 py-2.5 font-normal">Actor</th>
              <th className="px-4 py-2.5 font-normal">Action</th>
              <th className="px-4 py-2.5 font-normal">Target</th>
              <th className="px-4 py-2.5 font-normal">Meta</th>
            </tr>
          </thead>
          <tbody>
            {logs.length === 0 && (
              <tr><td colSpan={5} className="px-4 py-10 text-center text-muted">No activity yet.</td></tr>
            )}
            {logs.map((l) => (
              <tr key={l.id} className="border-t border-border">
                <td className="px-4 py-3 text-[11.5px] text-faint">{l.createdAt.toLocaleString()}</td>
                <td className="px-4 py-3 text-text">{l.actor?.email ?? "system"}</td>
                <td className="px-4 py-3 mono-tag text-[11.5px] text-text">{l.action}</td>
                <td className="px-4 py-3 mono-tag text-[11px] text-muted">{l.target ?? "—"}</td>
                <td className="px-4 py-3 mono-tag text-[11px] text-faint">{l.meta ? JSON.stringify(l.meta).slice(0, 80) : "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
