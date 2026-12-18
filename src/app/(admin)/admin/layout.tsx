import Link from "next/link";
import { LayoutDashboard, Users, Receipt, ShieldCheck, Wallet, ScrollText, Gift } from "lucide-react";
import { Wordmark } from "@/components/brand";

const NAV = [
  { label: "Overview", href: "/admin", icon: LayoutDashboard },
  { label: "Payments", href: "/admin/payments", icon: Receipt },
  { label: "Users", href: "/admin/users", icon: Users },
  { label: "Gifts & Trials", href: "/admin/gifts", icon: Gift },
  { label: "Wallets", href: "/admin/wallets", icon: Wallet },
  { label: "Audit log", href: "/admin/audit", icon: ScrollText },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen bg-bg">
      <aside className="sticky top-0 h-screen w-[240px] shrink-0 border-r border-border bg-sidebar">
        <div className="flex h-14 items-center gap-2 border-b border-border px-5">
          <Wordmark size={13} />
          <span className="mono-tag ml-auto rounded-full border border-border bg-panel-2 px-2 py-0.5 text-[10px] uppercase tracking-wider text-muted">
            <ShieldCheck size={10} className="mr-1 inline" />
            Admin
          </span>
        </div>
        <nav className="flex flex-col gap-0.5 p-3">
          {NAV.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className="flex items-center gap-2.5 rounded-md px-3 py-2 text-[13px] font-medium text-muted transition hover:bg-panel-3 hover:text-text"
            >
              <n.icon size={15} />
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="absolute inset-x-3 bottom-4">
          <Link href="/dashboard" className="block rounded-md border border-border px-3 py-2 text-center text-[12px] text-muted hover:text-text">
            ← Back to app
          </Link>
        </div>
      </aside>
      <main className="min-w-0 flex-1">{children}</main>
    </div>
  );
}
