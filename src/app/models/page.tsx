import React from "react";
import type { Metadata } from "next";
import SiteShell from "@/components/SiteShell";
import ModelsGallery from "@/components/ModelsGallery";
import { getProducts, modelLooks } from "@/lib/products";

export const metadata: Metadata = {
  title: "گالری مدل‌ها | Model gallery · زیب هزارگی",
  description: "Hazara clothing worn by models: browse the looks and pick the product.",
};

export const revalidate = 300;

export default async function ModelsPage() {
  const products = await getProducts();
  return (
    <SiteShell>
      <ModelsGallery looks={modelLooks(products)} />
    </SiteShell>
  );
}
