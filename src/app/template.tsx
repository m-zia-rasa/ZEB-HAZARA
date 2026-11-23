import React from "react";

/** Soft rise on each navigation. Pure CSS so the content is visible before JavaScript loads. */
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="page-enter">{children}</div>;
}
