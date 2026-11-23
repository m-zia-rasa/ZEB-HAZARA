import React from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import SiteShell from "@/components/SiteShell";
import ProductView from "@/components/ProductView";
import { getProduct, getProducts } from "@/lib/products";

export async function generateStaticParams() {
  return (await getProducts()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = await getProduct(slug);
  if (!p) return { title: "زیب هزارگی" };
  const title = `${p.name_fa} | ${p.name_en} · زیب هزارگی`;
  return {
    title,
    description: `${p.desc_fa} ${p.desc_en}`,
    alternates: { canonical: `/shop/${p.slug}` },
    openGraph: { title, description: p.desc_en, type: "website", ...(p.image_url ? { images: [p.image_url] } : {}) },
  };
}

export const revalidate = 300;

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [p, all] = await Promise.all([getProduct(slug), getProducts()]);
  if (!p) notFound();
  const related = all.filter((x) => x.category === p.category && x.slug !== p.slug).slice(0, 4);
  return (
    <SiteShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Product",
            name: p.name_en,
            alternateName: p.name_fa,
            description: p.desc_en,
            ...(p.image_url ? { image: p.image_url } : {}),
            offers: {
              "@type": "Offer",
              price: p.price_afn,
              priceCurrency: "AFN",
              availability: p.in_stock === false ? "https://schema.org/OutOfStock" : "https://schema.org/InStock",
            },
          }).replace(/</g, "\\u003c"),
        }}
      />
      <section className="pt-28 pb-20 px-4 sm:px-6">
        <ProductView product={p} related={related} />
      </section>
    </SiteShell>
  );
}
