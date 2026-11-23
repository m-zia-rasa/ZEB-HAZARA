"use client";

import React, { useEffect, useMemo, useState } from "react";
import { AnimatePresence, LayoutGroup } from "framer-motion";
import { Search } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import type { CategorySlug, Product } from "@/lib/products";
import ProductCard from "./ProductCard";

type Sort = "featured" | "low" | "high";
const cats: CategorySlug[] = ["women", "men", "kids", "crafts"];

export default function ShopClient({ products }: { products: Product[] }) {
  const { t } = useLanguage();
  const [cat, setCat] = useState<CategorySlug | "all">("all");
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<Sort>("featured");

  useEffect(() => {
    const c = new URLSearchParams(window.location.search).get("cat");
    if (c && (cats as string[]).includes(c)) setCat(c as CategorySlug);
  }, []);

  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    let r = products.filter((p) => (cat === "all" || p.category === cat) &&
      (!needle || [p.name_fa, p.name_ps, p.name_en, p.desc_fa, p.desc_ps, p.desc_en].some((s) => s.toLowerCase().includes(needle))));
    if (sort === "low") r = [...r].sort((a, b) => a.price_afn - b.price_afn);
    else if (sort === "high") r = [...r].sort((a, b) => b.price_afn - a.price_afn);
    else r = [...r].sort((a, b) => Number(b.featured) - Number(a.featured) || a.sort - b.sort);
    return r;
  }, [products, cat, q, sort]);

  const catName = (c: CategorySlug) => t.categories[c][0];

  return (
    <div>
      <div className="flex flex-wrap gap-2 mb-6" role="tablist" aria-label={t.shop.title}>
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

      <div className="flex flex-col sm:flex-row gap-3 sm:items-center justify-between mb-8">
        <label className="relative flex-1 max-w-md">
          <span className="sr-only">{t.shop.search}</span>
          <Search size={16} className="absolute top-1/2 -translate-y-1/2 start-3 text-mute" />
          <input
            id="shop-search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={t.shop.search}
            className="w-full ps-10 pe-4 py-2.5 rounded-sm bg-card border border-line text-sm text-fg placeholder:text-mute focus:border-gold outline-none"
          />
        </label>
        <div className="flex items-center gap-3 text-sm">
          <span className="text-mute">{t.shop.count.replace("{n}", String(list.length))}</span>
          <label className="flex items-center gap-2">
            <span className="sr-only">{t.shop.sortLabel}</span>
            <select
              id="shop-sort"
              value={sort}
              onChange={(e) => setSort(e.target.value as Sort)}
              className="bg-card border border-line rounded-sm px-3 py-2 text-fg"
            >
              <option value="featured">{t.shop.sortFeatured}</option>
              <option value="low">{t.shop.sortLow}</option>
              <option value="high">{t.shop.sortHigh}</option>
            </select>
          </label>
        </div>
      </div>

      <LayoutGroup>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
          <AnimatePresence mode="popLayout">
            {list.map((p, i) => (
              <ProductCard key={p.slug} p={p} index={i} />
            ))}
          </AnimatePresence>
        </div>
      </LayoutGroup>
      {list.length === 0 && <p className="text-center text-mute py-16">{t.shop.none}</p>}
    </div>
  );
}
