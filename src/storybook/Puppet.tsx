import React from "react";
import { Easing, Img, interpolate, staticFile } from "remotion";
import { ActorDef, CharacterDef, PoseKey } from "./types";

const ease = Easing.inOut(Easing.cubic);

/** Numeric pose value at time t: eases between keys (0.35 s blends), values carry forward. */
const valueAt = (keys: PoseKey[], t: number, get: (k: PoseKey) => number | undefined, dflt: number) => {
  let prev: { at: number; v: number } | null = null;
  for (const k of keys) {
    const v = get(k);
    if (v === undefined) continue;
    if (k.at > t) {
      if (!prev) return v;
      const blend = Math.min(0.35, k.at - prev.at);
      const start = k.at - blend;
      if (t < start) return prev.v;
      return interpolate(t, [start, k.at], [prev.v, v], { easing: ease });
    }
    prev = { at: k.at, v };
  }
  return prev ? prev.v : dflt;
};

const stepAt = (keys: PoseKey[], t: number, get: (k: PoseKey) => string | undefined, dflt: string) => {
  let v = dflt;
  for (const k of keys) {
    const s = get(k);
    if (s !== undefined && k.at <= t) v = s;
  }
  return v;
};

/** Deterministic blink schedule: blinks every 2.5-4.5 s, 4 frames each. */
const isBlinking = (frame: number, seed: number) => {
  let t = 20 + (seed * 37) % 60;
  let i = 0;
  while (t <= frame) {
    if (frame < t + 4) return true;
    const r = Math.abs(Math.sin((seed + 1) * 12.9898 + i * 78.233)) % 1;
    t += 75 + Math.floor(r * 60);
    i++;
  }
  return false;
};

export const Puppet: React.FC<{
  def: CharacterDef;
  actor: ActorDef;
  frame: number; // story frame
  fps: number;
  env: number[]; // voice loudness per frame (0..1)
}> = ({ def, actor, frame, fps, env }) => {
  const t = frame / fps;
  const seed = actor.seed ?? 1;
  const k = actor.keys;
  const x = valueAt(k, t, (p) => p.x, 540);
  const y = valueAt(k, t, (p) => p.y, 1500);
  const scale = valueAt(k, t, (p) => p.scale, 0.5);
  const head = valueAt(k, t, (p) => p.head, 0);
  const tilt = valueAt(k, t, (p) => p.tilt, 0);
  const eyesKey = stepAt(k, t, (p) => p.eyes, "open");
  const mouthKey = stepAt(k, t, (p) => p.mouth, "closed");

  // speaking: mouth shape from the voice loudness
  const speaking = (actor.speaks ?? []).some(([a, b]) => t >= a && t <= b);
  let mouth = mouthKey;
  if (speaking) {
    const v = env[Math.min(env.length - 1, frame)] ?? 0;
    mouth = v < 0.22 ? "closed" : v < 0.55 ? "open" : "wide";
    if (mouth !== "closed" && frame % 6 < 2) mouth = mouth === "wide" ? "open" : "wide"; // keep the mouth lively
  }
  const blink = isBlinking(frame, seed) && eyesKey !== "closed";
  const eyes = blink ? "closed" : eyesKey;

  const [cw, ch] = def.canvas;
  const breathe = 1 + Math.sin(frame / 14 + seed) * 0.012;
  const bob = Math.sin(frame / 14 + seed) * 2.5;
  const headIdle = Math.sin(frame / 23 + seed * 2) * 2.2 + (speaking ? Math.sin(frame / 5) * 1.6 : 0);
  const src = (file: string) => staticFile(`${def.dir}/${file}`);
  const imgStyle: React.CSSProperties = { position: "absolute", left: 0, top: 0, width: cw, height: ch };

  const partEl = (p: CharacterDef["parts"][number]) => {
    const idle = p.idle ? Math.sin((frame / 30) * p.idle.speed * Math.PI * 2 + (p.idle.phase ?? 0) + seed) * p.idle.amp : 0;
    const extra = valueAt(k, t, (q) => q.parts?.[p.name], 0);
    const [px, py] = p.pivot ?? def.feet;
    return (
      <div key={p.name} style={{ position: "absolute", left: 0, top: 0, width: cw, height: ch, transform: `rotate(${idle + extra}deg)`, transformOrigin: `${px}px ${py}px` }}>
        <Img src={src(p.file)} style={imgStyle} />
      </div>
    );
  };

  const [hx, hy] = def.headPivot;
  const [fx, fy] = def.feet;
  return (
    <div
      style={{
        position: "absolute",
        left: x - fx * scale,
        top: y - fy * scale + bob * scale,
        width: cw,
        height: ch,
        transform: `scale(${actor.flip ? -scale : scale}, ${scale}) rotate(${tilt}deg)`,
        transformOrigin: "0 0",
      }}
    >
      {/* contact shadow on the ground */}
      <div style={{ position: "absolute", left: fx - cw * 0.3, top: fy - 25, width: cw * 0.6, height: 50, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(40,25,15,0.35), rgba(40,25,15,0))" }} />
      <div style={{ position: "absolute", left: 0, top: 0, width: cw, height: ch, transform: `scale(1,${breathe})`, transformOrigin: `${fx}px ${fy}px` }}>
        {def.parts.filter((p) => !def.headParts.includes(p.name)).map(partEl)}
        <div style={{ position: "absolute", left: 0, top: 0, width: cw, height: ch, transform: `rotate(${head + headIdle}deg)`, transformOrigin: `${hx}px ${hy}px` }}>
          {def.parts.filter((p) => def.headParts.includes(p.name)).map(partEl)}
          {def.eyes[eyes] && <Img src={src(def.eyes[eyes])} style={imgStyle} />}
          {def.mouths[mouth] && <Img src={src(def.mouths[mouth])} style={imgStyle} />}
        </div>
      </div>
    </div>
  );
};
