"use client";

import dynamic from "next/dynamic";

/** The chat code is loaded after the page, so it never slows the first view. */
const ChatWidget = dynamic(() => import("./ChatWidget"), { ssr: false });

export default function ChatLoader() {
  return <ChatWidget />;
}
