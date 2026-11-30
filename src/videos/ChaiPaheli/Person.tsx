import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { OUT } from "../../components/fx";

export type Pose = {
  armL: number; // raise in degrees: 0 = hanging, 90 = out sideways, 170 = straight up
  armR: number;
  bendL: number; // elbow bend toward the body, degrees
  bendR: number;
  lean: number; // whole body tilt, degrees
  head: number; // head tilt, degrees
  jump: number; // px up
  squash: number; // 1 = normal, <1 squashed, >1 stretched
  lookX: number; // pupils, -1..1
  lookY: number;
  brow: number; // px up
};

export type Face = {
  mouth: "smile" | "open" | "o" | "worried" | "shh" | "grin" | "flat";
  eyes: "open" | "wide" | "closed" | "happy";
  itemL?: Item;
  itemR?: Item;
};

export type Item = "kettle" | "glass" | "string" | "wand" | "note" | "samosa" | "rifle" | null;

export const NEUTRAL: Pose = {
  armL: 8, armR: 8, bendL: 10, bendR: 10, lean: 0, head: 0, jump: 0, squash: 1, lookX: 0, lookY: 0, brow: 0,
};

type Key = { f: number; pose: Partial<Pose>; face?: Partial<Face> };

/** Blend pose keyframes: each key eases in over `blend` frames (with a little overshoot). */
export const usePose = (keys: Key[], blend = 7): { pose: Pose; face: Face } => {
  const frame = useCurrentFrame();
  let pose: Pose = { ...NEUTRAL };
  let face: Face = { mouth: "smile", eyes: "open" };
  for (const k of keys) {
    if (frame < k.f) break;
    const t = Math.min(1, (frame - k.f) / blend);
    // ease out back for a punchy, alive pose change
    const c = 1.7;
    const e = 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2);
    const next: Pose = { ...pose };
    for (const key of Object.keys(k.pose) as (keyof Pose)[]) {
      const target = k.pose[key] as number;
      next[key] = pose[key] + (target - pose[key]) * e;
    }
    pose = next;
    if (k.face) face = { ...face, ...k.face };
  }
  return { pose, face };
};

type Kind = "oldGopal" | "kidGopal" | "kidChintu" | "silhouette" | "stranger" | "pappu" | "bheem" | "daku" | "monu" | "sonu";

const LOOK: Record<Kind, {
  headR: number; torsoW: number; torsoH: number; legH: number; arm: number; skin: string; top: string; bottom: string; hair: string;
}> = {
  oldGopal: { headR: 112, torsoW: 172, torsoH: 196, legH: 128, arm: 88, skin: "#C98B5E", top: "#F28C28", bottom: "#F4EBD6", hair: "#F5F5F5" },
  kidGopal: { headR: 104, torsoW: 140, torsoH: 146, legH: 104, arm: 74, skin: "#D69A6A", top: "#2E86DE", bottom: "#34495E", hair: "#22160F" },
  kidChintu: { headR: 94, torsoW: 118, torsoH: 118, legH: 84, arm: 62, skin: "#DDA676", top: "#2ECC71", bottom: "#8E5A2B", hair: "#22160F" },
  silhouette: { headR: 94, torsoW: 118, torsoH: 118, legH: 84, arm: 62, skin: "#140a22", top: "#140a22", bottom: "#140a22", hair: "#140a22" },
  stranger: { headR: 100, torsoW: 160, torsoH: 205, legH: 140, arm: 86, skin: "#C68E63", top: "#3D3D4F", bottom: "#2C2C38", hair: "#1a1a1a" },
  bheem: { headR: 106, torsoW: 150, torsoH: 190, legH: 136, arm: 84, skin: "#C98B5E", top: "#F5C518", bottom: "#F4EBD6", hair: "#1a120c" },
  monu: { headR: 104, torsoW: 158, torsoH: 190, legH: 136, arm: 84, skin: "#D9A273", top: "#3498DB", bottom: "#2C3E50", hair: "#2a1a10" },
  sonu: { headR: 102, torsoW: 150, torsoH: 196, legH: 138, arm: 84, skin: "#B9804F", top: "#E74C3C", bottom: "#34495E", hair: "#140c08" },
  daku: { headR: 116, torsoW: 210, torsoH: 215, legH: 140, arm: 96, skin: "#A8714A", top: "#2E2A3A", bottom: "#F4EBD6", hair: "#1a120c" },
  pappu: { headR: 110, torsoW: 196, torsoH: 188, legH: 118, arm: 84, skin: "#D9A273", top: "#27AE60", bottom: "#F4EBD6", hair: "#1a120c" },
};

const SW = 8;

const Limb: React.FC<{ len: number; w: number; color: string }> = ({ len, w, color }) => (
  <>
    <line x1={0} y1={0} x2={0} y2={len} stroke={OUT} strokeWidth={w + SW * 2} strokeLinecap="round" />
    <line x1={0} y1={0} x2={0} y2={len} stroke={color} strokeWidth={w} strokeLinecap="round" />
  </>
);

const Kettle: React.FC<{ tilt: number }> = ({ tilt }) => (
  <g transform={`rotate(${tilt})`}>
    {/* handle */}
    <path d="M 20 -20 C 70 -30 70 50 25 45" fill="none" stroke={OUT} strokeWidth={22} strokeLinecap="round" />
    <path d="M 20 -20 C 70 -30 70 50 25 45" fill="none" stroke="#B8860B" strokeWidth={8} strokeLinecap="round" />
    {/* body */}
    <path d="M -45 -10 Q -55 60 0 70 Q 55 60 40 -10 Z" fill="#D4A017" stroke={OUT} strokeWidth={SW} />
    {/* spout */}
    <path d="M -40 20 L -95 -15 L -88 -25 L -35 5 Z" fill="#D4A017" stroke={OUT} strokeWidth={SW} strokeLinejoin="round" />
    {/* lid */}
    <ellipse cx={0} cy={-12} rx={42} ry={12} fill="#E8B923" stroke={OUT} strokeWidth={SW} />
    <circle cx={0} cy={-26} r={9} fill="#E8B923" stroke={OUT} strokeWidth={6} />
    <path d="M -25 10 Q -20 45 5 55" fill="none" stroke="#fff3" strokeWidth={8} strokeLinecap="round" />
  </g>
);

const Glass: React.FC = () => (
  <g>
    <path d="M -24 -38 L 24 -38 L 18 22 L -18 22 Z" fill="#f6e7d0cc" stroke={OUT} strokeWidth={6} strokeLinejoin="round" />
    <path d="M -21 -20 L 21 -20 L 18 20 L -18 20 Z" fill="#B5651D" />
    <path d="M -24 -38 L 24 -38 L 18 22 L -18 22 Z" fill="none" stroke={OUT} strokeWidth={6} strokeLinejoin="round" />
    <rect x={-10} y={-34} width={6} height={50} fill="#fff8" rx={3} />
  </g>
);

export const Person: React.FC<{
  kind: Kind;
  x: number;
  y: number; // feet
  scale?: number;
  pose: Pose;
  face: Face;
  seed?: number;
  flip?: boolean;
  kettleTilt?: number;
  cape?: boolean;
}> = ({ kind, x, y, scale = 1, pose, face, seed = 0, flip, kettleTilt = 0, cape = false }) => {
  const frame = useCurrentFrame();
  const L = LOOK[kind];
  const sil = kind === "silhouette";
  const breathe = 1 + Math.sin(frame / 13 + seed) * 0.018;
  const sway = Math.sin(frame / 37 + seed * 2) * 1.6;
  const bob = Math.sin(frame / 13 + seed) * 3;
  const blink = (frame + seed * 41) % 97 < 4 || (frame + seed * 41) % 211 < 4;
  const eyes = blink && face.eyes !== "happy" ? "closed" : face.eyes;

  const hipY = -L.legH;
  const shoulderY = hipY - L.torsoH + 26;
  const neckY = hipY - L.torsoH;
  const headCY = neckY - L.headR + 14;
  const half = L.arm;

  const arm = (side: -1 | 1, raise: number, bend: number, item?: Item) => {
    const rot = side === -1 ? raise : -raise;
    const fore = side === -1 ? -bend : bend;
    const sx = side * (L.torsoW / 2 - 6);
    const absAngle = rot + fore; // used to keep held items upright
    return (
      <g transform={`translate(${sx},${shoulderY}) rotate(${rot})`}>
        <Limb len={half} w={34} color={L.top} />
        <g transform={`translate(0,${half}) rotate(${fore})`}>
          <Limb len={half * 0.9} w={30} color={L.top} />
          <g transform={`translate(0,${half * 0.9 + 8})`}>
            <circle r={24} fill={L.skin} stroke={OUT} strokeWidth={SW} />
            {item === "kettle" && (
              <g transform={`rotate(${-absAngle}) translate(${-side * 10},30)`}>
                <Kettle tilt={kettleTilt} />
              </g>
            )}
            {item === "wand" && (
              <g>
                {/* chai ladle used as a magic wand, pointing along the forearm */}
                <line x1={0} y1={0} x2={0} y2={120} stroke={OUT} strokeWidth={20} strokeLinecap="round" />
                <line x1={0} y1={0} x2={0} y2={120} stroke="#8B5A2B" strokeWidth={9} strokeLinecap="round" />
                <circle cx={0} cy={134} r={22} fill="#C0C7CF" stroke={OUT} strokeWidth={7} />
                <path d="M 0 150 l 6 14 l 15 2 l -11 10 l 3 15 l -13 -7 l -13 7 l 3 -15 l -11 -10 l 15 -2 Z" fill="#FFE44D" stroke={OUT} strokeWidth={4} />
              </g>
            )}
            {item === "rifle" && (
              <g transform={`rotate(${-absAngle - 35})`}>
                <rect x={-30} y={-170} width={18} height={250} rx={6} fill="#3b3b3b" stroke={OUT} strokeWidth={5} />
                <path d="M -40 40 L -6 40 L 10 140 L -46 140 Z" fill="#8B5A2B" stroke={OUT} strokeWidth={6} strokeLinejoin="round" />
                <rect x={-34} y={-10} width={30} height={50} rx={6} fill="#8B5A2B" stroke={OUT} strokeWidth={5} />
              </g>
            )}
            {item === "note" && (
              <g transform={`rotate(${-absAngle}) translate(0,-10)`}>
                <rect x={-58} y={-30} width={116} height={60} rx={6} fill="#F4B740" stroke={OUT} strokeWidth={6} />
                <circle cx={-30} cy={0} r={14} fill="#E59A1F" />
                <text x={20} y={12} textAnchor="middle" fontFamily="Poppins" fontWeight={800} fontSize={30} fill={OUT} transform={flip ? "translate(40,0) scale(-1,1)" : undefined}>200</text>
              </g>
            )}
            {item === "samosa" && (
              <g transform={`rotate(${-absAngle}) translate(0,-14)`}>
                <path d="M -40 22 L 0 -40 L 40 22 Z" fill="#E1A040" stroke={OUT} strokeWidth={6} strokeLinejoin="round" />
                <path d="M -20 10 L 0 -18 M 6 12 L 18 -6" stroke="#B8752A" strokeWidth={4} />
              </g>
            )}
            {item === "glass" && (
              <g transform={`rotate(${-absAngle}) translate(0,-6)`}>
                <Glass />
              </g>
            )}
          </g>
        </g>
      </g>
    );
  };

  const eyeX = L.headR * 0.38;
  const eyeY = headCY + 2;
  const er = L.headR * 0.2;
  const px = pose.lookX * er * 0.45;
  const py = pose.lookY * er * 0.45;

  const mouthY = headCY + L.headR * 0.5;
  const mouth = (() => {
    const w = L.headR * 0.34;
    switch (face.mouth) {
      case "open":
        return <ellipse cx={0} cy={mouthY + 4} rx={w * 0.7} ry={w * 0.55} fill="#5a1020" stroke={OUT} strokeWidth={6} />;
      case "o":
        return <ellipse cx={0} cy={mouthY + 6} rx={w * 0.35} ry={w * 0.42} fill="#5a1020" stroke={OUT} strokeWidth={6} />;
      case "grin":
        return (
          <path d={`M ${-w} ${mouthY - 6} Q 0 ${mouthY + w * 1.3} ${w} ${mouthY - 6} Z`} fill="#5a1020" stroke={OUT} strokeWidth={6} strokeLinejoin="round" />
        );
      case "worried":
        return <path d={`M ${-w * 0.7} ${mouthY + 10} Q 0 ${mouthY - 12} ${w * 0.7} ${mouthY + 10}`} fill="none" stroke={OUT} strokeWidth={8} strokeLinecap="round" />;
      case "shh":
        return (
          <g>
            <ellipse cx={0} cy={mouthY + 6} rx={w * 0.28} ry={w * 0.22} fill="#5a1020" stroke={OUT} strokeWidth={6} />
            {/* index finger over the lips */}
            <rect x={-12} y={mouthY - 26} width={26} height={L.headR * 0.75} rx={13} fill={L.skin} stroke={OUT} strokeWidth={6} />
          </g>
        );
      case "flat":
        return <line x1={-w * 0.6} y1={mouthY + 4} x2={w * 0.6} y2={mouthY + 4} stroke={OUT} strokeWidth={8} strokeLinecap="round" />;
      default:
        return <path d={`M ${-w * 0.8} ${mouthY - 4} Q 0 ${mouthY + w * 0.8} ${w * 0.8} ${mouthY - 4}`} fill="none" stroke={OUT} strokeWidth={8} strokeLinecap="round" />;
    }
  })();

  const eye = (side: -1 | 1) => {
    const cx = side * eyeX;
    if (eyes === "closed") return <path d={`M ${cx - er} ${eyeY} Q ${cx} ${eyeY + er * 0.6} ${cx + er} ${eyeY}`} fill="none" stroke={OUT} strokeWidth={7} strokeLinecap="round" />;
    if (eyes === "happy") return <path d={`M ${cx - er} ${eyeY + 4} Q ${cx} ${eyeY - er} ${cx + er} ${eyeY + 4}`} fill="none" stroke={OUT} strokeWidth={8} strokeLinecap="round" />;
    const r = eyes === "wide" ? er * 1.25 : er;
    return (
      <g>
        <ellipse cx={cx} cy={eyeY} rx={r} ry={r * 1.12} fill="#fff" stroke={OUT} strokeWidth={6} />
        <circle cx={cx + px} cy={eyeY + py + 2} r={r * 0.5} fill={OUT} />
        <circle cx={cx + px + r * 0.18} cy={eyeY + py - r * 0.15} r={r * 0.16} fill="#fff" />
      </g>
    );
  };

  const browY = eyeY - er * 1.6 - pose.brow;
  const worried = face.mouth === "worried";

  return (
    <div style={{ position: "absolute", left: x, top: y, width: 0, height: 0 }}>
      <svg
        width={900}
        height={1000}
        viewBox="-450 -930 900 1000"
        style={{
          position: "absolute",
          left: -450 * scale,
          top: -930 * scale,
          width: 900 * scale,
          height: 1000 * scale,
          overflow: "visible",
          transform: flip ? "scaleX(-1)" : undefined,
        }}
      >
        {/* contact shadow */}
        <ellipse cx={0} cy={6} rx={L.torsoW * 0.75 * (1 - Math.min(0.5, pose.jump / 300))} ry={18} fill="#0004" />
        <g transform={`translate(0,${-pose.jump}) rotate(${pose.lean + sway * 0.4}) scale(${2 - pose.squash},${pose.squash})`}>
          {/* magician's cape (behind the body) */}
          {cape && (
            <g transform={`rotate(${Math.sin(frame / 9 + seed) * 2},0,${neckY})`}>
              <path
                d={`M ${-L.torsoW * 0.42} ${neckY + 10} Q ${-L.torsoW * 1.05} ${hipY + 20} ${-L.torsoW * 0.95 - Math.sin(frame / 7) * 8} ${hipY + 70} L ${L.torsoW * 0.95 + Math.sin(frame / 7 + 1) * 8} ${hipY + 70} Q ${L.torsoW * 1.05} ${hipY + 20} ${L.torsoW * 0.42} ${neckY + 10} Z`}
                fill="#6C3483"
                stroke={OUT}
                strokeWidth={SW}
                strokeLinejoin="round"
              />
              <path d={`M ${-L.torsoW * 0.5} ${neckY + 14} L ${-L.torsoW * 0.75} ${neckY - 60} L ${-L.torsoW * 0.2} ${neckY + 4} Z`} fill="#8E44AD" stroke={OUT} strokeWidth={6} strokeLinejoin="round" />
              <path d={`M ${L.torsoW * 0.5} ${neckY + 14} L ${L.torsoW * 0.75} ${neckY - 60} L ${L.torsoW * 0.2} ${neckY + 4} Z`} fill="#8E44AD" stroke={OUT} strokeWidth={6} strokeLinejoin="round" />
              {[[-0.7, 0.45], [0.75, 0.6], [-0.55, 0.85]].map(([fx, fy], i) => (
                <path
                  key={i}
                  transform={`translate(${L.torsoW * fx},${neckY + (hipY - neckY) * fy})`}
                  d="M 0 -14 l 4 9 l 10 1 l -7 7 l 2 10 l -9 -5 l -9 5 l 2 -10 l -7 -7 l 10 -1 Z"
                  fill="#FFE44D"
                />
              ))}
            </g>
          )}
          {/* legs */}
          <g transform={`translate(${-L.torsoW * 0.22},${hipY + 10})`}>
            <Limb len={L.legH - 18} w={40} color={L.bottom} />
            <ellipse cx={-10} cy={L.legH - 10} rx={34} ry={16} fill={sil ? L.top : "#4a2c1a"} stroke={OUT} strokeWidth={SW} />
          </g>
          <g transform={`translate(${L.torsoW * 0.22},${hipY + 10})`}>
            <Limb len={L.legH - 18} w={40} color={L.bottom} />
            <ellipse cx={10} cy={L.legH - 10} rx={34} ry={16} fill={sil ? L.top : "#4a2c1a"} stroke={OUT} strokeWidth={SW} />
          </g>
          {/* torso, breathing */}
          <g transform={`translate(0,${hipY}) scale(1,${breathe}) translate(0,${-hipY})`}>
            <rect
              x={-L.torsoW / 2}
              y={neckY}
              width={L.torsoW}
              height={L.torsoH + 14}
              rx={L.torsoW * 0.36}
              fill={L.top}
              stroke={OUT}
              strokeWidth={SW}
            />
            {kind === "oldGopal" && (
              <>
                {/* gamcha over the shoulder */}
                <path
                  d={`M ${-L.torsoW / 2 + 18} ${neckY + 6} L ${-L.torsoW / 2 + 52} ${neckY + 2} L ${L.torsoW / 2 - 18} ${hipY - 10} L ${L.torsoW / 2 - 52} ${hipY - 4} Z`}
                  fill="#E74C3C"
                  stroke={OUT}
                  strokeWidth={6}
                  strokeLinejoin="round"
                />
                <path d={`M ${-L.torsoW / 2 + 36} ${neckY + 4} L ${L.torsoW / 2 - 35} ${hipY - 7}`} stroke="#fff" strokeWidth={6} strokeDasharray="14 12" />
                <circle cx={0} cy={neckY + 70} r={6} fill={OUT} />
                <circle cx={0} cy={neckY + 110} r={6} fill={OUT} />
              </>
            )}
            {kind === "daku" && (
              <>
                <path d={`M ${-L.torsoW / 2 + 20} ${neckY + 10} L ${L.torsoW / 2 - 20} ${hipY - 20}`} stroke="#8B5A2B" strokeWidth={26} strokeLinecap="round" />
                {[0.15, 0.3, 0.45, 0.6, 0.75].map((t, i) => (
                  <rect key={i} x={-L.torsoW / 2 + 20 + (L.torsoW - 40) * t - 6} y={neckY + 10 + (hipY - neckY - 30) * t - 14} width={12} height={22} rx={3} fill="#D4A017" stroke={OUT} strokeWidth={3} transform={`rotate(40,${-L.torsoW / 2 + 20 + (L.torsoW - 40) * t},${neckY + 10 + (hipY - neckY - 30) * t})`} />
                ))}
                <rect x={-L.torsoW / 2 + 4} y={hipY - 40} width={L.torsoW - 8} height={30} fill="#C0392B" stroke={OUT} strokeWidth={5} />
              </>
            )}
            {kind === "bheem" && <path d={`M -24 ${neckY + 10} L 0 ${neckY + 50} L 24 ${neckY + 10}`} stroke="#D35400" strokeWidth={8} fill="none" strokeLinecap="round" />}
            {kind === "kidGopal" && <path d={`M -30 ${neckY + 60} l 20 -14 l 20 14 l 20 -14`} stroke="#fff" strokeWidth={8} fill="none" strokeLinecap="round" />}
            {kind === "kidChintu" && <circle cx={0} cy={neckY + 60} r={16} fill="#F1C40F" stroke={OUT} strokeWidth={6} />}
          </g>
          {arm(-1, pose.armL, pose.bendL, face.itemL)}
          {/* head */}
          <g transform={`translate(0,${bob}) rotate(${pose.head},0,${neckY})`}>
            <circle cx={-L.headR * 0.98} cy={headCY + 8} r={L.headR * 0.22} fill={L.skin} stroke={OUT} strokeWidth={SW} />
            <circle cx={L.headR * 0.98} cy={headCY + 8} r={L.headR * 0.22} fill={L.skin} stroke={OUT} strokeWidth={SW} />
            <circle cx={0} cy={headCY} r={L.headR} fill={L.skin} stroke={OUT} strokeWidth={SW} />
            {!sil && kind === "oldGopal" && (
              <>
                {/* bald shine + white side hair */}
                <ellipse cx={-L.headR * 0.3} cy={headCY - L.headR * 0.62} rx={L.headR * 0.28} ry={L.headR * 0.12} fill="#fff5" />
                <path
                  d={`M ${-L.headR * 1.02} ${headCY - 10} q -10 -60 40 -70 q -14 30 0 70 q -20 10 -40 0 Z`}
                  fill={L.hair}
                  stroke={OUT}
                  strokeWidth={6}
                />
                <path
                  d={`M ${L.headR * 1.02} ${headCY - 10} q 10 -60 -40 -70 q 14 30 0 70 q 20 10 40 0 Z`}
                  fill={L.hair}
                  stroke={OUT}
                  strokeWidth={6}
                />
              </>
            )}
            {!sil && kind === "pappu" && (
              <g>
                {[-0.8, -0.45, -0.1, 0.25, 0.6, 0.85].map((fx, i) => (
                  <circle key={i} cx={L.headR * fx} cy={headCY - L.headR * (0.78 + (i % 2) * 0.12)} r={L.headR * 0.3} fill={L.hair} stroke={OUT} strokeWidth={6} />
                ))}
              </g>
            )}
            {!sil && kind === "bheem" && (
              <path
                d={`M ${-L.headR * 0.95} ${headCY - 10} Q ${-L.headR * 1.05} ${headCY - L.headR * 1.1} ${-L.headR * 0.3} ${headCY - L.headR * 1.0} L ${-L.headR * 0.1} ${headCY - L.headR * 1.45} L ${L.headR * 0.15} ${headCY - L.headR * 1.0} Q ${L.headR * 1.05} ${headCY - L.headR * 1.1} ${L.headR * 0.95} ${headCY - 10} Q ${L.headR * 0.5} ${headCY - L.headR * 0.55} ${-L.headR * 0.95} ${headCY - 10} Z`}
                fill={L.hair}
                stroke={OUT}
                strokeWidth={SW}
                strokeLinejoin="round"
              />
            )}
            {!sil && kind !== "oldGopal" && kind !== "pappu" && kind !== "bheem" && kind !== "daku" && (
              <path
                d={`M ${-L.headR * 0.98} ${headCY - 6} Q ${-L.headR} ${headCY - L.headR * 1.25} 0 ${headCY - L.headR * 1.05} Q ${L.headR * 1.1} ${headCY - L.headR * 1.2} ${L.headR * 0.98} ${headCY - 6} Q ${L.headR * 0.6} ${headCY - L.headR * 0.55} ${L.headR * 0.1} ${headCY - L.headR * 0.62} Q ${-L.headR * 0.5} ${headCY - L.headR * 0.4} ${-L.headR * 0.98} ${headCY - 6} Z`}
                fill={L.hair}
                stroke={OUT}
                strokeWidth={SW}
                strokeLinejoin="round"
              />
            )}
            {!sil && (
              <>
                {eye(-1)}
                {eye(1)}
                {/* brows */}
                <path
                  d={`M ${-eyeX - er} ${browY + (worried ? 8 : -4)} L ${-eyeX + er} ${browY + (worried ? -8 : 2)}`}
                  stroke={kind === "oldGopal" ? "#eee" : OUT}
                  strokeWidth={kind === "oldGopal" || kind === "daku" ? 16 : 10}
                  strokeLinecap="round"
                />
                <path
                  d={`M ${eyeX + er} ${browY + (worried ? 8 : -4)} L ${eyeX - er} ${browY + (worried ? -8 : 2)}`}
                  stroke={kind === "oldGopal" ? "#eee" : OUT}
                  strokeWidth={kind === "oldGopal" || kind === "daku" ? 16 : 10}
                  strokeLinecap="round"
                />
                {kind === "oldGopal" && (
                  <>
                    <circle cx={-eyeX} cy={eyeY} r={er * 1.55} fill="none" stroke={OUT} strokeWidth={6} />
                    <circle cx={eyeX} cy={eyeY} r={er * 1.55} fill="none" stroke={OUT} strokeWidth={6} />
                    <line x1={-eyeX + er * 1.55} y1={eyeY} x2={eyeX - er * 1.55} y2={eyeY} stroke={OUT} strokeWidth={6} />
                  </>
                )}
                {/* nose */}
                <ellipse cx={0} cy={headCY + L.headR * 0.22} rx={L.headR * 0.12} ry={L.headR * 0.1} fill="#0002" />
                {mouth}
                {kind === "oldGopal" && face.mouth !== "o" && face.mouth !== "shh" && (
                  <path
                    d={`M 0 ${mouthY - 22} q -50 -6 -66 22 q 30 -6 66 -8 q 36 2 66 8 q -16 -28 -66 -22 Z`}
                    fill="#F5F5F5"
                    stroke={OUT}
                    strokeWidth={6}
                  />
                )}
                {/* cheeks */}
                <circle cx={-eyeX - 10} cy={headCY + L.headR * 0.38} r={L.headR * 0.12} fill="#ff6b6b44" />
                <circle cx={eyeX + 10} cy={headCY + L.headR * 0.38} r={L.headR * 0.12} fill="#ff6b6b44" />
              </>
            )}
            {kind === "stranger" && (
              <g>
                {/* dark glasses + fedora */}
                <rect x={-eyeX - er * 1.4} y={eyeY - er * 1.0} width={er * 2.8} height={er * 2} rx={er * 0.8} fill="#111" stroke={OUT} strokeWidth={5} />
                <rect x={eyeX - er * 1.4} y={eyeY - er * 1.0} width={er * 2.8} height={er * 2} rx={er * 0.8} fill="#111" stroke={OUT} strokeWidth={5} />
                <line x1={-eyeX + er * 1.4} y1={eyeY} x2={eyeX - er * 1.4} y2={eyeY} stroke="#111" strokeWidth={6} />
                <rect x={-eyeX - er * 0.6} y={eyeY - er * 0.6} width={er * 0.7} height={er * 0.35} rx={3} fill="#fff" opacity={0.5} />
                <ellipse cx={0} cy={headCY - L.headR * 0.62} rx={L.headR * 1.35} ry={L.headR * 0.2} fill="#5a3b24" stroke={OUT} strokeWidth={6} />
                <path d={`M ${-L.headR * 0.75} ${headCY - L.headR * 0.62} C ${-L.headR * 0.8} ${headCY - L.headR * 1.4} ${L.headR * 0.8} ${headCY - L.headR * 1.4} ${L.headR * 0.75} ${headCY - L.headR * 0.62} Z`} fill="#6b4a2e" stroke={OUT} strokeWidth={6} />
                <rect x={-L.headR * 0.75} y={headCY - L.headR * 0.82} width={L.headR * 1.5} height={L.headR * 0.16} fill="#2c1d12" />
                <path d={`M ${-L.headR * 0.3} ${mouthY - 14} q ${L.headR * 0.3} -10 ${L.headR * 0.6} 0`} stroke="#1a1a1a" strokeWidth={7} fill="none" strokeLinecap="round" />
              </g>
            )}
            {kind === "daku" && (
              <g>
                {/* black turban with red band, tail at the back */}
                <path d={`M ${-L.headR * 1.05} ${headCY - L.headR * 0.25} C ${-L.headR * 1.15} ${headCY - L.headR * 1.35} ${L.headR * 1.15} ${headCY - L.headR * 1.35} ${L.headR * 1.05} ${headCY - L.headR * 0.25} Q 0 ${headCY - L.headR * 0.5} ${-L.headR * 1.05} ${headCY - L.headR * 0.25} Z`} fill="#1d1a24" stroke={OUT} strokeWidth={SW} />
                <path d={`M ${-L.headR * 1.0} ${headCY - L.headR * 0.42} Q 0 ${headCY - L.headR * 0.7} ${L.headR * 1.0} ${headCY - L.headR * 0.42}`} stroke="#C0392B" strokeWidth={16} fill="none" />
                <path d={`M ${L.headR * 0.95} ${headCY - L.headR * 0.5} q ${L.headR * 0.5} ${L.headR * 0.2} ${L.headR * 0.35} ${L.headR * 0.9}`} stroke="#1d1a24" strokeWidth={26} fill="none" strokeLinecap="round" />
                {/* huge curled moustache + stubble */}
                <path d={`M 0 ${mouthY - 22} C ${-L.headR * 0.5} ${mouthY - 40} ${-L.headR * 0.85} ${mouthY - 10} ${-L.headR * 0.95} ${mouthY - 40} C ${-L.headR * 0.8} ${mouthY + 12} ${-L.headR * 0.3} ${mouthY + 2} 0 ${mouthY - 6} C ${L.headR * 0.3} ${mouthY + 2} ${L.headR * 0.8} ${mouthY + 12} ${L.headR * 0.95} ${mouthY - 40} C ${L.headR * 0.85} ${mouthY - 10} ${L.headR * 0.5} ${mouthY - 40} 0 ${mouthY - 22} Z`} fill="#1a120c" stroke={OUT} strokeWidth={5} />
                <path d={`M ${-L.headR * 0.55} ${mouthY + 24} Q 0 ${mouthY + 70} ${L.headR * 0.55} ${mouthY + 24}`} stroke="#3a2a1e" strokeWidth={22} fill="none" opacity={0.35} />
                <rect x={-6} y={headCY - L.headR * 0.42} width={12} height={34} rx={5} fill="#C0392B" />
                <path d={`M ${eyeX + er * 0.4} ${eyeY + er * 1.3} l ${er * 0.9} ${er * 1.2} M ${eyeX + er * 0.7} ${eyeY + er * 1.5} l ${-er * 0.4} ${er * 0.3} M ${eyeX + er * 1.0} ${eyeY + er * 1.9} l ${-er * 0.4} ${er * 0.3}`} stroke="#7a2a2a" strokeWidth={5} strokeLinecap="round" />
              </g>
            )}
            {kind === "pappu" && (
              <g>
                {/* paan-red lips + thin moustache */}
                <ellipse cx={0} cy={mouthY + 4} rx={L.headR * 0.22} ry={L.headR * 0.08} fill="#C0392B" opacity={0.85} />
                <path d={`M ${-L.headR * 0.32} ${mouthY - 16} q ${L.headR * 0.32} -12 ${L.headR * 0.64} 0`} stroke={OUT} strokeWidth={6} fill="none" strokeLinecap="round" />
              </g>
            )}
            {sil && (
              <text x={0} y={headCY + 40} textAnchor="middle" fontSize={L.headR * 1.3} fontWeight={800} fontFamily="Poppins" fill="#FFE44D" stroke={OUT} strokeWidth={8} paintOrder="stroke">
                ?
              </text>
            )}
          </g>
          {arm(1, pose.armR, pose.bendR, face.itemR)}
        </g>
      </svg>
    </div>
  );
};

/** Helper for quick numeric anims. */
export const pulse = (frame: number, at: number, len = 10) =>
  interpolate(frame, [at, at + len / 2, at + len], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

/** Screen position of a hand (side -1 = viewer's left arm, 1 = right), for strings, pours, props. */
export const handPos = (kind: Kind, pose: Pose, side: -1 | 1, x: number, y: number, scale: number, extra = 0) => {
  const L = LOOK[kind];
  const shoulderY = -L.legH - L.torsoH + 26;
  const sx = side * (L.torsoW / 2 - 6);
  const rot = ((side === -1 ? pose.armL : -pose.armR) * Math.PI) / 180;
  const fore = ((side === -1 ? -pose.bendL : pose.bendR) * Math.PI) / 180;
  const a = L.arm;
  const b = L.arm * 0.9 + 8 + extra;
  const ex = sx - a * Math.sin(rot);
  const ey = shoulderY + a * Math.cos(rot);
  const hx = ex - b * Math.sin(rot + fore);
  const hy = ey + b * Math.cos(rot + fore) - pose.jump;
  return { x: x + hx * scale, y: y + hy * scale };
};
