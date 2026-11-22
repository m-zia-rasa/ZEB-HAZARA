import local from "@/data/products.json";

export type Kind = "dress" | "tunic" | "vest" | "shawl" | "hat" | "rug" | "necklace" | "cushion" | "frame";
export type CategorySlug = "women" | "men" | "kids" | "crafts";

export interface ColorOpt {
  fa: string;
  ps: string;
  en: string;
  hex: string;
}

export interface Product {
  slug: string;
  category: CategorySlug;
  kind: Kind;
  name_fa: string;
  name_ps: string;
  name_en: string;
  desc_fa: string;
  desc_ps: string;
  desc_en: string;
  price_afn: number;
  sizes: string[];
  colors: ColorOpt[];
  accent: string;
  image_url?: string | null;
  image_credit?: string | null;
  featured: boolean;
  in_stock?: boolean;
  sort: number;
}

const URL_ = process.env.SUPABASE_URL;
const KEY = process.env.SUPABASE_PUBLISHABLE_KEY;

/** Reads the catalogue from Supabase; falls back to the bundled copy if the service is unreachable. */
export async function getProducts(): Promise<Product[]> {
  if (URL_ && KEY) {
    try {
      const res = await fetch(`${URL_}/rest/v1/products?select=*&order=sort`, {
        headers: { apikey: KEY, Authorization: `Bearer ${KEY}` },
        next: { revalidate: 300 },
      });
      if (res.ok) {
        const rows = (await res.json()) as Product[];
        if (Array.isArray(rows) && rows.length) return rows;
      }
    } catch {
      // fall through to the local copy
    }
  }
  return local as unknown as Product[];
}

export async function getProduct(slug: string) {
  const all = await getProducts();
  return all.find((p) => p.slug === slug) ?? null;
}
