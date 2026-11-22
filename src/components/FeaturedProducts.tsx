"use client";

import React from "react";
import Link from "next/link";
import { useLanguage } from "@/context/LanguageContext";
import type { Product } from "@/lib/products";
import ProductCard from "./ProductCard";

export default function FeaturedProducts({ products }: { products: Product[] }) {
  const { t } = useLanguage();
  return (
    <section className="py-20 sm:py-24 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-end justify-between gap-4 mb-10">
          <h2 className="text-3xl sm:text-4xl font-extrabold gold-text leading-snug">{t.shop.featuredTitle}</h2>
          <Link href="/shop" className="text-sm font-bold text-goldsoft border-b border-goldsoft/50 pb-0.5 whitespace-nowrap">
            {t.shop.viewAll}
          </Link>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
          {products.map((p, i) => (
            <ProductCard key={p.slug} p={p} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
