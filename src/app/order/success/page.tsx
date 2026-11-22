import React from "react";
import type { Metadata } from "next";
import SiteShell from "@/components/SiteShell";
import SuccessClient from "@/components/SuccessClient";

export const metadata: Metadata = { title: "سفارش ثبت شد | Order placed · زیب هزارگی", robots: { index: false } };

export default function SuccessPage() {
  return (
    <SiteShell>
      <SuccessClient />
    </SiteShell>
  );
}
