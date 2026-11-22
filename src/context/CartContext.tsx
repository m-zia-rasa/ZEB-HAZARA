"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { ColorOpt, Kind, Product } from "@/lib/products";

export interface CartLine {
  key: string;
  slug: string;
  kind: Kind;
  name_fa: string;
  name_ps: string;
  name_en: string;
  price: number;
  color: ColorOpt;
  size: string;
  qty: number;
}

interface Ctx {
  lines: CartLine[];
  count: number;
  subtotal: number;
  open: boolean;
  setOpen: (v: boolean) => void;
  add: (p: Product, color: ColorOpt, size: string) => void;
  setQty: (key: string, qty: number) => void;
  remove: (key: string) => void;
  clear: () => void;
}

const CartContext = createContext<Ctx | null>(null);
const KEY = "zeb-cart";
const MAX = 10;

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const v = JSON.parse(raw);
        if (Array.isArray(v)) setLines(v);
      }
    } catch {}
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(lines));
    } catch {}
  }, [lines, ready]);

  const add = useCallback((p: Product, color: ColorOpt, size: string) => {
    const key = `${p.slug}|${color.hex}|${size}`;
    setLines((ls) => {
      const hit = ls.find((l) => l.key === key);
      if (hit) return ls.map((l) => (l.key === key ? { ...l, qty: Math.min(MAX, l.qty + 1) } : l));
      return [
        ...ls,
        { key, slug: p.slug, kind: p.kind, name_fa: p.name_fa, name_ps: p.name_ps, name_en: p.name_en, price: p.price_afn, color, size, qty: 1 },
      ];
    });
    setOpen(true);
  }, []);
  const setQty = useCallback(
    (key: string, qty: number) =>
      setLines((ls) => ls.flatMap((l) => (l.key !== key ? [l] : qty <= 0 ? [] : [{ ...l, qty: Math.min(MAX, qty) }]))),
    [],
  );
  const remove = useCallback((key: string) => setLines((ls) => ls.filter((l) => l.key !== key)), []);
  const clear = useCallback(() => setLines([]), []);

  const value = useMemo<Ctx>(
    () => ({
      lines,
      count: lines.reduce((n, l) => n + l.qty, 0),
      subtotal: lines.reduce((n, l) => n + l.qty * l.price, 0),
      open,
      setOpen,
      add,
      setQty,
      remove,
      clear,
    }),
    [lines, open, add, setQty, remove, clear],
  );
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const c = useContext(CartContext);
  if (!c) throw new Error("useCart must be used inside CartProvider");
  return c;
}
