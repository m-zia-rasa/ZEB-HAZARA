"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { usePerf } from "@/context/PerfContext";
import { formatPrice, pName } from "@/lib/format";
import type { CategorySlug, Product } from "@/lib/products";
import ProductCard from "../ProductCard";

// three.js is heavy: load it only here, only in the browser.
const Rail3D = dynamic(() => import("./Rail3D"), { ssr: false });

const cats: CategorySlug[] = ["women", "men", "kids", "crafts"];

function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

export default function Showroom({ products }: { products: Product[] }) {
  const { t, language, isRTL } = useLanguage();
  const { lite: perfLite } = usePerf();
  const reduce = !!useReducedMotion();
  const [cat, setCat] = useState<CategorySlug | "all">("all");
  const [selected, setSelected] = useState<string | null>(null);
  const [colors, setColors] = useState<Record<string, string>>({});
  const [mode, setMode] = useState<"checking" | "3d" | "lite">("checking");
  const [narrow, setNarrow] = useState(false);

  useEffect(() => {
    const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
    const weak = (nav.deviceMemory ?? 8) <= 2 || (nav.hardwareConcurrency ?? 8) <= 2 || !!nav.connection?.saveData;
    let saved: string | null = null;
    try {
      saved = localStorage.getItem("zeb-3d");
    } catch {}
    if (!hasWebGL()) setMode("lite");
    else if (saved === "3d" || saved === "lite") setMode(saved);
    else setMode(weak || perfLite ? "lite" : "3d");
    const mq = window.matchMedia("(max-width: 767px)");
    const on = () => setNarrow(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, [perfLite]);

  const choose = (m: "3d" | "lite") => {
    setMode(m);
    try {
      localStorage.setItem("zeb-3d", m);
    } catch {}
  };

  const items = useMemo(() => products.filter((p) => cat === "all" || p.category === cat), [products, cat]);
  const sign: 1 | -1 = isRTL ? -1 : 1;
  const sel = items.find((p) => p.slug === selected) ?? null;

  useEffect(() => {
    if (selected && !items.some((p) => p.slug === selected)) setSelected(null);
  }, [items, selected]);

  // step to the neighbour on the left/right of the screen
  const step = useCallback(
    (screenDir: 1 | -1) => {
      if (!items.length) return;
      const i = sel ? items.indexOf(sel) : screenDir * sign === 1 ? -1 : items.length;
      const next = Math.min(items.length - 1, Math.max(0, i + screenDir * sign));
      setSelected(items[next].slug);
    },
    [items, sel, sign],
  );

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (mode !== "3d") return;
      if (e.key === "Escape") setSelected(null);
      else if (e.key === "ArrowRight") step(1);
      else if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [mode, step]);

  const catName = (c: CategorySlug) => t.categories[c][0];

  return (
    <div className="max-w-7xl mx-auto">
      <div className="text-center max-w-2xl mx-auto mb-8">
        <h1 className="text-4xl sm:text-5xl font-extrabold gold-text mb-3 leading-snug">{t.room.title}</h1>
        <p className="text-mute leading-relaxed">{t.room.sub}</p>
      </div>

      <div className="flex flex-wrap justify-center gap-2 mb-6" role="tablist">
        {(["all", ...cats] as const).map((c) => (
          <button
            key={c}
            role="tab"
            aria-selected={cat === c}
            onClick={() => setCat(c)}
            className={`px-5 py-2 text-sm font-bold rounded-full border transition-colors ${
              cat === c ? "bg-gold text-bg border-gold" : "border-line text-fg/80 hover:border-gold/60"
            }`}
          >
            {c === "all" ? t.shop.all : catName(c)}
          </button>
        ))}
      </div>

      {mode === "3d" && (
        <div className="relative h-[60vh] min-h-[440px] max-h-[640px] overflow-hidden rounded-sm border border-gold/40 bg-[#0b1633]">
          <Rail3D items={items} sign={sign} selected={selected} colors={colors} reduce={reduce} narrow={narrow} onSelect={setSelected} />
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 shadow-[inset_0_0_120px_rgba(5,10,30,0.8)]" />

          {/* hint */}
          <p className="pointer-events-none absolute top-4 inset-x-0 text-center text-xs text-[#a7b0cc]">
            {sel ? t.room.hintTurn : t.room.hintMove}
          </p>

          {/* prev / next */}
          {[-1, 1].map((d) => (
            <button
              key={d}
              onClick={() => step(d as 1 | -1)}
              aria-label={(d * sign === 1) ? t.room.next : t.room.prev}
              className={`absolute top-1/2 -translate-y-1/2 ${d === -1 ? "left-2 sm:left-4" : "right-2 sm:right-4"} w-10 h-10 rounded-full border border-gold/50 bg-[#0b1633]/70 text-[#e6cf86] flex items-center justify-center hover:bg-gold/20 transition-colors`}
            >
              {d === -1 ? <ChevronLeft size={20} /> : <ChevronRight size={20} />}
            </button>
          ))}

          {/* selected panel */}
          <AnimatePresence>
            {sel && (
              <motion.div
                key={sel.slug}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 20 }}
                transition={{ duration: 0.4 }}
                className="absolute inset-x-3 bottom-3 sm:inset-x-auto sm:bottom-5 sm:start-5 sm:w-80 p-5 rounded-sm bg-[#0b1633]/90 backdrop-blur-md border border-gold/50 text-[#f1e9d6]"
              >
                <button onClick={() => setSelected(null)} aria-label={t.room.close} className="absolute top-3 end-3 text-[#a7b0cc] hover:text-white">
                  <X size={18} />
                </button>
                <p className="text-[11px] font-bold tracking-[0.2em] text-[#2a8f8a] mb-1">{catName(sel.category)}</p>
                <h2 className="text-lg font-extrabold leading-snug pe-6 mb-1">{pName(sel, language)}</h2>
                <p className="text-[#e6cf86] font-extrabold mb-3">
                  {formatPrice(sel.price_afn, language)} <span className="text-xs font-semibold text-[#a7b0cc]">{t.shop.currency}</span>
                </p>
                <div className="flex gap-2 mb-4">
                  {sel.colors.map((c) => {
                    const on = (colors[sel.slug] ?? sel.accent) === c.hex;
                    return (
                      <button
                        key={c.hex}
                        aria-label={c[language]}
                        aria-pressed={on}
                        onClick={() => setColors((m) => ({ ...m, [sel.slug]: c.hex }))}
                        className={`w-7 h-7 rounded-full border-2 transition-transform ${on ? "border-[#e6cf86] scale-110" : "border-white/30"}`}
                        style={{ background: c.hex }}
                      />
                    );
                  })}
                </div>
                <Link href={`/shop/${sel.slug}`} className="inline-flex items-center justify-center w-full px-5 py-2.5 rounded-sm bg-gold text-[#0b1633] font-bold text-sm hover:bg-[#e6cf86] transition-colors">
                  {t.room.details}
                </Link>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {mode === "checking" && <div className="h-[60vh] flex items-center justify-center text-mute text-sm">{t.room.loading}</div>}

      {mode === "lite" && (
        <div>
          <p className="text-center text-xs text-mute mb-6">{t.room.liteNote}</p>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
            {items.map((p, i) => (
              <ProductCard key={p.slug} p={p} index={i} />
            ))}
          </div>
        </div>
      )}

      {mode !== "checking" && (
        <div className="text-center mt-6">
          <button
            onClick={() => choose(mode === "3d" ? "lite" : "3d")}
            className="text-xs font-semibold text-mute hover:text-gold border border-line rounded-full px-4 py-1.5 transition-colors"
          >
            {mode === "3d" ? t.room.disable3d : t.room.enable3d}
          </button>
        </div>
      )}
    </div>
  );
}
