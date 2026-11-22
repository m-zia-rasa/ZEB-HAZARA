import React from "react";

/**
 * A geometric rosette in the spirit of Hazara embroidery and kilim motifs.
 * Pure SVG: stroke colours follow the theme (gold), fills are soft crimson / turquoise.
 */
export default function Rosette({
  className = "",
  spin = true,
  detail = 3,
}: {
  className?: string;
  spin?: boolean;
  detail?: 1 | 2 | 3;
}) {
  const petals = (n: number, r0: number, r1: number, w: number, extra: string, fill: string) =>
    Array.from({ length: n }, (_, i) => (
      <polygon
        key={`${n}-${r1}-${i}`}
        points={`0,${-r0} ${w},${-(r0 + r1) / 2} 0,${-r1} ${-w},${-(r0 + r1) / 2}`}
        transform={`rotate(${(i * 360) / n})`}
        fill={fill}
        className={extra}
      />
    ));

  const layer = (anim: string, children: React.ReactNode) => (
    <svg viewBox="-100 -100 200 200" className={`absolute inset-0 w-full h-full ${spin ? anim : ""}`} fill="none" strokeLinejoin="round">
      {children}
    </svg>
  );

  // Each ring is its own SVG, so the slow turning is a plain CSS rotation around the centre.
  return (
    <div className={`relative aspect-square ${className}`} aria-hidden="true">
      {layer("spin-ccw",
        <g stroke="rgb(var(--gold))" strokeWidth="0.5">
          <circle r="97" strokeOpacity="0.55" />
          <circle r="92" strokeOpacity="0.25" strokeDasharray="1.2 2.4" />
          {Array.from({ length: 32 }, (_, i) => (
            <polygon
              key={i}
              points="0,-97 2.2,-93.5 0,-90 -2.2,-93.5"
              transform={`rotate(${(i * 360) / 32})`}
              fill="rgb(var(--gold) / 0.55)"
              stroke="none"
            />
          ))}
        </g>,
      )}
      {detail >= 2 &&
        layer("spin-cw",
          <g stroke="rgb(var(--gold))" strokeWidth="0.6">
            {petals(16, 62, 86, 6, "", "rgb(var(--turq) / 0.12)")}
            <circle r="62" strokeOpacity="0.5" />
          </g>,
        )}
      {layer("spin-ccw",
        <g stroke="rgb(var(--goldsoft))" strokeWidth="0.7">
          {petals(8, 24, 60, 13, "", "rgb(var(--crimson) / 0.30)")}
          {detail >= 3 && petals(8, 31, 53, 6.5, "", "rgb(var(--gold) / 0.18)")}
        </g>,
      )}
      {layer("",
        <g stroke="rgb(var(--gold))" strokeWidth="0.8">
          <circle r="22" fill="rgb(var(--bg) / 0.55)" />
          <circle r="15" strokeOpacity="0.6" />
          {petals(8, 4, 15, 5, "", "rgb(var(--gold) / 0.8)")}
          <circle r="3" fill="rgb(var(--goldsoft))" stroke="none" />
        </g>,
      )}
    </div>
  );
}
