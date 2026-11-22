import type { Language } from "@/content/i18n";
import type { Product } from "./products";

export function formatPrice(n: number, lang: Language) {
  const loc = lang === "en" ? "en-US" : lang === "ps" ? "ps-AF" : "fa-AF";
  try {
    return new Intl.NumberFormat(loc).format(n);
  } catch {
    return String(n);
  }
}

export function pName(p: Product, lang: Language) {
  return lang === "fa" ? p.name_fa : lang === "ps" ? p.name_ps : p.name_en;
}
export function pDesc(p: Product, lang: Language) {
  return lang === "fa" ? p.desc_fa : lang === "ps" ? p.desc_ps : p.desc_en;
}
