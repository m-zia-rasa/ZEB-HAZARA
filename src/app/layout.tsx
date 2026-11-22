import React from "react";
import type { Metadata, Viewport } from "next";
import "@fontsource-variable/vazirmatn";
import "@fontsource/cormorant-garamond/500.css";
import "@fontsource/cormorant-garamond/600.css";
import "@fontsource/cormorant-garamond/700.css";
import "../styles/globals.css";
import { LanguageProvider } from "@/context/LanguageContext";
import { CartProvider } from "@/context/CartContext";
import CartDrawer from "@/components/CartDrawer";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0b1633",
};

export const metadata: Metadata = {
  title: "زیب هزارگی | Zeb Hazaragi",
  description:
    "زیب هزارگی: لباس‌های فرهنگی و سنتی هزارگی و صنایع دستی. The Beauty of Hazara Heritage. (Demo shop)",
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
          <CartProvider>
            {children}
            <CartDrawer />
          </CartProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
