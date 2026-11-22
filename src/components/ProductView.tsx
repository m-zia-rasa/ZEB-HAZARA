"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, ShoppingBag } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { formatPrice, pDesc, pName } from "@/lib/format";
import { useCart } from "@/context/CartContext";
import type { Product } from "@/lib/products";
import GarmentArt from "./GarmentArt";
import Rosette from "./Rosette";
import ProductCard from "./ProductCard";

export default function ProductView({ product: p, related }: { product: Product; related: Product[] }) {
  const { t, language, isRTL } = useLanguage();
  const [color, setColor] = useState(0);
  const [size, setSize] = useState(0);
  const { add } = useCart();
  const Back = isRTL ? ArrowRight : ArrowLeft;
  const hue = p.colors[color]?.hex ?? p.accent;
  const cname = (c: Product["colors"][number]) => c[language];

  return (
    <div className="max-w-7xl mx-auto">
      <Link href="/shop" className="inline-flex items-center gap-2 text-sm text-mute hover:text-gold mb-8">
        <Back size={16} /> {t.shop.back}
      </Link>

      <div className="grid md:grid-cols-2 gap-10 lg:gap-16 items-start">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="relative aspect-[4/5] rounded-sm overflow-hidden border border-gold/30 bg-gradient-to-b from-bg2 to-bg"
        >
          <div aria-hidden="true" className="absolute inset-0 flex items-center justify-center opacity-40">
            <Rosette className="w-[130%]" detail={2} />
          </div>
          {p.image_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={p.image_url} alt={pName(p, language)} className="relative w-full h-full object-cover" />
          ) : (
            <motion.div key={hue} initial={{ opacity: 0.6 }} animate={{ opacity: 1, y: [0, -8, 0] }} transition={{ opacity: { duration: 0.4 }, y: { duration: 6, repeat: Infinity, ease: "easeInOut" } }} className="relative w-full h-full p-10">
              <GarmentArt kind={p.kind} color={hue} className="w-full h-full" />
            </motion.div>
          )}
          <span className="absolute top-4 start-4 text-[11px] font-bold px-2.5 py-1 bg-bg/80 text-goldsoft border border-gold/40 rounded-sm">{t.shop.sample}</span>
        </motion.div>

        <div>
          <p className="text-xs font-bold tracking-[0.25em] text-turq mb-3">{t.categories[p.category][0]}</p>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-fg leading-snug mb-4">{pName(p, language)}</h1>
          <p className="text-3xl font-extrabold gold-text mb-6 w-fit">
            {formatPrice(p.price_afn, language)} <span className="text-base">{t.shop.currency}</span>
          </p>
          <p className="text-fg/80 leading-loose mb-8">{pDesc(p, language)}</p>

          <p className="text-sm font-bold text-mute mb-3">
            {t.shop.color}: <span className="text-fg">{cname(p.colors[color])}</span>
          </p>
          <div className="flex gap-3 mb-8">
            {p.colors.map((c, i) => (
              <button
                key={c.hex}
                onClick={() => setColor(i)}
                aria-label={cname(c)}
                aria-pressed={color === i}
                className={`w-9 h-9 rounded-full border-2 transition-all ${color === i ? "border-gold scale-110 shadow-[0_0_0_3px_rgb(var(--gold)/0.25)]" : "border-fg/25"}`}
                style={{ background: c.hex }}
              />
            ))}
          </div>

          <p className="text-sm font-bold text-mute mb-3">{t.shop.size}</p>
          <div className="flex flex-wrap gap-2 mb-10">
            {p.sizes.map((s, i) => (
              <button
                key={s}
                onClick={() => setSize(i)}
                aria-pressed={size === i}
                className={`min-w-12 px-4 py-2 text-sm font-bold rounded-sm border transition-colors ${size === i ? "bg-gold text-bg border-gold" : "border-line text-fg/80 hover:border-gold/60"}`}
              >
                {s}
              </button>
            ))}
          </div>

          <button
            onClick={() => add(p, p.colors[color], p.sizes[size])}
            disabled={p.in_stock === false}
            className="disabled:opacity-50 disabled:pointer-events-none inline-flex items-center gap-2 px-8 py-3.5 rounded-sm bg-crimson text-white font-bold text-sm hover:brightness-125 active:scale-95 transition-all shadow-[0_0_30px_-8px_rgb(var(--crimson))]"
          >
            <ShoppingBag size={16} /> {p.in_stock === false ? t.cart.soldOut : t.shop.add}
          </button>
          <p className="text-xs text-mute mt-3">{t.cart.demoNote}</p>
        </div>
      </div>

      {related.length > 0 && (
        <div className="mt-20">
          <h2 className="text-2xl font-extrabold gold-text mb-6">{t.shop.related}</h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
            {related.map((r, i) => (
              <ProductCard key={r.slug} p={r} index={i} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
