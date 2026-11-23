import React from "react";
import type { Metadata } from "next";
import SiteShell from "@/components/SiteShell";
import Showroom from "@/components/showroom/Showroom";
import { getProducts } from "@/lib/products";

export const metadata: Metadata = { title: "نمایشگاه سه‌بعدی | 3D Showroom · زیب هزارگی" };

export const revalidate = 300;

export default async function ShowroomPage() {
  const products = await getProducts();
  return (
    <SiteShell>
      <section className="pt-28 pb-20 px-4 sm:px-6">
        <Showroom products={products} />
      </section>
    </SiteShell>
  );
}
