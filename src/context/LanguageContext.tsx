"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { Language, Texts, texts } from "@/content/i18n";

interface Ctx {
  language: Language;
  setLanguage: (l: Language) => void;
  t: Texts;
  isRTL: boolean;
  dir: "rtl" | "ltr";
}

const LanguageContext = createContext<Ctx | null>(null);
const KEY = "zeb-lang";

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLang] = useState<Language>("fa");

  useEffect(() => {
    try {
      const v = localStorage.getItem(KEY);
      if (v === "fa" || v === "ps" || v === "en") setLang(v);
    } catch {}
  }, []);

  useEffect(() => {
    const rtl = language !== "en";
    document.documentElement.lang = language === "ps" ? "ps" : language === "fa" ? "fa-AF" : "en";
    document.documentElement.dir = rtl ? "rtl" : "ltr";
  }, [language]);

  const setLanguage = useCallback((l: Language) => {
    setLang(l);
    try {
      localStorage.setItem(KEY, l);
    } catch {}
  }, []);

  const value = useMemo<Ctx>(
    () => ({ language, setLanguage, t: texts[language], isRTL: language !== "en", dir: language !== "en" ? "rtl" : "ltr" }),
    [language, setLanguage],
  );
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const c = useContext(LanguageContext);
  if (!c) throw new Error("useLanguage must be used inside LanguageProvider");
  return c;
}
