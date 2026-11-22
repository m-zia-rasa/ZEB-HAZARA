"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { formatPrice } from "@/lib/format";
import type { CartLine } from "@/context/CartContext";

interface Last { code: string; total: number; saved: boolean; name: string; lines: CartLine[] }

export default function SuccessClient() {
  const { t, language } = useLanguage();
  const [o, setO] = useState<Last | null | undefined>(undefined);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("zeb-last-order");
      setO(raw ? JSON.parse(raw) : null);
    } catch {
      setO(null);
    }
  }, []);

  if (o === undefined) return <div className="min-h-screen" />;
  if (!o)
    return (
      <section className="pt-36 pb-24 px-4 text-center">
        <p className="text-mute mb-6">{t.cart.noOrder}</p>
        <Link href="/shop" className="px-7 py-3 rounded-sm bg-gold text-bg font-bold text-sm">{t.cart.back}</Link>
      </section>
    );

  const nm = (l: CartLine) => (language === "fa" ? l.name_fa : language === "ps" ? l.name_ps : l.name_en);
  return (
    <section className="pt-36 pb-24 px-4 text-center relative overflow-hidden">
      {Array.from({ length: 14 }).map((_, i) => (
        <motion.span
          key={i}
          className="absolute w-2 h-2 rotate-45 bg-gold/70"
          style={{ left: `${6 + i * 6.6}%`, top: "18%" }}
          initial={{ opacity: 0, y: 0 }}
          animate={{ opacity: [0, 1, 0], y: [0, 90 + (i % 4) * 40], rotate: 225 }}
          transition={{ duration: 2.4, delay: 0.3 + (i % 5) * 0.15, ease: "easeOut" }}
        />
      ))}
      <div className="max-w-xl mx-auto relative">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 220, damping: 14 }}
          className="mx-auto w-20 h-20 rounded-full border-2 border-gold flex items-center justify-center text-gold shadow-[0_0_50px_-8px_rgb(var(--gold))]"
        >
          <Check size={38} />
        </motion.div>
        <h1 className="mt-8 text-3xl sm:text-4xl font-extrabold gold-text">{t.cart.successTitle}</h1>
        <p className="mt-4 text-mute">{t.cart.successBody}</p>
        <div className="mt-8 border border-gold/40 rounded-sm p-6 bg-bg2/40">
          <p className="text-xs text-mute tracking-widest">{t.cart.codeLabel}</p>
          <p dir="ltr" className="text-3xl font-extrabold tracking-[0.25em] text-goldsoft mt-1">{o.code}</p>
          <span className="inline-block mt-3 text-[11px] px-3 py-1 rounded-full border border-gold/50 text-goldsoft">{t.cart.successDemo}</span>
        </div>
        <ul className="mt-6 text-start divide-y divide-line/60">
          {o.lines.map((l) => (
            <li key={l.key} className="flex justify-between gap-3 py-2 text-sm">
              <span>{nm(l)} · {l.color[language]} · {l.size} · ×{l.qty}</span>
              <span className="tabular-nums">{formatPrice(l.price * l.qty, language)}</span>
            </li>
          ))}
          <li className="flex justify-between font-extrabold pt-3">
            <span>{t.cart.total}</span>
            <span className="text-goldsoft tabular-nums">{formatPrice(o.total, language)} {t.shop.currency}</span>
          </li>
        </ul>
        {!o.saved && <p className="mt-4 text-xs text-mute">{t.cart.notSaved}</p>}
        <Link href="/shop" className="inline-block mt-10 px-8 py-3 rounded-sm bg-gold text-bg font-bold text-sm hover:bg-goldsoft transition-colors">{t.cart.back}</Link>
      </div>
    </section>
  );
}
