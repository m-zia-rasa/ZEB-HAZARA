import React from "react";
import type { Metadata, Viewport } from "next";
import "@fontsource-variable/vazirmatn";
import "@fontsource/cormorant-garamond/500.css";
import "@fontsource/cormorant-garamond/600.css";
import "@fontsource/cormorant-garamond/700.css";
import "../styles/globals.css";
import { LanguageProvider } from "@/context/LanguageContext";
import { CartProvider } from "@/context/CartContext";
import { PerfProvider } from "@/context/PerfContext";
import CartDrawer from "@/components/CartDrawer";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0b1633",
};

const SITE =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: { default: "زیب هزارگی | Zeb Hazaragi", template: "%s" },
  description:
    "زیب هزارگی: لباس‌های فرهنگی و سنتی هزارگی و صنایع دستی؛ زیبایی برخاسته از اصالت. The Beauty of Hazara Heritage. (فروشگاه نمونه / Demo shop)",
  applicationName: "Zeb Hazaragi",
  keywords: ["لباس هزارگی", "صنایع دستی هزاره", "Hazara clothing", "Hazaragi fashion", "Hazara crafts"],
  openGraph: {
    type: "website",
    siteName: "Zeb Hazaragi · زیب هزارگی",
    title: "زیب هزارگی | Zeb Hazaragi",
    description: "The Beauty of Hazara Heritage · زیبایی برخاسته از اصالت",
    locale: "fa_AF",
  },
  twitter: { card: "summary_large_image", title: "زیب هزارگی | Zeb Hazaragi", description: "The Beauty of Hazara Heritage" },
  alternates: { canonical: "/" },
};

// Sets the saved theme before first paint so there is no flash.
const themeScript = `try{var t=localStorage.getItem("zeb-theme");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fa-AF" dir="rtl" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body
        style={
          {
            "--font-body": "'Vazirmatn Variable', 'Vazirmatn', system-ui, sans-serif",
            "--font-display": "'Cormorant Garamond', Georgia, serif",
          } as React.CSSProperties
        }
      >
        <LanguageProvider>
          <PerfProvider>
          <CartProvider>
            {children}
            <CartDrawer />
          </CartProvider>
          </PerfProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
