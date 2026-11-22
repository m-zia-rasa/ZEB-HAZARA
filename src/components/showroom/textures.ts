import * as THREE from "three";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import GarmentArt from "../GarmentArt";
import type { Kind } from "@/lib/products";

const cache = new Map<string, Promise<THREE.Texture>>();

/** Turns the SVG garment illustration (in a chosen colour) into a texture for the 3D cloth. */
export function garmentTexture(kind: Kind, color: string): Promise<THREE.Texture> {
  const key = `${kind}:${color}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const p = new Promise<THREE.Texture>((resolve, reject) => {
    const markup = renderToStaticMarkup(React.createElement(GarmentArt, { kind, color })).replace(
      "<svg ",
      '<svg xmlns="http://www.w3.org/2000/svg" width="480" height="576" ',
    );
    const img = new Image();
    img.onload = () => {
      const c = document.createElement("canvas");
      c.width = 480;
      c.height = 576;
      c.getContext("2d")!.drawImage(img, 0, 0, 480, 576);
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 4;
      resolve(tex);
    };
    img.onerror = reject;
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(markup);
  });
  cache.set(key, p);
  return p;
}
