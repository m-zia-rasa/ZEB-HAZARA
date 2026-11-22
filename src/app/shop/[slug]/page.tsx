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
  return { title: p ? `${p.name_fa} | ${p.name_en} · زیب هزارگی` : "زیب هزارگی" };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [p, all] = await Promise.all([getProduct(slug), getProducts()]);
  if (!p) notFound();
  const related = all.filter((x) => x.category === p.category && x.slug !== p.slug).slice(0, 4);
  return (
    <SiteShell>
      <section className="pt-28 pb-20 px-4 sm:px-6">
        <ProductView product={p} related={related} />
      </section>
    </SiteShell>
  );
}
