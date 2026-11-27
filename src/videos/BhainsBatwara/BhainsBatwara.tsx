import React from "react";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { AbsoluteFill, Audio, Easing, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Chip, Grain, OUT, Outlined, Vignette } from "../../components/fx";
import { FONT_FAMILY } from "../../fonts";
import { Buffalo, Courtyard, Person3D } from "./three/actors";
import { CUTS, DURATION, F, SPEECH } from "./timing";

type V3 = [number, number, number];
const HANDLE = "@MYSTERY_TOONS_";

/* ---------------- camera ---------------- */

type Shot = { pos: V3; look: V3 };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerp3 = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

const CameraRig: React.FC<{ pos: V3; look: V3; roll?: number }> = ({ pos, look, roll = 0 }) => {
  const camera = useThree((s) => s.camera);
  camera.position.set(...pos);
  camera.up.set(Math.sin(roll), Math.cos(roll), 0);
  camera.lookAt(...look);
  return null;
};

// Buffalo placement (shared by every scene)
const BUF_P: V3 = [0.4, 0, -0.1];
const BUF_RY = 0.42;

const SHOTS: Record<string, [Shot, Shot]> = {
  hook: [{ pos: [0, 2.9, 13.2], look: [0, 2.35, 0] }, { pos: [0, 2.6, 11.6], look: [0, 2.3, 0] }],
  dadaji: [{ pos: [0.35, 2.0, -1.05], look: [0.35, 1.95, -2.6] }, { pos: [0.35, 1.97, -1.45], look: [0.35, 1.95, -2.6] }],
  brothers: [{ pos: [0, 2.0, 8.0], look: [0, 1.85, 2.2] }, { pos: [0, 1.95, 7.4], look: [0, 1.8, 2.2] }],
  lali: [{ pos: [-0.2, 1.5, 3.4], look: [-0.95, 1.1, 0.6] }, { pos: [-0.35, 1.4, 2.9], look: [-0.95, 1.05, 0.6] }],
  bablu: [{ pos: [1.0, 2.05, 5.0], look: [1.55, 1.95, 1.3] }, { pos: [1.1, 2.0, 4.4], look: [1.55, 1.95, 1.3] }],
  split: [{ pos: [0.4, 2.5, 8.6], look: [0.3, 1.3, 0] }, { pos: [0.3, 2.4, 8.0], look: [0.3, 1.3, 0] }],
  haan: [{ pos: [-1.5, 2.05, 4.6], look: [-1.65, 1.95, 1.0] }, { pos: [-1.55, 2.0, 4.0], look: [-1.65, 1.95, 1.0] }],
  feed: [{ pos: [-1.55, 1.95, 5.2], look: [-1.85, 1.45, 0.8] }, { pos: [-1.6, 1.9, 4.7], look: [-1.85, 1.42, 0.8] }],
  milk: [{ pos: [1.75, 1.95, 5.8], look: [1.95, 1.6, 0.4] }, { pos: [1.85, 1.9, 5.3], look: [2.0, 1.6, 0.4] }],
  rehook: [{ pos: [-1.0, 2.1, 5.2], look: [-1.15, 1.95, 1.5] }, { pos: [-1.0, 2.05, 4.5], look: [-1.15, 1.95, 1.5] }],
  rehookWide: [{ pos: [-0.3, 2.5, 8.2], look: [-0.4, 1.6, 0.6] }, { pos: [-0.3, 2.45, 7.6], look: [-0.4, 1.6, 0.6] }],
  options: [{ pos: [0, 3.2, 12.6], look: [0, 3.0, 0] }, { pos: [0, 3.1, 12.0], look: [0, 3.0, 0] }],
  shrug: [{ pos: [-1.0, 2.1, 5.0], look: [-1.15, 1.95, 1.5] }, { pos: [-1.0, 2.05, 4.4], look: [-1.15, 1.95, 1.5] }],
  comment: [{ pos: [0, 2.0, 8.4], look: [0, 2.6, 2.2] }, { pos: [0, 2.0, 7.9], look: [0, 2.6, 2.2] }],
  answer: [{ pos: [-0.2, 1.45, 3.0], look: [-0.95, 1.1, 0.6] }, { pos: [-0.4, 1.35, 2.6], look: [-0.95, 1.05, 0.6] }],
  follow: [{ pos: [0, 2.6, 12.4], look: [0, 2.0, 0] }, { pos: [0, 2.6, 11.4], look: [0, 2.0, 0] }],
};

const SCENES: { id: string; from: number }[] = [
  { id: "hook", from: CUTS.hook },
  { id: "dadaji", from: CUTS.dadaji },
  { id: "brothers", from: CUTS.brothers },
  { id: "lali", from: CUTS.lali },
  { id: "bablu", from: CUTS.bablu },
  { id: "split", from: CUTS.split },
  { id: "haan", from: CUTS.haan },
  { id: "feed", from: CUTS.feed },
  { id: "milk", from: CUTS.milk },
  { id: "rehook", from: CUTS.rehook },
  { id: "rehookWide", from: F.sirf - 3 },
  { id: "shrug", from: F.kyaKare - 3 },
  { id: "options", from: CUTS.options },
  { id: "comment", from: CUTS.comment },
  { id: "answer", from: CUTS.answer },
  { id: "follow", from: CUTS.follow },
];

const sceneAt = (f: number) => {
  let i = 0;
  for (let k = 0; k < SCENES.length; k++) if (f >= SCENES[k].from) i = k;
  const from = SCENES[i].from;
  const to = i + 1 < SCENES.length ? SCENES[i + 1].from : DURATION;
  return { id: SCENES[i].id, t: (f - from) / Math.max(1, to - from), local: f - from };
};

const SHAKES = [F.par, F.jhagda, F.answer];
const shake = (f: number): V3 => {
  let x = 0;
  let y = 0;
  for (const at of SHAKES) {
    const d = f - at;
    if (d >= 0 && d < 12) {
      const a = 0.06 * (1 - d / 12);
      x += Math.sin(d * 2.4) * a;
      y += Math.cos(d * 3.3) * a * 0.7;
    }
  }
  return [x, y, 0];
};

/* ---------------- actors per scene ---------------- */

type PersonProps = Omit<React.ComponentProps<typeof Person3D>, "who" | "frame">;

const pulse = (f: number, at: number, len: number) => (f >= at && f < at + len ? Math.sin(((f - at) / len) * Math.PI) : 0);
const ramp = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.back(1.6)) });

const cast = (id: string, f: number): { c: PersonProps; b: PersonProps; front: number; back: number; milk: boolean } => {
  // defaults: the hook layout (Chhotu at Lali's head with chara, Bablu at her back with the bucket)
  let c: PersonProps = { p: [-1.65, 0, 0.2], ry: 0.55, armL: 0.25, armR: 0.95, holdR: "chara", look: [0.4, 0], seed: 1 };
  let b: PersonProps = { p: [1.5, 0, 1.4], ry: -0.5, armL: 0.15, holdL: "bucket", armR: 0.1, look: [-0.4, 0], seed: 2 };
  let front = 0;
  let back = 0;
  let milk = false;
  switch (id) {
    case "hook": {
      const sp = pulse(f, F.dimaag, 24);
      c = { ...c, turn: sp * 0.5, mouthO: f >= F.dimaag && f < F.dimaag + 24 };
      b = { ...b, turn: -sp * 0.5, mouthO: f >= F.dimaag && f < F.dimaag + 24 };
      front = 0.5 + 0.5 * Math.sin(f / 5);
      back = 0.5 + 0.5 * Math.sin(f / 5 + Math.PI);
      break;
    }
    case "dadaji":
      break;
    case "brothers": {
      const wc = ramp(f, F.chhotu, F.chhotu + 8) * (1 - ramp(f, F.bablu + 4, F.bablu + 12));
      c = { p: [-0.5, 0, 2.2], ry: 0.15, armL: 0.2, armR: 0.2, sideR: 0, sideL: wc * 2.3 + Math.sin(f / 3) * 0.25 * wc, look: [0.2, 0], seed: 1, mouthO: wc > 0.5 };
      const wb = ramp(f, F.bablu, F.bablu + 8);
      b = { p: [0.5, 0, 2.2], ry: -0.15, armL: 0.15, armR: 0.2, sideR: wb * 2.3 + Math.sin(f / 3) * 0.25 * wb, look: [-0.2, 0], seed: 2 };
      break;
    }
    case "lali":
    case "answer":
      c = { p: [-2.6, 0, 0.9], ry: 0.6, armL: 0.2, armR: 0.2, seed: 1 };
      b = { p: [2.3, 0, 1.2], ry: -0.6, armL: 0.2, armR: 0.2, seed: 2 };
      break;
    case "bablu": {
      const point = ramp(f, F.badaBablu + 18, F.badaBablu + 26);
      b = { p: [1.55, 0, 1.3], ry: -0.2, armL: 0.15, armR: 0.2 + point * 1.2, sideR: point * 0.5, look: [-0.5, 0.1], seed: 2, smile: 0.6, turn: -0.2 };
      break;
    }
    case "split":
      c = { p: [-2.0, 0, 0.9], ry: 0.6, armL: 0.2, armR: 0.2, look: [0.5, 0], seed: 1 };
      b = { p: [2.25, 0, 0.6], ry: -0.6, armL: 0.2, armR: 0.2, look: [-0.5, 0], seed: 2, smile: 0.6 };
      front = ramp(f, F.aage, F.aage + 8);
      back = ramp(f, F.peeche, F.peeche + 8);
      break;
    case "haan": {
      const nodT = f - F.haan;
      const nod = nodT >= 0 && nodT < 24 ? Math.sin(nodT / 2.2) * 0.25 : 0;
      c = { p: [-1.7, 0, 1.0], ry: 0.05, armL: 0.15, armR: 0.15, look: [0, 0], seed: 1, nod, smile: 1 };
      break;
    }
    case "feed": {
      const reach = ramp(f, F.chara - 4, F.chara + 6);
      c = { p: [-2.05, 0, 1.05], ry: 1.05, armL: 0.2, armR: 0.7 + reach * 0.35, holdR: "chara", look: [0.6, -0.4], seed: 1 };
      front = ramp(f, F.munh, F.munh + 8) * 0.7;
      break;
    }
    case "milk": {
      const walk = interpolate(f, [F.doodh, F.par], [0, 0.6], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
      b = { p: [2.05 + walk, Math.abs(Math.sin(f / 3)) * 0.03 * (walk > 0 ? 1 : 0), 0.5], ry: -0.9 + walk * 0.8, armL: 0.25, holdL: "bucket", armR: 0.2, look: [0.2, 0], seed: 2, smile: 1 };
      back = ramp(f, F.saara, F.saara + 8) * 0.7;
      milk = f >= F.doodh;
      break;
    }
    case "rehook":
    case "rehookWide":
    case "shrug": {
      const heart = ramp(f, F.vaada, F.vaada + 8);
      const shakeT = f - F.mukarna;
      const no = shakeT >= 0 && shakeT < 20 ? Math.sin(shakeT / 1.6) * 0.35 : 0;
      const shrug = ramp(f, F.kyaKare, F.kyaKare + 8);
      c = {
        p: [-1.2, 0, 1.5],
        ry: 0.1,
        armL: 0.2 + shrug * 0.5,
        sideL: shrug * 0.6,
        armR: 0.2 + heart * (1 - shrug) * 0.95 + shrug * 0.5,
        sideR: -heart * (1 - shrug) * 0.55 + shrug * 0.6,
        turn: no,
        look: [0, 0],
        seed: 1,
        smile: shrug > 0.5 ? 0.2 : 0.8,
        mouthO: shrug > 0.5,
      };
      if (id === "rehookWide") front = ramp(f, F.sirf, F.sirf + 8);
      break;
    }
    case "options":
      c = { p: [-1.65, 0, 0.8], ry: 0.3, armL: 0.2, armR: 0.2, look: [0, 0.8], seed: 1, nod: -0.15 };
      b = { p: [1.6, 0, 1.1], ry: -0.3, armL: 0.15, holdL: "bucket", armR: 0.1, look: [0, 0.8], seed: 2, nod: -0.15 };
      break;
    case "comment": {
      const point = ramp(f, CUTS.comment + 4, CUTS.comment + 12);
      c = { p: [-0.62, 0, 2.2], ry: 0.15, armL: 0.2, armR: 0.2 + point * 2.4, sideR: -0.1, look: [0, 0.6], seed: 1 };
      b = { p: [0.62, 0, 2.2], ry: -0.15, armL: 0.2 + point * 2.4, sideL: -0.1, armR: 0.2, look: [0, 0.6], seed: 2 };
      break;
    }
    case "follow": {
      const wave = Math.sin(f / 3) * 0.3;
      c = { ...c, holdR: null, armR: 0.2, sideL: 2.2 + wave, armL: 0.2, look: [0, 0], ry: 0.3 };
      const lift = ramp(f, F.follow, F.follow + 8);
      b = { ...b, armL: 0.15 + lift * 1.6, look: [0, 0], ry: -0.3, smile: 1 };
      break;
    }
  }
  return { c, b, front, back, milk };
};

/* ---------------- 2D overlays ---------------- */

const OPTS = [
  { l: "A", t: "CHARA BAND", c: "#3498DB", at: F.optA },
  { l: "B", t: "PANCHAYAT", c: "#9B59B6", at: F.optB },
  { l: "C", t: "BHAINS BECH", c: "#E67E22", at: F.optC },
  { l: "D", t: "POONCH PAKAD", c: "#16A085", at: F.optD },
];

const Tiles: React.FC = () => {
  const f = useCurrentFrame();
  if (f < CUTS.options || f >= CUTS.comment) return null;
  const focus = OPTS.reduce((acc, o, i) => (f >= o.at ? i : acc), -1);
  return (
    <>
      {OPTS.map((o, i) => {
        if (f < o.at) return null;
        const s = spring({ frame: f - o.at, fps: 30, config: { damping: 9, stiffness: 210 } });
        const x = i % 2 === 0 ? 70 : 545;
        const y = i < 2 ? 640 : 860;
        return (
          <div
            key={o.l}
            style={{
              position: "absolute",
              left: x,
              top: y + Math.sin(f / 10 + i) * 4,
              width: 440,
              height: 180,
              background: "#fff8e7",
              border: `8px solid ${OUT}`,
              borderRadius: 30,
              boxShadow: `0 12px 0 ${OUT}${focus === i ? ", 0 0 40px #FFE44D" : ""}`,
              display: "flex",
              alignItems: "center",
              gap: 18,
              padding: "0 20px",
              transform: `scale(${s * (focus === i ? 1.05 : 1)})`,
            }}
          >
            <div style={{ width: 100, height: 100, borderRadius: "50%", background: o.c, border: `7px solid ${OUT}`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              <Outlined size={64} color="#fff" stroke={9}>
                {o.l}
              </Outlined>
            </div>
            <span style={{ fontFamily: FONT_FAMILY, fontWeight: 800, fontSize: 44, color: OUT, lineHeight: 1.0 }}>{o.t}</span>
          </div>
        );
      })}
    </>
  );
};

const CommentCard: React.FC = () => {
  const f = useCurrentFrame();
  if (f < CUTS.comment || f >= CUTS.answer) return null;
  const card = spring({ frame: f - CUTS.comment, fps: 30, config: { damping: 10 } });
  const letters = [F.cA, F.cB, F.cC, F.cD];
  const icon = spring({ frame: f - F.comment, fps: 30, config: { damping: 7, stiffness: 220 } });
  return (
    <>
      <div
        style={{
          position: "absolute",
          left: 110,
          top: 520,
          width: 820,
          height: 280,
          background: "#fff",
          border: `8px solid ${OUT}`,
          borderRadius: 40,
          boxShadow: `0 14px 0 ${OUT}`,
          transform: `scale(${card})`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 34,
        }}
      >
        {OPTS.map((o, i) => {
          if (f < letters[i]) return <div key={o.l} style={{ width: 140 }} />;
          const s = spring({ frame: f - letters[i], fps: 30, config: { damping: 8, stiffness: 240 } });
          return (
            <div key={o.l} style={{ width: 140, height: 140, borderRadius: "50%", background: o.c, border: `8px solid ${OUT}`, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${s})` }}>
              <Outlined size={86} color="#fff" stroke={11}>
                {o.l}
              </Outlined>
            </div>
          );
        })}
      </div>
      {f >= F.comment && (
        <div style={{ position: "absolute", left: 760, top: 420, transform: `scale(${icon}) rotate(${-8 + Math.sin(f / 6) * 4}deg)` }}>
          <svg width={220} height={180} viewBox="0 0 240 200">
            <path d="M 20 20 H 220 V 140 H 90 L 50 185 V 140 H 20 Z" fill="#FFE44D" stroke={OUT} strokeWidth={10} strokeLinejoin="round" />
            {[0, 1, 2].map((i) => (
              <circle key={i} cx={75 + i * 45} cy={80 - Math.max(0, Math.sin(f / 3 - i)) * 12} r={14} fill={OUT} />
            ))}
          </svg>
        </div>
      )}
    </>
  );
};

const FollowButton: React.FC = () => {
  const f = useCurrentFrame();
  if (f < CUTS.follow) return null;
  const local = f - CUTS.follow;
  const tap = F.follow - CUTS.follow;
  const btn = spring({ frame: local, fps: 30, config: { damping: 9 } });
  const pressed = local >= tap && local < tap + 5;
  const done = local >= tap + 3;
  const cx = interpolate(local, [0, tap - 4, tap, tap + 14, tap + 30], [980, 610, 600, 640, 1100], { extrapolateRight: "clamp" });
  const cy = interpolate(local, [0, tap - 4, tap, tap + 14, tap + 30], [1500, 760, 750, 780, 1500], { extrapolateRight: "clamp" });
  return (
    <>
      <div style={{ position: "absolute", left: 540, top: 740, transform: `translate(-50%,-50%) scale(${btn * (pressed ? 0.88 : 1)}, ${btn * (pressed ? 0.82 : 1)})` }}>
        <div style={{ background: done ? "#27AE60" : "#E74C3C", border: `9px solid ${OUT}`, borderRadius: 80, padding: "22px 64px 28px", boxShadow: `0 ${pressed ? 4 : 14}px 0 ${OUT}`, display: "flex", alignItems: "center", gap: 22 }}>
          <svg width={64} height={64} viewBox="0 0 64 64">
            {done ? (
              <path d="M 10 34 L 26 50 L 54 16" stroke="#fff" strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            ) : (
              <path d="M 32 6 C 18 6 14 18 14 30 V 42 L 8 50 H 56 L 50 42 V 30 C 50 18 46 6 32 6 Z M 25 54 A 7 7 0 0 0 39 54" fill="#fff" />
            )}
          </svg>
          <Outlined size={84} color="#fff" stroke={0} style={{ textShadow: "none" }}>
            {done ? "FOLLOWING" : "FOLLOW"}
          </Outlined>
        </div>
      </div>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        <g transform={`translate(${cx},${cy}) scale(${pressed ? 0.9 : 1}) rotate(-15)`}>
          <path
            d="M 0 0 C -6 -4 -14 2 -12 10 L -4 60 C -18 52 -34 56 -30 70 L 4 110 C 14 122 28 126 44 126 H 70 C 92 126 104 110 104 90 V 52 C 104 42 92 38 86 46 C 86 34 72 30 66 40 C 64 28 50 26 46 36 L 40 6 C 38 -6 22 -8 20 4 L 26 50 Z"
            fill="#fff"
            stroke={OUT}
            strokeWidth={7}
            strokeLinejoin="round"
          />
        </g>
        {pressed && <circle cx={600} cy={750} r={30 + (local - tap) * 14} fill="none" stroke="#fff" strokeWidth={8} opacity={1 - (local - tap) / 5} />}
      </svg>
    </>
  );
};

const QMarks: React.FC<{ at: number; until: number }> = ({ at, until }) => {
  const f = useCurrentFrame();
  if (f < at || f >= until) return null;
  return (
    <>
      {[0, 1, 2].map((i) => {
        const d = f - at - i * 4;
        if (d < 0) return null;
        const s = spring({ frame: d, fps: 30, config: { damping: 8 } });
        return (
          <div key={i} style={{ position: "absolute", left: 290 + i * 230, top: 560 + (i % 2) * 70 + Math.sin(f / 7 + i) * 10, transform: `translate(-50%,-50%) scale(${s}) rotate(${(i - 1) * 15}deg)` }}>
            <Outlined size={130} color="#FFE44D">?</Outlined>
          </div>
        );
      })}
    </>
  );
};

const RedFlash: React.FC = () => {
  const f = useCurrentFrame();
  const d = f - F.par;
  if (d < 0 || d > 30) return null;
  return <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 50%, rgba(255,40,60,0) 30%, rgba(170,0,20,${0.6 * (1 - d / 30)}) 100%)` }} />;
};

const Dim: React.FC = () => {
  const f = useCurrentFrame();
  const on = f >= CUTS.options && f < CUTS.comment ? 1 : 0;
  if (!on) return null;
  return <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(20,10,40,0.55) 0%, rgba(20,10,40,0.35) 60%, rgba(20,10,40,0.1) 100%)" }} />;
};

/* ---------------- sound ---------------- */

const SFX: React.FC<{ at: number; name: string; v?: number }> = ({ at, name, v = 0.2 }) => (
  <Sequence from={Math.max(0, at)} durationInFrames={60} layout="none">
    <Audio src={staticFile(`sfx/${name}.wav`)} volume={v} />
  </Sequence>
);

const speakingAt = (t: number) => SPEECH.some(([a, b]) => t >= a - 0.05 && t <= b + 0.1);
const musicVolume = (f: number) => {
  let acc = 0;
  for (let k = -4; k <= 4; k++) acc += speakingAt((f + k) / 30) ? 0.1 : 0.18;
  const fadeOut = interpolate(f, [DURATION - 30, DURATION - 1], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (acc / 9) * fadeOut;
};

const Sounds: React.FC = () => (
  <>
    <Audio src={staticFile("bhains/voice.wav")} volume={1} />
    <Audio src={staticFile("music/loop.wav")} loop volume={musicVolume} />
    <SFX at={0} name="whoosh" v={0.25} />
    <SFX at={0} name="pop" v={0.25} />
    <SFX at={10} name="moo" v={0.12} />
    {SCENES.slice(1).map((s) => (
      <SFX key={s.id} at={s.from - 3} name="whoosh" v={0.2} />
    ))}
    {[F.batwara, F.dadaji, F.lali, F.aage, F.peeche, F.haan, F.chara, F.doodh, F.jhagda, F.sirf, F.kyaKare, F.apnaJawab, F.handle].map((f) => (
      <SFX key={`p${f}`} at={f} name="pop" v={0.25} />
    ))}
    <SFX at={F.dimaag} name="whoosh" v={0.2} />
    <SFX at={F.dimaag + 6} name="sparkle" v={0.12} />
    <SFX at={F.dadaji + 4} name="ding" v={0.1} />
    <SFX at={F.chhotu + 4} name="tick" v={0.2} />
    <SFX at={F.bablu + 4} name="tick" v={0.2} />
    <SFX at={F.lali} name="moo" v={0.2} />
    <SFX at={F.badaBablu + 18} name="click" v={0.2} />
    <SFX at={F.aage + 4} name="sparkle" v={0.1} />
    <SFX at={F.peeche + 4} name="sparkle" v={0.1} />
    <SFX at={F.haan + 2} name="ding" v={0.12} />
    {[0, 8, 16, 24].map((d) => (
      <SFX key={`m${d}`} at={F.chara + 6 + d} name="click" v={0.15} />
    ))}
    <SFX at={F.doodh + 2} name="splash" v={0.15} />
    <SFX at={F.par} name="slam" v={0.28} />
    <SFX at={F.vaada + 4} name="ding" v={0.12} />
    <SFX at={F.jhagda} name="buzzer" v={0.12} />
    <SFX at={F.mukarna} name="whoosh" v={0.12} />
    <SFX at={F.sirf + 4} name="sparkle" v={0.12} />
    <SFX at={F.kyaKare} name="tick" v={0.18} />
    {[F.optA, F.optB, F.optC, F.optD].map((f) => (
      <SFX key={`o${f}`} at={f} name="pop" v={0.28} />
    ))}
    {[F.cA, F.cB, F.cC, F.cD].map((f) => (
      <SFX key={`c${f}`} at={f} name="click" v={0.25} />
    ))}
    <SFX at={F.comment} name="pop" v={0.28} />
    <SFX at={F.answer} name="slam" v={0.28} />
    <SFX at={F.nextReel} name="moo" v={0.15} />
    <SFX at={F.follow} name="click" v={0.3} />
    <SFX at={F.follow + 2} name="sparkle" v={0.15} />
    <SFX at={F.follow + 4} name="ding" v={0.15} />
  </>
);

/* ---------------- main ---------------- */

const World: React.FC = () => {
  const f = useCurrentFrame();
  const { id, t } = sceneAt(f);
  const [s0, s1] = SHOTS[id];
  const e = Easing.inOut(Easing.sin)(Math.min(1, Math.max(0, t)));
  let pos = lerp3(s0.pos, s1.pos, e);
  let look = lerp3(s0.look, s1.look, e);
  let roll = 0;
  if (id === "hook") {
    // "dimaag ghoom jaaye": quick orbit + roll around Lali
    const sw = interpolate(f, [F.dimaag, F.dimaag + 14, F.dadaji], [0, 1, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
    const ang = sw * 0.55;
    const r = pos[2];
    pos = [Math.sin(ang) * r, pos[1], Math.cos(ang) * r];
    roll = Math.sin(sw * Math.PI) * 0.12;
  }
  const sh = shake(f);
  pos = [pos[0] + sh[0], pos[1] + sh[1], pos[2]];
  look = [look[0] + sh[0], look[1] + sh[1], look[2]];
  const { c, b, front, back, milk } = cast(id, f);
  return (
    <>
      <CameraRig pos={pos} look={look} roll={roll} />
      <hemisphereLight args={["#dff1ff", "#c9a57a", 1.1]} />
      <directionalLight
        position={[4, 8, 6]}
        intensity={2.4}
        color="#fff1d6"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-left={-8}
        shadow-camera-right={8}
        shadow-camera-top={8}
        shadow-camera-bottom={-8}
        shadow-bias={-0.0005}
      />
      <ambientLight intensity={0.25} />
      <Courtyard frame={f} />
      <Buffalo frame={f} p={BUF_P} ry={BUF_RY} splitGlow={id === "hook" || id === "split" || id === "rehookWide" ? 1 : 0} front={front} back={back} chewing={id !== "answer" || f % 60 < 40} />
      <Person3D who="chhotu" frame={f} {...c} />
      <Person3D who="bablu" frame={f} {...b} />
      {milk &&
        Array.from({ length: 8 }).map((_, i) => {
          const d = (f - F.doodh + i * 3) % 24;
          const bx = (b.p?.[0] ?? 0) - 0.35;
          return (
            <mesh key={i} position={[bx + Math.sin(i * 2.1) * 0.12 * (d / 24), 1.0 + (d / 24) * 0.5 - (d / 24) ** 2 * 0.6, (b.p?.[2] ?? 0) + 0.2 + Math.cos(i * 1.7) * 0.1]}>
              <sphereGeometry args={[0.035 * (1 - d / 30), 12, 8]} />
              <meshStandardMaterial color="#ffffff" roughness={0.2} />
            </mesh>
          );
        })}
    </>
  );
};

export const BhainsBatwara: React.FC = () => {
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #7cc4f2 0%, #b9e2fb 45%, #f6e8c8 75%)" }}>
      <ThreeCanvas width={width} height={height} shadows camera={{ fov: 36, position: [0, 2.9, 13.2], near: 0.1, far: 100 }} gl={{ alpha: true, antialias: true }}>
        <World />
      </ThreeCanvas>
      <Dim />
      <RedFlash />
      <Vignette strength={0.35} />
      <Grain opacity={0.05} />

      {/* HOOK: title with numbers from frame 0 */}
      <Chip at={-5} until={CUTS.dadaji - 1} x={520} y={250} text="1 BHAINS, 2 BHAI" bg="#FFE44D" size={84} />
      <Chip at={F.batwara} until={CUTS.dadaji - 1} x={520} y={400} text="AJEEB BATWARA" bg="#E74C3C" color="#fff" size={70} rotate={2} />

      {/* BODY */}
      <Chip at={F.dadaji} until={CUTS.lali - 1} x={520} y={260} text="DADAJI KA TOHFA" bg="#FFE44D" size={76} />
      <Chip at={F.lali} until={CUTS.bablu - 1} x={520} y={280} text="LALI" bg="#fff" size={96} rotate={-4} />
      <Chip at={F.aage} until={CUTS.haan - 1} x={520} y={250} text="AAGE: CHHOTU" bg="#5DADE2" color="#fff" size={74} />
      <Chip at={F.peeche} until={CUTS.haan - 1} x={520} y={400} text="PEECHHE: BABLU" bg="#F4D03F" size={70} rotate={2} />
      <Chip at={F.haan} until={CUTS.feed - 1} x={520} y={280} text="HAAN KAR DI!" bg="#2ECC71" color="#fff" size={84} />
      <Chip at={F.chara} until={CUTS.milk - 1} x={520} y={280} text="CHARA: CHHOTU" bg="#5DADE2" color="#fff" size={76} />
      <Chip at={F.doodh} until={CUTS.rehook - 1} x={520} y={280} text="DOODH: BABLU" bg="#F4D03F" size={80} rotate={2} />

      {/* RE-HOOK */}
      <Chip at={F.jhagda} until={F.sirf - 1} x={520} y={270} text="JHAGDA NAHI!" bg="#E74C3C" color="#fff" size={82} rotate={-4} slam />
      <Chip at={F.sirf} until={CUTS.options - 1} x={520} y={260} text="SIRF APNA HISSA" bg="#5DADE2" color="#fff" size={72} />
      <Chip at={F.kyaKare} until={CUTS.options - 1} x={520} y={410} text="KYA KARE?" bg="#E74C3C" color="#fff" size={80} rotate={3} slam />
      <QMarks at={F.kyaKare + 4} until={CUTS.options} />

      {/* FINAL BODY */}
      <Chip at={CUTS.options + 2} until={CUTS.comment - 1} x={520} y={430} text="SAHI JAWAB?" bg="#FFE44D" size={80} />
      <Tiles />

      {/* CLIFFHANGER */}
      <Chip at={F.apnaJawab} until={CUTS.answer - 1} x={520} y={330} text="COMMENT: A B C D" bg="#FFE44D" size={74} />
      <CommentCard />
      <Chip at={F.answer} until={CUTS.follow - 1} x={520} y={330} text="ANSWER NEXT REEL" bg="#E74C3C" color="#fff" size={74} rotate={-4} slam />
      <Chip at={CUTS.follow} until={DURATION + 10} x={520} y={300} text="NAYI PAHELI ROZ!" bg="#FFE44D" size={72} />
      <Chip at={F.handle} until={DURATION + 10} x={520} y={470} text={HANDLE} bg="#fff" size={64} rotate={2} />
      <FollowButton />

      <Sounds />
    </AbsoluteFill>
  );
};
