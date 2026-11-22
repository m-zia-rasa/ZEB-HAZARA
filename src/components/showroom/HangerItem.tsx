"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

export const W = 1.7;
export const H = 2.04;

export interface Shared {
  camVel: number; // camera speed along the rail, used to swing the garments
  moved: boolean; // true while a drag is in progress, so clicks are ignored
}

interface Props {
  index: number;
  x: number;
  texture: THREE.Texture | null;
  selected: boolean;
  anySelected: boolean;
  rotY: React.MutableRefObject<number>;
  shared: React.MutableRefObject<Shared>;
  reduce: boolean;
  onSelect: () => void;
}

/** One hanger with its garment: a pendulum that swings with the rail, plus a gentle cloth wave. */
export default function HangerItem({ index, x, texture, selected, anySelected, rotY, shared, reduce, onSelect }: Props) {
  const group = useRef<THREE.Group>(null);
  const cloth = useRef<THREE.Mesh>(null);
  const phys = useRef({ ang: 0, vel: 0, appear: 0, lift: 0, ry: 0 });
  const [hover, setHover] = useState(false);

  const geo = useMemo(() => new THREE.PlaneGeometry(W, H, 8, 10), []);
  const base = useMemo(() => Float32Array.from(geo.attributes.position.array as ArrayLike<number>), [geo]);
  useEffect(() => () => geo.dispose(), [geo]);
  useEffect(() => {
    document.body.style.cursor = hover ? "pointer" : "";
    return () => {
      document.body.style.cursor = "";
    };
  }, [hover]);

  useFrame((state, dtRaw) => {
    const dt = Math.min(dtRaw, 0.05);
    const t = state.clock.elapsedTime;
    const s = phys.current;
    const g = group.current;
    if (!g) return;

    // pendulum (spring + damping), pushed by camera motion and a light breeze
    const push = reduce ? 0 : -shared.current.camVel * 55;
    const breeze = reduce ? 0 : Math.sin(t * 0.9 + index * 1.7) * 0.5;
    const acc = -16 * s.ang - 1.8 * s.vel + push + breeze * 0.9;
    s.vel += acc * dt;
    s.ang += s.vel * dt;
    s.ang = THREE.MathUtils.clamp(s.ang, -0.6, 0.6);
    g.rotation.z = s.ang;

    // turn (drag when selected), lift on hover, fade in when the texture is ready
    const wantRy = selected ? rotY.current : 0;
    s.ry = THREE.MathUtils.lerp(s.ry, wantRy, 0.12);
    g.rotation.y = s.ry;
    s.lift = THREE.MathUtils.lerp(s.lift, hover || selected ? 1 : 0, 0.15);
    g.position.z = s.lift * (selected ? 0.5 : 0.18);
    const sc = 1 + s.lift * (selected ? 0.1 : 0.04);
    g.scale.setScalar(sc);
    s.appear = THREE.MathUtils.lerp(s.appear, texture ? 1 : 0, 0.06);

    const m = cloth.current;
    if (m) {
      (m.material as THREE.MeshStandardMaterial).opacity = s.appear;
      // cloth wave: free at the hem, fixed at the shoulders
      const pos = geo.attributes.position as THREE.BufferAttribute;
      const amp = reduce ? 0 : 0.05 + Math.min(Math.abs(s.vel) * 0.04, 0.05);
      for (let i = 0; i < pos.count; i++) {
        const x0 = base[i * 3];
        const y0 = base[i * 3 + 1];
        const f = (H / 2 - y0) / H; // 0 at the top, 1 at the hem
        pos.setZ(i, Math.sin(f * 5.5 + t * 1.6 + index + x0 * 1.3) * amp * f);
        pos.setX(i, x0 + Math.sin(t * 1.2 + f * 3 + index) * amp * 0.4 * f);
      }
      pos.needsUpdate = true;
      if (!reduce) geo.computeVertexNormals();
    }
  });

  return (
    <group position={[x, 2.3, 0]} ref={group}>
      {/* hook */}
      <mesh position={[0, 0.12, 0]} rotation={[0, 0, 0]}>
        <torusGeometry args={[0.09, 0.013, 8, 20, Math.PI * 1.6]} />
        <meshStandardMaterial color="#c9a227" metalness={0.9} roughness={0.25} />
      </mesh>
      <mesh position={[0, -0.04, 0]}>
        <cylinderGeometry args={[0.014, 0.014, 0.22, 8]} />
        <meshStandardMaterial color="#c9a227" metalness={0.9} roughness={0.25} />
      </mesh>
      {/* wooden shoulders */}
      {[-1, 1].map((d) => (
        <mesh key={d} position={[d * 0.46, -0.27, 0]} rotation={[0, 0, d * 0.32]}>
          <boxGeometry args={[0.98, 0.045, 0.06]} />
          <meshStandardMaterial color="#6b4a2f" roughness={0.6} />
        </mesh>
      ))}
      {/* cloth */}
      <mesh
        ref={cloth}
        geometry={geo}
        position={[0, -0.26 - H / 2 + 0.2, 0.02]}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHover(true);
        }}
        onPointerOut={() => setHover(false)}
        onClick={(e) => {
          e.stopPropagation();
          if (!shared.current.moved) onSelect();
        }}
      >
        <meshStandardMaterial
          map={texture ?? undefined}
          color={anySelected && !selected ? "#7b8499" : "#ffffff"}
          transparent
          opacity={0}
          alphaTest={0.04}
          side={THREE.DoubleSide}
          roughness={0.85}
          emissive={selected ? "#3a2c08" : hover ? "#241a05" : "#000000"}
          emissiveIntensity={1}
          depthWrite={!!texture}
        />
      </mesh>
    </group>
  );
}
