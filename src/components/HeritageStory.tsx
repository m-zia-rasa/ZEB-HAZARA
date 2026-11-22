"use client";

import React, { useRef, useState } from "react";
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useLanguage } from "@/context/LanguageContext";
import { usePerf } from "@/context/PerfContext";
import Rosette from "./Rosette";
import GarmentArt from "./GarmentArt";

const COLORS = ["#c9a227", "#8e1f2f", "#14264f", "#2a8f8a"];

/** Scroll-driven story: the section stays pinned while four chapters play and the rosette turns. */
export default function HeritageStory() {
  const { t } = useLanguage();
  const { lite } = usePerf();
  const reduce = !!useReducedMotion() || lite;
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const [i, setI] = useState(0);
  const n = t.story.chapters.length;
  useMotionValueEvent(scrollYProgress, "change", (v) => setI(Math.min(n - 1, Math.max(0, Math.floor(v * n)))));
  const rot = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : 240]);
  const scale = useTransform(scrollYProgress, [0, 0.5, 1], [0.85, 1.05, 0.9]);
  const c = t.story.chapters[i];

  return (
    <section ref={ref} className="relative" style={{ height: reduce ? "auto" : `${n * 90}vh` }}>
      <div className={reduce ? "py-24 px-4" : "sticky top-0 h-[100svh] flex items-center pt-16 px-4 sm:px-6 overflow-hidden"}>
        <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_50%,rgb(var(--bg2))_0%,rgb(var(--bg))_75%)]" />
        <div className="relative max-w-6xl mx-auto w-full grid md:grid-cols-2 gap-8 md:gap-14 items-center">
          <motion.div style={{ rotate: rot, scale }} className="relative mx-auto w-[44vw] md:w-[62vw] max-w-[420px] aspect-square order-2 md:order-1">
            <div className="absolute inset-[12%] rounded-full blur-3xl transition-colors duration-700" style={{ background: COLORS[i] + "55" }} />
            <Rosette className="relative w-full" />
          </motion.div>
          <div className="order-1 md:order-2 text-center md:text-start">
            <p className="text-xs font-bold tracking-[0.3em] text-turq mb-3">{t.story.eyebrow}</p>
            <h2 className="text-3xl sm:text-5xl font-extrabold gold-text mb-5 md:mb-8 leading-snug">{t.story.title}</h2>
            <div className="relative min-h-[9.5rem]">
              <motion.div key={i} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}>
                <div className="flex items-center justify-center md:justify-start gap-4 mb-3">
                  <span className="w-12 h-14 border border-gold/40 rounded-sm p-1 hidden sm:block">
                    <GarmentArt kind="dress" color={COLORS[i]} className="w-full h-full" />
                  </span>
                  <h3 className="text-2xl font-extrabold text-goldsoft">{c.t}</h3>
                </div>
                <p className="text-fg/80 leading-loose max-w-md mx-auto md:mx-0">{c.b}</p>
              </motion.div>
            </div>
            <div className="flex gap-2 mt-6 justify-center md:justify-start" aria-hidden="true">
              {t.story.chapters.map((_, k) => (
                <span key={k} className={`h-1 rounded-full transition-all duration-500 ${k === i ? "w-10 bg-gold" : "w-4 bg-line"}`} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
