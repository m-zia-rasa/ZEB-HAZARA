"use client";

import React from "react";
import { useLanguage } from "@/context/LanguageContext";
import PatternBand from "./PatternBand";

export default function ShopHeading() {
  const { t } = useLanguage();
  return (
    <div className="text-center max-w-2xl mx-auto mb-10">
      <h1 className="text-4xl sm:text-5xl font-extrabold gold-text mb-3 leading-snug">{t.shop.title}</h1>
      <p className="text-mute leading-relaxed mb-6">{t.shop.sub}</p>
      <PatternBand className="max-w-xs mx-auto" />
    </div>
  );
}
