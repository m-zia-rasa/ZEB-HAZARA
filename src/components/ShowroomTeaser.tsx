"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Box } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

export default function ShowroomTeaser() {
  const { t } = useLanguage();
  return (
    <section className="px-4 sm:px-6 pb-20 sm:pb-24">
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-10% 0px" }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        className="relative max-w-5xl mx-auto overflow-hidden rounded-sm border border-gold/50 bg-gradient-to-br from-bg2 to-bg p-8 sm:p-12 flex flex-col sm:flex-row items-center gap-6 sm:gap-10 text-center sm:text-start"
      >
        <div aria-hidden="true" className="absolute -top-24 -end-24 w-72 h-72 rounded-full bg-gold/15 blur-3xl" />
        <div className="relative shrink-0 w-20 h-20 rounded-full border border-gold/60 flex items-center justify-center text-gold">
          <Box size={34} />
        </div>
        <div className="relative flex-1">
          <h2 className="text-2xl sm:text-3xl font-extrabold gold-text mb-2 leading-snug">{t.room.teaserTitle}</h2>
          <p className="text-fg/80 leading-relaxed">{t.room.teaserBody}</p>
        </div>
        <Link href="/showroom" className="relative px-8 py-3.5 rounded-sm bg-gold text-bg font-bold text-sm hover:bg-goldsoft transition-colors whitespace-nowrap">
          {t.room.teaserCta}
        </Link>
      </motion.div>
    </section>
  );
}
