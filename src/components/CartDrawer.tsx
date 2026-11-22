"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Minus, Plus, ShoppingBag, X } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useCart } from "@/context/CartContext";
import { formatPrice } from "@/lib/format";
import GarmentArt from "./GarmentArt";

export default function CartDrawer() {
  const { t, language, isRTL } = useLanguage();
  const { lines, open, setOpen, setQty, remove, subtotal } = useCart();

  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open, setOpen]);

  const nm = (l: (typeof lines)[number]) => (language === "fa" ? l.name_fa : language === "ps" ? l.name_ps : l.name_en);
  const off = isRTL ? "-100%" : "100%";

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            key="overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-[60] bg-black/60 backdrop-blur-sm"
          />
          <motion.aside
            key="panel"
            role="dialog"
            aria-modal="true"
            aria-label={t.cart.title}
            initial={{ x: off }}
            animate={{ x: 0 }}
            exit={{ x: off }}
            transition={{ type: "spring", stiffness: 320, damping: 36 }}
            className="fixed top-0 bottom-0 end-0 z-[70] w-full max-w-md bg-bg border-s border-gold/40 flex flex-col"
          >
            <div className="flex items-center justify-between px-5 h-16 border-b border-line">
              <h2 className="font-extrabold text-lg gold-text">{t.cart.title}</h2>
              <button onClick={() => setOpen(false)} aria-label={t.cart.close} className="w-9 h-9 flex items-center justify-center text-mute hover:text-fg">
                <X size={20} />
              </button>
            </div>

            {lines.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center gap-5 px-6 text-center">
                <ShoppingBag size={44} className="text-gold/70" />
                <p className="text-mute">{t.cart.empty}</p>
                <Link href="/shop" onClick={() => setOpen(false)} className="px-7 py-3 rounded-sm bg-gold text-bg font-bold text-sm">
                  {t.cart.emptyCta}
                </Link>
              </div>
            ) : (
              <>
                <ul className="flex-1 overflow-y-auto divide-y divide-line/60">
                  {lines.map((l) => (
                    <li key={l.key} className="flex gap-4 p-5">
                      <div className="w-20 h-24 shrink-0 rounded-sm bg-gradient-to-b from-bg2 to-bg border border-gold/25 p-1.5">
                        <GarmentArt kind={l.kind} color={l.color.hex} className="w-full h-full" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <Link href={`/shop/${l.slug}`} onClick={() => setOpen(false)} className="font-bold leading-snug hover:text-gold line-clamp-2">
                          {nm(l)}
                        </Link>
                        <p className="text-xs text-mute mt-1 flex items-center gap-2">
                          <span className="w-3 h-3 rounded-full border border-fg/30" style={{ background: l.color.hex }} />
                          {l.color[language]} · {l.size}
                        </p>
                        <div className="flex items-center justify-between mt-3">
                          <div className="flex items-center border border-line rounded-sm" role="group" aria-label={t.cart.qty}>
                            <button onClick={() => setQty(l.key, l.qty - 1)} aria-label="-" className="w-8 h-8 flex items-center justify-center hover:text-gold">
                              <Minus size={14} />
                            </button>
                            <span className="w-8 text-center text-sm font-bold tabular-nums">{l.qty}</span>
                            <button onClick={() => setQty(l.key, l.qty + 1)} aria-label="+" disabled={l.qty >= 10} className="w-8 h-8 flex items-center justify-center hover:text-gold disabled:opacity-40">
                              <Plus size={14} />
                            </button>
                          </div>
                          <span className="font-extrabold text-goldsoft">{formatPrice(l.price * l.qty, language)}</span>
                        </div>
                        <button onClick={() => remove(l.key)} className="text-xs text-mute hover:text-crimson mt-2 underline-offset-2 hover:underline">
                          {t.cart.remove}
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
                <div className="border-t border-gold/30 p-5 space-y-3">
                  <div className="flex justify-between text-sm text-mute">
                    <span>{t.cart.subtotal}</span>
                    <span className="tabular-nums">{formatPrice(subtotal, language)} {t.shop.currency}</span>
                  </div>
                  <div className="flex justify-between text-sm text-mute">
                    <span>{t.cart.shipping}</span>
                    <span>{t.cart.shippingFree}</span>
                  </div>
                  <div className="flex justify-between font-extrabold text-lg">
                    <span>{t.cart.total}</span>
                    <span className="text-goldsoft tabular-nums">{formatPrice(subtotal, language)} {t.shop.currency}</span>
                  </div>
                  <Link href="/checkout" onClick={() => setOpen(false)} className="block text-center w-full px-6 py-3.5 rounded-sm bg-gold text-bg font-bold text-sm hover:bg-goldsoft transition-colors">
                    {t.cart.checkout}
                  </Link>
                  <button onClick={() => setOpen(false)} className="block w-full text-center text-sm text-mute hover:text-gold">
                    {t.cart.continue}
                  </button>
                </div>
              </>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
