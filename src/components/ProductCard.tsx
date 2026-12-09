"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { useLanguage } from "@/context/LanguageContext";
import { formatPrice, pName } from "@/lib/format";
import type { Product } from "@/lib/products";
import GarmentArt from "./GarmentArt";
import Rosette from "./Rosette";

export default function ProductCard({ p, index = 0 }: { p: Product; index?: number }) {
  const { t, language } = useLanguage();
  const alt = (p.model_images ?? []).find((m) => m !== p.image_url) ?? (p.images ?? [])[0] ?? null;
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.92 }}
      transition={{ duration: 0.5, delay: Math.min(index, 8) * 0.04 }}
    >
      <Link
        href={`/shop/${p.slug}`}
        className="group block rounded-sm overflow-hidden border border-gold/25 bg-card hover:border-gold/70 card-glow"
      >
        <div className="relative aspect-[4/5] overflow-hidden bg-gradient-to-b from-bg2 to-bg">
          <div aria-hidden="true" className="absolute inset-0 flex items-center justify-center opacity-25 group-hover:opacity-45 transition-opacity duration-700 group-hover:rotate-12 group-hover:scale-110 transition-transform">
            <Rosette className="w-[120%]" spin={false} detail={2} />
          </div>
          {p.image_url ? (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.image_url} alt={pName(p, language)} width={450} height={560} loading={index < 4 ? "eager" : "lazy"} decoding="async" className={`relative w-full h-full object-cover transition-all duration-500 ${alt ? "group-hover:opacity-0" : "group-hover:scale-105"}`} />
              {alt && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={alt} alt="" width={450} height={560} loading="lazy" decoding="async" className="absolute inset-0 w-full h-full object-cover opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              )}
            </>
          ) : (
            <GarmentArt kind={p.kind} color={p.accent} className="relative w-full h-full p-6 transition-transform duration-500 group-hover:scale-105 group-hover:-translate-y-1" />
          )}
          <span className="absolute top-3 start-3 text-[10px] font-bold tracking-wide px-2 py-0.5 bg-bg/80 text-goldsoft border border-gold/40 rounded-sm">
            {t.shop.sample}
          </span>
        </div>
        <div className="p-4">
          <h3 className="font-bold text-fg leading-snug mb-1.5 group-hover:text-gold transition-colors">{pName(p, language)}</h3>
          <div className="flex items-center justify-between gap-3">
            <span className="text-goldsoft font-extrabold tabular-nums">
              {formatPrice(p.price_afn, language)} <span className="text-xs font-semibold text-mute">{t.shop.currency}</span>
            </span>
            <span className="flex -space-x-1 rtl:space-x-reverse" aria-hidden="true">
              {p.colors.slice(0, 4).map((c) => (
                <span key={c.hex} className="w-4 h-4 rounded-full border border-fg/30" style={{ background: c.hex }} />
              ))}
            </span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
