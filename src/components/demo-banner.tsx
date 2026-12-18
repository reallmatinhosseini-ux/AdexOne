import Link from "next/link";
import { env } from "@/lib/env";

/**
 * Only renders when the app is running without a database.
 * Thin, dismissible-feeling bar — not intrusive for investor demos.
 */
export function DemoBanner() {
  if (!env.demo) return null;
  return (
    <div className="relative z-[70] border-b border-border bg-panel-2/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-center gap-3 px-6 py-2 text-[12px] text-muted">
        <span className="mono-tag rounded-full border border-border bg-panel-3 px-2 py-0.5 text-[10px] uppercase tracking-wider text-text">Demo</span>
        <span className="hidden sm:inline">Running without a database — sign-up and payments are disabled.</span>
        <span className="sm:hidden">Demo mode.</span>
        <Link href="https://github.com/reallmatinhosseini-ux/AdexOne/blob/main/SETUP.md" target="_blank" className="font-medium text-text hover:underline">
          How to go live →
        </Link>
      </div>
    </div>
  );
}
