"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { useLanguage } from "@/context/LanguageContext";
import Rosette from "./Rosette";

const cards = [
  { key: "women", from: "from-crimson", to: "to-bg2", rot: 0 },
  { key: "men", from: "from-bg2", to: "to-turq/60", rot: 22 },
  { key: "kids", from: "from-gold/70", to: "to-crimson/80", rot: 45 },
  { key: "crafts", from: "from-turq/70", to: "to-bg2", rot: 11 },
] as const;

export default function Collections() {
  const { t } = useLanguage();
  return (
    <section id="collections" className="py-20 sm:py-28 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <h2 className="text-4xl sm:text-5xl font-extrabold gold-text mb-4 leading-snug">{t.collectionsTitle}</h2>
          <p className="text-mute leading-relaxed">{t.collectionsSub}</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {cards.map((c, i) => {
            const [title, desc] = t.categories[c.key];
            return (
              <motion.article
                key={c.key}
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-8% 0px" }}
                transition={{ duration: 0.8, delay: i * 0.1, ease: [0.22, 1, 0.36, 1] }}
                whileHover={{ y: -8 }}
                className={`group relative aspect-[3/4] overflow-hidden rounded-sm bg-gradient-to-br ${c.from} ${c.to} border border-gold/30`}
              >
                <Link href={`/shop?cat=${c.key}`} aria-label={title} className="absolute inset-0 z-30" />
                <div className="absolute inset-3 border border-gold/50 pointer-events-none z-10 transition-all duration-500 group-hover:inset-2" />
                <div className="absolute -inset-[20%] flex items-center justify-center opacity-70 transition-all duration-700 group-hover:opacity-100 group-hover:scale-110 group-hover:rotate-[20deg]" style={{ rotate: `${c.rot}deg` }}>
                  <Rosette className="w-full" spin={false} detail={2} />
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-bg/90 via-bg/20 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-7 z-20">
                  <h3 className="text-2xl font-extrabold text-fg mb-1.5">{title}</h3>
                  <p className="text-sm text-fg/75 leading-relaxed mb-4">{desc}</p>
                  <span className="inline-block text-xs font-bold tracking-wide text-goldsoft border-b border-goldsoft/50 pb-0.5">{t.shop.viewAll}</span>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
