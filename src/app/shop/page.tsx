import React from "react";
import type { Metadata } from "next";
import SiteShell from "@/components/SiteShell";
import ShopHeading from "@/components/ShopHeading";
import ShopClient from "@/components/ShopClient";
import { getProducts } from "@/lib/products";

export const metadata: Metadata = { title: "فروشگاه | Shop · زیب هزارگی" };

export default async function ShopPage({ searchParams }: { searchParams: Promise<{ cat?: string }> }) {
  const [products, sp] = await Promise.all([getProducts(), searchParams]);
  return (
    <SiteShell>
      <section className="pt-32 pb-20 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <ShopHeading />
          <ShopClient products={products} initialCat={sp.cat} />
        </div>
      </section>
    </SiteShell>
  );
}
