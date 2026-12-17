"use client";

import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { cn } from "@/lib/utils";

export function ThemeToggle({ className }: { className?: string }) {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const isDark = theme === "dark";

  return (
    <button
      aria-label="Toggle theme"
      onClick={() => setTheme(isDark ? "light" : "dark")}
      className={cn(
        "grid h-9 w-9 place-items-center rounded-[var(--radius-md)] border border-border bg-panel-2 text-muted transition-colors hover:text-text",
        className
      )}
    >
      {mounted ? (
        isDark ? <Sun size={16.5} /> : <Moon size={16.5} />
      ) : (
        <div className="h-4 w-4" />
      )}
    </button>
  );
}
