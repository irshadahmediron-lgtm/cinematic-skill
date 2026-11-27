import React from "react";
import {
  AbsoluteFill,
  Audio,
  interpolate,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Chip, Grain, OUT, Outlined, SoftLight, Vignette } from "../../components/fx";
import { FONT_FAMILY } from "../../fonts";
import { handPos, Person, usePose } from "./Person";
import { CUTS, DURATION, F, SPEECH } from "./timing";
import { Camera, Kite, Platform, Rooftop } from "./worlds";

const HANDLE = "@MYSTERY_TOONS_";

/* ---------- small building blocks ---------- */

const AgeBoards: React.FC<{ gopal: string; chintu: string; chintuAt?: number; glow?: boolean; y?: number }> = ({
  gopal,
  chintu,
  chintuAt = -999,
  glow,
  y = 470,
}) => {
  const frame = useCurrentFrame();
  const pop = spring({ frame: frame - chintuAt, fps: 30, config: { damping: 8, stiffness: 220 } });
  const board = (label: string, value: string, color: string, scale = 1, extra?: React.CSSProperties) => (
    <div
      style={{
        background: "#fff8e7",
        border: `7px solid ${OUT}`,
        borderRadius: 22,
        padding: "6px 22px 10px",
        boxShadow: `0 9px 0 ${OUT}`,
        textAlign: "center",
        transform: `scale(${scale})`,
        ...extra,
      }}
    >
      <div style={{ fontFamily: FONT_FAMILY, fontWeight: 700, fontSize: 30, color: "#7a6a5a", letterSpacing: 2 }}>{label}</div>
      <div style={{ fontFamily: FONT_FAMILY, fontWeight: 800, fontSize: 72, color, lineHeight: 1 }}>{value}</div>
    </div>
  );
  const chintuScale = frame >= chintuAt ? 0.6 + 0.4 * pop : 1;
  const glowAmt = glow ? 0.5 + 0.5 * Math.sin(frame / 4) : 0;
  return (
    <div style={{ position: "absolute", left: 0, width: 1000, top: y, display: "flex", justifyContent: "center", gap: 70 }}>
      {board("GOPAL", gopal, "#E67E22")}
      {board("CHINTU", chintu, "#27AE60", chintuScale, glow ? { boxShadow: `0 9px 0 ${OUT}, 0 0 ${30 + glowAmt * 30}px rgba(255,228,77,${0.6 + glowAmt * 0.4})` } : undefined)}
    </div>
  );
};

export const Dust: React.FC<{ at: number; x: number; y: number; color?: string; n?: number; spread?: number }> = ({
  at,
  x,
  y,
  color = "#efe3cf",
  n = 7,
  spread = 1,
}) => {
  const frame = useCurrentFrame();
  const d = frame - at;
  if (d < 0 || d > 22) return null;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      {Array.from({ length: n }).map((_, i) => {
        const a = Math.PI * (i / (n - 1));
        const r = (20 + d * 9) * spread;
        const cx = x + Math.cos(a) * r * (i % 2 ? 1.2 : 0.9);
        const cy = y - Math.sin(a) * r * 0.35 - d * 1.2;
        return <circle key={i} cx={cx} cy={cy} r={(18 + d * 1.6) * spread} fill={color} stroke={OUT} strokeWidth={4} opacity={1 - d / 22} />;
      })}
    </svg>
  );
};

export const Sparkles: React.FC<{ at: number; x: number; y: number; n?: number }> = ({ at, x, y, n = 8 }) => {
  const frame = useCurrentFrame();
  const d = frame - at;
  if (d < 0 || d > 24) return null;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      {Array.from({ length: n }).map((_, i) => {
        const a = (i / n) * Math.PI * 2;
        const r = 30 + d * 10;
        const s = 1 - d / 24;
        const cx = x + Math.cos(a) * r;
        const cy = y + Math.sin(a) * r - d * 2;
        return (
          <path
            key={i}
            d={`M ${cx} ${cy - 22 * s} L ${cx + 7 * s} ${cy - 7 * s} L ${cx + 22 * s} ${cy} L ${cx + 7 * s} ${cy + 7 * s} L ${cx} ${cy + 22 * s} L ${cx - 7 * s} ${cy + 7 * s} L ${cx - 22 * s} ${cy} L ${cx - 7 * s} ${cy - 7 * s} Z`}
            fill="#FFE44D"
            stroke={OUT}
            strokeWidth={3}
          />
        );
      })}
    </svg>
  );
};

export const Steam: React.FC<{ x: number; y: number; n?: number }> = ({ x, y, n = 3 }) => {
  const frame = useCurrentFrame();
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      {Array.from({ length: n }).map((_, i) => {
        const t = ((frame + i * 14) % 42) / 42;
        return (
          <path
            key={i}
            d={`M ${x + (i - 1) * 16} ${y - t * 130} q ${12 + Math.sin(frame / 6 + i) * 10} -20 0 -40 q -12 -20 0 -40`}
            stroke="#fff"
            strokeWidth={8}
            strokeLinecap="round"
            fill="none"
            opacity={(1 - t) * 0.75}
          />
        );
      })}
    </svg>
  );
};

export const QMarks: React.FC<{ at: number; x: number; y: number }> = ({ at, x, y }) => {
  const frame = useCurrentFrame();
  if (frame < at) return null;
  return (
    <>
      {[0, 1, 2].map((i) => {
        const d = frame - at - i * 5;
        if (d < 0) return null;
        const s = spring({ frame: d, fps: 30, config: { damping: 8 } });
        const ang = -40 + i * 40;
        const r = 170;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x + Math.sin((ang * Math.PI) / 180) * r,
              top: y - Math.cos((ang * Math.PI) / 180) * r + Math.sin(frame / 7 + i) * 10,
              transform: `translate(-50%,-50%) scale(${s}) rotate(${ang / 2 + Math.sin(frame / 9 + i) * 10}deg)`,
            }}
          >
            <Outlined size={110} color="#FFE44D">?</Outlined>
          </div>
        );
      })}
    </>
  );
};

const OPTS = [
  { l: "A", v: "32", c: "#3498DB" },
  { l: "B", v: "59", c: "#9B59B6" },
  { l: "C", v: "69", c: "#E67E22" },
  { l: "D", v: "54", c: "#16A085" },
];

const Tiles: React.FC<{ at: number[]; layout: "grid" | "row"; focus?: number }> = ({ at, layout, focus = -1 }) => {
  const frame = useCurrentFrame();
  return (
    <>
      {OPTS.map((o, i) => {
        if (frame < at[i]) return null;
        const s = spring({ frame: frame - at[i], fps: 30, config: { damping: 9, stiffness: 210 } });
        const grid = layout === "grid";
        const cx = grid ? (i % 2 === 0 ? 300 : 740) : 192 + i * 210;
        const cy = grid ? (i < 2 ? 760 : 990) : 500;
        const w = grid ? 400 : 200;
        const h = grid ? 190 : 150;
        const isFocus = focus === i;
        const bob = Math.sin(frame / 10 + i * 1.7) * (grid ? 5 : 3);
        return (
          <div
            key={o.l}
            style={{
              position: "absolute",
              left: cx - w / 2,
              top: cy - h / 2 + bob,
              width: w,
              height: h,
              background: "#fff8e7",
              border: `8px solid ${OUT}`,
              borderRadius: 30,
              boxShadow: `0 12px 0 ${OUT}${isFocus ? `, 0 0 40px #FFE44D` : ""}`,
              display: "flex",
              alignItems: "center",
              gap: grid ? 26 : 10,
              padding: grid ? "0 26px" : "0 12px",
              transform: `scale(${s * (isFocus ? 1.06 : 1)}) rotate(${(i % 2 ? 1.5 : -1.5) * (1 - s)}deg)`,
            }}
          >
            <div
              style={{
                width: grid ? 120 : 64,
                height: grid ? 120 : 64,
                borderRadius: "50%",
                background: o.c,
                border: `7px solid ${OUT}`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              <Outlined size={grid ? 76 : 40} color="#fff" stroke={grid ? 10 : 6}>
                {o.l}
              </Outlined>
            </div>
            <Outlined size={grid ? 120 : 60} color={OUT} stroke={0} style={{ textShadow: "none" }}>
              {o.v}
            </Outlined>
          </div>
        );
      })}
    </>
  );
};

/** Pour of chai between two points (kettle spout -> glass), wobbling. */
const Pour: React.FC<{ from: { x: number; y: number }; to: { x: number; y: number }; on: boolean }> = ({ from, to, on }) => {
  const frame = useCurrentFrame();
  if (!on) return null;
  const midX = (from.x + to.x) / 2 + Math.sin(frame / 2) * 6;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      <path d={`M ${from.x} ${from.y} Q ${midX - 30} ${from.y + 20} ${to.x} ${to.y}`} stroke={OUT} strokeWidth={22} fill="none" strokeLinecap="round" />
      <path d={`M ${from.x} ${from.y} Q ${midX - 30} ${from.y + 20} ${to.x} ${to.y}`} stroke="#C67B3A" strokeWidth={12} fill="none" strokeLinecap="round" />
      {[0, 1, 2].map((i) => (
        <circle key={i} cx={to.x + Math.sin(frame + i * 2) * 26} cy={to.y - 6 - ((frame * 3 + i * 7) % 20)} r={6} fill="#C67B3A" stroke={OUT} strokeWidth={3} />
      ))}
    </svg>
  );
};

/* ---------- scenes (local frames inside each Sequence) ---------- */

const S1Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const X = 600;
  const Y = 1720;
  const SC = 1.3;
  const { pose, face } = usePose([
    { f: -20, pose: { armR: 112, bendR: 18, armL: 28, bendL: 78, head: -6, lookX: -0.6, lookY: 0.6 }, face: { mouth: "grin", eyes: "open", itemR: "kettle", itemL: "glass" } },
    { f: F.chai, pose: { armR: 125, bendR: 10, head: -10, lean: -2 } },
    { f: F.fail, pose: { armR: 104, bendR: 2, armL: 60, bendL: 40, jump: 40, squash: 1.08, head: 6, lookX: 0.4, lookY: -0.4, brow: 14 }, face: { mouth: "o", eyes: "wide" } },
    { f: F.fail + 8, pose: { jump: 0, squash: 0.92 } },
    { f: F.fail + 14, pose: { squash: 1 } },
  ]);
  const tilt = -38 + Math.sin(frame / 5) * 4;
  const hR = handPos("oldGopal", pose, 1, X, Y, SC);
  const hL = handPos("oldGopal", pose, -1, X, Y, SC);
  const rad = (tilt * Math.PI) / 180;
  const sp = { x: -95, y: -20 };
  const spout = {
    x: hR.x + (-10 + sp.x * Math.cos(rad) - sp.y * Math.sin(rad) + 0) * SC,
    y: hR.y + (30 + sp.x * Math.sin(rad) + sp.y * Math.cos(rad)) * SC,
  };
  const glassTop = { x: hL.x, y: hL.y + (-6 - 38) * SC };
  return (
    <Camera len={CUTS.flashback} from={{ s: 1.04, x: 0, y: 0 }} to={{ s: 1.14, x: 0, y: -30 }} shakes={[F.fail]}>
      <Platform trainSpeed={30}>
        <Person kind="oldGopal" x={X} y={Y} scale={SC} pose={pose} face={face} kettleTilt={frame < F.fail ? tilt : -5} seed={1} />
        <Pour from={spout} to={glassTop} on={frame < F.fail} />
        <Steam x={glassTop.x} y={glassTop.y - 20} />
      </Platform>
    </Camera>
  );
};

const S2Flashback: React.FC = () => {
  const frame = useCurrentFrame();
  const o = CUTS.flashback;
  const g = usePose([
    { f: -5, pose: { armL: 20, armR: 20, lookX: 0.3 }, face: { mouth: "smile", eyes: "open" } },
    { f: F.jabGopal + 6 - o, pose: { armL: 150, bendL: 10, head: -6 }, face: { mouth: "grin" } }, // wave
    { f: F.das - o, pose: { armL: 160, armR: 160, bendL: 0, bendR: 0, jump: 50, squash: 1.1 }, face: { mouth: "open", eyes: "happy" } }, // "ten!"
    { f: F.das - o + 9, pose: { jump: 0, squash: 0.9 } },
    { f: F.das - o + 14, pose: { squash: 1, armL: 30, armR: 30 }, face: { mouth: "grin", eyes: "open" } },
    { f: F.chintu - o, pose: { lookX: 1, head: 8 }, face: { mouth: "o", eyes: "wide" } },
    { f: F.aadhi - o, pose: { armR: 95, bendR: 0, lookX: 1, head: 4 }, face: { mouth: "grin", eyes: "open" } }, // points at Chintu
  ]);
  const c = usePose([
    { f: -5, pose: { armL: 30, armR: 30 }, face: { mouth: "grin", eyes: "open" } },
    { f: F.chintu - o + 12, pose: { squash: 0.8, armL: 70, armR: 70 }, face: { mouth: "open" } },
    { f: F.chintu - o + 16, pose: { squash: 1.05 } },
    { f: F.chintu - o + 20, pose: { squash: 1, armL: 20, armR: 20, lookX: -0.8 }, face: { mouth: "grin" } },
    { f: F.aadhi - o, pose: { armL: 150, bendL: 30, head: -8, lookX: -0.6 }, face: { mouth: "grin", eyes: "happy" } },
  ]);
  const drop = (() => {
    const t = frame - (F.chintu - o);
    if (t < 0) return 1400;
    if (t < 12) return 1100 * (1 - (t / 12) ** 2);
    const t2 = t - 12;
    if (t2 < 10) return 70 * Math.sin((Math.PI * t2) / 10);
    return 0;
  })();
  const len = CUTS.kites - CUTS.flashback;
  return (
    <Camera len={len} from={{ s: 1.12, x: 140, y: 0 }} to={{ s: 1.0, x: 0, y: 0 }} shakes={[F.chintu - o + 12]} originY={1300}>
      <Rooftop>
        <Person kind="kidGopal" x={380} y={1720} scale={1.2} pose={g.pose} face={g.face} seed={2} />
        <Person kind="kidChintu" x={730} y={1720} scale={1.2} pose={{ ...c.pose, jump: c.pose.jump + drop }} face={c.face} seed={3} />
        <Dust at={F.chintu - o + 12} x={730} y={1715} />
        <Sparkles at={F.das - o} x={380} y={1000} />
      </Rooftop>
    </Camera>
  );
};

const S3Kites: React.FC = () => {
  const frame = useCurrentFrame();
  const o = CUTS.kites;
  const g = usePose([
    { f: -5, pose: { armR: 120, bendR: 20, armL: 40, bendL: 60, lookY: -1, lookX: 0.3, head: -4 }, face: { mouth: "grin", eyes: "open" } },
    { f: F.patang - o, pose: { armR: 150, bendR: 5, lean: -4 }, face: { mouth: "open" } },
    { f: F.saath - o, pose: { jump: 60, squash: 1.1, armL: 150 }, face: { mouth: "grin", eyes: "happy" } },
    { f: F.saath - o + 9, pose: { jump: 0, squash: 0.9 } },
    { f: F.saath - o + 14, pose: { squash: 1 } },
  ]);
  const c = usePose([
    { f: -5, pose: { armL: 120, bendL: 20, armR: 40, bendR: 60, lookY: -1, lookX: -0.3, head: 4 }, face: { mouth: "smile", eyes: "open" } },
    { f: F.patang - o + 4, pose: { armL: 150, bendL: 5, lean: 4 }, face: { mouth: "open" } },
    { f: F.saath - o, pose: { jump: 70, squash: 1.1, armR: 150 }, face: { mouth: "grin", eyes: "happy" } },
    { f: F.saath - o + 9, pose: { jump: 0, squash: 0.9 } },
    { f: F.saath - o + 14, pose: { squash: 1 } },
  ]);
  const rise = interpolate(frame, [F.patang - o, F.patang - o + 30], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const k1 = { x: 330 + Math.sin(frame / 14) * 40, y: 900 - rise * 260 + Math.cos(frame / 11) * 20 };
  const k2 = { x: 760 + Math.sin(frame / 12 + 2) * 40, y: 960 - rise * 230 + Math.cos(frame / 13) * 20 };
  const GX = 340, CX = 720, Y = 1760;
  const hg = handPos("kidGopal", { ...g.pose }, 1, GX, Y - g.pose.jump * 1.1, 1.1);
  const hc = handPos("kidChintu", { ...c.pose }, -1, CX, Y - c.pose.jump * 1.1, 1.1);
  const len = CUTS.present - CUTS.kites;
  return (
    <Camera len={len} from={{ s: 1.0, x: 0, y: 40 }} to={{ s: 1.1, x: 0, y: 120 }} originY={900}>
      <Rooftop>
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <path d={`M ${hg.x} ${hg.y} Q ${(hg.x + k1.x) / 2 - 60} ${(hg.y + k1.y) / 2 + 60} ${k1.x} ${k1.y + 40}`} stroke="#fff" strokeWidth={4} fill="none" />
          <path d={`M ${hc.x} ${hc.y} Q ${(hc.x + k2.x) / 2 + 60} ${(hc.y + k2.y) / 2 + 60} ${k2.x} ${k2.y + 40}`} stroke="#fff" strokeWidth={4} fill="none" />
          <Kite x={k1.x} y={k1.y} size={1.05} color="#E74C3C" color2="#F1C40F" rot={Math.sin(frame / 9) * 12} tailPhase={frame / 4} />
          <Kite x={k2.x} y={k2.y} size={0.95} color="#2ECC71" color2="#fff" rot={Math.sin(frame / 8 + 1) * 12} tailPhase={frame / 4 + 2} />
        </svg>
        <Person kind="kidGopal" x={GX} y={Y} scale={1.1} pose={g.pose} face={g.face} seed={2} />
        <Person kind="kidChintu" x={CX} y={Y} scale={1.1} pose={c.pose} face={c.face} seed={3} />
        <Sparkles at={F.patang - o + 20} x={k1.x} y={k1.y} />
        <Sparkles at={F.saath - o} x={540} y={1100} n={10} />
      </Rooftop>
    </Camera>
  );
};

const S4Present: React.FC = () => {
  const frame = useCurrentFrame();
  const o = CUTS.present;
  const { pose, face } = usePose([
    { f: -5, pose: { armL: 20, armR: 30, bendR: 40, lookX: 0, head: 3 }, face: { mouth: "smile", eyes: "open", itemR: "glass" } },
    { f: F.chaunsath - o, pose: { armL: 150, bendL: 30, head: -8, jump: 20 }, face: { mouth: "grin" } }, // proud "64!"
    { f: F.chaunsath - o + 8, pose: { jump: 0 } },
    { f: F.aurStation - o, pose: { armL: 70, bendL: 10, head: 10, lookX: 0.8 }, face: { mouth: "smile" } }, // gestures to the station
    { f: F.chaiBechta - o, pose: { armL: 20, armR: 85, bendR: 25, head: 4, lookX: 0.6, lean: 3 }, face: { mouth: "grin", eyes: "happy" } }, // offers chai
  ]);
  // train rolls in and brakes on "aur station"
  const arrive = interpolate(frame, [F.aurStation - o - 20, F.aurStation - o + 25], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const trainStart = 1700 + (1 - (1 - arrive) ** 2) * 1100;
  const len = CUTS.rehook - CUTS.present;
  const hR = handPos("oldGopal", pose, 1, 540, 1720, 1.3);
  return (
    <Camera len={len} from={{ s: 1.0, x: 0, y: 0 }} to={{ s: 1.12, x: -40, y: -40 }}>
      <Platform trainSpeed={0} trainStart={trainStart}>
        <Person kind="oldGopal" x={540} y={1720} scale={1.3} pose={pose} face={face} seed={1} />
        <Steam x={hR.x} y={hR.y - 70} />
        <Sparkles at={F.chaunsath - o} x={360} y={980} />
      </Platform>
    </Camera>
  );
};

const S5Rehook: React.FC = () => {
  const frame = useCurrentFrame();
  const o = CUTS.rehook;
  const g = usePose([
    { f: -5, pose: { armR: 95, bendR: 0, lookX: 1, head: 6, brow: 10 }, face: { mouth: "o", eyes: "wide" } },
    { f: F.kitne - o, pose: { armR: 100, armL: 120, bendL: 60, head: -6, lookX: 0.4, lookY: -0.6 }, face: { mouth: "worried", eyes: "open" } }, // shrug: how old?
  ]);
  const s = usePose([{ f: 0, pose: {}, face: { mouth: "flat", eyes: "open" } }]);
  const t = frame - (F.chintuQ - o);
  const drop = t < 0 ? 1600 : t < 10 ? 1200 * (1 - (t / 10) ** 2) : t < 18 ? 60 * Math.sin((Math.PI * (t - 10)) / 8) : 0;
  const len = CUTS.options - CUTS.rehook;
  return (
    <Camera len={len} from={{ s: 1.2, x: 0, y: 0 }} to={{ s: 1.05, x: 0, y: 0 }} shakes={[0, F.chintuQ - o + 10]}>
      <Platform trainSpeed={0} trainStart={2800} dim={0.25} red={interpolate(frame, [0, 4, 20], [1, 0.8, 0.55], { extrapolateRight: "clamp" })}>
        <Person kind="oldGopal" x={330} y={1730} scale={1.15} pose={g.pose} face={g.face} seed={1} />
        <Person kind="silhouette" x={760} y={1730} scale={1.5} pose={{ ...s.pose, jump: drop }} face={s.face} seed={5} />
        <Dust at={F.chintuQ - o + 10} x={760} y={1725} color="#c9b79c" />
      </Platform>
    </Camera>
  );
};

const optAt = (o: number) => [F.optA - o, F.optB - o, F.optC - o, F.optD - o];

const S6Options: React.FC = () => {
  const frame = useCurrentFrame();
  const o = CUTS.options;
  const at = optAt(o);
  const focus = at.reduce((acc, a, i) => (frame >= a ? i : acc), -1);
  const look = [[-0.8, -1], [0.8, -1], [-0.8, -0.4], [0.8, -0.4]];
  const { pose, face } = usePose([
    { f: -5, pose: { armR: 25, bendR: 140, armL: 15, head: -4, lookY: -1 }, face: { mouth: "flat", eyes: "open" } }, // hand on chin
    ...at.map((a, i) => ({ f: a, pose: { lookX: look[i][0], lookY: look[i][1], head: look[i][0] * -8 } })),
  ]);
  const len = CUTS.trap - CUTS.options;
  return (
    <Camera len={len} from={{ s: 1.0, x: 0, y: 0 }} to={{ s: 1.05, x: 0, y: 10 }}>
      <Platform trainSpeed={0} trainStart={2800} dim={0.45}>
        <Person kind="oldGopal" x={540} y={1800} scale={0.95} pose={pose} face={face} seed={1} />
      </Platform>
      <Tiles at={at} layout="grid" focus={focus} />
    </Camera>
  );
};

const S7Trap: React.FC = () => {
  const frame = useCurrentFrame();
  const o = CUTS.trap;
  const { pose, face } = usePose([
    { f: -5, pose: { armR: 25, bendR: 140, lookY: -0.5, lookX: 0.5 }, face: { mouth: "flat", eyes: "open" } },
    { f: F.sabBhool - o, pose: { armR: 140, bendR: 110, head: 8, lookY: -1, brow: 10 }, face: { mouth: "worried", eyes: "open" } }, // scratches head
    { f: F.phas - o, pose: { armL: 10, armR: 10, bendL: 0, bendR: 0, lean: -8, squash: 0.95 }, face: { mouth: "o", eyes: "wide" } }, // tangled!
    { f: F.phas - o + 8, pose: { lean: 7 } },
    { f: F.phas - o + 16, pose: { lean: -4, squash: 1 } },
  ]);
  // kite string wraps around him on "phas"
  const wrap = interpolate(frame, [F.phas - o - 6, F.phas - o + 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const len = CUTS.comment - CUTS.trap;
  const X = 540, Y = 1760, SC = 1.35;
  return (
    <Camera len={len} from={{ s: 1.0, x: 0, y: 0 }} to={{ s: 1.1, x: 0, y: -40 }} shakes={[F.phas - o + 4]}>
      <Platform trainSpeed={0} trainStart={2800} dim={0.2}>
        <Person kind="oldGopal" x={X} y={Y} scale={SC} pose={pose} face={face} seed={1} />
        <QMarks at={F.sabBhool - o} x={X} y={Y - 680} />
        {wrap > 0 && (
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            {[0, 1, 2, 3].map((i) => {
              const cy = Y - 210 * SC + i * 70;
              const p = Math.min(1, Math.max(0, wrap * 4 - i));
              return (
                <ellipse
                  key={i}
                  cx={X + Math.sin(frame / 3 + i) * 3}
                  cy={cy}
                  rx={150}
                  ry={30}
                  transform={`rotate(${i % 2 ? 8 : -8},${X},${cy})`}
                  fill="none"
                  stroke="#fff"
                  strokeWidth={7}
                  strokeDasharray={1000}
                  strokeDashoffset={1000 * (1 - p)}
                />
              );
            })}
            <g opacity={wrap}>
              <Kite x={X + 330} y={Y - 520 * SC} size={0.6} color="#E74C3C" color2="#F1C40F" rot={30 + Math.sin(frame / 5) * 10} tailPhase={frame / 4} />
            </g>
          </svg>
        )}
      </Platform>
    </Camera>
  );
};

const S7TrapTiles: React.FC = () => <Tiles at={[-99, -99, -99, -99]} layout="row" />;

const S8Comment: React.FC = () => {
  const frame = useCurrentFrame();
  const o = CUTS.comment;
  const { pose, face } = usePose([
    { f: -5, pose: { armL: 150, bendL: 20, armR: 20, lookY: -1, lookX: 0.4, head: -5 }, face: { mouth: "grin", eyes: "open" } },
    { f: F.comment - o, pose: { armL: 160, bendL: 0, jump: 30 }, face: { mouth: "open", eyes: "happy" } },
    { f: F.comment - o + 8, pose: { jump: 0 } },
  ]);
  const letters = [F.cA - o, F.cB - o, F.cC - o, F.cD - o];
  const card = spring({ frame, fps: 30, config: { damping: 10 } });
  const icon = spring({ frame: frame - (F.comment - o), fps: 30, config: { damping: 7, stiffness: 220 } });
  const len = CUTS.answer - CUTS.comment;
  return (
    <Camera len={len} from={{ s: 1.0, x: 0, y: 0 }} to={{ s: 1.06, x: 0, y: 0 }}>
      <Platform trainSpeed={0} trainStart={2800} dim={0.15}>
        <Person kind="oldGopal" x={330} y={1800} scale={1.05} pose={pose} face={face} seed={1} />
      </Platform>
      {/* comment card */}
      <div
        style={{
          position: "absolute",
          left: 110,
          top: 600,
          width: 820,
          height: 330,
          background: "#fff",
          border: `8px solid ${OUT}`,
          borderRadius: 40,
          boxShadow: `0 14px 0 ${OUT}`,
          transform: `scale(${card})`,
          transformOrigin: "20% 100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 34,
        }}
      >
        {OPTS.map((op, i) => {
          if (frame < letters[i]) return <div key={op.l} style={{ width: 150 }} />;
          const s = spring({ frame: frame - letters[i], fps: 30, config: { damping: 8, stiffness: 240 } });
          return (
            <div
              key={op.l}
              style={{
                width: 150,
                height: 150,
                borderRadius: "50%",
                background: op.c,
                border: `8px solid ${OUT}`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                transform: `scale(${s}) translateY(${Math.sin(frame / 6 + i) * 5}px)`,
              }}
            >
              <Outlined size={92} color="#fff" stroke={11}>
                {op.l}
              </Outlined>
            </div>
          );
        })}
        {/* bubble tail */}
        <div style={{ position: "absolute", left: 120, bottom: -60, width: 0, height: 0, borderLeft: "40px solid transparent", borderRight: "40px solid transparent", borderTop: `64px solid ${OUT}` }} />
        <div style={{ position: "absolute", left: 132, bottom: -42, width: 0, height: 0, borderLeft: "28px solid transparent", borderRight: "28px solid transparent", borderTop: "48px solid #fff" }} />
      </div>
      {/* comment icon pops on "comment" */}
      {frame >= F.comment - o && (
        <div style={{ position: "absolute", left: 640, top: 1000, transform: `scale(${icon}) rotate(${-8 + Math.sin(frame / 6) * 4}deg)` }}>
          <svg width={240} height={200} viewBox="0 0 240 200">
            <path d="M 20 20 H 220 V 140 H 90 L 50 185 V 140 H 20 Z" fill="#FFE44D" stroke={OUT} strokeWidth={10} strokeLinejoin="round" />
            {[0, 1, 2].map((i) => (
              <circle key={i} cx={75 + i * 45} cy={80 - Math.max(0, Math.sin(frame / 3 - i)) * 12} r={14} fill={OUT} />
            ))}
          </svg>
        </div>
      )}
    </Camera>
  );
};

const S9Answer: React.FC = () => {
  const frame = useCurrentFrame();
  const o = CUTS.answer;
  const { pose, face } = usePose([
    { f: -5, pose: { armR: -40, bendR: 138, armL: 15, head: -4, lookX: 0.6 }, face: { mouth: "shh", eyes: "open" } }, // shh: hand under chin, finger on lips
  ]);
  const lockT = frame - (F.nextReel - o);
  const lockY = lockT < 0 ? -900 : lockT < 9 ? -900 * (1 - (lockT / 9) ** 2) : lockT < 15 ? -40 * Math.sin((Math.PI * (lockT - 9)) / 6) : 0;
  const wink = frame > 20 && frame < 30;
  const len = CUTS.follow - CUTS.answer;
  return (
    <Camera len={len} from={{ s: 1.15, x: 0, y: 0 }} to={{ s: 1.0, x: 0, y: 0 }} shakes={[0, F.nextReel - o + 9]}>
      <Platform trainSpeed={0} trainStart={2800} dim={0.5}>
        <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 60%, rgba(255,230,150,0.35) 0%, rgba(0,0,0,0) 45%)" }} />
        <Person kind="oldGopal" x={300} y={1800} scale={1.05} pose={pose} face={{ ...face, eyes: wink ? "happy" : "open" }} seed={1} />
        {/* the locked answer box */}
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <g transform="translate(700,1240)">
            <rect x={-170} y={-60} width={340} height={230} rx={22} fill="#8B4513" stroke={OUT} strokeWidth={9} />
            <rect x={-185} y={-120} width={370} height={90} rx={22} fill="#A0522D" stroke={OUT} strokeWidth={9} />
            <rect x={-170} y={40} width={340} height={26} fill="#D4A017" stroke={OUT} strokeWidth={6} />
            <text x={0} y={140} textAnchor="middle" fontFamily={FONT_FAMILY} fontWeight={800} fontSize={110} fill="#FFE44D" stroke={OUT} strokeWidth={10} paintOrder="stroke">
              ?
            </text>
            <g transform={`translate(0,${lockY - 40})`}>
              <path d="M -38 -10 V -50 A 38 38 0 0 1 38 -50 V -10" fill="none" stroke={OUT} strokeWidth={26} />
              <path d="M -38 -10 V -50 A 38 38 0 0 1 38 -50 V -10" fill="none" stroke="#bbb" strokeWidth={12} />
              <rect x={-55} y={-14} width={110} height={90} rx={14} fill="#F1C40F" stroke={OUT} strokeWidth={8} />
              <circle cx={0} cy={22} r={12} fill={OUT} />
            </g>
          </g>
        </svg>
        <Dust at={F.nextReel - o + 9} x={700} y={1240} color="#ffe9a8" n={6} spread={0.8} />
      </Platform>
    </Camera>
  );
};

const S10Follow: React.FC = () => {
  const frame = useCurrentFrame();
  const o = CUTS.follow;
  const tap = F.follow - o;
  const { pose, face } = usePose([
    { f: -5, pose: { armL: 150, bendL: 20, armR: 30, bendR: 60, head: -4 }, face: { mouth: "grin", eyes: "open", itemR: "glass" } },
    { f: tap, pose: { armR: 120, bendR: 30, jump: 30 }, face: { mouth: "open", eyes: "happy" } }, // cheers with chai
    { f: tap + 8, pose: { jump: 0 } },
  ]);
  const wave = Math.sin(frame / 4) * 18;
  const btn = spring({ frame, fps: 30, config: { damping: 9 } });
  const pressed = frame >= tap && frame < tap + 5;
  const done = frame >= tap + 3;
  const cx = interpolate(frame, [0, tap - 4, tap, tap + 14, tap + 30], [980, 610, 600, 640, 1100], { extrapolateRight: "clamp" });
  const cy = interpolate(frame, [0, tap - 4, tap, tap + 14, tap + 30], [1500, 880, 870, 900, 1500], { extrapolateRight: "clamp" });
  const len = DURATION - CUTS.follow;
  return (
    <Camera len={len} from={{ s: 1.0, x: 0, y: 0 }} to={{ s: 1.06, x: 0, y: 0 }}>
      <Platform trainSpeed={8} trainStart={2800}>
        <Person kind="oldGopal" x={540} y={1800} scale={1.05} pose={{ ...pose, armL: pose.armL + wave * 0.3, bendL: pose.bendL + wave }} face={face} seed={1} />
      </Platform>
      <div
        style={{
          position: "absolute",
          left: 540,
          top: 860,
          transform: `translate(-50%,-50%) scale(${btn * (pressed ? 0.88 : 1)}, ${btn * (pressed ? 0.82 : 1)})`,
        }}
      >
        <div
          style={{
            background: done ? "#27AE60" : "#E74C3C",
            border: `9px solid ${OUT}`,
            borderRadius: 80,
            padding: "22px 64px 28px",
            boxShadow: `0 ${pressed ? 4 : 14}px 0 ${OUT}`,
            display: "flex",
            alignItems: "center",
            gap: 22,
          }}
        >
          <svg width={64} height={64} viewBox="0 0 64 64">
            {done ? (
              <path d="M 10 34 L 26 50 L 54 16" stroke="#fff" strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            ) : (
              <path d="M 32 6 C 18 6 14 18 14 30 V 42 L 8 50 H 56 L 50 42 V 30 C 50 18 46 6 32 6 Z M 25 54 A 7 7 0 0 0 39 54" fill="#fff" />
            )}
          </svg>
          <Outlined size={88} color="#fff" stroke={0} style={{ textShadow: "none" }}>
            {done ? "FOLLOWING" : "FOLLOW"}
          </Outlined>
        </div>
      </div>
      <Sparkles at={tap + 2} x={540} y={860} n={12} />
      {/* hand cursor */}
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
        {pressed && <circle cx={600} cy={870} r={30 + (frame - tap) * 14} fill="none" stroke="#fff" strokeWidth={8} opacity={1 - (frame - tap) / 5} />}
      </svg>
    </Camera>
  );
};

/* ---------- sound ---------- */

const SFX: React.FC<{ at: number; name: string; v?: number }> = ({ at, name, v = 0.2 }) => (
  <Sequence from={Math.max(0, at)} durationInFrames={60} layout="none">
    <Audio src={staticFile(`sfx/${name}.wav`)} volume={v} />
  </Sequence>
);

const speakingAt = (t: number) => SPEECH.some(([a, b]) => t >= a - 0.05 && t <= b + 0.1);

const musicVolume = (f: number) => {
  // average over +-4 frames for smooth ducking: ~10% under speech, 18% in gaps
  let acc = 0;
  for (let k = -4; k <= 4; k++) acc += speakingAt((f + k) / 30) ? 0.1 : 0.18;
  const v = acc / 9;
  const fadeOut = interpolate(f, [DURATION - 30, DURATION - 1], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return v * fadeOut;
};

const Sounds: React.FC = () => {
  const cuts = [CUTS.flashback, CUTS.kites, CUTS.present, CUTS.rehook, CUTS.options, CUTS.trap, CUTS.comment, CUTS.answer, CUTS.follow];
  return (
    <>
      <Audio src={staticFile("chai/voice.wav")} volume={1} />
      <Audio src={staticFile("music/loop.wav")} loop volume={musicVolume} />
      {/* hook: sound from 0 s */}
      <SFX at={0} name="whoosh" v={0.25} />
      <SFX at={0} name="pop" v={0.25} />
      <SFX at={2} name="splash" v={0.1} />
      {/* whoosh on every cut */}
      {cuts.map((c) => (
        <SFX key={c} at={c - 3} name="whoosh" v={0.22} />
      ))}
      {/* pops on chips */}
      {[F.chai, F.das, F.aadhi, F.makar, F.chaunsath, F.ekChhoti, F.apnaJawab, F.handle].map((f) => (
        <SFX key={`p${f}`} at={f} name="pop" v={0.25} />
      ))}
      {/* actions */}
      <SFX at={F.fail} name="buzzer" v={0.15} />
      <SFX at={F.fail} name="slam" v={0.2} />
      <SFX at={F.das} name="sparkle" v={0.12} />
      <SFX at={F.chintu + 12} name="thud" v={0.3} />
      <SFX at={F.aadhi + 6} name="ding" v={0.12} />
      <SFX at={F.patang} name="whoosh" v={0.15} />
      <SFX at={F.patang + 20} name="sparkle" v={0.12} />
      <SFX at={F.saath} name="sparkle" v={0.15} />
      <SFX at={F.saath + 9} name="thud" v={0.15} />
      <SFX at={F.aurStation - 10} name="whoosh" v={0.15} />
      <SFX at={F.chaiBechta} name="tick" v={0.2} />
      <SFX at={CUTS.rehook} name="slam" v={0.3} />
      <SFX at={F.chintuQ + 10} name="thud" v={0.3} />
      <SFX at={F.kitne} name="tick" v={0.15} />
      {[F.optA, F.optB, F.optC, F.optD].map((f) => (
        <SFX key={`o${f}`} at={f} name="pop" v={0.28} />
      ))}
      <SFX at={F.sabBhool} name="tick" v={0.18} />
      <SFX at={F.sabBhool + 5} name="tick" v={0.15} />
      <SFX at={F.phas - 6} name="whoosh" v={0.2} />
      <SFX at={F.phas + 4} name="thud" v={0.25} />
      {[F.cA, F.cB, F.cC, F.cD].map((f) => (
        <SFX key={`c${f}`} at={f} name="click" v={0.25} />
      ))}
      <SFX at={F.comment} name="pop" v={0.28} />
      <SFX at={F.answer} name="slam" v={0.28} />
      <SFX at={F.nextReel + 9} name="thud" v={0.3} />
      <SFX at={F.follow} name="click" v={0.3} />
      <SFX at={F.follow + 2} name="sparkle" v={0.15} />
      <SFX at={F.follow + 4} name="ding" v={0.15} />
    </>
  );
};

/* ---------- main ---------- */

const Scene: React.FC<{ from: number; to: number; children: React.ReactNode }> = ({ from, to, children }) => (
  <Sequence from={from} durationInFrames={to - from}>
    {children}
  </Sequence>
);

const Overlays: React.FC = () => {
  const frame = useCurrentFrame();
  const inFlash = frame >= CUTS.flashback && frame < CUTS.present;
  const at = (k: keyof typeof F) => F[k];
  return (
    <>
      {/* age boards */}
      {frame < CUTS.flashback && <AgeBoards gopal="64" chintu="??" />}
      {inFlash && <AgeBoards gopal="10" chintu={frame >= F.aadhi + 8 ? "5" : "??"} chintuAt={F.aadhi + 8} />}
      {frame >= CUTS.present && frame < CUTS.options && <AgeBoards gopal="64" chintu="??" glow={frame >= CUTS.rehook} />}
      {frame >= CUTS.options && frame < CUTS.trap && <AgeBoards gopal="64" chintu="??" glow y={400} />}

      {/* HOOK: title on screen from frame 0, already moving */}
      <Chip at={-5} until={CUTS.flashback - 1} x={520} y={250} text="90% FAIL KARTE" bg="#FFE44D" size={92} />
      <Chip at={at("chai")} until={at("fail") - 1} x={520} y={680} text="CHAI WALI PAHELI" bg="#fff" size={64} rotate={2} />
      <Chip at={at("fail")} until={CUTS.flashback - 1} x={500} y={800} text="FAIL!" bg="#E74C3C" color="#fff" size={110} rotate={-8} slam />

      {/* BODY */}
      <Chip at={at("das")} until={at("aadhi") - 1} x={520} y={270} text="GOPAL: 10 SAAL" bg="#FFE44D" size={80} />
      <Chip at={at("aadhi")} until={CUTS.kites - 1} x={520} y={270} text="CHINTU = AADHI UMAR" bg="#2ECC71" color="#fff" size={62} rotate={2} />
      <Chip at={at("makar")} until={CUTS.present - 1} x={520} y={270} text="MAKAR SANKRANTI" bg="#FF7043" color="#fff" size={74} />
      <Chip at={at("chaunsath")} until={CUTS.rehook - 1} x={520} y={270} text="AAJ GOPAL: 64" bg="#FFE44D" size={84} />

      {/* RE-HOOK */}
      <Chip at={at("tohBatao")} until={CUTS.options - 1} x={520} y={260} text="CHINTU KITNE SAAL?" bg="#E74C3C" color="#fff" size={70} rotate={-4} slam />

      {/* FINAL BODY */}
      <Chip at={CUTS.options + 2} until={CUTS.trap - 1} x={520} y={250} text="SAHI JAWAB?" bg="#FFE44D" size={80} />
      <Chip at={at("ekChhoti")} until={CUTS.comment - 1} x={520} y={250} text="SAB YE BHOOLTE!" bg="#E74C3C" color="#fff" size={76} rotate={3} />

      {/* CLIFFHANGER */}
      <Chip at={at("apnaJawab")} until={CUTS.answer - 1} x={520} y={300} text="COMMENT: A B C D" bg="#FFE44D" size={74} />
      <Chip at={at("answer")} until={CUTS.follow - 1} x={520} y={380} text="ANSWER NEXT REEL" bg="#E74C3C" color="#fff" size={74} rotate={-4} slam />
      <Chip at={CUTS.follow} until={DURATION + 10} x={520} y={330} text="NAYI PAHELI ROZ!" bg="#FFE44D" size={72} />
      <Chip at={at("handle")} until={DURATION + 10} x={520} y={560} text={HANDLE} bg="#fff" size={64} rotate={2} />
    </>
  );
};

export const ChaiPaheli: React.FC = () => {
  const { durationInFrames } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Scene from={0} to={CUTS.flashback}><S1Hook /></Scene>
      <Scene from={CUTS.flashback} to={CUTS.kites}><S2Flashback /></Scene>
      <Scene from={CUTS.kites} to={CUTS.present}><S3Kites /></Scene>
      <Scene from={CUTS.present} to={CUTS.rehook}><S4Present /></Scene>
      <Scene from={CUTS.rehook} to={CUTS.options}><S5Rehook /></Scene>
      <Scene from={CUTS.options} to={CUTS.trap}><S6Options /></Scene>
      <Scene from={CUTS.trap} to={CUTS.comment}><S7Trap /><S7TrapTiles /></Scene>
      <Scene from={CUTS.comment} to={CUTS.answer}><S8Comment /></Scene>
      <Scene from={CUTS.answer} to={CUTS.follow}><S9Answer /></Scene>
      <Scene from={CUTS.follow} to={durationInFrames}><S10Follow /></Scene>
      <SoftLight />
      <Vignette />
      <Grain />
      <Overlays />
      <Sounds />
    </AbsoluteFill>
  );
};
