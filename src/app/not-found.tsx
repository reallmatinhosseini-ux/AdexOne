import Link from "next/link";
import { Wordmark } from "@/components/brand";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-bg px-6 text-center">
      <Wordmark size={14} />
      <div className="mt-10">
        <div className="mono-tag text-[11px] uppercase tracking-[0.2em] text-faint">404</div>
        <h1 className="mt-4 text-[32px] font-medium tracking-tight text-text">Page not found</h1>
        <p className="mt-2 max-w-sm text-[14px] text-muted">
          The page you&apos;re looking for doesn&apos;t exist or has moved.
        </p>
      </div>
      <div className="mt-8 flex gap-3">
        <Link href="/" className="rounded-full border border-border px-4 py-2 text-[13px] text-text hover:bg-panel-3">
          Go home
        </Link>
        <Link href="/dashboard" className="rounded-full bg-[var(--primary)] px-4 py-2 text-[13px] font-medium text-[var(--primary-fg)] hover:bg-[var(--primary-hover)]">
          Dashboard
        </Link>
      </div>
    </div>
  );
}
