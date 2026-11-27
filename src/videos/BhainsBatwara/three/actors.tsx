import React from "react";
import { Box, Capsule, Cyl, Eye, Sphere, Tube, blinkAt, drawDadaji, drawGround, drawMud, drawThatch, useCanvasTexture } from "./parts";

type V3 = [number, number, number];

/* ---------------- Lali the buffalo (faces -x) ---------------- */
export const Buffalo: React.FC<{ frame: number; p?: V3; ry?: number; splitGlow?: number; chewing?: boolean; front?: number; back?: number }> = ({
  frame,
  p = [0, 0, 0],
  ry = 0,
  splitGlow = 0,
  chewing = true,
  front = 0,
  back = 0,
}) => {
  const BODY = "#4a5570";
  const DARK = "#394259";
  const SNOUT = "#7a849c";
  const breathe = 1 + Math.sin(frame / 14) * 0.015;
  const chew = chewing ? Math.max(0, Math.sin(frame / 3)) * 0.05 : 0;
  const tail = Math.sin(frame / 9) * 0.35;
  const headBob = Math.sin(frame / 22) * 0.03;
  const blink = blinkAt(frame, 3);
  return (
    <group position={p} rotation={[0, ry, 0]}>
      {/* barrel body, shoulder hump, rump, saggy belly */}
      <group scale={[1, breathe, breathe]}>
        <Capsule p={[0.1, 1.02, 0]} r={0.6} len={1.05} c={BODY} rot={[0, 0, Math.PI / 2]} s={[1, 1, 0.9]} />
        <Sphere p={[-0.5, 1.22, 0]} r={0.52} c={BODY} s={[1, 1, 0.92]} />
        <Sphere p={[0.72, 1.1, 0]} r={0.56} c={BODY} s={[1, 0.95, 0.92]} />
        <Sphere p={[0.1, 0.78, 0]} r={0.5} c={BODY} s={[1.5, 0.55, 0.95]} />
        <Sphere p={[0.55, 0.5, 0]} r={0.15} c="#e39d9d" s={[1.3, 0.8, 1.1]} />
      </group>
      {/* short, thick legs */}
      {([[-0.55, 0.3], [-0.55, -0.3], [0.7, 0.3], [0.7, -0.3]] as [number, number][]).map(([x, z], i) => (
        <group key={i} position={[x, 0, z]} rotation={[0, 0, Math.sin(frame / 20 + i) * 0.015]}>
          <Capsule p={[0, 0.4, 0]} r={0.15} len={0.42} c={DARK} />
          <Cyl p={[0, 0.06, 0]} rt={0.14} rb={0.16} h={0.12} c="#16181d" />
        </group>
      ))}
      {/* neck + low, forward head */}
      <Capsule p={[-0.95, 1.08, 0]} r={0.36} len={0.3} c={BODY} rot={[0, 0, 1.0]} />
      <group position={[-1.35, 0.98 + headBob, 0]} rotation={[0, 0, 0.2]}>
        <Sphere r={0.34} c={BODY} s={[1.25, 1, 0.95]} />
        <Sphere p={[-0.36, -0.12, 0]} r={0.26} c={SNOUT} s={[0.95, 0.85, 1.1]} />
        <Sphere p={[-0.32, -0.3 - chew, 0]} r={0.18} c={SNOUT} s={[1, 0.55, 0.95]} />
        <Sphere p={[-0.58, -0.08, 0.1]} r={0.045} c="#111" />
        <Sphere p={[-0.58, -0.08, -0.1]} r={0.045} c="#111" />
        {chewing &&
          [0, 1, 2].map((i) => (
            <Capsule key={i} p={[-0.48, -0.26 - chew, 0.05 * (i - 1)]} r={0.015} len={0.22} c={i % 2 ? "#5fae3c" : "#7cc34a"} rot={[0, 0, 1.2 + i * 0.2 + Math.sin(frame / 3) * 0.1]} />
          ))}
        <Eye p={[-0.15, 0.12, 0.28]} r={0.085} look={[-0.5, 0]} blink={blink} lid={BODY} />
        <Eye p={[-0.15, 0.12, -0.28]} r={0.085} look={[-0.5, 0]} blink={blink} lid={BODY} />
        <Sphere p={[0.12, 0.02, 0.4]} r={0.15} c={BODY} s={[0.55, 0.4, 1.35]} rot={[0.4, 0, Math.sin(frame / 11) * 0.2]} />
        <Sphere p={[0.12, 0.02, -0.4]} r={0.15} c={BODY} s={[0.55, 0.4, 1.35]} rot={[-0.4, 0, -Math.sin(frame / 11) * 0.2]} />
        <Tube pts={[[0.0, 0.28, 0.2], [0.12, 0.36, 0.42], [0.38, 0.3, 0.56], [0.6, 0.12, 0.52], [0.66, -0.06, 0.4]]} r={0.07} c="#d8c7a6" />
        <Tube pts={[[0.0, 0.28, -0.2], [0.12, 0.36, -0.42], [0.38, 0.3, -0.56], [0.6, 0.12, -0.52], [0.66, -0.06, -0.4]]} r={0.07} c="#d8c7a6" />
        <mesh position={[0.32, -0.12, 0]} rotation={[0, 0, Math.PI / 2.3]}>
          <torusGeometry args={[0.34, 0.035, 12, 40]} />
          <meshStandardMaterial color="#b5462f" roughness={0.7} />
        </mesh>
        <Sphere p={[0.22, -0.46, 0]} r={0.08} c="#d4a017" rough={0.25} />
      </group>
      <group position={[1.25, 1.35, 0]} rotation={[tail, 0, -0.2]}>
        <Tube pts={[[0, 0, 0], [0.12, -0.25, 0], [0.12, -0.6, 0], [0.08, -0.85, 0]]} r={0.035} c={DARK} />
        <Sphere p={[0.08, -0.92, 0]} r={0.08} c="#15171c" s={[0.8, 1.4, 0.8]} />
      </group>
      {/* half highlights: front = Chhotu (blue), back = Bablu (yellow) */}
      {front > 0.01 && (
        <mesh position={[-0.6, 1.05, 0]} scale={[0.8, 0.8, 0.72]}>
          <sphereGeometry args={[1, 48, 32]} />
          <meshStandardMaterial color="#5DADE2" emissive="#5DADE2" emissiveIntensity={0.7 * front} transparent opacity={0.33 * front} depthWrite={false} />
        </mesh>
      )}
      {back > 0.01 && (
        <mesh position={[0.75, 1.05, 0]} scale={[0.68, 0.8, 0.72]}>
          <sphereGeometry args={[1, 48, 32]} />
          <meshStandardMaterial color="#F4D03F" emissive="#F4D03F" emissiveIntensity={0.7 * back} transparent opacity={0.33 * back} depthWrite={false} />
        </mesh>
      )}
      {splitGlow > 0 &&
        Array.from({ length: 24 }).map((_, i) => {
          const a = (i / 24) * Math.PI * 2;
          return (
            <mesh key={i} position={[0.1, 1.0 + Math.sin(a) * 0.66, Math.cos(a) * 0.58]}>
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
type Hold = "chara" | "bucket" | null;

export const Person3D: React.FC<{
  who: Who;
  frame: number;
  p?: V3;
  ry?: number;
  armL?: number;
  armR?: number;
  holdL?: Hold;
  holdR?: Hold;
  smile?: number;
  look?: [number, number];
  seed?: number;
  sideL?: number; // raise arm sideways (radians), e.g. waving
  sideR?: number;
  nod?: number; // head pitch (radians, + = down)
  turn?: number; // head yaw
  mouthO?: boolean;
}> = ({ who, frame, p = [0, 0, 0], ry = 0, armL = 0.2, armR = 0.2, holdL = null, holdR = null, smile = 1, look = [0, 0], seed = 0, sideL = 0, sideR = 0, nod = 0, turn = 0, mouthO = false }) => {
  const b = who === "bablu";
  const SKIN = b ? "#c98d5e" : "#e3ad80";
  const KURTA = b ? "#e9b730" : "#a9c9ec";
  const PANT = b ? "#f3ead8" : "#f2efe8";
  const H = b ? 1.1 : 1.04;
  const breathe = 1 + Math.sin(frame / 13 + seed) * 0.02;
  const sway = Math.sin(frame / 35 + seed) * 0.03;
  const blink = blinkAt(frame, seed);
  const belly = b ? 1.22 : 1;
  const U = 0.2; // extra height: longer legs and kurta
  const arm = (side: 1 | -1, raise: number, hold: Hold, sideRaise: number) => (
    <group position={[0.3 * belly * side, 1.14 + U, 0]} rotation={[-raise, 0, side * (0.12 + sideRaise)]}>
      <Capsule p={[0, -0.25, 0]} r={0.075} len={0.38} c={KURTA} />
      <Sphere p={[0, -0.52, 0]} r={0.085} c={SKIN} />
      {hold === "chara" && (
        <group position={[0, -0.57, 0.12]} rotation={[raise, 0, 0]}>
          {Array.from({ length: 12 }).map((_, i) => (
            <Capsule key={i} p={[((i % 4) - 1.5) * 0.04, 0.05 + (i % 2) * 0.04, Math.floor(i / 4) * 0.04 - 0.04]} r={0.018} len={0.48} c={i % 2 ? "#5fae3c" : "#7cc34a"} rot={[0.2 * ((i % 3) - 1), 0, 0.25 * ((i % 4) - 1.5)]} />
          ))}
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <torusGeometry args={[0.1, 0.02, 8, 20]} />
            <meshStandardMaterial color="#c49a52" />
          </mesh>
        </group>
      )}
      {hold === "bucket" && (
        <group position={[0, -0.8, 0]} rotation={[raise, 0, 0]}>
          <Cyl p={[0, 0, 0]} rt={0.2} rb={0.15} h={0.32} c="#e3e9ee" m={0.35} rough={0.28} />
          <mesh position={[0, 0.1, 0]}>
            <torusGeometry args={[0.2, 0.015, 8, 40]} />
            <meshStandardMaterial color="#b8c2cc" metalness={0.4} roughness={0.3} />
          </mesh>
          <Cyl p={[0, 0.15, 0]} rt={0.188} rb={0.188} h={0.02} c="#fffdf6" rough={0.3} />
          <mesh position={[0, 0.17, 0]} rotation={[0, Math.PI / 2, 0]}>
            <torusGeometry args={[0.2, 0.012, 8, 30, Math.PI]} />
            <meshStandardMaterial color="#9aa3ad" metalness={0.4} roughness={0.3} />
          </mesh>
        </group>
      )}
    </group>
  );
  return (
    <group position={p} rotation={[0, ry, sway]} scale={[H, H, H]}>
      {[-1, 1].map((s) => (
        <group key={s}>
          <Cyl p={[0.11 * s, 0.4, 0]} rt={0.085} rb={0.075} h={0.72} c={PANT} />
          <Sphere p={[0.11 * s, 0.05, 0.05]} r={0.09} c="#5a3a22" s={[1, 0.6, 1.5]} />
        </group>
      ))}
      <group scale={[1, breathe, 1]}>
        <Cyl p={[0, 0.74 + U / 2, 0]} rt={0.26 * belly} rb={0.31 * belly} h={0.4 + U} c={KURTA} />
        <Capsule p={[0, 1.0 + U, 0]} r={0.27 * belly} len={0.3} c={KURTA} s={[1, 1, b ? 1.1 : 0.85]} />
        {[0, 1, 2].map((i) => (
          <Sphere key={i} p={[0, 1.2 + U - i * 0.1, 0.26 * belly * (b ? 1.1 : 0.85) - 0.01]} r={0.018} c="#8a5a2b" />
        ))}
      </group>
      {arm(-1, armL, holdL, sideL)}
      {arm(1, armR, holdR, sideR)}
      {!b && (
        <group>
          <mesh position={[0, 1.26 + U, 0]} rotation={[Math.PI / 2 - 0.15, 0, 0]}>
            <torusGeometry args={[0.2, 0.05, 12, 32]} />
            <meshStandardMaterial color="#d9352b" roughness={0.7} />
          </mesh>
          <Box p={[-0.12, 0.98 + U, 0.24]} s={[0.1, 0.5, 0.03]} c="#d9352b" rot={[0.08, 0, 0.05]} />
          {[0, 1, 2, 3].map((i) => (
            <Box key={i} p={[-0.12, 1.15 + U - i * 0.12, 0.257]} s={[0.1, 0.025, 0.01]} c="#ffffff" rot={[0.08, 0, 0.05]} />
          ))}
        </group>
      )}
      <group position={[0, 1.6 + U, 0]} rotation={[Math.sin(frame / 17 + seed) * 0.04 + nod, turn, 0]}>
        <Sphere r={0.32} c={SKIN} s={[1, 1.05, 0.98]} />
        <Sphere p={[0.31, -0.02, 0]} r={0.07} c={SKIN} s={[0.6, 1, 1]} />
        <Sphere p={[-0.31, -0.02, 0]} r={0.07} c={SKIN} s={[0.6, 1, 1]} />
        {!b && (
          <>
            <mesh position={[0, 0.03, -0.02]} castShadow>
              <sphereGeometry args={[0.335, 48, 32, 0, Math.PI * 2, 0, Math.PI * 0.37]} />
              <meshStandardMaterial color="#1e1510" roughness={0.6} />
            </mesh>
            <Sphere p={[-0.12, 0.2, 0.2]} r={0.11} c="#1e1510" s={[1.3, 0.45, 0.7]} rot={[0, 0, 0.35]} />
            <Box p={[0, 0.115, 0.305]} s={[0.022, 0.06, 0.01]} c="#d4351c" />
          </>
        )}
        {b && (
          <group position={[0, 0.2, -0.02]}>
            {[0, 1, 2].map((i) => (
              <mesh key={i} position={[0, i * 0.08, 0]} rotation={[Math.PI / 2 + (i % 2 ? 0.12 : -0.12), 0, 0]} castShadow>
                <torusGeometry args={[0.3 - i * 0.04, 0.075, 16, 40]} />
                <meshStandardMaterial color={i % 2 ? "#a91f22" : "#c62828"} roughness={0.7} />
              </mesh>
            ))}
            <Sphere p={[0, 0.12, 0]} r={0.27} c="#c62828" s={[1, 0.6, 1]} />
          </group>
        )}
        <Eye p={[-0.11, 0.04, 0.27]} r={0.075} look={look} blink={blink} lid={SKIN} />
        <Eye p={[0.11, 0.04, 0.27]} r={0.075} look={look} blink={blink} lid={SKIN} />
        <Capsule p={[-0.11, 0.15, 0.29]} r={0.017} len={0.07} c="#2a1a10" rot={[0, 0, Math.PI / 2 + (b ? -0.25 : 0.1)]} />
        <Capsule p={[0.11, 0.15, 0.29]} r={0.017} len={0.07} c="#2a1a10" rot={[0, 0, Math.PI / 2 + (b ? 0.25 : -0.1)]} />
        <Sphere p={[0, -0.04, 0.32]} r={0.05} c={SKIN} s={[0.9, 0.8, 1]} />
        {mouthO ? (
          <Sphere p={[0, -0.14, 0.28]} r={0.05} c="#5a1a1a" s={[0.8, 1, 0.5]} />
        ) : (
          <mesh position={[0, -0.12, 0.29]} rotation={[0.25, 0, Math.PI]}>
            <torusGeometry args={[0.07, 0.016, 8, 24, Math.PI * (0.5 + 0.5 * smile)]} />
            <meshStandardMaterial color="#5a1a1a" />
          </mesh>
        )}
        {b && (
          <>
            <Tube pts={[[0, -0.08, 0.31], [-0.08, -0.07, 0.3], [-0.15, -0.04, 0.27], [-0.19, 0.0, 0.22]]} r={0.025} c="#22160e" />
            <Tube pts={[[0, -0.08, 0.31], [0.08, -0.07, 0.3], [0.15, -0.04, 0.27], [0.19, 0.0, 0.22]]} r={0.025} c="#22160e" />
          </>
        )}
        <Sphere p={[-0.18, -0.07, 0.24]} r={0.045} c="#f08a7a" s={[1, 0.7, 0.4]} />
        <Sphere p={[0.18, -0.07, 0.24]} r={0.045} c="#f08a7a" s={[1, 0.7, 0.4]} />
      </group>
    </group>
  );
};

/* ---------------- hen + chicks ---------------- */
export const Hen: React.FC<{ frame: number; p: V3; ry?: number; seed?: number }> = ({ frame, p, ry = 0, seed = 0 }) => {
  const peck = Math.max(0, Math.sin(frame / 6 + seed)) ** 6;
  return (
    <group position={p} rotation={[0, ry, 0]}>
      <Sphere p={[0, 0.2, 0]} r={0.15} c="#fbfbf6" s={[1.35, 1, 1]} />
      {[0, 1, 2].map((i) => (
        <Capsule key={i} p={[0.17, 0.3 + i * 0.02, (i - 1) * 0.04]} r={0.04} len={0.1} c={i === 1 ? "#2c2c2c" : "#f2f2ea"} rot={[0, 0, -0.6 + i * 0.1]} />
      ))}
      <group position={[-0.17, 0.3 - peck * 0.15, 0]} rotation={[0, 0, peck * 0.8]}>
        <Sphere r={0.075} c="#fbfbf6" />
        {[0, 1, 2].map((i) => (
          <Sphere key={i} p={[0.02 - i * 0.03, 0.08, 0]} r={0.025} c="#e0322b" />
        ))}
        <Sphere p={[-0.05, -0.06, 0]} r={0.02} c="#e0322b" s={[1, 1.5, 1]} />
        <mesh position={[-0.09, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <coneGeometry args={[0.022, 0.06, 8]} />
          <meshStandardMaterial color="#f0a020" />
        </mesh>
        <Sphere p={[-0.04, 0.02, 0.06]} r={0.012} c="#111" />
        <Sphere p={[-0.04, 0.02, -0.06]} r={0.012} c="#111" />
      </group>
      <Cyl p={[0.02, 0.05, 0.05]} rt={0.012} rb={0.012} h={0.1} c="#f0a020" />
      <Cyl p={[0.02, 0.05, -0.05]} rt={0.012} rb={0.012} h={0.1} c="#f0a020" />
    </group>
  );
};

export const Chick: React.FC<{ frame: number; p: V3; seed?: number }> = ({ frame, p, seed = 0 }) => {
  const hop = Math.max(0, Math.sin(frame / 4 + seed * 2)) ** 4 * 0.05;
  return (
    <group position={[p[0], p[1] + hop, p[2]]} rotation={[0, seed, 0]}>
      <Sphere p={[0, 0.06, 0]} r={0.06} c="#ffd84a" />
      <Sphere p={[-0.05, 0.11, 0]} r={0.04} c="#ffd84a" />
      <mesh position={[-0.09, 0.11, 0]} rotation={[0, 0, Math.PI / 2]}>
        <coneGeometry args={[0.012, 0.03, 6]} />
        <meshStandardMaterial color="#f08a20" />
      </mesh>
      <Sphere p={[-0.07, 0.125, 0.025]} r={0.008} c="#111" />
      <Sphere p={[-0.07, 0.125, -0.025]} r={0.008} c="#111" />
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

const Tuft: React.FC<{ p: V3; s?: number; frame: number }> = ({ p, s = 1, frame }) => (
  <group position={p} scale={[s, s, s]}>
    {Array.from({ length: 7 }).map((_, i) => {
      const a = (i - 3) * 0.22 + Math.sin(frame / 18 + p[0] + i) * 0.05;
      return (
        <mesh key={i} position={[(i - 3) * 0.018, 0.1, ((i * 37) % 5) * 0.01]} rotation={[0, i, a]} castShadow>
          <coneGeometry args={[0.014, 0.22 + (i % 3) * 0.05, 5]} />
          <meshStandardMaterial color={["#6cb33f", "#86c95a", "#5a9e34"][i % 3]} roughness={0.8} />
        </mesh>
      );
    })}
  </group>
);

export const Courtyard: React.FC<{ frame: number }> = ({ frame }) => {
  const groundTex = useCanvasTexture(512, 512, drawGround, [10, 10]);
  const mudTex = useCanvasTexture(512, 512, drawMud, [1.5, 1]);
  const thatchTex = useCanvasTexture(512, 512, drawThatch, [6, 1]);
  const photoTex = useCanvasTexture(256, 320, drawDadaji);
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[40, 40]} />
        <meshStandardMaterial map={groundTex} roughness={0.95} />
      </mesh>
      <group position={[0, 0, -3.6]}>
        <mesh position={[0, 1.35, 0]} castShadow receiveShadow>
          <boxGeometry args={[4.6, 2.7, 2]} />
          <meshStandardMaterial map={mudTex} roughness={0.92} />
        </mesh>
        <Box p={[0, 0.12, 1.02]} s={[4.7, 0.24, 0.1]} c="#a8703f" />
        <Box p={[-0.7, 0.9, 1.01]} s={[0.9, 1.6, 0.06]} c="#6b4226" />
        <Box p={[-0.7, 0.9, 1.04]} s={[0.06, 1.5, 0.02]} c="#4e2f1a" />
        <Box p={[-0.7, 1.73, 1.04]} s={[1.05, 0.1, 0.04]} c="#4e2f1a" />
        <Box p={[1.35, 1.55, 1.01]} s={[0.7, 0.6, 0.06]} c="#3d2a1c" />
        <Box p={[1.35, 1.55, 1.03]} s={[0.05, 0.6, 0.02]} c="#a8703f" />
        <Box p={[1.35, 1.55, 1.03]} s={[0.7, 0.05, 0.02]} c="#a8703f" />
        {/* Dadaji's photo with a marigold garland */}
        <Box p={[0.35, 1.95, 1.02]} s={[0.46, 0.56, 0.05]} c="#5a3a22" />
        <mesh position={[0.35, 1.95, 1.05]}>
          <planeGeometry args={[0.38, 0.48]} />
          <meshStandardMaterial map={photoTex} roughness={0.6} />
        </mesh>
        {Array.from({ length: 13 }).map((_, i) => {
          const t = i / 12;
          return <Sphere key={i} p={[0.13 + t * 0.44, 1.74 + Math.abs(t - 0.5) * 0.36, 1.08]} r={0.03} c={i % 2 ? "#f39c12" : "#f1c40f"} />;
        })}
        {/* thatched roof */}
        <mesh position={[0, 3.25, 0]} rotation={[0, Math.PI / 4, 0]} scale={[1.85, 1, 1.05]} castShadow>
          <coneGeometry args={[2.1, 1.3, 4, 1]} />
          <meshStandardMaterial map={thatchTex} roughness={0.95} />
        </mesh>
        <mesh position={[0, 2.66, 0]} rotation={[0, Math.PI / 4, 0]} scale={[1.85, 1, 1.05]}>
          <cylinderGeometry args={[2.1, 2.16, 0.14, 4]} />
          <meshStandardMaterial map={thatchTex} color="#d9b061" roughness={0.95} />
        </mesh>
        <Cyl p={[2.0, 2.15, 1.1]} rt={0.07} rb={0.09} h={0.22} c="#ffd27a" rough={0.3} />
        <pointLight position={[2.0, 2.15, 1.25]} intensity={0.6} distance={2} color="#ffcf70" />
      </group>
      {Array.from({ length: 14 }).map((_, i) => (
        <Box key={i} p={[-4.5 + i * 0.7, 0.45, -1.9]} s={[0.1, 0.9, 0.08]} c="#9a6b3f" />
      ))}
      <Box p={[0, 0.65, -1.88]} s={[9.5, 0.08, 0.06]} c="#8a5e36" />
      <Box p={[0, 0.3, -1.88]} s={[9.5, 0.08, 0.06]} c="#8a5e36" />
      <Tree p={[-3.4, 0, -2.6]} s={1.1} frame={frame} />
      <Tree p={[3.5, 0, -2.4]} s={1.0} frame={frame} />
      {([[-1.9, 0, 1.9], [1.8, 0, 2.2], [-0.6, 0, 2.6], [2.4, 0, 0.6], [-2.5, 0, 0.4], [0.9, 0, 2.9], [-1.4, 0, -1.2], [0.2, 0, -1.4], [2.7, 0, 2.6], [-2.8, 0, 2.4]] as V3[]).map((q, i) => (
        <Tuft key={i} p={q} s={0.6 + (i % 3) * 0.2} frame={frame} />
      ))}
      {([[-1.6, 0.05, 2.2], [2.0, 0.05, 1.7], [0.4, 0.05, 3.0], [-2.3, 0.05, 1.1]] as V3[]).map((q, i) => (
        <Sphere key={i} p={q} r={0.05} c={["#ff6b6b", "#ffd93d", "#ffffff", "#ff9ff3"][i]} />
      ))}
      <group position={[-2.2, 0, -0.6]}>
        <Cyl p={[0, 0.15, 0]} rt={0.42} rb={0.35} h={0.3} c="#8b5a2b" />
        {Array.from({ length: 12 }).map((_, i) => (
          <Capsule key={i} p={[Math.cos(i) * 0.2, 0.36, Math.sin(i) * 0.2]} r={0.025} len={0.35} c={i % 2 ? "#5fae3c" : "#7cc34a"} rot={[Math.sin(i) * 0.6, 0, Math.cos(i) * 0.6]} />
        ))}
      </group>
      <Hen frame={frame} p={[0.3, 0, 2.3]} ry={0.3} />
      <Chick frame={frame} p={[0.75, 0, 2.5]} seed={1} />
      <Chick frame={frame} p={[0.6, 0, 2.75]} seed={2} />
      <Chick frame={frame} p={[-0.1, 0, 2.6]} seed={3} />
    </group>
  );
};
