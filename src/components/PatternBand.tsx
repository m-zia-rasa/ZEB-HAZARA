import React, { useId } from "react";

/** A thin kilim-style border: a repeating row of diamonds. */
export default function PatternBand({ className = "" }: { className?: string }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg className={`w-full h-4 ${className}`} aria-hidden="true" preserveAspectRatio="none">
      <defs>
        <pattern id={id} width="24" height="16" patternUnits="userSpaceOnUse">
          <polygon points="12,1 21,8 12,15 3,8" fill="none" stroke="rgb(var(--gold))" strokeWidth="1" />
          <polygon points="12,5 17,8 12,11 7,8" fill="rgb(var(--crimson))" />
          <circle cx="0" cy="8" r="1.1" fill="rgb(var(--goldsoft))" />
          <circle cx="24" cy="8" r="1.1" fill="rgb(var(--goldsoft))" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}
