import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, spring, staticFile, useCurrentFrame } from "remotion";
import { Chip, Grain, OUT, Outlined, SoftLight, Vignette } from "../../components/fx";
import { FONT_FAMILY } from "../../fonts";
import { Dust } from "../ChaiPaheli/ChaiPaheli";
import { Person, Pose, usePose } from "../ChaiPaheli/Person";
import { Camera } from "../ChaiPaheli/worlds";
import { CLOCK_FROM, CLOCK_TO, CUTS, DURATION, F, SPEECH } from "./timing";

const HANDLE = "@MYSTERY_TOONS_";
const CUT_LIST = Object.values(CUTS).sort((a, b) => a - b);
const nextCut = (c: number) => CUT_LIST.find((x) => x > c) ?? DURATION;
const clamp = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };
const W = 1080;
const H = 1920;

const svg = (children: React.ReactNode) => (
  <svg width={W} height={H} style={{ position: "absolute", inset: 0, pointerEvents: "none", overflow: "visible" }}>
    {children}
  </svg>
);

const P = (p: Partial<Pose>): Pose => ({ armL: 10, armR: 10, bendL: 10, bendR: 10, lean: 0, head: 0, jump: 0, squash: 1, lookX: 0, lookY: 0, brow: 0, ...p });

/* ---------------- fort set ---------------- */

const Door: React.FC<{ x: number; y: number; w: number; h: number; n: number; open?: number; glow?: string; inside?: React.ReactNode; highlight?: number }> = ({
  x,
  y,
  w,
  h,
  n,
  open = 0,
  glow,
  inside,
  highlight = 0,
}) => {
  const id = `door${n}${Math.round(x)}`;
  const arch = `M ${x} ${y + h} L ${x} ${y + w / 2} A ${w / 2} ${w / 2} 0 0 1 ${x + w} ${y + w / 2} L ${x + w} ${y + h} Z`;
  return (
    <g>
      <defs>
        <clipPath id={id}>
          <path d={arch} />
        </clipPath>
      </defs>
      {/* stone frame */}
      <path d={`M ${x - 26} ${y + h} L ${x - 26} ${y + w / 2} A ${w / 2 + 26} ${w / 2 + 26} 0 0 1 ${x + w + 26} ${y + w / 2} L ${x + w + 26} ${y + h} Z`} fill="#C79A5B" stroke={OUT} strokeWidth={8} />
      {/* darkness / danger behind */}
      <path d={arch} fill={glow ?? "#140c12"} />
      <g clipPath={`url(#${id})`}>{inside}</g>
      {/* two door leaves swing open (scaleX) */}
      {[0, 1].map((side) => {
        const lx = side === 0 ? x : x + w / 2;
        const s = 1 - 0.85 * open;
        return (
          <g key={side} clipPath={`url(#${id})`} transform={`translate(${side === 0 ? x : x + w},0) scale(${s},1) translate(${side === 0 ? -x : -(x + w)},0)`}>
            <rect x={lx} y={y} width={w / 2} height={h} fill="#7a4a24" stroke={OUT} strokeWidth={6} />
            {[0.2, 0.45, 0.7, 0.92].map((t) => (
              <rect key={t} x={lx} y={y + h * t - 10} width={w / 2} height={20} fill="#3b2a1e" />
            ))}
            {[0.2, 0.45, 0.7, 0.92].map((t) =>
              [0.2, 0.5, 0.8].map((u) => <circle key={`${t}-${u}`} cx={lx + (w / 2) * u} cy={y + h * t} r={6} fill="#D4A017" stroke={OUT} strokeWidth={2} />),
            )}
            <circle cx={side === 0 ? x + w / 2 - 26 : x + w / 2 + 26} cy={y + h * 0.58} r={16} fill="none" stroke="#D4A017" strokeWidth={7} />
          </g>
        );
      })}
      {/* number badge */}
      <g transform={`translate(${x + w / 2},${y - 50}) scale(${1 + highlight * 0.25})`}>
        <circle r={42} fill={highlight ? "#FFE44D" : "#F5D27A"} stroke={OUT} strokeWidth={7} />
        <text y={18} textAnchor="middle" fontFamily={FONT_FAMILY} fontWeight={800} fontSize={52} fill={OUT}>
          {n}
        </text>
      </g>
      {highlight > 0 && <path d={arch} fill="none" stroke="#FFE44D" strokeWidth={12} opacity={0.8} />}
    </g>
  );
};

/** Fort courtyard: sky, battlements, wall, sandy floor; three doors. */
const Fort: React.FC<{ frame: number; doors?: { open?: number; highlight?: number; inside?: React.ReactNode; glow?: string }[]; dim?: number; children?: React.ReactNode }> = ({
  frame,
  doors = [{}, {}, {}],
  dim = 0,
  children,
}) => (
  <AbsoluteFill>
    {svg(
      <>
        <rect x={0} y={0} width={W} height={H} fill="#f6d7a0" />
        <rect x={0} y={0} width={W} height={330} fill="#9fd3ef" />
        <circle cx={880} cy={150} r={70} fill="#FFE57A" />
        <circle cx={880} cy={150} r={120} fill="#FFE57A" opacity={0.25} />
        {/* battlements */}
        <rect x={0} y={300} width={W} height={60} fill="#D9A86C" stroke={OUT} strokeWidth={6} />
        {Array.from({ length: 12 }).map((_, i) => (
          <rect key={i} x={i * 95 + 10} y={255} width={60} height={60} fill="#D9A86C" stroke={OUT} strokeWidth={6} />
        ))}
        {[200, 860].map((x) => (
          <g key={x}>
            <line x1={x} y1={255} x2={x} y2={150} stroke={OUT} strokeWidth={6} />
            <path d={`M ${x} 150 L ${x + 70 + Math.sin(frame / 6) * 8} ${170} L ${x} 190 Z`} fill="#C0392B" stroke={OUT} strokeWidth={4} />
          </g>
        ))}
        {/* wall with stone blocks */}
        <rect x={0} y={360} width={W} height={900} fill="#E2B677" />
        {Array.from({ length: 9 }).map((_, r) =>
          Array.from({ length: 7 }).map((_, c) => <rect key={`${r}-${c}`} x={c * 170 - (r % 2) * 85} y={360 + r * 100} width={170} height={100} fill="none" stroke="#c8965a" strokeWidth={4} />),
        )}
        {/* floor tiles */}
        <rect x={0} y={1260} width={W} height={H - 1260} fill="#EBCB92" />
        {Array.from({ length: 8 }).map((_, i) => (
          <line key={i} x1={0} y1={1300 + i * 85} x2={W} y2={1300 + i * 85} stroke="#d8b170" strokeWidth={4} />
        ))}
        {Array.from({ length: 9 }).map((_, i) => (
          <line key={`v${i}`} x1={540 + (i - 4) * 140} y1={1260} x2={540 + (i - 4) * 420} y2={H} stroke="#d8b170" strokeWidth={4} />
        ))}
        {doors.map((d, i) => (
          <Door key={i} x={90 + i * 320} y={640} w={260} h={620} n={i + 1} {...d} />
        ))}
        {/* heat shimmer + blowing dust */}
        {Array.from({ length: 10 }).map((_, i) => {
          const x = ((i * 137 + frame * (3 + (i % 3))) % 1300) - 100;
          const y = 1500 + (i % 5) * 70 + Math.sin(frame / 7 + i) * 10;
          return <ellipse key={i} cx={x} cy={y} rx={30 + (i % 3) * 10} ry={8} fill="#f3dcae" opacity={0.6} />;
        })}
      </>,
    )}
    {children}
    {dim > 0 && <AbsoluteFill style={{ background: `rgba(20,8,16,${dim})` }} />}
  </AbsoluteFill>
);

/* ---------------- the three dangers (drawn inside a door arch) ---------------- */

const OilWell: React.FC<{ frame: number; x: number; y: number; w: number }> = ({ frame, x, y, w }) => (
  <g>
    <rect x={x} y={y} width={w} height={2000} fill="#2a0d05" />
    <ellipse cx={x + w / 2} cy={y + 420} rx={w * 0.42} ry={70} fill="#6b4a2e" stroke={OUT} strokeWidth={6} />
    <ellipse cx={x + w / 2} cy={y + 420} rx={w * 0.36} ry={52} fill="#E67E22" />
    {Array.from({ length: 7 }).map((_, i) => {
      const t = ((frame + i * 9) % 30) / 30;
      return <circle key={i} cx={x + w / 2 - w * 0.3 + (i * w * 0.6) / 6} cy={y + 420 - t * 20} r={10 + t * 10} fill="#F5B041" stroke="#A04000" strokeWidth={3} opacity={1 - t} />;
    })}
    {[0, 1, 2, 3].map((i) => {
      const t = ((frame + i * 12) % 48) / 48;
      return <path key={`s${i}`} d={`M ${x + w * (0.25 + i * 0.17)} ${y + 360 - t * 260} q 20 -30 0 -60 q -20 -30 0 -60`} stroke="#fff" strokeWidth={10} fill="none" opacity={(1 - t) * 0.6} strokeLinecap="round" />;
    })}
    <ellipse cx={x + w / 2} cy={y + 420} rx={w * 0.6} ry={200} fill="#FF7A00" opacity={0.18 + 0.08 * Math.sin(frame / 3)} />
  </g>
);

const Dacoits: React.FC<{ frame: number; x: number; y: number; w: number; n?: number }> = ({ frame, x, y, w, n = 5 }) => (
  <g>
    <rect x={x} y={y} width={w} height={2000} fill="#120a14" />
    {Array.from({ length: n }).map((_, i) => {
      const cx = x + (w / (n - 1)) * i;
      const cy = y + 330 + (i % 2) * 40;
      const s = 1.25 + (i % 2) * 0.2;
      return (
        <g key={i} transform={`translate(${cx},${cy}) scale(${s})`}>
          <path d="M -50 170 L -50 30 Q 0 -20 50 30 L 50 170 Z" fill="#05030a" />
          <circle cy={-10} r={40} fill="#05030a" />
          <path d="M -44 -30 Q 0 -70 44 -30 Z" fill="#05030a" />
          <ellipse cx={-14} cy={-12} rx={9} ry={5} fill="#FF3B30" opacity={0.6 + 0.4 * Math.sin(frame / 5 + i)} />
          <ellipse cx={14} cy={-12} rx={9} ry={5} fill="#FF3B30" opacity={0.6 + 0.4 * Math.sin(frame / 5 + i)} />
          <rect x={30} y={10} width={12} height={150} rx={4} fill="#05030a" transform="rotate(-30,36,10)" />
        </g>
      );
    })}
  </g>
);

const Cheetah: React.FC<{ frame: number; x: number; y: number; w: number; reveal?: number }> = ({ frame, x, y, w, reveal = 0 }) => {
  const blink = frame % 70 < 4;
  return (
    <g>
      <rect x={x} y={y} width={w} height={2000} fill="#0c0806" />
      <g opacity={0.45 + reveal * 0.55} transform={`translate(${x + w / 2},${y + 380}) scale(1.6)`}>
        {/* body in shadow, spots catch a little light */}
        <ellipse cx={0} cy={140} rx={150} ry={95} fill="#8a6a2a" />
        <circle cy={0} r={78} fill="#8a6a2a" />
        <path d="M -60 -50 L -70 -100 L -30 -70 Z M 60 -50 L 70 -100 L 30 -70 Z" fill="#8a6a2a" />
        {[[-40, 120], [20, 150], [60, 110], [-10, 190], [-60, 170], [40, 200]].map(([sx, sy], i) => (
          <circle key={i} cx={sx} cy={sy} r={9} fill="#120a04" />
        ))}
        <path d="M -30 30 Q -26 60 -14 74 M 30 30 Q 26 60 14 74" stroke="#120a04" strokeWidth={6} fill="none" />
      </g>
      {!blink && (
        <g transform={`translate(${x + w / 2},${y + 380}) scale(1.6)`}>
          <ellipse cx={-30} cy={-6} rx={18} ry={10} fill="#C8FF3A" />
          <ellipse cx={30} cy={-6} rx={18} ry={10} fill="#C8FF3A" />
          <ellipse cx={-30} cy={-6} rx={4} ry={10} fill="#0c0806" />
          <ellipse cx={30} cy={-6} rx={4} ry={10} fill="#0c0806" />
          <circle cx={-30} cy={-6} r={40} fill="#C8FF3A" opacity={0.12} />
          <circle cx={30} cy={-6} r={40} fill="#C8FF3A" opacity={0.12} />
        </g>
      )}
    </g>
  );
};

/** 5-year calendar that flips pages: makes "paanch saal" visible. */
const Calendar: React.FC<{ frame: number; at: number; x: number; y: number }> = ({ frame, at, x, y }) => {
  const d = frame - at;
  if (d < 0) return null;
  const years = Math.min(5, Math.floor(d / 5) + 1);
  const s = spring({ frame: d, fps: 30, config: { damping: 9 } });
  return (
    <g transform={`translate(${x},${y}) scale(${s}) rotate(-6)`}>
      <rect x={-150} y={-90} width={300} height={190} rx={14} fill="#fff" stroke={OUT} strokeWidth={8} />
      <rect x={-150} y={-90} width={300} height={52} rx={14} fill="#E74C3C" stroke={OUT} strokeWidth={8} />
      {[-60, 0, 60].map((rx) => (
        <rect key={rx} x={rx - 6} y={-110} width={12} height={36} rx={5} fill="#7f8c8d" stroke={OUT} strokeWidth={3} />
      ))}
      <text y={-52} textAnchor="middle" fontFamily={FONT_FAMILY} fontWeight={800} fontSize={30} fill="#fff">
        BHOOKHA
      </text>
      <text y={46} textAnchor="middle" fontFamily={FONT_FAMILY} fontWeight={800} fontSize={62} fill={OUT}>
        {years} SAAL
      </text>
      {d < 26 && <rect x={-140} y={-34} width={280} height={120} fill="#fff" stroke="#ccc" strokeWidth={2} transform={`rotate(${(d % 5) * -12},-140,-34)`} opacity={0.9} />}
    </g>
  );
};

/* ---------------- countdown clock (top) ---------------- */

const Countdown: React.FC = () => {
  const f = useCurrentFrame();
  if (f >= CUTS.answer) return null;
  const left = Math.max(0, 30 - Math.floor(((f - CLOCK_FROM) / (CLOCK_TO - CLOCK_FROM)) * 30));
  const p = Math.min(1, Math.max(0, (f - CLOCK_FROM) / (CLOCK_TO - CLOCK_FROM)));
  const urgent = left <= 10;
  const pulse = urgent ? 1 + 0.08 * Math.abs(Math.sin((f / 30) * Math.PI)) : 1;
  const shake = urgent ? Math.sin(f * 1.7) * 3 : 0;
  const a = p * 2 * Math.PI;
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      <g transform={`translate(${540 + shake},215) scale(${pulse})`}>
        <rect x={-18} y={-92} width={36} height={24} rx={6} fill="#7f8c8d" stroke={OUT} strokeWidth={5} />
        <circle r={78} fill="#fffaf0" stroke={OUT} strokeWidth={9} />
        <path d={`M 0 0 L 0 -66 A 66 66 0 ${p > 0.5 ? 1 : 0} 1 ${66 * Math.sin(a)} ${-66 * Math.cos(a)} Z`} fill={urgent ? "#E74C3C" : "#F39C12"} opacity={0.85} />
        <circle r={78} fill="none" stroke={urgent ? "#E74C3C" : OUT} strokeWidth={urgent ? 10 : 0} opacity={0.6} />
        <rect x={-58} y={86} width={116} height={50} rx={12} fill={urgent ? "#E74C3C" : OUT} />
        <text y={124} textAnchor="middle" fontFamily={FONT_FAMILY} fontWeight={800} fontSize={40} fill="#fff">
          0:{String(left).padStart(2, "0")}
        </text>
      </g>
    </svg>
  );
};

/* ---------------- shots ---------------- */

const Shot: React.FC<{ cut: number; zoom?: [number, number]; originY?: number; pan?: [number, number]; shakes?: number[]; children: React.ReactNode }> = ({
  cut,
  zoom = [1, 1.06],
  originY = 1200,
  pan = [0, 0],
  shakes = [],
  children,
}) => (
  <Sequence from={cut} durationInFrames={nextCut(cut) - cut}>
    <Camera len={nextCut(cut) - cut} from={{ s: zoom[0], x: pan[0], y: 0 }} to={{ s: zoom[1], x: pan[1], y: -10 }} shakes={shakes} originY={originY}>
      {children}
    </Camera>
  </Sequence>
);

/** Rope wrapped around Bheem's middle (drawn over the character). */
const Rope: React.FC<{ x: number; y: number; s: number; frame: number }> = ({ x, y, s, frame }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    {[0, 1, 2, 3].map((i) => (
      <ellipse key={i} cx={0} cy={-250 + i * 34 + Math.sin(frame / 14) * 2} rx={98} ry={20} fill="none" stroke="#C9A060" strokeWidth={14} />
    ))}
    {[0, 1, 2, 3].map((i) => (
      <ellipse key={`d${i}`} cx={0} cy={-250 + i * 34 + Math.sin(frame / 14) * 2} rx={98} ry={20} fill="none" stroke="#8B6A30" strokeWidth={4} strokeDasharray="10 10" />
    ))}
    <path d={`M 90 -160 q 40 40 20 ${120 + Math.sin(frame / 9) * 10}`} stroke="#C9A060" strokeWidth={12} fill="none" strokeLinecap="round" />
  </g>
);

const Sweat: React.FC<{ frame: number; x: number; y: number; on: boolean }> = ({ frame, x, y, on }) =>
  on ? (
    <g>
      {[0, 1, 2].map((i) => {
        const t = ((frame + i * 11) % 34) / 34;
        return <path key={i} d={`M ${x + i * 46 - 46} ${y + t * 70} q -10 18 0 26 q 10 -8 0 -26 Z`} fill="#6EC6FF" stroke={OUT} strokeWidth={3} opacity={1 - t * 0.6} />;
      })}
    </g>
  ) : null;

/* 1 HOOK: wide fort, three doors, clock already running; doors thump on "teen maut" */
const HookScene: React.FC = () => {
  const f = useCurrentFrame();
  const thump = (at: number) => (f >= at && f < at + 8 ? Math.sin(((f - at) / 8) * Math.PI) * 0.12 : 0);
  return (
    <Fort
      frame={f}
      doors={[
        { highlight: f >= 0 && f < F.maut ? 1 : thump(F.maut) },
        { highlight: thump(F.maut + 6) },
        { highlight: thump(F.maut + 12) },
      ]}
    >
      {svg(
        <>
          {[0, 1, 2].map((i) => {
            const d = f - F.maut - i * 6;
            if (d < 0) return null;
            const s = spring({ frame: d, fps: 30, config: { damping: 8 } });
            return (
              <g key={i} transform={`translate(${220 + i * 320},960) scale(${s})`}>
                <circle r={62} fill="#fff" stroke={OUT} strokeWidth={7} />
                <circle cx={-20} cy={-8} r={14} fill={OUT} />
                <circle cx={20} cy={-8} r={14} fill={OUT} />
                <path d="M -10 22 L 0 10 L 10 22 Z" fill={OUT} />
                <path d="M -26 40 L 26 40" stroke={OUT} strokeWidth={6} strokeDasharray="6 6" />
              </g>
            );
          })}
        </>,
      )}
    </Fort>
  );
};

/* 2 Daku Mangal Singh drags Bheem in */
const CaughtScene: React.FC = () => {
  const f = useCurrentFrame();
  const o = CUTS.caught;
  const walk = interpolate(f, [0, F.bheem - o + 10], [-260, 300], clamp);
  const bx = walk + 380;
  const d = usePose([
    { f: -5, pose: { armR: 60, bendR: 30, armL: 60, bendL: 20, lookX: 1, brow: 10 }, face: { mouth: "grin", eyes: "open", itemL: "rifle" } },
    { f: F.pakad - o, pose: { armR: 95, bendR: 10, lookX: 1 }, face: { mouth: "open" } },
  ]);
  const b = usePose([
    { f: -5, pose: { armL: 10, armR: 10, lookX: -1, lean: -10, brow: 12 }, face: { mouth: "o", eyes: "wide" } },
    { f: F.pakad - o, pose: { lean: 4, jump: 30 }, face: { mouth: "open" } },
    { f: F.pakad - o + 8, pose: { jump: 0 } },
  ]);
  const step = Math.abs(Math.sin(f / 4)) * 14;
  return (
    <Fort frame={f}>
      <Person kind="daku" x={walk} y={1800} scale={1.15} pose={{ ...d.pose, jump: f < F.bheem - o + 10 ? step : 0 }} face={d.face} seed={7} />
      <Person kind="bheem" x={bx} y={1810} scale={1.05} pose={{ ...b.pose, jump: b.pose.jump + (f < F.bheem - o + 10 ? step : 0) }} face={b.face} seed={8} flip />
      {svg(
        <>
          <Rope x={bx} y={1810} s={1.05} frame={f} />
          <path d={`M ${walk + 120} 1380 Q ${(walk + bx) / 2} ${1460 + Math.sin(f / 5) * 10} ${bx - 90} 1470`} stroke="#C9A060" strokeWidth={10} fill="none" />
          <Dust at={F.pakad - o + 2} x={bx} y={1805} />
        </>,
      )}
    </Fort>
  );
};

/* 3 Mangal Singh laughs (close-up), azaad / khatam */
const LaughScene: React.FC = () => {
  const f = useCurrentFrame();
  const o = CUTS.laugh;
  const laugh = f < F.sahi - o + 6;
  const { pose, face } = usePose([
    { f: -5, pose: { armL: 60, bendL: 20, armR: 150, bendR: 30, head: -10, jump: 0, lookX: 0, lookY: -0.4 }, face: { mouth: "open", eyes: "happy", itemL: "rifle" } },
    { f: F.sahi - o, pose: { armR: 120, bendR: 0, head: 0, lookX: 0.6, lookY: 0 }, face: { mouth: "grin", eyes: "open" } },
    { f: F.galat - o, pose: { armR: 20, bendR: 120, head: 6, brow: 16 }, face: { mouth: "flat", eyes: "open" } },
    { f: F.khatam - o, pose: { armR: 110, bendR: 0, jump: 20 }, face: { mouth: "open" } },
    { f: F.khatam - o + 8, pose: { jump: 0 } },
  ]);
  const shake = laugh ? Math.sin(f / 1.6) * 4 : 0;
  return (
    <Fort frame={f} dim={f >= F.galat - o ? 0.35 : 0}>
      <Person kind="daku" x={540} y={1950} scale={1.6} pose={{ ...pose, head: pose.head + shake }} face={face} seed={7} />
      {laugh &&
        svg(
          <>
            {["HA", "HA", "HA"].map((t, i) => {
              const d = f - i * 6;
              if (d < 0) return null;
              return (
                <text key={i} x={220 + i * 300} y={720 - (d % 30) * 3} textAnchor="middle" fontFamily={FONT_FAMILY} fontWeight={800} fontSize={90} fill="#FFE44D" stroke={OUT} strokeWidth={10} paintOrder="stroke" opacity={1 - (d % 30) / 40}>
                  {t}
                </text>
              );
            })}
          </>,
        )}
    </Fort>
  );
};

/* 4-6 door close-ups: the door swings open on its word and shows the danger */
const DoorScene: React.FC<{ n: 1 | 2 | 3; cut: number; openAt: number }> = ({ n, cut, openAt }) => {
  const f = useCurrentFrame();
  const open = interpolate(f, [openAt - cut - 4, openAt - cut + 10], [0, 1], clamp);
  const x = 140;
  const w = 800;
  const y = 520;
  const inside = n === 1 ? <OilWell frame={f} x={x} y={y} w={w} /> : n === 2 ? <Dacoits frame={f} x={x} y={y} w={w} /> : <Cheetah frame={f} x={x} y={y} w={w} reveal={interpolate(f, [F.cheetah - cut, F.cheetah - cut + 12], [0, 1], clamp)} />;
  return (
    <AbsoluteFill style={{ background: "#E2B677" }}>
      {svg(
        <>
          <rect x={0} y={0} width={W} height={H} fill="#E2B677" />
          {Array.from({ length: 16 }).map((_, r) =>
            Array.from({ length: 7 }).map((_, c) => <rect key={`${r}-${c}`} x={c * 170 - (r % 2) * 85} y={r * 120} width={170} height={120} fill="none" stroke="#c8965a" strokeWidth={4} />),
          )}
          <rect x={0} y={1580} width={W} height={H - 1580} fill="#EBCB92" />
          <Door x={x} y={y} w={w} h={1060} n={n} open={open} glow={n === 1 ? "#3a1005" : undefined} inside={inside} highlight={1} />
          {n === 3 && <Calendar frame={f} at={F.paanch - cut} x={540} y={1400} />}
          {n === 1 && open > 0.5 && <ellipse cx={540} cy={1580} rx={420} ry={60} fill="#FF7A00" opacity={0.25} />}
        </>,
      )}
    </AbsoluteFill>
  );
};

/* 7 Bheem sweats, clock ticks */
const SweatScene: React.FC = () => {
  const f = useCurrentFrame();
  const o = CUTS.sweat;
  const look = Math.sin(f / 6) * 0.9;
  const pose = P({ armL: 10, armR: 10, lookX: look, lookY: -0.2, brow: 14, head: Math.sin(f / 9) * 4, lean: Math.sin(f / 11) * 2 });
  return (
    <Fort frame={f} dim={0.25}>
      <Person kind="bheem" x={540} y={2030} scale={1.75} pose={pose} face={{ mouth: "worried", eyes: "wide" }} seed={8} />
      {svg(
        <>
          <Rope x={540} y={2030} s={1.75} frame={f} />
          <Sweat frame={f} x={540} y={1180} on />
          {f >= F.tikTik - o &&
            ["TIK", "TIK"].map((t, i) => {
              const d = f - (F.tikTik - o) - i * 7;
              if (d < 0) return null;
              return (
                <text key={i} x={240 + i * 600} y={900} textAnchor="middle" fontFamily={FONT_FAMILY} fontWeight={800} fontSize={86} fill="#fff" stroke={OUT} strokeWidth={10} paintOrder="stroke" transform={`rotate(${i ? 8 : -8},${240 + i * 600},900)`} opacity={Math.max(0, 1 - d / 40)}>
                  {t}
                </text>
              );
            })}
        </>,
      )}
    </Fort>
  );
};

/* 8 choose: Bheem in front of the 3 doors, each lights up on "ek, do, teen" */
const ChooseScene: React.FC = () => {
  const f = useCurrentFrame();
  const o = CUTS.choose;
  const lit = [F.ek, F.do, F.teen3].map((at) => (f >= at - o ? 1 : 0));
  const focus = lit.lastIndexOf(1);
  const pose = P({ lookX: focus === 0 ? -1 : focus === 1 ? 0 : focus === 2 ? 1 : Math.sin(f / 8), lookY: -0.6, brow: 10, head: focus === 0 ? -8 : focus === 2 ? 8 : 0 });
  return (
    <Fort frame={f} doors={lit.map((l) => ({ highlight: l }))}>
      <Person kind="bheem" x={540} y={1870} scale={1.1} pose={pose} face={{ mouth: "o", eyes: "open" }} seed={8} />
      {svg(
        <>
          <Rope x={540} y={1870} s={1.1} frame={f} />
          <Sweat frame={f} x={540} y={1400} on />
        </>,
      )}
    </Fort>
  );
};

/* 9 comment card */
const CommentScene: React.FC = () => {
  const f = useCurrentFrame();
  const card = spring({ frame: f, fps: 30, config: { damping: 10 } });
  return (
    <Fort frame={f} dim={0.3}>
      <Person kind="bheem" x={300} y={1870} scale={1.05} pose={P({ lookX: 0.8, lookY: -0.8, head: -6 })} face={{ mouth: "grin", eyes: "open" }} seed={8} />
      {svg(
        <>
          <Rope x={300} y={1870} s={1.05} frame={f} />
          <g transform={`translate(560,980) scale(${card})`}>
            <path d="M -380 -170 H 380 V 120 H -150 L -230 200 V 120 H -380 Z" fill="#fff" stroke={OUT} strokeWidth={10} strokeLinejoin="round" />
            {["1", "2", "3"].map((t, i) => (
              <g key={t} transform={`translate(${-200 + i * 200},-25)`}>
                <circle r={70} fill={["#E67E22", "#34495E", "#27AE60"][i]} stroke={OUT} strokeWidth={8} />
                <text y={28} textAnchor="middle" fontFamily={FONT_FAMILY} fontWeight={800} fontSize={84} fill="#fff" stroke={OUT} strokeWidth={8} paintOrder="stroke">
                  {t}
                </text>
              </g>
            ))}
          </g>
        </>,
      )}
    </Fort>
  );
};

/* 10 answer next reel: all doors slam shut, padlock drops on the middle */
const AnswerScene: React.FC = () => {
  const f = useCurrentFrame();
  const lockT = f - (F.nextReel - CUTS.answer);
  const lockY = lockT < 0 ? -900 : lockT < 9 ? -900 * (1 - (lockT / 9) ** 2) : lockT < 15 ? -40 * Math.sin((Math.PI * (lockT - 9)) / 6) : 0;
  return (
    <Fort frame={f} dim={0.45}>
      {svg(
        <g transform={`translate(540,${1020 + lockY})`}>
          <path d="M -70 -10 V -80 A 70 70 0 0 1 70 -80 V -10" fill="none" stroke={OUT} strokeWidth={40} />
          <path d="M -70 -10 V -80 A 70 70 0 0 1 70 -80 V -10" fill="none" stroke="#bbb" strokeWidth={20} />
          <rect x={-110} y={-20} width={220} height={180} rx={24} fill="#F1C40F" stroke={OUT} strokeWidth={10} />
          <text y={110} textAnchor="middle" fontFamily={FONT_FAMILY} fontWeight={800} fontSize={110} fill={OUT}>
            ?
          </text>
        </g>,
      )}
      <Dust at={F.nextReel - CUTS.answer + 9} x={540} y={1180} color="#f3dcae" />
    </Fort>
  );
};

/* 11 follow: Bheem shrugs, Mangal Singh grins behind */
const FollowScene: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Fort frame={f}>
      <Person kind="daku" x={820} y={1820} scale={1.0} pose={P({ armL: 60, bendL: 20, lookX: -0.8, head: Math.sin(f / 8) * 4 })} face={{ mouth: "grin", eyes: "open", itemL: "rifle" }} seed={7} flip />
      <Person kind="bheem" x={320} y={1840} scale={1.05} pose={P({ lookX: 0.4, head: -4, brow: 8 })} face={{ mouth: "worried", eyes: "open" }} seed={8} />
      {svg(<Rope x={320} y={1840} s={1.05} frame={f} />)}
    </Fort>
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
  const cx = interpolate(local, [0, tap - 4, tap, tap + 14, tap + 30], [980, 620, 610, 650, 1100], { extrapolateRight: "clamp" });
  const cy = interpolate(local, [0, tap - 4, tap, tap + 14, tap + 30], [1500, 960, 950, 980, 1500], { extrapolateRight: "clamp" });
  return (
    <>
      <div style={{ position: "absolute", left: 540, top: 940, transform: `translate(-50%,-50%) scale(${btn * (pressed ? 0.88 : 1)}, ${btn * (pressed ? 0.82 : 1)})` }}>
        <div style={{ background: done ? "#27AE60" : "#E74C3C", border: `9px solid ${OUT}`, borderRadius: 80, padding: "20px 60px 26px", boxShadow: `0 ${pressed ? 4 : 14}px 0 ${OUT}` }}>
          <Outlined size={84} color="#fff" stroke={0} style={{ textShadow: "none" }}>
            {done ? "FOLLOWING" : "FOLLOW"}
          </Outlined>
        </div>
      </div>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        <g transform={`translate(${cx},${cy}) scale(${pressed ? 0.9 : 1}) rotate(-15)`}>
          <path
            d="M 0 0 C -6 -4 -14 2 -12 10 L -4 60 C -18 52 -34 56 -30 70 L 4 110 C 14 122 28 126 44 126 H 70 C 92 126 104 110 104 90 V 52 C 104 42 92 38 86 46 C 86 34 72 30 66 40 C 64 28 50 26 46 36 L 40 6 C 38 -6 22 -8 20 4 L 26 50 Z"
            fill="#fff"
            stroke={OUT}
            strokeWidth={7}
          />
        </g>
      </svg>
    </>
  );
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
  return (acc / 9) * interpolate(f, [DURATION - 30, DURATION - 1], [1, 0], clamp);
};

const Sounds: React.FC = () => (
  <>
    <Audio src={staticFile("darwaze/voice.wav")} volume={1} />
    <Audio src={staticFile("music/loop.wav")} loop volume={musicVolume} />
    {/* the clock ticks every second while it runs (louder in the last 10 s) */}
    {Array.from({ length: 30 }).map((_, i) => (
      <SFX key={`t${i}`} at={CLOCK_FROM + i * 30} name="tick" v={i >= 20 ? 0.16 : 0.08} />
    ))}
    <SFX at={0} name="slam" v={0.25} />
    <SFX at={0} name="whoosh" v={0.2} />
    {CUT_LIST.slice(1).map((c) => (
      <SFX key={`w${c}`} at={c - 3} name="whoosh" v={0.18} />
    ))}
    {[F.maut, F.maut + 6, F.maut + 12].map((f) => (
      <SFX key={`m${f}`} at={f} name="thud" v={0.22} />
    ))}
    <SFX at={F.tees} name="pop" v={0.22} />
    <SFX at={F.pakad} name="slam" v={0.25} />
    <SFX at={F.hansa} name="pop" v={0.2} />
    <SFX at={F.azaad} name="ding" v={0.15} />
    <SFX at={F.khatam} name="buzzer" v={0.14} />
    <SFX at={F.pehle} name="click" v={0.2} />
    <SFX at={F.tel} name="splash" v={0.16} />
    <SFX at={F.doosre} name="click" v={0.2} />
    <SFX at={F.bandook} name="slam" v={0.2} />
    <SFX at={F.teesre} name="click" v={0.2} />
    <SFX at={F.cheetah} name="thud" v={0.2} />
    <SFX at={F.paanch} name="pop" v={0.25} />
    {[0, 5, 10, 15, 20].map((d) => (
      <SFX key={`c${d}`} at={F.paanch + d} name="tick" v={0.12} />
    ))}
    <SFX at={F.paseena} name="pop" v={0.2} />
    {[F.ek, F.do, F.teen3].map((f) => (
      <SFX key={`d${f}`} at={f} name="pop" v={0.28} />
    ))}
    <SFX at={F.comment} name="pop" v={0.25} />
    <SFX at={F.answer} name="slam" v={0.28} />
    <SFX at={F.nextReel + 9} name="thud" v={0.3} />
    <SFX at={F.follow} name="click" v={0.3} />
    <SFX at={F.follow + 2} name="sparkle" v={0.15} />
    <SFX at={F.follow + 4} name="ding" v={0.15} />
  </>
);

/* ---------------- main ---------------- */

export const TeenDarwaze: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    <Shot cut={CUTS.hook} zoom={[1.0, 1.08]} shakes={[F.maut, F.maut + 6, F.maut + 12]}>
      <HookScene />
    </Shot>
    <Shot cut={CUTS.caught} zoom={[1.05, 1.12]} originY={1500} shakes={[F.pakad - CUTS.caught]}>
      <CaughtScene />
    </Shot>
    <Shot cut={CUTS.laugh} zoom={[1.0, 1.06]} originY={1100} shakes={[F.khatam - CUTS.laugh]}>
      <LaughScene />
    </Shot>
    <Shot cut={CUTS.door1} zoom={[1.0, 1.08]} originY={1100} shakes={[F.tel - CUTS.door1]}>
      <DoorScene n={1} cut={CUTS.door1} openAt={F.tel} />
    </Shot>
    <Shot cut={CUTS.door2} zoom={[1.0, 1.08]} originY={1100} shakes={[F.bandook - CUTS.door2]}>
      <DoorScene n={2} cut={CUTS.door2} openAt={F.bandook} />
    </Shot>
    <Shot cut={CUTS.door3} zoom={[1.0, 1.12]} originY={1100}>
      <DoorScene n={3} cut={CUTS.door3} openAt={F.cheetah} />
    </Shot>
    <Shot cut={CUTS.sweat} zoom={[1.0, 1.1]} originY={1000}>
      <SweatScene />
    </Shot>
    <Shot cut={CUTS.choose} zoom={[1.0, 1.04]}>
      <ChooseScene />
    </Shot>
    <Shot cut={CUTS.comment}>
      <CommentScene />
    </Shot>
    <Shot cut={CUTS.answer} zoom={[1.1, 1.0]} shakes={[0, F.nextReel - CUTS.answer + 9]}>
      <AnswerScene />
    </Shot>
    <Shot cut={CUTS.follow}>
      <FollowScene />
    </Shot>
    <SoftLight />
    <Vignette />
    <Grain />
    <Countdown />

    {/* HOOK */}
    <Chip at={-12} until={CUTS.caught - 1} x={540} y={430} text="3 DARWAZE = 3 MAUT" bg="#E74C3C" color="#fff" size={70} />
    <Chip at={F.tees} until={CUTS.caught - 1} x={540} y={570} text="SIRF 30 SECOND!" bg="#FFE44D" size={66} rotate={2} slam />
    {/* BODY */}
    <Chip at={F.daku} until={CUTS.laugh - 1} x={540} y={430} text="DAKU MANGAL SINGH" bg="#2E2A3A" color="#fff" size={66} />
    <Chip at={F.pakad} until={CUTS.laugh - 1} x={540} y={570} text="BHEEM PAKDA GAYA!" bg="#F5C518" size={62} rotate={2} />
    <Chip at={F.sahi} until={F.galat - 1} x={540} y={430} text="SAHI = AZAAD" bg="#27AE60" color="#fff" size={78} />
    <Chip at={F.galat} until={CUTS.door1 - 1} x={540} y={430} text="GALAT = KHATAM" bg="#E74C3C" color="#fff" size={78} rotate={-3} slam />
    <Chip at={F.tel} until={CUTS.door2 - 1} x={540} y={430} text="1: KHAULTA TEL" bg="#E67E22" color="#fff" size={78} />
    <Chip at={F.bandook} until={CUTS.door3 - 1} x={540} y={430} text="2: 100 BANDOOK" bg="#34495E" color="#fff" size={78} />
    <Chip at={F.cheetah} until={CUTS.sweat - 1} x={540} y={430} text="3: BHOOKHA CHEETAH" bg="#27AE60" color="#fff" size={68} />
    <Chip at={F.paanch} until={CUTS.sweat - 1} x={540} y={570} text="5 SAAL SE!" bg="#FFE44D" size={78} rotate={3} slam />
    {/* RE-HOOK */}
    <Chip at={F.paseena} until={CUTS.choose - 1} x={540} y={430} text="PASEENA! TIK TIK" bg="#E74C3C" color="#fff" size={70} />
    {/* FINAL BODY */}
    <Chip at={F.kaunsa} until={CUTS.comment - 1} x={540} y={430} text="KAUNSA DARWAZA?" bg="#FFE44D" size={74} rotate={-2} slam />
    {/* CLIFFHANGER */}
    <Chip at={F.apnaJawab} until={CUTS.answer - 1} x={540} y={430} text="COMMENT: 1, 2 YA 3" bg="#FFE44D" size={70} />
    <Chip at={F.answer} until={CUTS.follow - 1} x={540} y={430} text="ANSWER NEXT REEL" bg="#E74C3C" color="#fff" size={74} rotate={-4} slam />
    <Chip at={CUTS.follow} until={DURATION + 10} x={540} y={430} text="ROZ NAYI PAHELI!" bg="#FFE44D" size={72} />
    <Chip at={F.handle} until={DURATION + 10} x={540} y={580} text={HANDLE} bg="#fff" size={60} rotate={2} />
    <FollowButton />
    <Sounds />
  </AbsoluteFill>
);
