import React from "react";
import SiteShell from "@/components/SiteShell";
import Hero from "@/components/Hero";
import Marquee from "@/components/Marquee";
import Collections from "@/components/Collections";
import FeaturedProducts from "@/components/FeaturedProducts";
import ShowroomTeaser from "@/components/ShowroomTeaser";
import HeritageStory from "@/components/HeritageStory";
import Heritage from "@/components/Heritage";
import { getProducts } from "@/lib/products";

export const revalidate = 300;

export default async function Home() {
  const featured = (await getProducts()).filter((p) => p.featured).slice(0, 4);
  return (
    <SiteShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Store",
            name: "Zeb Hazaragi",
            alternateName: "زیب هزارگی",
            slogan: "The Beauty of Hazara Heritage",
            description: "Hazara cultural clothing and handicrafts (demo shop).",
          }),
        }}
      />
      <Hero />
      <Marquee />
      <Collections />
      <FeaturedProducts products={featured} />
      <ShowroomTeaser />
      <HeritageStory />
      <Heritage />
    </SiteShell>
  );
}
