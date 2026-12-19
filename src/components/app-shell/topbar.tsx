"use client";

import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Search, Bell, Plus, Command, Compass } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { TradeModal } from "@/components/trade-modal";
import { startTour } from "@/components/tour";
import { Button, Avatar } from "@/components/ui";
import type { Viewer } from "./sidebar";

const TITLES: Record<string, { title: string; sub: string }> = {
  "/dashboard": { title: "Dashboard", sub: "Your trading performance at a glance" },
  "/journal": { title: "Journal", sub: "Every trade, documented" },
  "/analytics": { title: "Analytics", sub: "Deep performance breakdowns" },
  "/ai": { title: "AI Intelligence", sub: "Insights grounded in your history" },
  "/accounts": { title: "Accounts", sub: "Connected brokers & sync status" },
  "/community": { title: "Communities", sub: "Trade transparently, together" },
  "/leaderboards": { title: "Leaderboards", sub: "Verified rankings & competitions" },
  "/profile": { title: "My Profile", sub: "Your public trading identity" },
  "/settings": { title: "Settings", sub: "Account & preferences" },
};

export function Topbar({ viewer }: { viewer: Viewer }) {
  const pathname = usePathname();
  const router = useRouter();
  const [tradeOpen, setTradeOpen] = useState(false);
  const base = "/" + (pathname.split("/")[1] || "dashboard");
  const meta = TITLES[base] ?? { title: "Adex ONE", sub: "" };

  // ⌘K / Ctrl+K → trader search (Discover)
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        router.push("/discover");
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [router]);

  return (
    <>
      <header className="glass sticky top-0 z-20 border-b border-border">
        <div className="flex h-14 items-center gap-2 px-4 sm:h-16 sm:gap-4 sm:px-5 lg:px-7">
          <div className="min-w-0">
            <h1 className="truncate text-[15px] font-semibold tracking-tight text-text sm:text-[17px]">{meta.title}</h1>
            <p className="hidden truncate text-[12px] text-muted sm:block">{meta.sub}</p>
          </div>

          {/* Search → trader discovery */}
          <button
            onClick={() => router.push("/discover")}
            className="group ml-auto hidden h-9.5 items-center gap-2.5 rounded-[var(--radius-md)] border border-border bg-panel-2 px-3 text-muted transition hover:border-border-strong md:flex md:w-64 lg:w-80"
          >
            <Search size={15.5} />
            <span className="text-[13px]">Search traders…</span>
            <span className="ml-auto flex items-center gap-0.5 rounded border border-border bg-panel-3 px-1.5 py-0.5 text-[10.5px] font-medium">
              <Command size={10} />K
            </span>
          </button>

          <div className="ml-auto flex items-center gap-2 md:ml-0">
            <Button data-tour="log-trade" variant="primary" size="md" onClick={() => setTradeOpen(true)} className="gap-1.5">
              <Plus size={16} /> <span className="hidden sm:inline">Log trade</span>
            </Button>

            <button onClick={() => startTour()} title="Take a tour" className="hidden h-9 w-9 place-items-center rounded-[var(--radius-md)] border border-border bg-panel-2 text-muted transition hover:text-text sm:grid">
              <Compass size={16.5} />
            </button>

            <button className="relative grid h-9 w-9 place-items-center rounded-[var(--radius-md)] border border-border bg-panel-2 text-muted transition hover:text-text">
              <Bell size={16.5} />
              <span className="absolute top-2 right-2.5 h-1.5 w-1.5 rounded-full bg-[var(--positive)]" />
            </button>

            <span data-tour="theme"><ThemeToggle /></span>

            <Link href={`/u/${viewer.handle}`} className="ml-0.5" title="Your profile">
              <Avatar name={viewer.name} src={viewer.avatarUrl ?? undefined} size={36} />
            </Link>
          </div>
        </div>
      </header>
      <TradeModal open={tradeOpen} onClose={() => setTradeOpen(false)} />
    </>
  );
}
