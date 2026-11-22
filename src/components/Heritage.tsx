"use client";

import React from "react";
import { motion } from "framer-motion";
import { useLanguage } from "@/context/LanguageContext";
import Rosette from "./Rosette";

export default function Heritage() {
  const { t } = useLanguage();
  return (
    <section id="heritage" className="relative py-20 sm:py-28 px-4 sm:px-6 overflow-hidden bg-bg2/50 border-y border-gold/20">
      <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-12 md:gap-16 items-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.85, rotate: -25 }}
          whileInView={{ opacity: 1, scale: 1, rotate: 0 }}
          viewport={{ once: true, margin: "-10% 0px" }}
          transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
          className="relative mx-auto w-full max-w-md"
        >
          <div aria-hidden="true" className="absolute inset-[10%] rounded-full bg-gold/20 blur-3xl" />
          <Rosette className="relative w-full" />
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-10% 0px" }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        >
          <p className="text-xs font-bold tracking-[0.3em] text-turq mb-3">{t.heritageEyebrow}</p>
          <h2 className="text-4xl sm:text-5xl font-extrabold gold-text mb-5 leading-snug">{t.heritageTitle}</h2>
          <p className="text-fg/80 leading-loose mb-8">{t.heritageBody}</p>
          <ul className="flex flex-wrap gap-3">
            {t.heritagePoints.map((p) => (
              <li key={p} className="px-5 py-2 border border-gold/50 text-sm font-semibold text-goldsoft rounded-sm bg-bg/40">
                {p}
              </li>
            ))}
          </ul>
        </motion.div>
      </div>
    </section>
  );
}
