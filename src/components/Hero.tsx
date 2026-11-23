"use client";

import React, { useEffect } from "react";
import { motion, useMotionValue, useSpring, useReducedMotion, useScroll, useTransform, Variants } from "framer-motion";
import { ArrowDown } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import Rosette from "./Rosette";
import PatternBand from "./PatternBand";

const EASE = [0.22, 1, 0.36, 1] as const;

// fixed positions so server and client render the same
const sparks = Array.from({ length: 22 }, (_, i) => ({
  left: (i * 37 + 11) % 100,
  top: (i * 53 + 7) % 100,
  size: 2 + (i % 3),
  d: 5 + (i % 5) * 1.3,
  delay: (i % 7) * 0.7,
}));

export default function Hero() {
  const { t } = useLanguage();
  const reduce = !!useReducedMotion();
  const mx = useSpring(useMotionValue(0), { stiffness: 40, damping: 18 });
  const my = useSpring(useMotionValue(0), { stiffness: 40, damping: 18 });
  const rx = useTransform(mx, (v) => v * -30);
  const ry = useTransform(my, (v) => v * -24);
  const { scrollY } = useScroll();
  const rise = useTransform(scrollY, [0, 600], [0, reduce ? 0 : -80]);
  const fade = useTransform(scrollY, [0, 500], [1, 0]);

  useEffect(() => {
    if (reduce) return;
    const move = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      mx.set(e.clientX / window.innerWidth - 0.5);
      my.set(e.clientY / window.innerHeight - 0.5);
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, [reduce, mx, my]);

  const up = (delay: number): Variants => ({
    hidden: { opacity: 0.35, y: 16 },
    show: { opacity: 1, y: 0, transition: { duration: 0.7, delay: delay * 0.5, ease: EASE } },
  });

  return (
    <section id="top" className="relative min-h-[100svh] flex items-center justify-center overflow-hidden px-4 sm:px-6">
      {/* background: lapis glow, then the rosette */}
      <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_45%,rgb(var(--bg2))_0%,rgb(var(--bg))_70%)]" />
      <motion.div aria-hidden="true" style={{ x: rx, y: ry }} className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <motion.div
          initial={{ opacity: 0, scale: 0.8, rotate: -20 }}
          animate={{ opacity: 1, scale: 1, rotate: 0 }}
          transition={{ duration: 2, ease: EASE }}
          className="w-[170vmin] max-w-[1300px] opacity-45"
        >
          <Rosette className="w-full" />
        </motion.div>
      </motion.div>
      <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_50%,transparent_20%,rgb(var(--bg)/0.85)_80%)] pointer-events-none" />
      {/* calm centre so the title is always easy to read */}
      <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_50%_50%,rgb(var(--bg)/0.92)_0%,rgb(var(--bg)/0.7)_45%,transparent_100%)] pointer-events-none" />
      {sparks.map((s, i) => (
        <span
          key={i}
          aria-hidden="true"
          className="drift absolute rounded-full bg-goldsoft"
          style={{ left: `${s.left}%`, top: `${s.top}%`, width: s.size, height: s.size, ["--d" as string]: `${s.d}s`, ["--delay" as string]: `${s.delay}s` }}
        />
      ))}
      <PatternBand className="absolute bottom-0 inset-x-0 opacity-80" />

      {/* text */}
      <motion.div style={{ y: rise, opacity: fade }} className="relative z-10 text-center max-w-3xl pt-24 pb-20 flex flex-col items-center gap-5">
        <motion.p
          variants={up(0.3)}
          initial="hidden"
          animate="show"
          className="latin-display text-xs sm:text-sm tracking-[0.35em] sm:tracking-[0.5em] text-goldsoft"
        >
          {t.tagline}
        </motion.p>
        <motion.h1 variants={up(0.5)} initial="hidden" animate="show" className="font-extrabold leading-[1.2] text-6xl sm:text-8xl">
          <span className="gold-text">{t.brand}</span>
        </motion.h1>
        <motion.p variants={up(0.7)} initial="hidden" animate="show" className="latin-display text-2xl sm:text-3xl tracking-[0.4em] text-fg/90 ps-[0.4em]">
          ZEB HAZARAGI
        </motion.p>
        <motion.div variants={up(0.9)} initial="hidden" animate="show" className="flex items-center gap-4 w-full max-w-xs" aria-hidden="true">
          <span className="h-px flex-1 bg-gradient-to-r from-transparent to-gold" />
          <span className="w-2 h-2 rotate-45 bg-gold" />
          <span className="h-px flex-1 bg-gradient-to-l from-transparent to-gold" />
        </motion.div>
        <motion.p variants={up(1.0)} initial="hidden" animate="show" className="text-lg sm:text-xl text-fg/85 font-light">
          {t.slogan}
        </motion.p>
        <motion.div variants={up(1.2)} initial="hidden" animate="show" className="flex flex-col sm:flex-row gap-3 mt-3">
          <a
            href="#collections"
            className="group inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-sm bg-gold text-bg font-bold text-sm hover:bg-goldsoft transition-colors shadow-[0_0_40px_-10px_rgb(var(--gold))]"
          >
            {t.heroCta1}
            <ArrowDown size={16} className="transition-transform group-hover:translate-y-0.5" />
          </a>
          <a href="#heritage" className="inline-flex items-center justify-center px-8 py-3.5 rounded-sm border border-gold/60 text-fg font-semibold text-sm hover:bg-gold/10 transition-colors">
            {t.heroCta2}
          </a>
        </motion.div>
      </motion.div>
    </section>
  );
}
