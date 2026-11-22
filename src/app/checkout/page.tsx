import React from "react";
import type { Metadata } from "next";
import SiteShell from "@/components/SiteShell";
import CheckoutClient from "@/components/CheckoutClient";

export const metadata: Metadata = { title: "ثبت سفارش | Checkout · زیب هزارگی" };

export default function CheckoutPage() {
  return (
    <SiteShell>
      <CheckoutClient />
    </SiteShell>
  );
}
