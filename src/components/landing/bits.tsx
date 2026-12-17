"use client";

import * as React from "react";
import { motion, useScroll, useTransform, useInView } from "motion/react";

export const EASE = [0.16, 1, 0.3, 1] as const;

/* Masked line that rises from behind a clip — cinematic headline reveal */
export function RiseLine({ children, delay = 0, className }: { children: React.ReactNode; delay?: number; className?: string }) {
  const ref = React.useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.15 });
  return (
    <span ref={ref} className={`block overflow-hidden pb-[0.12em] ${className ?? ""}`}>
      <motion.span className="block" initial={{ y: "115%" }} animate={inView ? { y: 0 } : { y: "115%" }} transition={{ duration: 0.95, ease: EASE, delay }}>
        {children}
      </motion.span>
    </span>
  );
}

export function Fade({ children, delay = 0, y = 18, className }: { children: React.ReactNode; delay?: number; y?: number; className?: string }) {
  return (
    <motion.div initial={{ opacity: 0, y }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-10%" }} transition={{ duration: 0.8, ease: EASE, delay }} className={className}>
      {children}
    </motion.div>
  );
}

/* Scroll parallax wrapper */
export function Parallax({ children, range = 70, className }: { children: React.ReactNode; range?: number; className?: string }) {
  const ref = React.useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [range, -range]);
  return <motion.div ref={ref} style={{ y }} className={className}>{children}</motion.div>;
}

/* Count-up number */
export function Counter({ to, suffix = "", prefix = "", decimals = 0, className }: { to: number; suffix?: string; prefix?: string; decimals?: number; className?: string }) {
  const ref = React.useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-15%" });
  const [v, setV] = React.useState(0);
  React.useEffect(() => {
    if (!inView) return;
    const start = performance.now();
    const dur = 1500;
    let raf = 0;
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / dur);
      const e = 1 - Math.pow(1 - p, 3);
      setV(to * e);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, to]);
  return <span ref={ref} className={className}>{prefix}{v.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}{suffix}</span>;
}

/* Section eyebrow label */
export function Eyebrow({ n, children }: { n: string; children: React.ReactNode }) {
  return (
    <Fade className="mb-5 flex items-center gap-3">
      <span className="font-mono text-[12px] font-medium tracking-[0.2em] text-faint">{n}</span>
      <span className="h-px w-8 bg-border-strong" />
      <span className="font-mono text-[12px] font-semibold uppercase tracking-[0.22em] text-muted">{children}</span>
    </Fade>
  );
}
