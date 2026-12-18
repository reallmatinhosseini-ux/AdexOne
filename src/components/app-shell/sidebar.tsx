"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { PanelLeftClose, PanelLeft, ChevronRight, LogOut } from "lucide-react";
import { motion } from "motion/react";
import { Wordmark, Monogram } from "@/components/brand";
import { navSections, bottomNav } from "@/lib/nav";
import { Avatar } from "@/components/ui";
import { SPRING } from "@/components/motion";
import { logout } from "@/app/actions/auth";
import { cn } from "@/lib/utils";

export interface Viewer {
  name: string;
  handle: string;
  email: string;
  avatarUrl: string | null;
  role: "USER" | "ADMIN";
  plan: {
    tier: "STARTER" | "PRO" | "ELITE";
    source: "paid" | "gift" | "none";
    daysLeft: number | null;
  };
}

export function Sidebar({ viewer }: { viewer: Viewer }) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);

  const isActive = (href: string) => pathname === href || pathname.startsWith(href + "/");

  return (
    <aside
      className={cn(
        "sticky top-0 z-30 hidden h-screen shrink-0 flex-col border-r border-border bg-sidebar transition-[width] duration-200 md:flex",
        collapsed ? "w-[72px]" : "w-[248px]"
      )}
    >
      {/* Brand */}
      <div className={cn("flex h-16 items-center border-b border-border px-5", collapsed && "justify-center px-0")}>
        <Link href="/dashboard" className="flex items-center">
          {collapsed ? <Monogram size={30} /> : <Wordmark size={13.5} />}
        </Link>
      </div>

      {/* Nav */}
      <nav data-tour="nav" className="flex-1 overflow-y-auto px-3 py-4">
        {navSections.map((section) => (
          <div key={section.title} className="mb-5">
            {!collapsed && (
              <div className="mb-1.5 px-2.5 text-[10.5px] font-semibold uppercase tracking-[0.1em] text-faint">
                {section.title}
              </div>
            )}
            <div className="space-y-0.5">
              {section.items.map((item) => {
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    data-tour={item.href === "/ai" ? "nav-ai" : item.href === "/community" ? "nav-community" : undefined}
                    title={collapsed ? item.label : undefined}
                    className={cn(
                      "group relative flex items-center gap-3 rounded-[var(--radius-md)] px-2.5 py-2 text-[13.5px] transition-colors duration-200",
                      collapsed && "justify-center px-0",
                      active ? "font-semibold text-text" : "font-medium text-muted hover:text-text"
                    )}
                  >
                    {active && (
                      <motion.span
                        layoutId="navActivePill"
                        transition={SPRING}
                        className="absolute inset-0 rounded-[var(--radius-md)] border border-border bg-panel-3"
                      />
                    )}
                    {active && !collapsed && (
                      <motion.span layoutId="navActiveBar" transition={SPRING} className="absolute top-1/2 left-0 z-10 h-4 w-[2.5px] -translate-y-1/2 rounded-r-full bg-text" />
                    )}
                    <item.icon size={18} className="relative z-10 shrink-0 transition-transform duration-200 group-hover:scale-110" strokeWidth={active ? 2.1 : 1.8} />
                    {!collapsed && <span className="relative z-10 flex-1 truncate">{item.label}</span>}
                    {!collapsed && item.badge && (
                      <span className="relative z-10 rounded-full border border-border bg-panel-2 px-1.5 py-0.5 text-[10px] font-bold text-muted">
                        {item.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Plan card — real state from viewer.plan */}
      {!collapsed && <PlanCard plan={viewer.plan} />}

      {/* Bottom */}
      <div className="border-t border-border p-3">
        {bottomNav.map((item) => {
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              title={collapsed ? item.label : undefined}
              className={cn(
                "flex items-center gap-3 rounded-[var(--radius-md)] px-2.5 py-2 text-[13.5px] font-medium transition-colors",
                collapsed && "justify-center px-0",
                active ? "bg-panel-3 text-text" : "text-muted hover:bg-panel-3/60 hover:text-text"
              )}
            >
              <item.icon size={18} strokeWidth={1.9} />
              {!collapsed && item.label}
            </Link>
          );
        })}

        <div className={cn("mt-2 flex items-center gap-2.5 rounded-[var(--radius-md)] px-1.5 py-1.5", collapsed && "justify-center px-0")}>
          <Avatar name={viewer.name} src={viewer.avatarUrl ?? undefined} size={collapsed ? 32 : 34} />
          {!collapsed && (
            <>
              <div className="min-w-0 flex-1">
                <div className="truncate text-[12.5px] font-semibold text-text">{viewer.name}</div>
                <div className="truncate text-[11px] text-muted">@{viewer.handle}</div>
              </div>
              <form action={logout}>
                <button type="submit" className="text-faint transition hover:text-[var(--negative)]" title="Sign out">
                  <LogOut size={15.5} />
                </button>
              </form>
            </>
          )}
        </div>

        <button
          onClick={() => setCollapsed((c) => !c)}
          className={cn(
            "mt-2 flex w-full items-center gap-2 rounded-[var(--radius-md)] px-2.5 py-1.5 text-[12px] text-muted transition hover:bg-panel-3 hover:text-text",
            collapsed && "justify-center px-0"
          )}
        >
          {collapsed ? <PanelLeft size={16} /> : <><PanelLeftClose size={16} /> Collapse</>}
        </button>
      </div>
    </aside>
  );
}

/**
 * Plan card — truth-only state:
 *  - paid Pro/Elite → compact "Pro · Active · Manage"
 *  - active gift    → "Pro · Gifted · Nd left" (distinct from paid)
 *  - none           → "Starter · Upgrade"
 * Never shows a trial that doesn't exist.
 */
function PlanCard({ plan }: { plan: Viewer["plan"] }) {
  if (plan.source === "paid") {
    const label = plan.tier === "ELITE" ? "Elite" : "Pro";
    return (
      <div className="mx-3 mb-3 rounded-[var(--radius-lg)] border border-border bg-panel-2 p-3.5">
        <div className="flex items-center gap-2">
          <span className="rounded-md border border-border bg-panel-3 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-text">{label}</span>
          <span className="flex items-center gap-1 text-[12.5px] font-semibold text-text">
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--positive)]" /> Active
          </span>
        </div>
        <p className="mt-1.5 text-[11.5px] leading-snug text-muted">Thanks for being a {label} member.</p>
        <Link
          href="/settings/billing"
          className="mt-2.5 block w-full rounded-[var(--radius-sm)] border border-border bg-panel-3 py-1.5 text-center text-[12px] font-semibold text-text transition hover:bg-panel"
        >
          Manage subscription
        </Link>
      </div>
    );
  }

  if (plan.source === "gift" && plan.daysLeft !== null) {
    const label = plan.tier === "ELITE" ? "Elite" : plan.tier === "PRO" ? "Pro" : "Starter";
    return (
      <div className="mx-3 mb-3 rounded-[var(--radius-lg)] border border-[var(--accent)]/40 bg-[var(--accent-soft)] p-3.5">
        <div className="flex items-center gap-2">
          <span className="rounded-md border border-border bg-panel-3 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-text">{label}</span>
          <span className="flex items-center gap-1 text-[12.5px] font-semibold text-text">
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" /> Gifted · {plan.daysLeft}d left
          </span>
        </div>
        <p className="mt-1.5 text-[11.5px] leading-snug text-muted">Trial access granted by Adex admin.</p>
        <Link
          href="/settings/billing"
          className="mt-2.5 block w-full rounded-[var(--radius-sm)] bg-[var(--primary)] py-1.5 text-center text-[12px] font-semibold text-[var(--primary-fg)] transition hover:bg-[var(--primary-hover)]"
        >
          Keep after trial
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-3 mb-3 rounded-[var(--radius-lg)] border border-border bg-panel-2 p-3.5">
      <div className="flex items-center gap-2">
        <span className="rounded-md border border-border bg-panel-3 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-muted">Starter</span>
        <span className="text-[12.5px] font-semibold text-text">Free plan</span>
      </div>
      <p className="mt-1.5 text-[11.5px] leading-snug text-muted">Upgrade for unlimited AI reviews and verified competitions.</p>
      <Link
        href="/pricing"
        className="mt-2.5 block w-full rounded-[var(--radius-sm)] bg-[var(--primary)] py-1.5 text-center text-[12px] font-semibold text-[var(--primary-fg)] transition hover:bg-[var(--primary-hover)]"
      >
        Upgrade to Pro
      </Link>
    </div>
  );
}

export function MobileNav() {
  const pathname = usePathname();
  const items = [navSections[0].items[0], navSections[1].items[0], navSections[1].items[2], navSections[2].items[0], bottomNav[0]];
  return (
    <nav className="glass fixed inset-x-0 bottom-0 z-40 flex items-center justify-around border-t border-border px-2 py-2 md:hidden">
      {items.map((item) => {
        const active = pathname === item.href || pathname.startsWith(item.href + "/");
        return (
          <Link key={item.href} href={item.href} className={cn("flex flex-col items-center gap-1 px-3 py-1 text-[10px] font-medium", active ? "text-accent" : "text-muted")}>
            <item.icon size={20} strokeWidth={active ? 2.2 : 1.9} />
            {item.label.split(" ")[0]}
          </Link>
        );
      })}
    </nav>
  );
}

export { ChevronRight };
