"use client";

import React from "react";
import { useLanguage } from "@/context/LanguageContext";
import { usePerf } from "@/context/PerfContext";
import PatternBand from "./PatternBand";

/** Contact block and footer in one: real contact details arrive in a later stage. */
export default function Footer() {
  const { t } = useLanguage();
  const { lite, setLite } = usePerf();
  return (
    <footer id="contact" className="pt-20">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center mb-16">
        <h2 className="text-3xl sm:text-4xl font-extrabold gold-text mb-4 leading-snug">{t.contactTitle}</h2>
        <p className="text-mute leading-relaxed">{t.contactBody}</p>
      </div>
      <PatternBand />
      <div className="bg-bg2/60 px-4 sm:px-6 py-10 text-center">
        <p className="text-xl font-extrabold gold-text">{t.brand}</p>
        <p className="latin-display text-xs tracking-[0.4em] text-mute mt-1 mb-5">{t.tagline}</p>
        <button
          onClick={() => setLite(!lite)}
          title={t.perf.hint}
          className="mb-5 px-4 py-1.5 text-xs border border-gold/40 rounded-full text-goldsoft hover:bg-gold/10 transition-colors"
        >
          {lite ? t.perf.full : t.perf.lite}
        </button>
        <p className="text-xs text-mute max-w-xl mx-auto leading-relaxed mb-2">{t.demoNote}</p>
        <p className="text-xs text-mute/80">{t.builtBy}</p>
        <p className="text-xs text-mute/60 mt-2">© {new Date().getFullYear()} {t.rights}</p>
      </div>
    </footer>
  );
}
