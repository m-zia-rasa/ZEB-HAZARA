"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";

interface Ctx { lite: boolean; setLite: (v: boolean) => void }
const PerfContext = createContext<Ctx>({ lite: false, setLite: () => {} });

/** Lite mode: chosen by the visitor, otherwise guessed from device hints (low memory/cores, data saver, reduced motion). */
export function PerfProvider({ children }: { children: React.ReactNode }) {
  const [lite, setLiteState] = useState(false);
  useEffect(() => {
    let saved: string | null = null;
    try {
      saved = localStorage.getItem("zeb-lite");
    } catch {}
    if (saved === "1" || saved === "0") return setLiteState(saved === "1");
    const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
    const weak =
      (nav.deviceMemory ?? 8) <= 4 ||
      (nav.hardwareConcurrency ?? 8) <= 4 ||
      !!nav.connection?.saveData ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setLiteState(weak);
  }, []);
  const setLite = useCallback((v: boolean) => {
    setLiteState(v);
    try {
      localStorage.setItem("zeb-lite", v ? "1" : "0");
    } catch {}
  }, []);
  return <PerfContext.Provider value={{ lite, setLite }}>{children}</PerfContext.Provider>;
}
export const usePerf = () => useContext(PerfContext);
