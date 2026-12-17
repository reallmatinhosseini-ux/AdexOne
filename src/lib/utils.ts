import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(value: number, opts: { sign?: boolean; decimals?: number } = {}) {
  const { sign = false, decimals = 2 } = opts;
  const abs = Math.abs(value);
  const str = abs.toLocaleString("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  const prefix = value < 0 ? "-$" : sign ? "+$" : "$";
  return `${prefix}${str}`;
}

export function formatNumber(value: number, decimals = 0) {
  return value.toLocaleString("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export function formatPercent(value: number, withSign = true) {
  const s = value.toFixed(2);
  return `${withSign && value > 0 ? "+" : ""}${s}%`;
}

export function formatR(value: number) {
  return `${value > 0 ? "+" : ""}${value.toFixed(2)}R`;
}

export function compact(value: number) {
  return Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(value);
}

export function cx(cond: boolean, a: string, b = "") {
  return cond ? a : b;
}
