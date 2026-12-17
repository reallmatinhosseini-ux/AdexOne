"use client";

import { useEffect, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";

/**
 * Thin top-of-page progress bar that triggers on link clicks and fades on route change.
 * Intercepts all same-origin anchor clicks to show instant feedback.
 */
export function NavProgress() {
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // When route actually changes, finish the bar.
  useEffect(() => {
    if (!loading) return;
    setProgress(100);
    const t = setTimeout(() => {
      setLoading(false);
      setProgress(0);
    }, 260);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, searchParams?.toString()]);

  // Intercept link clicks to start the bar immediately
  useEffect(() => {
    function onClick(e: MouseEvent) {
      const target = (e.target as HTMLElement)?.closest("a") as HTMLAnchorElement | null;
      if (!target) return;
      if (target.target === "_blank" || target.hasAttribute("download")) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (e.button !== 0) return;
      const href = target.getAttribute("href");
      if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:")) return;
      try {
        const url = new URL(target.href, window.location.href);
        if (url.origin !== window.location.origin) return;
        if (url.pathname === window.location.pathname && url.search === window.location.search) return;
      } catch {
        return;
      }
      setLoading(true);
      setProgress(0);
      // Fake trickle
      let p = 0;
      const id = setInterval(() => {
        p += Math.random() * 18;
        if (p > 85) { clearInterval(id); return; }
        setProgress(p);
      }, 140);
    }
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  return (
    <AnimatePresence>
      {loading && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="pointer-events-none fixed inset-x-0 top-0 z-[90] h-[2px]"
        >
          <motion.div
            className="h-full bg-text"
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            style={{ boxShadow: "0 0 8px rgba(255,255,255,0.4)" }}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
