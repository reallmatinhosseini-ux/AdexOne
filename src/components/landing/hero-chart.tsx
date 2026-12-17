"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useInView } from "motion/react";

const EASE = [0.16, 1, 0.3, 1] as const;

/* Procedurally-generated bullish equity curve with small chop — looks real */
function buildCurve(points = 180) {
  let v = 50;
  const pts: number[] = [];
  for (let i = 0; i < points; i++) {
    // long-term uptrend + sine wave + noise
    v += 0.45 + Math.sin(i / 11) * 0.9 + (Math.random() - 0.5) * 2.4;
    pts.push(v);
  }
  // Normalize into 0..1
  const min = Math.min(...pts), max = Math.max(...pts);
  return pts.map((p) => (p - min) / (max - min));
}

/* Convert to SVG path string across given width/height */
function toPath(curve: number[], width: number, height: number, padY = 0.15) {
  const topPad = height * padY;
  const usable = height - topPad - height * 0.1;
  return curve
    .map((v, i) => {
      const x = (i / (curve.length - 1)) * width;
      const y = topPad + (1 - v) * usable;
      return `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");
}

export function HeroChart() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true });
  const [curve] = useState(() => buildCurve(200));
  const [tick, setTick] = useState(0);

  // Drive a slowly-walking "live" marker along the end of the chart
  useEffect(() => {
    const t = setInterval(() => setTick((x) => x + 1), 1800);
    return () => clearInterval(t);
  }, []);

  const W = 1600, H = 500;
  const path = toPath(curve, W, H);
  const fillPath = path + ` L${W},${H} L0,${H} Z`;

  const last = curve[curve.length - 1];
  const lastX = W;
  const lastY = H * 0.15 + (1 - last) * (H * 0.75);

  return (
    <div ref={ref} className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* Backdrop gradient */}
      <div className="absolute inset-0" style={{ background: "radial-gradient(60% 55% at 50% 30%, rgba(255,255,255,0.06), transparent 70%)" }} />
      {/* Subtle hairline grid */}
      <div className="absolute inset-0 opacity-[0.22]" style={{
        backgroundImage: "linear-gradient(to right, rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.05) 1px, transparent 1px)",
        backgroundSize: "80px 80px",
        maskImage: "radial-gradient(80% 70% at 50% 40%, #000, transparent 90%)",
      }} />

      {/* The chart — full bleed */}
      <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-x-0 bottom-0 h-full w-full" preserveAspectRatio="none">
        <defs>
          <linearGradient id="heroFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="rgba(255,255,255,0.14)" />
            <stop offset="55%" stopColor="rgba(255,255,255,0.03)" />
            <stop offset="100%" stopColor="rgba(255,255,255,0)" />
          </linearGradient>
          <filter id="heroGlow" x="-5%" y="-30%" width="110%" height="160%">
            <feGaussianBlur stdDeviation="3" />
          </filter>
        </defs>

        <motion.path d={fillPath} fill="url(#heroFill)"
          initial={{ opacity: 0 }} animate={inView ? { opacity: 1 } : {}} transition={{ duration: 1.4, ease: EASE, delay: 0.9 }} />
        {/* soft glow line under */}
        <motion.path d={path} fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="2.5" filter="url(#heroGlow)"
          initial={{ pathLength: 0 }} animate={inView ? { pathLength: 1 } : {}} transition={{ duration: 2.4, ease: EASE, delay: 0.2 }} />
        {/* crisp line on top */}
        <motion.path d={path} fill="none" stroke="rgba(255,255,255,0.9)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"
          initial={{ pathLength: 0 }} animate={inView ? { pathLength: 1 } : {}} transition={{ duration: 2.4, ease: EASE, delay: 0.2 }} />

        {/* live marker at the end */}
        <motion.g initial={{ opacity: 0 }} animate={inView ? { opacity: 1 } : {}} transition={{ delay: 2.4 }}>
          <circle cx={lastX - 4} cy={lastY} r="10" fill="rgba(255,255,255,0.15)">
            <animate attributeName="r" values="4;14;4" dur="2.2s" repeatCount="indefinite" />
            <animate attributeName="opacity" values="0.4;0;0.4" dur="2.2s" repeatCount="indefinite" />
          </circle>
          <circle cx={lastX - 4} cy={lastY} r="4" fill="#fff" />
        </motion.g>
      </svg>

      {/* Price labels floating along the right edge */}
      <motion.div
        key={tick}
        initial={{ opacity: 0, x: 8 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5, ease: EASE }}
        className="mono-tag absolute right-6 top-1/2 hidden -translate-y-1/2 flex-col items-end gap-1.5 text-[11px] font-normal text-muted lg:flex"
      >
        <div className="rounded-md border border-border bg-panel/60 px-2 py-1 backdrop-blur-md">
          <span className="text-faint">BALANCE</span> <span className="text-text">$243,479.00</span>
        </div>
        <div className="rounded-md border border-border bg-panel/60 px-2 py-1 backdrop-blur-md">
          <span className="text-faint">GAIN</span> <span className="text-[var(--positive)]">+143.5%</span>
        </div>
      </motion.div>

      {/* Fade overlay so the headline reads */}
      <div className="absolute inset-0" style={{ background: "linear-gradient(to bottom, var(--bg) 0%, transparent 15%, transparent 70%, var(--bg) 100%)" }} />
    </div>
  );
}
