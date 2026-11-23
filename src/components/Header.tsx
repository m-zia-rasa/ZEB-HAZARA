"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Menu, Moon, ShoppingBag, Sun, X } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useLanguage } from "@/context/LanguageContext";
import { languages } from "@/content/i18n";

function useTheme() {
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  useEffect(() => {
    const cur = document.documentElement.dataset.theme;
    if (cur === "light") setTheme("light");
  }, []);
  const toggle = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem("zeb-theme", next);
    } catch {}
  };
  return { theme, toggle };
}

export default function Header() {
  const { t, language, setLanguage } = useLanguage();
  const { theme, toggle } = useTheme();
  const { count, setOpen: openCart } = useCart();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  const links = [
    { href: "/shop", label: t.shop.nav },
    { href: "/models", label: t.models.nav },
    { href: "/models", label: t.models.nav },
    { href: "/showroom", label: t.room.nav },
    { href: "/#collections", label: t.nav.collections },
    { href: "/#heritage", label: t.nav.heritage },
    { href: "/#contact", label: t.nav.contact },
  ];

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
        scrolled || open ? "bg-bg/85 backdrop-blur-lg border-b border-gold/25" : "bg-transparent border-b border-transparent"
      }`}
    >
      <div className="max-w-7xl mx-auto h-16 sm:h-20 px-3 sm:px-6 flex items-center justify-between gap-2 sm:gap-4">
        <Link href="/" className="flex flex-col leading-tight shrink-0 whitespace-nowrap" aria-label={t.brand}>
          <span className="text-xl sm:text-2xl font-extrabold gold-text">{t.brand}</span>
          <span className="latin-display text-[9px] sm:text-[10px] tracking-[0.25em] sm:tracking-[0.35em] text-mute">ZEB HAZARAGI</span>
        </Link>

        <nav className="hidden md:flex items-center gap-8" aria-label="Main">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="relative text-sm font-semibold text-fg/80 hover:text-gold transition-colors group">
              {l.label}
              <span className="absolute -bottom-1.5 inset-x-0 h-px bg-gold scale-x-0 group-hover:scale-x-100 transition-transform origin-center" />
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <div className="flex rounded-full border border-line p-0.5 bg-bg/40 backdrop-blur" role="group" aria-label="Language">
            {languages.map((l) => (
              <button
                key={l.code}
                onClick={() => setLanguage(l.code)}
                aria-pressed={language === l.code}
                className={`px-2.5 sm:px-3 py-1 text-xs font-bold rounded-full transition-colors ${
                  language === l.code ? "bg-gold text-bg" : "text-mute hover:text-fg"
                }`}
              >
                {l.label}
              </button>
            ))}
          </div>
          <button
            onClick={toggle}
            aria-label={theme === "dark" ? t.light : t.night}
            title={theme === "dark" ? t.light : t.night}
            className="w-9 h-9 rounded-full border border-line flex items-center justify-center text-gold hover:bg-gold/10 transition-colors"
          >
            {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
          </button>
          <button
            onClick={() => openCart(true)}
            aria-label={t.cart.open}
            className="relative w-9 h-9 rounded-full border border-line flex items-center justify-center text-gold hover:bg-gold/10 transition-colors"
          >
            <ShoppingBag size={16} />
            {count > 0 && (
              <span className="absolute -top-1.5 -end-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-crimson text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                {count}
              </span>
            )}
          </button>
          <button
            onClick={() => setOpen((v) => !v)}
            aria-label={t.menu}
            aria-expanded={open}
            className="md:hidden w-9 h-9 rounded-full border border-line flex items-center justify-center text-fg"
          >
            {open ? <X size={16} /> : <Menu size={16} />}
          </button>
        </div>
      </div>

      {open && (
        <nav className="md:hidden px-4 pb-5 pt-1 flex flex-col" aria-label="Mobile">
          {links.map((l) => (
            <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className="py-3 text-base font-semibold border-b border-line/60 text-fg/90">
              {l.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
