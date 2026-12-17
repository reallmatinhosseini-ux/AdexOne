"use client";

import { motion } from "motion/react";
import { Wordmark } from "@/components/brand";

/**
 * Minimal, premium loading screen.
 * Logo + thin progress line. Fades out when its parent route is ready.
 */
export function Loader({ label = "Loading" }: { label?: string }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="fixed inset-0 z-[80] flex items-center justify-center bg-bg"
    >
      <div className="flex flex-col items-center">
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        >
          <Wordmark size={14} />
        </motion.div>

        {/* indeterminate thin line */}
        <div className="mt-6 h-[2px] w-32 overflow-hidden rounded-full bg-border">
          <motion.div
            className="h-full w-1/3 rounded-full bg-text"
            animate={{ x: ["-100%", "400%"] }}
            transition={{ duration: 1.1, ease: [0.4, 0, 0.2, 1], repeat: Infinity }}
          />
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="mono-tag mt-4 text-[10.5px] uppercase tracking-[0.2em] text-faint"
        >
          {label}
        </motion.div>
      </div>
    </motion.div>
  );
}

/** Inline, compact loader for panels within a page. */
export function InlineLoader({ height = 200, label }: { height?: number; label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center" style={{ height }}>
      <div className="h-[2px] w-24 overflow-hidden rounded-full bg-border">
        <motion.div
          className="h-full w-1/3 rounded-full bg-text"
          animate={{ x: ["-100%", "400%"] }}
          transition={{ duration: 1.1, ease: [0.4, 0, 0.2, 1], repeat: Infinity }}
        />
      </div>
      {label && (
        <div className="mono-tag mt-3 text-[10.5px] uppercase tracking-[0.18em] text-faint">{label}</div>
      )}
    </div>
  );
}
