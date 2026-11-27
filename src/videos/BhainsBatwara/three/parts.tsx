import React, { useMemo } from "react";
import * as THREE from "three";

/** Smooth, slightly glossy "soft toy" material. */
export const Mat: React.FC<{ c: string; r?: number; m?: number; e?: string; ei?: number }> = ({ c, r = 0.55, m = 0, e, ei = 0 }) => (
  <meshStandardMaterial color={c} roughness={r} metalness={m} emissive={e ?? "#000000"} emissiveIntensity={ei} />
);

type V3 = [number, number, number];

export const Sphere: React.FC<{ p?: V3; s?: V3 | number; r?: number; c: string; rough?: number; rot?: V3 }> = ({ p = [0, 0, 0], s = 1, r = 1, c, rough, rot }) => (
  <mesh position={p} scale={typeof s === "number" ? [s, s, s] : s} rotation={rot} castShadow receiveShadow>
    <sphereGeometry args={[r, 48, 32]} />
    <Mat c={c} r={rough} />
  </mesh>
);

export const Capsule: React.FC<{ p?: V3; r: number; len: number; c: string; rot?: V3; s?: V3 }> = ({ p = [0, 0, 0], r, len, c, rot, s }) => (
  <mesh position={p} rotation={rot} scale={s} castShadow receiveShadow>
    <capsuleGeometry args={[r, len, 12, 32]} />
    <Mat c={c} />
  </mesh>
);

export const Cyl: React.FC<{ p?: V3; rt: number; rb: number; h: number; c: string; rot?: V3; m?: number; rough?: number; seg?: number }> = ({
  p = [0, 0, 0], rt, rb, h, c, rot, m, rough, seg = 40,
}) => (
  <mesh position={p} rotation={rot} castShadow receiveShadow>
    <cylinderGeometry args={[rt, rb, h, seg]} />
    <Mat c={c} m={m} r={rough} />
  </mesh>
);

export const Box: React.FC<{ p?: V3; s: V3; c: string; rot?: V3; rough?: number }> = ({ p = [0, 0, 0], s, c, rot, rough }) => (
  <mesh position={p} rotation={rot} castShadow receiveShadow>
    <boxGeometry args={s} />
    <Mat c={c} r={rough} />
  </mesh>
);

/** A curved tube along points (horns, tail, mustache). */
export const Tube: React.FC<{ pts: V3[]; r: number; c: string; taper?: boolean }> = ({ pts, r, c }) => {
  const geo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(pts.map((q) => new THREE.Vector3(...q)));
    return new THREE.TubeGeometry(curve, 32, r, 16, false);
  }, [pts, r]);
  return (
    <mesh geometry={geo} castShadow>
      <Mat c={c} />
    </mesh>
  );
};

/** Big cartoon eye: white ball + pupil + highlight. `blink` 0..1 closes it. */
export const Eye: React.FC<{ p: V3; r?: number; look?: [number, number]; blink?: number; lid?: string }> = ({ p, r = 0.07, look = [0, 0], blink = 0, lid = "#c98d5e" }) => (
  <group position={p}>
    <mesh scale={[1, 1 - blink * 0.9, 1]}>
      <sphereGeometry args={[r, 32, 24]} />
      <meshStandardMaterial color="#ffffff" roughness={0.25} />
    </mesh>
    {blink < 0.6 && (
      <>
        <mesh position={[look[0] * r * 0.35, look[1] * r * 0.35, r * 0.72]}>
          <sphereGeometry args={[r * 0.45, 24, 16]} />
          <meshStandardMaterial color="#1b1208" roughness={0.2} />
        </mesh>
        <mesh position={[look[0] * r * 0.35 + r * 0.15, look[1] * r * 0.35 + r * 0.18, r * 1.0]}>
          <sphereGeometry args={[r * 0.13, 12, 8]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
      </>
    )}
    {blink >= 0.6 && (
      <mesh position={[0, 0, r * 0.2]} scale={[1.05, 0.25, 1.05]}>
        <sphereGeometry args={[r, 24, 12]} />
        <meshStandardMaterial color={lid} roughness={0.6} />
      </mesh>
    )}
  </group>
);

export const blinkAt = (frame: number, seed: number) => {
  const t = (frame + seed * 37) % 110;
  return t < 3 ? [0.5, 1, 0.5][t] : 0;
};
