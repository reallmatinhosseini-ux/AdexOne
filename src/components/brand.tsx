import { cn } from "@/lib/utils";

/**
 * ADEX ONE — typographic wordmark.
 * Wide-tracked, light-weight uppercase. "ADEX" solid, "ONE" hairline.
 */
export function Wordmark({
  size = 16,
  className,
  tone = "text",
}: {
  size?: number;
  className?: string;
  tone?: "text" | "muted";
  showTag?: boolean;
}) {
  return (
    <span
      className={cn(
        "font-display select-none uppercase leading-none",
        tone === "muted" ? "text-muted" : "text-text",
        className
      )}
      style={{ fontSize: size, letterSpacing: "0.3em" }}
    >
      <span style={{ fontWeight: 600 }}>ADEX</span>
      <span style={{ fontWeight: 400, marginLeft: "0.3em" }} className="text-muted">ONE</span>
    </span>
  );
}

/** Compact monogram for collapsed states. */
export function Monogram({ size = 30, className }: { size?: number; className?: string }) {
  return (
    <span
      className={cn("font-display grid place-items-center uppercase text-text", className)}
      style={{ width: size, height: size, fontSize: size * 0.42, fontWeight: 600, letterSpacing: "0.04em" }}
    >
      AO
    </span>
  );
}

// Back-compat alias
export const Logo = Monogram;
