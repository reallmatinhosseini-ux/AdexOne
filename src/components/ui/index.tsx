"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

/* ---------------- Card ---------------- */
export function Card({
  className,
  children,
  as: Tag = "div",
  ...props
}: React.HTMLAttributes<HTMLDivElement> & { as?: React.ElementType }) {
  return (
    <Tag
      className={cn(
        "surface rounded-[var(--radius-lg)] border border-border",
        className
      )}
      {...props}
    >
      {children}
    </Tag>
  );
}

export function CardHeader({
  title,
  subtitle,
  action,
  className,
}: {
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex items-start justify-between gap-3 px-5 pt-4 pb-3", className)}>
      <div className="min-w-0">
        <h3 className="text-[15px] font-semibold tracking-tight text-text">{title}</h3>
        {subtitle && <p className="mt-0.5 text-[12.5px] text-muted">{subtitle}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

/* ---------------- Button ---------------- */
type ButtonVariant = "primary" | "secondary" | "ghost" | "outline" | "danger";
type ButtonSize = "sm" | "md" | "lg" | "icon";

const btnBase =
  "inline-flex items-center justify-center gap-2 font-medium whitespace-nowrap rounded-[var(--radius-md)] transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] disabled:opacity-50 disabled:pointer-events-none active:scale-[0.98] select-none";

const btnVariants: Record<ButtonVariant, string> = {
  primary:
    "bg-[var(--primary)] text-[var(--primary-fg)] hover:bg-[var(--primary-hover)]",
  secondary: "bg-panel-3 text-text hover:bg-[var(--border)] border border-border",
  ghost: "text-text-2 hover:text-text hover:bg-panel-3",
  outline: "border border-border-strong text-text hover:bg-panel-3",
  danger: "bg-[var(--negative)] text-white hover:opacity-90",
};

const btnSizes: Record<ButtonSize, string> = {
  sm: "h-8 px-3 text-[13px]",
  md: "h-9.5 px-4 text-[13.5px]",
  lg: "h-11 px-5 text-[14.5px]",
  icon: "h-9 w-9",
};

export function Button({
  variant = "secondary",
  size = "md",
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
}) {
  return (
    <button className={cn(btnBase, btnVariants[variant], btnSizes[size], className)} {...props} />
  );
}

/* ---------------- Badge / Pill ---------------- */
type Tone = "neutral" | "positive" | "negative" | "warning" | "info" | "violet" | "accent";

const toneMap: Record<Tone, string> = {
  neutral: "bg-panel-3 text-muted border-border",
  positive: "text-[var(--positive)] border-transparent",
  negative: "text-[var(--negative)] border-transparent",
  warning: "text-[var(--warning)] border-transparent",
  info: "text-[var(--info)] border-transparent",
  violet: "text-[var(--violet)] border-transparent",
  accent: "text-[var(--accent)] border-transparent",
};
const toneBg: Record<Tone, string> = {
  neutral: "",
  positive: "bg-[var(--positive-soft)]",
  negative: "bg-[var(--negative-soft)]",
  warning: "bg-[var(--warning-soft)]",
  info: "bg-[var(--info-soft)]",
  violet: "bg-[var(--violet-soft)]",
  accent: "bg-[var(--accent-soft)]",
};

export function Badge({
  tone = "neutral",
  className,
  children,
}: {
  tone?: Tone;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11.5px] font-medium tabular",
        toneMap[tone],
        toneBg[tone],
        className
      )}
    >
      {children}
    </span>
  );
}

/* ---------------- Avatar ---------------- */
export function Avatar({
  name,
  src,
  size = 36,
  className,
}: {
  name: string;
  src?: string;
  size?: number;
  className?: string;
}) {
  const initials = name
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
  const hue = React.useMemo(() => {
    let h = 0;
    for (let i = 0; i < name.length; i++) h = name.charCodeAt(i) + ((h << 5) - h);
    return Math.abs(h) % 360;
  }, [name]);

  return (
    <div
      className={cn(
        "relative flex shrink-0 items-center justify-center overflow-hidden rounded-full font-semibold text-white",
        className
      )}
      style={{
        width: size,
        height: size,
        fontSize: size * 0.38,
        background: src ? undefined : `linear-gradient(135deg, hsl(${hue} 65% 45%), hsl(${(hue + 40) % 360} 70% 35%))`,
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {src ? <img src={src} alt={name} className="h-full w-full object-cover" /> : initials}
    </div>
  );
}

/* ---------------- Input ---------------- */
export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => (
    <input
      ref={ref}
      className={cn(
        "h-10 w-full rounded-[var(--radius-md)] border border-border bg-panel-2 px-3.5 text-[14px] text-text placeholder:text-faint transition-colors focus:border-[var(--accent)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]",
        className
      )}
      {...props}
    />
  )
);
Input.displayName = "Input";

export function Label({ className, ...props }: React.LabelHTMLAttributes<HTMLLabelElement>) {
  return <label className={cn("mb-1.5 block text-[13px] font-medium text-text-2", className)} {...props} />;
}

/* ---------------- Segmented control ---------------- */
export function Segmented<T extends string>({
  options,
  value,
  onChange,
  size = "md",
  className,
}: {
  options: { label: string; value: T }[];
  value: T;
  onChange: (v: T) => void;
  size?: "sm" | "md";
  className?: string;
}) {
  return (
    <div
      className={cn(
        "inline-flex items-center gap-0.5 rounded-[var(--radius-md)] border border-border bg-panel-2 p-0.5",
        className
      )}
    >
      {options.map((o) => (
        <button
          key={o.value}
          onClick={() => onChange(o.value)}
          className={cn(
            "rounded-[7px] font-medium transition-all",
            size === "sm" ? "px-2.5 py-1 text-[12px]" : "px-3 py-1.5 text-[12.5px]",
            value === o.value
              ? "bg-panel text-text shadow-[var(--shadow)]"
              : "text-muted hover:text-text"
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/* ---------------- Progress ---------------- */
export function Progress({ value, tone = "accent", className }: { value: number; tone?: Tone; className?: string }) {
  const color = {
    accent: "var(--accent)",
    positive: "var(--positive)",
    negative: "var(--negative)",
    warning: "var(--warning)",
    info: "var(--info)",
    violet: "var(--violet)",
    neutral: "var(--muted)",
  }[tone];
  return (
    <div className={cn("h-1.5 w-full overflow-hidden rounded-full bg-panel-3", className)}>
      <div className="h-full rounded-full transition-all" style={{ width: `${Math.min(100, Math.max(0, value))}%`, background: color }} />
    </div>
  );
}

/* ---------------- Skeleton ---------------- */
export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("skeleton rounded-[var(--radius-md)]", className)} />;
}

/* ---------------- Switch ---------------- */
export function Switch({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={cn(
        "relative h-6 w-11 shrink-0 rounded-full border transition-colors",
        checked ? "border-transparent bg-accent" : "border-border bg-panel-3"
      )}
    >
      <span
        className={cn(
          "absolute top-0.5 left-0.5 h-4.5 w-4.5 rounded-full bg-white shadow transition-transform",
          checked && "translate-x-5"
        )}
        style={{ height: 18, width: 18 }}
      />
    </button>
  );
}

/* ---------------- Delta (change indicator) ---------------- */
export function Delta({ value, suffix = "%", className }: { value: number; suffix?: string; className?: string }) {
  const up = value >= 0;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-0.5 text-[12.5px] font-semibold tabular",
        up ? "text-[var(--positive)]" : "text-[var(--negative)]",
        className
      )}
    >
      <svg width="11" height="11" viewBox="0 0 12 12" fill="none" className={cn(!up && "rotate-180")}>
        <path d="M6 2.5L6 9.5M6 2.5L3 5.5M6 2.5L9 5.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {Math.abs(value).toFixed(2)}
      {suffix}
    </span>
  );
}

/* ---------------- Tabs (uncontrolled-ish) ---------------- */
export function Tabs<T extends string>({
  tabs,
  value,
  onChange,
  className,
}: {
  tabs: { label: React.ReactNode; value: T; badge?: React.ReactNode }[];
  value: T;
  onChange: (v: T) => void;
  className?: string;
}) {
  return (
    <div className={cn("flex items-center gap-6 border-b border-border", className)}>
      {tabs.map((t) => (
        <button
          key={t.value}
          onClick={() => onChange(t.value)}
          className={cn(
            "relative -mb-px flex items-center gap-1.5 pb-3 text-[13.5px] font-medium transition-colors",
            value === t.value ? "text-text" : "text-muted hover:text-text-2"
          )}
        >
          {t.label}
          {t.badge}
          {value === t.value && (
            <span className="absolute inset-x-0 -bottom-px h-0.5 rounded-full bg-accent" />
          )}
        </button>
      ))}
    </div>
  );
}
