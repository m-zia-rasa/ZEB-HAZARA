import React from "react";
import Header from "./Header";
import Footer from "./Footer";
import ScrollProgress from "./ScrollProgress";
import GoldDust from "./GoldDust";
import ChatLoader from "./ChatLoader";

export default function SiteShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen overflow-x-clip">
      <ScrollProgress />
      <GoldDust />
      <Header />
      <main>{children}</main>
      <Footer />
      <ChatLoader />
    </div>
  );
}
