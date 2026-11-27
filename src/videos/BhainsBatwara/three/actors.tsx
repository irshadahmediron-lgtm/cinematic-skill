import React from "react";
import { Box, Capsule, Cyl, Eye, Sphere, Tube, blinkAt } from "./parts";

type V3 = [number, number, number];

/* ---------------- Lali the buffalo (faces -x) ---------------- */
export const Buffalo: React.FC<{ frame: number; p?: V3; ry?: number; splitGlow?: number }> = ({ frame, p = [0, 0, 0], ry = 0, splitGlow = 0 }) => {
  const BODY = "#4b5670";
  const DARK = "#38405a";
  const SNOUT = "#7c859a";
  const breathe = 1 + Math.sin(frame / 14) * 0.015;
  const chew = Math.max(0, Math.sin(frame / 3)) * 0.05;
  const tail = Math.sin(frame / 9) * 0.35;
  const headBob = Math.sin(frame / 22) * 0.04;
  const blink = blinkAt(frame, 3);
  return (
    <group position={p} rotation={[0, ry, 0]}>
      {/* body */}
      <group scale={[1, breathe, breathe]}>
        <Capsule p={[0.05, 1.05, 0]} r={0.55} len={1.25} c={BODY} rot={[0, 0, Math.PI / 2]} s={[1, 1, 0.92]} />
        <Sphere p={[0.75, 1.15, 0]} r={0.5} c={BODY} s={[1, 0.95, 0.9]} />
        {/* udder */}
        <Sphere p={[0.45, 0.55, 0]} r={0.16} c="#e7a1a1" s={[1.2, 0.8, 1.1]} />
      </group>
      {/* legs */}
      {([[-0.6, 0.3], [-0.6, -0.3], [0.65, 0.3], [0.65, -0.3]] as [number, number][]).map(([x, z], i) => {
        const sw = Math.sin(frame / 20 + i) * 0.02;
        return (
          <group key={i} position={[x, 0, z]} rotation={[0, 0, sw]}>
            <Capsule p={[0, 0.42, 0]} r={0.12} len={0.55} c={DARK} />
            <Cyl p={[0, 0.06, 0]} rt={0.12} rb={0.14} h={0.12} c="#15171c" />
          </group>
        );
      })}
      {/* neck + head */}
      <group position={[-0.85, 1.25 + headBob, 0]} rotation={[0, 0, -0.15]} scale={[1.2, 1.2, 1.2]}>
        <Capsule p={[0.15, -0.05, 0]} r={0.36} len={0.25} c={BODY} rot={[0, 0, Math.PI / 2.4]} />
        <Sphere p={[-0.32, 0.05, 0]} r={0.36} c={BODY} s={[1.05, 1, 0.95]} />
        {/* snout + chewing jaw */}
        <Sphere p={[-0.62, -0.12, 0]} r={0.24} c={SNOUT} s={[0.9, 0.8, 1.05]} />
        <Sphere p={[-0.58, -0.28 - chew, 0]} r={0.17} c={SNOUT} s={[1, 0.6, 0.95]} />
        <Sphere p={[-0.8, -0.08, 0.09]} r={0.04} c="#111" />
        <Sphere p={[-0.8, -0.08, -0.09]} r={0.04} c="#111" />
        {/* chara in mouth while chewing */}
        {/* eyes */}
        <Eye p={[-0.45, 0.2, 0.27]} r={0.085} look={[-0.4, 0]} blink={blink} lid={BODY} />
        <Eye p={[-0.45, 0.2, -0.27]} r={0.085} look={[-0.4, 0]} blink={blink} lid={BODY} />
        {/* ears */}
        <Sphere p={[-0.15, 0.12, 0.42]} r={0.14} c={BODY} s={[0.7, 0.45, 1.3]} rot={[0.3, 0, Math.sin(frame / 11) * 0.15]} />
        <Sphere p={[-0.15, 0.12, -0.42]} r={0.14} c={BODY} s={[0.7, 0.45, 1.3]} rot={[-0.3, 0, -Math.sin(frame / 11) * 0.15]} />
        {/* horns: curve out, back and up */}
        <Tube pts={[[-0.28, 0.25, 0.2], [-0.12, 0.36, 0.42], [0.15, 0.34, 0.58], [0.4, 0.18, 0.55], [0.48, -0.02, 0.42]]} r={0.065} c="#d8c7a6" />
        <Tube pts={[[-0.28, 0.25, -0.2], [-0.12, 0.36, -0.42], [0.15, 0.34, -0.58], [0.4, 0.18, -0.55], [0.48, -0.02, -0.42]]} r={0.065} c="#d8c7a6" />
        {/* collar rope + bell */}
        <mesh position={[0.15, -0.18, 0]} rotation={[0, 0, Math.PI / 2.4]}>
          <torusGeometry args={[0.37, 0.035, 12, 40]} />
          <meshStandardMaterial color="#b5462f" roughness={0.7} />
        </mesh>
        <Sphere p={[0.0, -0.52, 0]} r={0.08} c="#d4a017" rough={0.25} />
      </group>
      {/* tail */}
      <group position={[1.25, 1.3, 0]} rotation={[tail, 0, -0.2]}>
        <Tube pts={[[0, 0, 0], [0.12, -0.25, 0], [0.12, -0.6, 0], [0.08, -0.85, 0]]} r={0.035} c={DARK} />
        <Sphere p={[0.08, -0.92, 0]} r={0.08} c="#15171c" s={[0.8, 1.4, 0.8]} />
      </group>
      {/* split line: glowing dashes around her middle */}
      {splitGlow > 0 &&
        Array.from({ length: 22 }).map((_, i) => {
          const a = (i / 22) * Math.PI * 2;
          return (
            <mesh key={i} position={[0.05, 1.05 + Math.sin(a) * 0.6, Math.cos(a) * 0.56]}>
              <sphereGeometry args={[0.035, 12, 8]} />
              <meshStandardMaterial color="#fff6c0" emissive="#ffd84d" emissiveIntensity={splitGlow * 2} />
            </mesh>
          );
        })}
    </group>
  );
};

/* ---------------- people ---------------- */
type Who = "chhotu" | "bablu";

export const Person3D: React.FC<{
  who: Who;
  frame: number;
  p?: V3;
  ry?: number;
  armL?: number; // raise forward, radians
  armR?: number;
  holdL?: "chara" | "bucket" | null;
  holdR?: "chara" | "bucket" | null;
  smile?: number;
  look?: [number, number];
  seed?: number;
}> = ({ who, frame, p = [0, 0, 0], ry = 0, armL = 0.2, armR = 0.2, holdL = null, holdR = null, smile = 1, look = [0, 0], seed = 0 }) => {
  const b = who === "bablu";
  const SKIN = b ? "#c98d5e" : "#e3ad80";
  const KURTA = b ? "#e9b730" : "#a9c9ec";
  const PANT = b ? "#f3ead8" : "#f2efe8";
  const H = b ? 1.12 : 1; // overall scale
  const breathe = 1 + Math.sin(frame / 13 + seed) * 0.02;
  const sway = Math.sin(frame / 35 + seed) * 0.03;
  const blink = blinkAt(frame, seed);
  const belly = b ? 1.25 : 1;
  const arm = (side: 1 | -1, raise: number, hold: "chara" | "bucket" | null) => (
    <group position={[0.3 * belly * side, 1.12, 0]} rotation={[-raise, 0, side * 0.12]}>
      <Capsule p={[0, -0.22, 0]} r={0.075} len={0.32} c={KURTA} />
      <Sphere p={[0, -0.45, 0]} r={0.085} c={SKIN} />
      {hold === "chara" && (
        <group position={[0, -0.5, 0.12]} rotation={[raise, 0, 0]}>
          {Array.from({ length: 9 }).map((_, i) => (
            <Capsule key={i} p={[((i % 3) - 1) * 0.05, 0.05 + (i % 2) * 0.03, Math.floor(i / 3) * 0.04]} r={0.02} len={0.42} c={i % 2 ? "#5fae3c" : "#7cc34a"} rot={[0.2 * ((i % 3) - 1), 0, 0.3 * ((i % 3) - 1)]} />
          ))}
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <torusGeometry args={[0.09, 0.02, 8, 20]} />
            <meshStandardMaterial color="#c49a52" />
          </mesh>
        </group>
      )}
      {hold === "bucket" && (
        <group position={[0, -0.72, 0]} rotation={[raise, 0, 0]}>
          <Cyl p={[0, 0, 0]} rt={0.2} rb={0.15} h={0.32} c="#cfd6de" m={0.85} rough={0.25} />
          <Cyl p={[0, 0.15, 0]} rt={0.185} rb={0.185} h={0.02} c="#fffdf6" rough={0.3} />
          <mesh position={[0, 0.18, 0]} rotation={[0, Math.PI / 2, 0]}>
            <torusGeometry args={[0.2, 0.012, 8, 30, Math.PI]} />
            <meshStandardMaterial color="#9aa3ad" metalness={0.8} roughness={0.3} />
          </mesh>
        </group>
      )}
    </group>
  );
  return (
    <group position={p} rotation={[0, ry, sway]} scale={[H, H, H]}>
      {/* legs + shoes */}
      {[-1, 1].map((s) => (
        <group key={s}>
          <Cyl p={[0.11 * s, 0.32, 0]} rt={0.085} rb={0.075} h={0.55} c={PANT} />
          <Sphere p={[0.11 * s, 0.05, 0.05]} r={0.09} c="#5a3a22" s={[1, 0.6, 1.5]} />
        </group>
      ))}
      {/* kurta: flared lower part + body */}
      <group scale={[1, breathe, 1]}>
        <Cyl p={[0, 0.72, 0]} rt={0.26 * belly} rb={0.3 * belly} h={0.36} c={KURTA} />
        <Capsule p={[0, 0.98, 0]} r={0.27 * belly} len={0.3} c={KURTA} s={[1, 1, b ? 1.1 : 0.85]} />
        {/* buttons */}
        {[0, 1, 2].map((i) => (
          <Sphere key={i} p={[0, 1.18 - i * 0.1, 0.26 * belly * (b ? 1.1 : 0.85) - 0.01]} r={0.018} c="#8a5a2b" />
        ))}
      </group>
      {arm(-1, armL, holdL)}
      {arm(1, armR, holdR)}
      {/* gamcha for Chhotu */}
      {!b && (
        <mesh position={[0, 1.24, 0]} rotation={[Math.PI / 2 - 0.15, 0, 0]}>
          <torusGeometry args={[0.2, 0.05, 12, 32]} />
          <meshStandardMaterial color="#d9352b" roughness={0.7} />
        </mesh>
      )}
      {/* head */}
      <group position={[0, 1.58, 0]} rotation={[Math.sin(frame / 17 + seed) * 0.04, 0, 0]}>
        <Sphere r={0.32} c={SKIN} s={[1, 1.03, 0.98]} />
        {/* ears */}
        <Sphere p={[0.31, -0.02, 0]} r={0.07} c={SKIN} s={[0.6, 1, 1]} />
        <Sphere p={[-0.31, -0.02, 0]} r={0.07} c={SKIN} s={[0.6, 1, 1]} />
        {/* hair or pagdi */}
        {!b && (
          <mesh position={[0, 0.03, -0.02]} castShadow>
            <sphereGeometry args={[0.335, 48, 32, 0, Math.PI * 2, 0, Math.PI * 0.42]} />
            <meshStandardMaterial color="#1e1510" roughness={0.6} />
          </mesh>
        )}
        {b && (
          <group position={[0, 0.2, -0.02]}>
            {[0, 1, 2].map((i) => (
              <mesh key={i} position={[0, i * 0.08, 0]} rotation={[Math.PI / 2 + (i % 2 ? 0.12 : -0.12), 0, 0]} castShadow>
                <torusGeometry args={[0.3 - i * 0.04, 0.075, 16, 40]} />
                <meshStandardMaterial color={i % 2 ? "#c62828" : "#d83a30"} roughness={0.7} />
              </mesh>
            ))}
            <Sphere p={[0, 0.12, 0]} r={0.27} c="#d83a30" s={[1, 0.6, 1]} />
          </group>
        )}
        {/* face */}
        <Eye p={[-0.11, 0.04, 0.27]} r={0.075} look={look} blink={blink} lid={SKIN} />
        <Eye p={[0.11, 0.04, 0.27]} r={0.075} look={look} blink={blink} lid={SKIN} />
        {/* brows */}
        <Capsule p={[-0.11, 0.15, 0.29]} r={0.017} len={0.07} c="#2a1a10" rot={[0, 0, Math.PI / 2 + (b ? -0.25 : 0.1)]} />
        <Capsule p={[0.11, 0.15, 0.29]} r={0.017} len={0.07} c="#2a1a10" rot={[0, 0, Math.PI / 2 + (b ? 0.25 : -0.1)]} />
        <Sphere p={[0, -0.04, 0.32]} r={0.05} c={SKIN} s={[0.9, 0.8, 1]} />
        {/* mouth: smile arc */}
        <mesh position={[0, -0.12, 0.29]} rotation={[0.25, 0, Math.PI]}>
          <torusGeometry args={[0.07, 0.016, 8, 24, Math.PI * (0.5 + 0.5 * smile)]} />
          <meshStandardMaterial color="#5a1a1a" />
        </mesh>
        {/* Bablu's mustache */}
        {b && (
          <>
            <Tube pts={[[0, -0.08, 0.31], [-0.08, -0.07, 0.3], [-0.15, -0.04, 0.27], [-0.19, 0.0, 0.22]]} r={0.025} c="#22160e" />
            <Tube pts={[[0, -0.08, 0.31], [0.08, -0.07, 0.3], [0.15, -0.04, 0.27], [0.19, 0.0, 0.22]]} r={0.025} c="#22160e" />
          </>
        )}
        {/* cheeks */}
        <Sphere p={[-0.18, -0.07, 0.24]} r={0.045} c="#f08a7a" s={[1, 0.7, 0.4]} />
        <Sphere p={[0.18, -0.07, 0.24]} r={0.045} c="#f08a7a" s={[1, 0.7, 0.4]} />
      </group>
    </group>
  );
};

/* ---------------- courtyard ---------------- */
const Tree: React.FC<{ p: V3; s?: number; frame: number }> = ({ p, s = 1, frame }) => (
  <group position={p} scale={[s, s, s]} rotation={[0, 0, Math.sin(frame / 40 + p[0]) * 0.015]}>
    <Cyl p={[0, 0.9, 0]} rt={0.12} rb={0.18} h={1.8} c="#7a5230" />
    <Sphere p={[0, 2.1, 0]} r={0.8} c="#4f9a3a" />
    <Sphere p={[0.55, 1.8, 0.1]} r={0.55} c="#5aa843" />
    <Sphere p={[-0.5, 1.85, 0.05]} r={0.55} c="#468c33" />
    <Sphere p={[0.1, 2.6, -0.1]} r={0.5} c="#62b24a" />
  </group>
);

const Tuft: React.FC<{ p: V3; s?: number }> = ({ p, s = 1 }) => (
  <group position={p} scale={[s, s, s]}>
    {[-0.3, 0, 0.3].map((r, i) => (
      <mesh key={i} position={[r * 0.12, 0.09, 0]} rotation={[0, 0, r]} castShadow>
        <coneGeometry args={[0.025, 0.2, 6]} />
        <meshStandardMaterial color={i % 2 ? "#6cb33f" : "#86c95a"} roughness={0.8} />
      </mesh>
    ))}
  </group>
);

export const Courtyard: React.FC<{ frame: number }> = ({ frame }) => (
  <group>
    {/* ground */}
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[40, 40]} />
      <meshStandardMaterial color="#d9b88a" roughness={0.95} />
    </mesh>
    {/* house */}
    <group position={[0, 0, -3.6]}>
      <Box p={[0, 1.35, 0]} s={[4.6, 2.7, 2]} c="#c98f58" rough={0.9} />
      <Box p={[0, 0.12, 1.02]} s={[4.7, 0.24, 0.1]} c="#a8703f" />
      {/* door */}
      <Box p={[-0.6, 0.9, 1.01]} s={[0.9, 1.6, 0.06]} c="#6b4226" />
      <Box p={[-0.6, 0.9, 1.04]} s={[0.06, 1.5, 0.02]} c="#4e2f1a" />
      {/* window + photo frame with garland */}
      <Box p={[1.2, 1.6, 1.01]} s={[0.7, 0.6, 0.06]} c="#3d2a1c" />
      <Box p={[1.2, 1.6, 1.03]} s={[0.05, 0.6, 0.02]} c="#a8703f" />
      <Box p={[0.35, 1.95, 1.02]} s={[0.36, 0.44, 0.04]} c="#e9d9b5" />
      {Array.from({ length: 9 }).map((_, i) => (
        <Sphere key={i} p={[0.17 + i * 0.045, 1.72 + Math.abs(i - 4) * 0.05, 1.06]} r={0.025} c={i % 2 ? "#f39c12" : "#f1c40f"} />
      ))}
      {/* straw roof: 4-sided pyramid */}
      <mesh position={[0, 3.25, 0]} rotation={[0, Math.PI / 4, 0]} scale={[1.85, 1, 1.05]} castShadow>
        <coneGeometry args={[2.1, 1.3, 4]} />
        <meshStandardMaterial color="#d4a73f" roughness={0.95} />
      </mesh>
      <mesh position={[0, 2.67, 0]} rotation={[0, Math.PI / 4, 0]} scale={[1.85, 1, 1.05]}>
        <cylinderGeometry args={[2.1, 2.15, 0.12, 4]} />
        <meshStandardMaterial color="#b88a2c" roughness={0.95} />
      </mesh>
      {/* lantern */}
      <Cyl p={[1.9, 2.15, 1.1]} rt={0.07} rb={0.09} h={0.22} c="#ffd27a" rough={0.3} />
    </group>
    {/* fence */}
    {Array.from({ length: 14 }).map((_, i) => (
      <Box key={i} p={[-4.5 + i * 0.7, 0.45, -1.9]} s={[0.1, 0.9, 0.08]} c="#9a6b3f" />
    ))}
    <Box p={[0, 0.65, -1.88]} s={[9.5, 0.08, 0.06]} c="#8a5e36" />
    <Box p={[0, 0.3, -1.88]} s={[9.5, 0.08, 0.06]} c="#8a5e36" />
    {/* trees */}
    <Tree p={[-3.4, 0, -2.6]} s={1.1} frame={frame} />
    <Tree p={[3.5, 0, -2.4]} s={1.0} frame={frame} />
    {/* grass tufts & flowers */}
    {([[-1.9, 0, 1.6], [1.8, 0, 1.9], [-0.6, 0, 2.3], [2.4, 0, 0.6], [-2.5, 0, 0.4], [0.9, 0, 2.6], [-1.4, 0, -1.2]] as V3[]).map((q, i) => (
      <Tuft key={i} p={q} s={1 + (i % 3) * 0.3} />
    ))}
    {([[-1.6, 0.05, 2.0], [2.0, 0.05, 1.5], [0.4, 0.05, 2.8]] as V3[]).map((q, i) => (
      <Sphere key={i} p={q} r={0.05} c={["#ff6b6b", "#ffd93d", "#ffffff"][i]} />
    ))}
    {/* chara heap + trough */}
    <group position={[-2.1, 0, -0.6]}>
      <Cyl p={[0, 0.15, 0]} rt={0.42} rb={0.35} h={0.3} c="#8b5a2b" />
      {Array.from({ length: 10 }).map((_, i) => (
        <Capsule key={i} p={[Math.cos(i) * 0.2, 0.36, Math.sin(i) * 0.2]} r={0.025} len={0.35} c={i % 2 ? "#5fae3c" : "#7cc34a"} rot={[Math.sin(i) * 0.6, 0, Math.cos(i) * 0.6]} />
      ))}
    </group>
  </group>
);
