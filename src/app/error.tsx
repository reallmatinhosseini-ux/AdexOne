"use client";

import { useEffect } from "react";
import { Wordmark } from "@/components/brand";

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  const msg = error.message === "DEMO_MODE"
    ? "This area needs a database. The live demo is read-only — connect DATABASE_URL to enable it."
    : error.message?.startsWith("UPGRADE_REQUIRED")
    ? "This feature is only available on a higher plan."
    : error.message === "UNAUTHORIZED"
    ? "Please sign in to continue."
    : error.message === "FORBIDDEN"
    ? "You don't have permission to access this page."
    : "Something went wrong on our end.";

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-bg px-6 text-center">
      <Wordmark size={14} />
      <div className="mt-10">
        <div className="mono-tag text-[11px] uppercase tracking-[0.2em] text-faint">Error</div>
        <h1 className="mt-4 text-[26px] font-medium tracking-tight text-text">{msg}</h1>
        {error.digest && (
          <p className="mt-2 font-mono text-[11px] text-faint">Ref: {error.digest}</p>
        )}
      </div>
      <div className="mt-8 flex gap-3">
        <button onClick={reset} className="rounded-full border border-border px-4 py-2 text-[13px] text-text hover:bg-panel-3">
          Try again
        </button>
        <a href="/dashboard" className="rounded-full bg-[var(--primary)] px-4 py-2 text-[13px] font-medium text-[var(--primary-fg)] hover:bg-[var(--primary-hover)]">
          Go to dashboard
        </a>
      </div>
    </div>
  );
}
