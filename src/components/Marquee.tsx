"use client";

import React from "react";

/** The slogan as an endless ribbon between the hero and the collections. */
export default function Marquee() {
  const items = ["HAZARA CULTURE", "FASHION", "CRAFTS", "HERITAGE", "EMBROIDERY"];
  const row = [...items, ...items, ...items, ...items];
  return (
    <div className="relative overflow-hidden [contain:paint] border-y border-gold/30 bg-bg2/60 py-4" aria-hidden="true" dir="ltr">
      <div className="ticker flex w-max items-center">
        {[0, 1].map((k) => (
          <div key={k} className="flex items-center shrink-0">
            {row.map((w, i) => (
              <span key={`${k}-${i}`} className="flex items-center">
                <span className="latin-display text-lg sm:text-2xl tracking-[0.3em] text-fg/80 px-6 sm:px-10">{w}</span>
                <span className="w-2 h-2 rotate-45 bg-gold" />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
