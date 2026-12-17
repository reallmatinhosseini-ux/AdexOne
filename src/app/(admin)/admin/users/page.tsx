import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { setUserRole } from "@/app/actions/admin";

export const dynamic = "force-dynamic";

export default async function AdminUsersPage() {
  await requireAdmin();
  const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { trades: true } }, subscription: { include: { plan: true } } },
    take: 100,
  });
  return (
    <div className="mx-auto max-w-6xl px-8 py-10">
      <h1 className="display text-[28px] text-text">Users</h1>
      <p className="mt-1 text-[13px] text-muted">{users.length} loaded.</p>
      <div className="mt-6 overflow-hidden rounded-md border border-border bg-panel">
        <table className="w-full text-[13px]">
          <thead className="bg-panel-2/40">
            <tr className="text-left text-[11px] uppercase tracking-wider text-faint">
              <th className="px-4 py-2.5 font-normal">Name</th>
              <th className="px-4 py-2.5 font-normal">Email</th>
              <th className="px-4 py-2.5 font-normal">Country</th>
              <th className="px-4 py-2.5 font-normal">Plan</th>
              <th className="px-4 py-2.5 font-normal">Trades</th>
              <th className="px-4 py-2.5 font-normal">Role</th>
              <th className="px-4 py-2.5 font-normal">Joined</th>
              <th className="px-4 py-2.5 text-right font-normal">Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.length === 0 && (
              <tr><td colSpan={8} className="px-4 py-10 text-center text-muted">No users yet. Register to create the first one.</td></tr>
            )}
            {users.map((u) => (
              <tr key={u.id} className="border-t border-border">
                <td className="px-4 py-3 text-text">{u.name}</td>
                <td className="px-4 py-3 text-muted">{u.email}</td>
                <td className="px-4 py-3 text-muted">{u.country ?? "—"}</td>
                <td className="px-4 py-3 text-muted">{u.subscription?.plan?.name ?? "—"}</td>
                <td className="px-4 py-3 text-muted">{u._count.trades}</td>
                <td className="px-4 py-3">
                  <span className={u.role === "ADMIN" ? "rounded-full bg-panel-3 px-2 py-0.5 text-[10.5px] text-text" : "text-[11px] text-muted"}>{u.role}</span>
                </td>
                <td className="px-4 py-3 text-[11.5px] text-faint">{u.createdAt.toLocaleDateString()}</td>
                <td className="px-4 py-3">
                  <form action={async () => { "use server"; await setUserRole(u.id, u.role === "ADMIN" ? "USER" : "ADMIN"); }} className="flex justify-end">
                    <button className="rounded-md border border-border px-2.5 py-1 text-[11.5px] text-muted hover:bg-panel-3 hover:text-text">
                      {u.role === "ADMIN" ? "Revoke admin" : "Make admin"}
                    </button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
