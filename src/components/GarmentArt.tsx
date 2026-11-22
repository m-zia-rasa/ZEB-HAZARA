"use client";

import React, { useId } from "react";
import type { Kind } from "@/lib/products";

function star(cx: number, cy: number, r: number, points = 8) {
  const pts: string[] = [];
  for (let i = 0; i < points * 2; i++) {
    const a = (Math.PI * i) / points - Math.PI / 2;
    const rr = i % 2 === 0 ? r : r * 0.45;
    pts.push(`${(cx + Math.cos(a) * rr).toFixed(1)},${(cy + Math.sin(a) * rr).toFixed(1)}`);
  }
  return pts.join(" ");
}

/**
 * Original illustrated garments used until real product photos are added.
 * Silhouette in the product colour, with gold embroidery bands and star motifs.
 */
export default function GarmentArt({ kind, color, className = "" }: { kind: Kind; color: string; className?: string }) {
  const uid = useId().replace(/:/g, "");
  const g = `g${uid}`;
  const pat = `p${uid}`;
  const GOLD = "#e6cf86";
  const body = { fill: `url(#${g})`, stroke: GOLD, strokeWidth: 1.1, strokeLinejoin: "round" as const };

  const Band = ({ x, y, w, h = 12 }: { x: number; y: number; w: number; h?: number }) => (
    <g>
      <rect x={x} y={y} width={w} height={h} fill={`url(#${pat})`} />
      <line x1={x} x2={x + w} y1={y} y2={y} stroke={GOLD} strokeWidth="0.8" />
      <line x1={x} x2={x + w} y1={y + h} y2={y + h} stroke={GOLD} strokeWidth="0.8" />
    </g>
  );

  let art: React.ReactNode;
  switch (kind) {
    case "dress":
      art = (
        <>
          <path {...body} d="M80 26 Q100 42 120 26 L152 38 L188 112 L162 124 L146 90 L158 218 L42 218 L54 90 L38 124 L12 112 L48 38 Z" />
          <path d="M80 26 Q100 42 120 26" fill="none" stroke={GOLD} strokeWidth="2" />
          <polygon points="76,48 100,70 124,48 124,86 100,98 76,86" fill="rgba(0,0,0,0.18)" stroke={GOLD} strokeWidth="0.8" />
          <polygon points={star(100, 70, 15)} fill={GOLD} opacity="0.9" />
          <Band x={44} y={196} w={112} />
          <Band x={20} y={104} w={30} h={9} />
          <Band x={150} y={104} w={30} h={9} />
        </>
      );
      break;
    case "tunic":
      art = (
        <>
          <path {...body} d="M82 24 Q100 38 118 24 L148 34 L184 96 L160 108 L146 78 L148 148 L52 148 L54 78 L40 108 L16 96 L52 34 Z" />
          <path {...body} d="M54 150 L98 150 L96 226 L60 226 Z M102 150 L146 150 L140 226 L104 226 Z" />
          <line x1="100" y1="30" x2="100" y2="74" stroke={GOLD} strokeWidth="1.4" />
          <polygon points={star(100, 54, 9, 6)} fill={GOLD} opacity="0.9" />
          <Band x={52} y={134} w={96} h={10} />
          <Band x={20} y={92} w={28} h={8} />
          <Band x={152} y={92} w={28} h={8} />
        </>
      );
      break;
    case "vest":
      art = (
        <>
          <path {...body} d="M66 26 L100 56 L134 26 L156 40 L150 84 L156 200 L100 208 L44 200 L50 84 L44 40 Z" />
          <line x1="100" y1="56" x2="100" y2="206" stroke={GOLD} strokeWidth="1.2" />
          <Band x={46} y={176} w={108} h={14} />
          {[84, 112].map((y) => (
            <React.Fragment key={y}>
              <polygon points={star(76, y, 9, 6)} fill={GOLD} opacity="0.85" />
              <polygon points={star(124, y, 9, 6)} fill={GOLD} opacity="0.85" />
            </React.Fragment>
          ))}
        </>
      );
      break;
    case "shawl":
      art = (
        <>
          <path {...body} d="M26 34 Q100 12 174 34 L188 204 Q100 232 12 204 Z" />
          <Band x={20} y={150} w={160} h={14} />
          <Band x={22} y={188} w={158} h={10} />
          {[60, 100, 140].map((x) => (
            <polygon key={x} points={star(x, 96, 14)} fill={GOLD} opacity="0.85" />
          ))}
        </>
      );
      break;
    case "hat":
      art = (
        <>
          <path {...body} d="M44 150 Q40 62 100 52 Q160 62 156 150 Z" />
          <ellipse cx="100" cy="152" rx="66" ry="12" fill={`url(#${g})`} stroke={GOLD} strokeWidth="1.1" />
          <Band x={46} y={126} w={108} h={16} />
          <polygon points={star(100, 90, 16)} fill={GOLD} opacity="0.9" />
        </>
      );
      break;
    case "rug":
      art = (
        <>
          <line x1="40" y1="14" x2="40" y2="28" stroke={GOLD} strokeWidth="1" strokeDasharray="2 3" />
          <rect x="36" y="28" width="128" height="184" rx="2" {...body} />
          <rect x="46" y="38" width="108" height="164" fill="none" stroke={GOLD} strokeWidth="1" />
          <Band x={46} y={42} w={108} h={14} />
          <Band x={46} y={184} w={108} h={14} />
          <polygon points="100,70 138,120 100,170 62,120" fill="rgba(0,0,0,0.22)" stroke={GOLD} strokeWidth="1" />
          <polygon points={star(100, 120, 20)} fill={GOLD} opacity="0.9" />
        </>
      );
      break;
    case "necklace":
      art = (
        <>
          <path d="M36 40 Q100 190 164 40" fill="none" stroke={GOLD} strokeWidth="1.5" />
          {Array.from({ length: 15 }, (_, i) => {
            const t = (i + 0.5) / 15;
            const x = (1 - t) * (1 - t) * 36 + 2 * (1 - t) * t * 100 + t * t * 164;
            const y = (1 - t) * (1 - t) * 40 + 2 * (1 - t) * t * 190 + t * t * 40;
            return <circle key={i} cx={x} cy={y} r={i % 3 === 1 ? 6 : 4} fill={i % 3 === 1 ? color : GOLD} stroke={GOLD} strokeWidth="0.8" />;
          })}
          <polygon points="100,128 118,150 100,184 82,150" fill={color} stroke={GOLD} strokeWidth="1.4" />
          <polygon points={star(100, 152, 7, 4)} fill={GOLD} />
        </>
      );
      break;
    case "cushion":
      art = (
        <>
          <path {...body} d="M40 46 Q100 30 160 46 Q170 120 160 194 Q100 210 40 194 Q30 120 40 46 Z" />
          <rect x="58" y="64" width="84" height="112" fill="none" stroke={GOLD} strokeWidth="0.9" />
          <polygon points={star(100, 120, 28, 8)} fill="rgba(0,0,0,0.22)" stroke={GOLD} strokeWidth="1" />
          <polygon points={star(100, 120, 14, 8)} fill={GOLD} opacity="0.9" />
        </>
      );
      break;
    case "frame":
      art = (
        <>
          <rect x="30" y="34" width="140" height="172" rx="3" fill="#5b3b24" stroke={GOLD} strokeWidth="1.2" />
          <rect x="44" y="48" width="112" height="144" {...body} strokeWidth={0.8} />
          <Band x={44} y={60} w={112} h={12} />
          <polygon points={star(100, 120, 30, 8)} fill="rgba(0,0,0,0.22)" stroke={GOLD} strokeWidth="1" />
          <polygon points={star(100, 120, 15, 8)} fill={GOLD} opacity="0.9" />
          <Band x={44} y={168} w={112} h={12} />
        </>
      );
      break;
  }

  return (
    <svg viewBox="0 0 200 240" className={className} role="img" aria-hidden="true">
      <defs>
        <linearGradient id={g} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={color} stopOpacity="1" />
          <stop offset="1" stopColor={color} stopOpacity="0.78" />
        </linearGradient>
        <pattern id={pat} width="16" height="12" patternUnits="userSpaceOnUse">
          <rect width="16" height="12" fill="rgba(0,0,0,0.25)" />
          <polygon points="8,1.5 13.5,6 8,10.5 2.5,6" fill="none" stroke={GOLD} strokeWidth="0.9" />
          <circle cx="8" cy="6" r="1.3" fill="#c0364b" />
        </pattern>
      </defs>
      <ellipse cx="100" cy="230" rx="62" ry="6" fill="rgba(0,0,0,0.25)" />
      {art}
    </svg>
  );
}
