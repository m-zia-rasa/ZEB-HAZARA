"use client";

import React, { useEffect, useRef } from "react";
import { usePerf } from "@/context/PerfContext";

/** Slow drifting gold dust behind the whole site. Off for reduced motion; pauses when the tab is hidden. */
export default function GoldDust() {
  const { lite } = usePerf();
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (lite) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const cv = ref.current!;
    const ctx = cv.getContext("2d")!;
    let w = 0, h = 0, raf = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const n = window.innerWidth < 640 ? 28 : 55;
    const ps = Array.from({ length: n }, () => ({
      x: Math.random(), y: Math.random(), r: 0.6 + Math.random() * 1.6,
      vy: 0.02 + Math.random() * 0.05, ph: Math.random() * 6.28, a: 0.25 + Math.random() * 0.5,
    }));
    const resize = () => {
      w = window.innerWidth; h = window.innerHeight;
      cv.width = w * dpr; cv.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);
    let t = 0;
    const tick = () => {
      t += 0.016;
      ctx.clearRect(0, 0, w, h);
      for (const p of ps) {
        p.y -= p.vy * 0.016;
        if (p.y < -0.02) { p.y = 1.02; p.x = Math.random(); }
        const x = (p.x + Math.sin(t * 0.4 + p.ph) * 0.012) * w;
        const al = p.a * (0.55 + 0.45 * Math.sin(t * 1.3 + p.ph));
        ctx.beginPath();
        ctx.fillStyle = `rgba(230,207,134,${al})`;
        ctx.arc(x, p.y * h, p.r, 0, 6.283);
        ctx.fill();
      }
      raf = requestAnimationFrame(tick);
    };
    const vis = () => { cancelAnimationFrame(raf); if (!document.hidden) raf = requestAnimationFrame(tick); };
    document.addEventListener("visibilitychange", vis);
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", resize); document.removeEventListener("visibilitychange", vis); };
  }, [lite]);
  if (lite) return null;
  return <canvas ref={ref} aria-hidden="true" className="fixed inset-0 w-full h-full pointer-events-none z-[1] opacity-70" />;
}
