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

/** Seeded random for deterministic textures. */
export const rng = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647;
  return (seed - 1) / 2147483646;
};

/** Procedural canvas texture (drawn once, deterministic). */
export const useCanvasTexture = (w: number, h: number, draw: (g: CanvasRenderingContext2D, w: number, h: number) => void, repeat: [number, number] = [1, 1]) =>
  useMemo(() => {
    const cv = document.createElement("canvas");
    cv.width = w;
    cv.height = h;
    const g = cv.getContext("2d");
    if (g) draw(g, w, h);
    const t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeat[0], repeat[1]);
    t.anisotropy = 8;
    return t;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [w, h]);

export const drawThatch = (g: CanvasRenderingContext2D, w: number, h: number) => {
  const r = rng(7);
  g.fillStyle = "#c9993a";
  g.fillRect(0, 0, w, h);
  for (let i = 0; i < 2200; i++) {
    const x = r() * w;
    const y = r() * h;
    const len = 30 + r() * 70;
    const shades = ["#e0b85a", "#b98a2e", "#d6a947", "#a77a26", "#efcb6e"];
    g.strokeStyle = shades[Math.floor(r() * shades.length)];
    g.lineWidth = 1.5 + r() * 2;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + (r() - 0.5) * 6, y + len);
    g.stroke();
  }
  // horizontal binding rows
  for (let y = 40; y < h; y += 90) {
    g.fillStyle = "rgba(90,60,20,0.35)";
    g.fillRect(0, y, w, 6);
  }
};

export const drawMud = (g: CanvasRenderingContext2D, w: number, h: number) => {
  const r = rng(11);
  g.fillStyle = "#c98f58";
  g.fillRect(0, 0, w, h);
  for (let i = 0; i < 900; i++) {
    const s = 4 + r() * 22;
    g.fillStyle = r() > 0.5 ? "rgba(255,230,190,0.10)" : "rgba(110,60,25,0.10)";
    g.beginPath();
    g.ellipse(r() * w, r() * h, s, s * 0.6, r() * 3, 0, Math.PI * 2);
    g.fill();
  }
  // lower darker band (lipai)
  g.fillStyle = "rgba(120,70,35,0.35)";
  g.fillRect(0, h * 0.86, w, h * 0.14);
};

export const drawGround = (g: CanvasRenderingContext2D, w: number, h: number) => {
  const r = rng(23);
  g.fillStyle = "#d9b88a";
  g.fillRect(0, 0, w, h);
  for (let i = 0; i < 2500; i++) {
    const s = 1 + r() * 4;
    g.fillStyle = ["rgba(150,110,70,0.35)", "rgba(240,215,170,0.4)", "rgba(120,90,60,0.25)"][Math.floor(r() * 3)];
    g.beginPath();
    g.arc(r() * w, r() * h, s, 0, Math.PI * 2);
    g.fill();
  }
};

export const drawDadaji = (g: CanvasRenderingContext2D, w: number, h: number) => {
  g.fillStyle = "#efe3c6";
  g.fillRect(0, 0, w, h);
  g.fillStyle = "#c9d7c8";
  g.fillRect(14, 14, w - 28, h - 28);
  // shoulders (white kurta)
  g.fillStyle = "#f7f4ec";
  g.beginPath();
  g.ellipse(w / 2, h * 0.95, w * 0.36, h * 0.22, 0, 0, Math.PI * 2);
  g.fill();
  // face
  g.fillStyle = "#c98d5e";
  g.beginPath();
  g.arc(w / 2, h * 0.5, w * 0.2, 0, Math.PI * 2);
  g.fill();
  // white hair + mustache + specs
  g.fillStyle = "#f4f4f4";
  g.beginPath();
  g.ellipse(w / 2 - w * 0.17, h * 0.42, w * 0.07, h * 0.08, 0, 0, Math.PI * 2);
  g.ellipse(w / 2 + w * 0.17, h * 0.42, w * 0.07, h * 0.08, 0, 0, Math.PI * 2);
  g.fill();
  g.beginPath();
  g.ellipse(w / 2, h * 0.58, w * 0.1, h * 0.03, 0, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = "#3b2a1a";
  g.lineWidth = 3;
  g.beginPath();
  g.arc(w / 2 - w * 0.07, h * 0.48, w * 0.045, 0, Math.PI * 2);
  g.arc(w / 2 + w * 0.07, h * 0.48, w * 0.045, 0, Math.PI * 2);
  g.stroke();
  // tilak
  g.fillStyle = "#d4351c";
  g.fillRect(w / 2 - 2, h * 0.36, 4, 12);
};
