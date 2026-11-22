"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useInView } from "framer-motion";
import * as THREE from "three";
import type { Product } from "@/lib/products";
import { garmentTexture } from "./textures";
import HangerItem, { Shared } from "./HangerItem";

export const SPACING = 2.25;

interface SceneProps {
  items: Product[];
  sign: 1 | -1; // -1 lays the rail out right-to-left (Dari/Pashto)
  selected: string | null;
  colors: Record<string, string>;
  reduce: boolean;
  narrow: boolean;
  onSelect: (slug: string | null) => void;
}

function Scene({ items, sign, selected, colors, reduce, narrow, onSelect }: SceneProps) {
  const { camera, gl } = useThree();
  const shared = useRef<Shared>({ camVel: 0, moved: false });
  const rotY = useRef(0);
  const cam = useRef({ x: 0, vx: 0, look: 0 });
  const drag = useRef({ active: false, lastX: 0, startX: 0 });
  const [textures, setTextures] = useState<Record<string, THREE.Texture>>({});
  const spot = useRef<THREE.SpotLight>(null);
  const ring = useRef<THREE.Group>(null);

  const xs = useMemo(() => items.map((_, i) => sign * i * SPACING), [items, sign]);
  const minX = Math.min(...xs, 0);
  const maxX = Math.max(...xs, 0);
  const selIndex = items.findIndex((p) => p.slug === selected);

  // load textures for every item (and the chosen colour)
  useEffect(() => {
    let live = true;
    items.forEach((p) => {
      const color = colors[p.slug] ?? p.accent;
      const key = `${p.slug}:${color}`;
      garmentTexture(p.kind, color).then((tx) => live && setTextures((t) => (t[key] === tx ? t : { ...t, [key]: tx })));
    });
    return () => {
      live = false;
    };
  }, [items, colors]);

  // start centred on the middle of the rail
  useEffect(() => {
    cam.current.x = (minX + maxX) / 2;
  }, [minX, maxX, items.length]);

  // drag: pan the rail, or turn the selected garment
  useEffect(() => {
    const el = gl.domElement;
    const unitsPerPx = () => {
      const z = narrow ? 6.8 : 6.4;
      const h = 2 * z * Math.tan((42 * Math.PI) / 360);
      return (h * (el.clientWidth / el.clientHeight)) / el.clientWidth;
    };
    const down = (e: PointerEvent) => {
      drag.current = { active: true, lastX: e.clientX, startX: e.clientX };
      shared.current.moved = false;
      el.setPointerCapture?.(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      const d = drag.current;
      if (!d.active) return;
      const dx = e.clientX - d.lastX;
      d.lastX = e.clientX;
      if (Math.abs(e.clientX - d.startX) > 6) shared.current.moved = true;
      if (!shared.current.moved) return;
      if (selected) rotY.current += dx * 0.012;
      else {
        const dxu = -dx * unitsPerPx();
        cam.current.x = THREE.MathUtils.clamp(cam.current.x + dxu, minX - 1, maxX + 1);
        cam.current.vx = dxu;
      }
    };
    const up = (e: PointerEvent) => {
      drag.current.active = false;
      el.releasePointerCapture?.(e.pointerId);
      setTimeout(() => (shared.current.moved = false), 0);
    };
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    return () => {
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
    };
  }, [gl, selected, minX, maxX, narrow]);

  useEffect(() => {
    rotY.current = 0;
  }, [selected]);

  useFrame((state, dtRaw) => {
    const dt = Math.min(dtRaw, 0.05);
    const c = cam.current;
    // inertia when released
    if (!drag.current.active && selIndex < 0) {
      c.x = THREE.MathUtils.clamp(c.x + c.vx, minX - 1, maxX + 1);
      c.vx *= 0.9;
    }
    const targetX = selIndex >= 0 ? xs[selIndex] : c.x;
    const targetZ = selIndex >= 0 ? (narrow ? 4.8 : 4.2) : narrow ? 6.8 : 6.4;
    const targetY = selIndex >= 0 ? 1.45 : 1.3;
    const k = 1 - Math.pow(0.0008, dt);
    const before = camera.position.x;
    camera.position.x += (targetX - camera.position.x) * k;
    camera.position.y += (targetY - camera.position.y) * k;
    camera.position.z += (targetZ - camera.position.z) * k;
    c.look += (targetX - c.look) * k;
    camera.lookAt(c.look, selIndex >= 0 ? 1.3 : 1.2, 0);
    shared.current.camVel = selIndex >= 0 ? 0 : (camera.position.x - before) / Math.max(dt, 0.001) * 0.02;
    if (spot.current) {
      spot.current.position.x = camera.position.x;
      spot.current.target.position.x = camera.position.x;
      spot.current.target.updateMatrixWorld();
    }
    if (ring.current && !reduce) ring.current.rotation.z += dt * 0.03;
  });

  const railLen = Math.max(items.length * SPACING + 6, 14);
  const railCx = (minX + maxX) / 2;

  return (
    <>
      <color attach="background" args={["#0b1633"]} />
      <fog attach="fog" args={["#0b1633", 16, 40]} />
      <ambientLight intensity={0.7} />
      <directionalLight position={[3, 6, 6]} intensity={1.6} color="#ffe9b0" />
      <pointLight position={[-6, 3, 4]} intensity={30} color="#5b7cff" />
      <spotLight ref={spot} position={[0, 7, 5]} angle={0.7} penumbra={0.8} intensity={120} color="#ffe2a0" castShadow={false} />

      {/* backdrop: slow golden rings */}
      <group ref={ring} position={[railCx, 1.6, -7]}>
        {[9, 7, 5].map((r, i) => (
          <mesh key={r} rotation={[0, 0, i]}>
            <torusGeometry args={[r, 0.018, 8, 160]} />
            <meshBasicMaterial color="#c9a227" transparent opacity={0.35 - i * 0.07} />
          </mesh>
        ))}
        {Array.from({ length: 24 }, (_, i) => (
          <mesh key={i} position={[Math.cos((i / 24) * Math.PI * 2) * 9, Math.sin((i / 24) * Math.PI * 2) * 9, 0]} rotation={[0, 0, (i / 24) * Math.PI * 2 + Math.PI / 4]}>
            <planeGeometry args={[0.35, 0.35]} />
            <meshBasicMaterial color="#e6cf86" transparent opacity={0.6} />
          </mesh>
        ))}
      </group>

      {/* rail */}
      <mesh position={[railCx, 2.42, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.045, 0.045, railLen, 16]} />
        <meshStandardMaterial color="#c9a227" metalness={0.95} roughness={0.22} />
      </mesh>
      {[minX - 3, maxX + 3].map((px) => (
        <group key={px} position={[px, 0, 0]}>
          <mesh position={[0, 1.2, 0]}>
            <cylinderGeometry args={[0.05, 0.05, 2.4, 12]} />
            <meshStandardMaterial color="#c9a227" metalness={0.9} roughness={0.3} />
          </mesh>
          <mesh position={[0, 0.02, 0]}>
            <cylinderGeometry args={[0.55, 0.6, 0.06, 24]} />
            <meshStandardMaterial color="#6b4a2f" roughness={0.55} />
          </mesh>
        </group>
      ))}
      {/* floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[railCx, -0.02, 0]}>
        <planeGeometry args={[railLen + 40, 40]} />
        <meshStandardMaterial color="#16295c" roughness={0.5} metalness={0.3} />
      </mesh>

      {items.map((p, i) => {
        const color = colors[p.slug] ?? p.accent;
        return (
          <HangerItem
            key={p.slug}
            index={i}
            x={xs[i]}
            texture={textures[`${p.slug}:${color}`] ?? null}
            selected={selected === p.slug}
            anySelected={!!selected}
            rotY={rotY}
            shared={shared}
            reduce={reduce}
            onSelect={() => onSelect(p.slug)}
          />
        );
      })}
      <mesh visible={false} onClick={() => !shared.current.moved && onSelect(null)} position={[railCx, 1.2, -1]}>
        <planeGeometry args={[railLen + 40, 20]} />
      </mesh>
    </>
  );
}

export default function Rail3D(props: SceneProps) {
  const wrap = useRef<HTMLDivElement>(null);
  const visible = useInView(wrap, { margin: "100px" });
  return (
    <div ref={wrap} className="absolute inset-0">
      <Canvas
        dpr={[1, 1.75]}
        frameloop={visible ? "always" : "never"}
        camera={{ position: [0, 1.55, props.narrow ? 6.8 : 6.4], fov: 42 }}
        gl={{ antialias: true, powerPreference: "high-performance" }}
        style={{ touchAction: "pan-y" }}
      >
        <Scene {...props} />
      </Canvas>
    </div>
  );
}
