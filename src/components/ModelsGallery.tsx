"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, ShoppingBag, X } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useCart } from "@/context/CartContext";
import { formatPrice, pName } from "@/lib/format";
import type { ModelLook } from "@/lib/products";
import Rosette from "./Rosette";

export default function ModelsGallery({ looks }: { looks: ModelLook[] }) {
  const { t, language, isRTL } = useLanguage();
  const { add } = useCart();
  const [open, setOpen] = useState<number | null>(null);
  const [color, setColor] = useState(0);
  const [size, setSize] = useState(0);

  const go = useCallback(
    (d: number) => {
      setOpen((o) => (o === null ? o : (o + d + looks.length) % looks.length));
      setColor(0);
      setSize(0);
    },
    [looks.length]
  );

  useEffect(() => {
    if (open === null) return;
    const k = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowRight") go(isRTL ? -1 : 1);
      if (e.key === "ArrowLeft") go(isRTL ? 1 : -1);
    };
    window.addEventListener("keydown", k);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", k);
      document.body.style.overflow = "";
    };
  }, [open, go, isRTL]);

  const cur = open !== null ? looks[open] : null;
  const Prev = isRTL ? ArrowRight : ArrowLeft;
  const Next = isRTL ? ArrowLeft : ArrowRight;

  return (
    <section className="pt-32 pb-24 px-4 sm:px-6 relative overflow-hidden">
      <div aria-hidden="true" className="absolute -top-40 start-1/2 -translate-x-1/2 w-[900px] opacity-10 pointer-events-none">
        <Rosette className="w-full" spin={false} detail={2} />
      </div>
      <div className="relative max-w-7xl mx-auto">
        <p className="text-xs font-bold tracking-[0.3em] text-turq mb-3">{t.models.nav}</p>
        <h1 className="text-3xl sm:text-5xl font-extrabold gold-text mb-4 w-fit">{t.models.title}</h1>
        <p className="text-fg/75 max-w-2xl leading-loose mb-10">{t.models.sub}</p>

        <div className="columns-2 md:columns-3 lg:columns-4 gap-3 sm:gap-5 [&>*]:mb-3 sm:[&>*]:mb-5">
          {looks.map((l, i) => (
            <motion.button
              key={`${l.product.slug}-${i}`}
              type="button"
              onClick={() => { setOpen(i); setColor(0); setSize(0); }}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.5, delay: (i % 4) * 0.06 }}
              className="group relative block w-full break-inside-avoid rounded-sm overflow-hidden border border-gold/25 hover:border-gold/70 transition-colors text-start"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={l.src} alt={pName(l.product, language)} width={450} height={600} loading={i < 4 ? "eager" : "lazy"} decoding="async" className="w-full h-auto block transition-transform duration-700 group-hover:scale-105" />
              <span className="absolute inset-x-0 bottom-0 p-3 pt-10 bg-gradient-to-t from-black/80 to-transparent">
                <span className="block text-sm font-bold text-white leading-snug">{pName(l.product, language)}</span>
                <span className="block text-xs text-goldsoft font-semibold">{formatPrice(l.product.price_afn, language)} {t.shop.currency}</span>
              </span>
            </motion.button>
          ))}
        </div>
      </div>

      <AnimatePresence>
        {cur && (
          <motion.div
            key="lb"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[80] bg-black/85 backdrop-blur-sm overflow-y-auto"
            onClick={() => setOpen(null)}
            role="dialog"
            aria-modal="true"
          >
            <div className="min-h-full grid place-items-center p-3 sm:p-6">
              <div onClick={(e) => e.stopPropagation()} className="relative w-full max-w-4xl bg-bg border border-gold/40 rounded-sm grid md:grid-cols-2">
                <button type="button" onClick={() => setOpen(null)} aria-label={t.models.close} className="absolute top-3 end-3 z-10 w-9 h-9 grid place-items-center rounded-full bg-bg/80 border border-gold/40 text-fg"><X size={16} /></button>
                <div className="relative bg-bg2 max-h-[60vh] md:max-h-[85vh] overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img key={cur.src} src={cur.src} alt={pName(cur.product, language)} className="w-full h-full object-contain md:object-cover animate-[fadein_.4s_ease]" />
                  <span className="absolute top-3 start-3 text-[11px] font-bold px-2.5 py-1 bg-bg/80 text-goldsoft border border-gold/40 rounded-sm">{t.models.onModel}</span>
                  {looks.length > 1 && (
                    <>
                      <button type="button" onClick={() => go(-1)} aria-label={t.models.prev} className="absolute top-1/2 -translate-y-1/2 start-2 w-9 h-9 grid place-items-center rounded-full bg-bg/80 border border-gold/40"><Prev size={16} /></button>
                      <button type="button" onClick={() => go(1)} aria-label={t.models.next} className="absolute top-1/2 -translate-y-1/2 end-2 w-9 h-9 grid place-items-center rounded-full bg-bg/80 border border-gold/40"><Next size={16} /></button>
                    </>
                  )}
                </div>
                <div className="p-5 sm:p-7 flex flex-col">
                  <p className="text-xs font-bold tracking-[0.25em] text-turq mb-2">{t.categories[cur.product.category][0]} · {open! + 1}/{looks.length}</p>
                  <h2 className="text-2xl font-extrabold text-fg leading-snug mb-2">{pName(cur.product, language)}</h2>
                  <p className="text-2xl font-extrabold gold-text mb-4 w-fit">{formatPrice(cur.product.price_afn, language)} <span className="text-sm">{t.shop.currency}</span></p>

                  <p className="text-sm font-bold text-mute mb-2">{t.shop.color}: <span className="text-fg">{cur.product.colors[color]?.[language]}</span></p>
                  <div className="flex gap-2.5 mb-5">
                    {cur.product.colors.map((c, i) => (
                      <button key={c.hex} type="button" onClick={() => setColor(i)} aria-label={c[language]} aria-pressed={color === i} className={`w-8 h-8 rounded-full border-2 transition-all ${color === i ? "border-gold scale-110" : "border-fg/25"}`} style={{ background: c.hex }} />
                    ))}
                  </div>
                  <p className="text-sm font-bold text-mute mb-2">{t.shop.size}</p>
                  <div className="flex flex-wrap gap-2 mb-6">
                    {cur.product.sizes.map((s, i) => (
                      <button key={s} type="button" onClick={() => setSize(i)} aria-pressed={size === i} className={`min-w-11 px-3 py-1.5 text-sm font-bold rounded-sm border transition-colors ${size === i ? "bg-gold text-bg border-gold" : "border-line text-fg/80 hover:border-gold/60"}`}>{s}</button>
                    ))}
                  </div>

                  <div className="mt-auto flex flex-wrap gap-3">
                    <button
                      type="button"
                      disabled={cur.product.in_stock === false}
                      onClick={() => { add(cur.product, cur.product.colors[color], cur.product.sizes[size]); setOpen(null); }}
                      className="inline-flex items-center gap-2 px-6 py-3 rounded-sm bg-crimson text-white font-bold text-sm hover:brightness-125 disabled:opacity-50 transition-all"
                    >
                      <ShoppingBag size={15} /> {cur.product.in_stock === false ? t.cart.soldOut : t.models.addNow}
                    </button>
                    <Link href={`/shop/${cur.product.slug}`} className="inline-flex items-center px-6 py-3 rounded-sm border border-gold/60 text-goldsoft font-bold text-sm hover:bg-gold/10 transition-colors">{t.models.viewProduct}</Link>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
