import type { MetadataRoute } from "next";
import { getProducts } from "@/lib/products";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");
  const products = await getProducts();
  return [
    { url: `${base}/`, priority: 1 },
    { url: `${base}/shop`, priority: 0.9 },
    { url: `${base}/showroom`, priority: 0.7 },
    { url: `${base}/models`, priority: 0.8 },
    { url: `${base}/models`, priority: 0.7 },
    ...products.map((p) => ({ url: `${base}/shop/${p.slug}`, priority: 0.8 })),
  ];
}
