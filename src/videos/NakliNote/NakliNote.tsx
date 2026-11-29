import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, spring, staticFile, useCurrentFrame } from "remotion";
import { Chip, Grain, OUT, Outlined, SoftLight, Vignette } from "../../components/fx";
import { FONT_FAMILY } from "../../fonts";
import { Dust, QMarks, Sparkles, Steam } from "../ChaiPaheli/ChaiPaheli";
import { handPos, Person, usePose } from "../ChaiPaheli/Person";
import { Camera, Platform } from "../ChaiPaheli/worlds";
import { CUTS, DURATION, F, SPEECH } from "./timing";

const HANDLE = "@MYSTERY_TOONS_";
const CUT_LIST = Object.values(CUTS).sort((a, b) => a - b);
const nextCut = (c: number) => CUT_LIST.find((x) => x > c) ?? DURATION;
const clamp = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };

/* ---------------- props ---------------- */

const Note: React.FC<{ x: number; y: number; s?: number; rot?: number; wings?: boolean; frame?: number; fake?: number }> = ({ x, y, s = 1, rot = 0, wings, frame = 0, fake = 0 }) => {
  const flap = Math.sin(frame / 2) * 30;
  return (
    <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
      {wings && (
        <>
          <path d={`M -30 -30 C -90 ${-90 - flap} -150 ${-40 - flap} -70 -10 Z`} fill="#fff" stroke={OUT} strokeWidth={5} />
          <path d={`M 30 -30 C 90 ${-90 - flap} 150 ${-40 - flap} 70 -10 Z`} fill="#fff" stroke={OUT} strokeWidth={5} />
        </>
      )}
      <rect x={-110} y={-55} width={220} height={110} rx={10} fill="#F4B740" stroke={OUT} strokeWidth={7} />
      <rect x={-96} y={-42} width={192} height={84} rx={6} fill="none" stroke="#C98A1A" strokeWidth={4} />
      <circle cx={-52} cy={0} r={28} fill="#E59A1F" stroke="#C98A1A" strokeWidth={3} />
      <text x={38} y={16} textAnchor="middle" fontFamily={FONT_FAMILY} fontWeight={800} fontSize={52} fill={OUT}>
        200
      </text>
      {fake > 0 && (
        <g opacity={fake} transform={`rotate(-14) scale(${1 + (1 - fake) * 1.5})`}>
          <rect x={-120} y={-36} width={240} height={72} rx={12} fill="rgba(255,250,240,0.92)" stroke="#E0281E" strokeWidth={9} />
          <text x={0} y={22} textAnchor="middle" fontFamily={FONT_FAMILY} fontWeight={800} fontSize={58} fill="#E0281E">
            NAKLI
          </text>
        </g>
      )}
    </g>
  );
};

const RainCloud: React.FC<{ x: number; y: number; frame: number; on: number }> = ({ x, y, frame, on }) => {
  if (on <= 0) return null;
  return (
    <g transform={`translate(${x},${y + Math.sin(frame / 8) * 6}) scale(${on * 1.5})`}>
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const dx = -70 + i * 28;
        const dy = ((frame * 9 + i * 23) % 140) + 40;
        return <line key={i} x1={dx} y1={dy} x2={dx - 6} y2={dy + 22} stroke="#5DADE2" strokeWidth={6} strokeLinecap="round" opacity={0.85} />;
      })}
      <path d="M -110 20 C -140 -10 -100 -60 -60 -40 C -50 -90 30 -100 50 -50 C 90 -70 140 -30 110 20 Z" fill="#7f8c8d" stroke={OUT} strokeWidth={7} />
    </g>
  );
};

const Moth: React.FC<{ frame: number; at: number; x: number; y: number }> = ({ frame, at, x, y }) => {
  const d = frame - at;
  if (d < 0 || d > 60) return null;
  const mx = x + d * 6 + Math.sin(d / 2) * 30;
  const my = y - d * 9 + Math.cos(d / 3) * 20;
  const flap = Math.sin(d * 1.6) * 0.6 + 0.4;
  return (
    <g transform={`translate(${mx},${my})`}>
      <ellipse cx={-20} cy={0} rx={24} ry={16 * flap} fill="#b9b2a5" stroke={OUT} strokeWidth={4} />
      <ellipse cx={20} cy={0} rx={24} ry={16 * flap} fill="#b9b2a5" stroke={OUT} strokeWidth={4} />
      <ellipse cx={0} cy={2} rx={8} ry={16} fill="#6b6257" stroke={OUT} strokeWidth={4} />
    </g>
  );
};

const PaanStall: React.FC = () => (
  <g>
    <rect x={720} y={1040} width={340} height={260} rx={14} fill="#6E8B3D" stroke={OUT} strokeWidth={8} />
    <rect x={710} y={900} width={360} height={100} rx={14} fill="#27AE60" stroke={OUT} strokeWidth={8} />
    <text x={890} y={972} textAnchor="middle" fontFamily={FONT_FAMILY} fontWeight={800} fontSize={66} fill="#FFE44D" stroke={OUT} strokeWidth={8} paintOrder="stroke">
      PAAN
    </text>
    {[0, 1, 2, 3].map((i) => (
      <path key={i} d={`M ${760 + i * 72} 1040 q 26 -40 52 0 q -26 26 -52 0 Z`} fill="#3E8E41" stroke={OUT} strokeWidth={5} />
    ))}
  </g>
);

/* ---------------- shots ---------------- */

const Shot: React.FC<{ cut: number; zoom?: [number, number]; pan?: [number, number]; dim?: number; red?: number; evening?: boolean; shakes?: number[]; children: React.ReactNode; over?: React.ReactNode }> = ({
  cut,
  zoom = [1, 1.06],
  pan = [0, 0],
  dim = 0,
  red = 0,
  evening,
  shakes = [],
  children,
  over,
}) => (
  <Sequence from={cut} durationInFrames={nextCut(cut) - cut}>
    <Camera len={nextCut(cut) - cut} from={{ s: zoom[0], x: pan[0], y: 0 }} to={{ s: zoom[1], x: pan[1], y: -10 }} shakes={shakes} originY={1650}>
      <Platform trainSpeed={0} trainStart={2800} dim={dim} red={red}>
        {children}
      </Platform>
      {evening && <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(90,30,120,0.55), rgba(255,110,40,0.25))", mixBlendMode: "multiply" }} />}
      {over}
    </Camera>
  </Sequence>
);

const svg = (children: React.ReactNode) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none", overflow: "visible" }}>
    {children}
  </svg>
);

/* 1 HOOK: Gopal holds the 200 note up to the light; NAKLI? stamp; rain cloud on "kharab" */
const HookScene: React.FC = () => {
  const f = useCurrentFrame();
  const { pose, face } = usePose([
    { f: -20, pose: { armR: 160, bendR: 10, armL: 30, bendL: 40, head: -10, lookX: 0.6, lookY: -0.8 }, face: { mouth: "flat", eyes: "open", itemR: "note" } },
    { f: F.nakli + 6, pose: { brow: 14, jump: 20 }, face: { mouth: "o", eyes: "wide" } },
    { f: F.nakli + 14, pose: { jump: 0 } },
    { f: F.kharab, pose: { armL: 150, bendL: 130, armR: 60, bendR: 20, head: 6, lookY: 0.4, lookX: 0, brow: 0 }, face: { mouth: "worried", eyes: "open", itemR: "note" } },
  ]);
  const stamp = spring({ frame: f - F.nakli - 4, fps: 30, config: { damping: 7, stiffness: 260 } });
  const hand = handPos("oldGopal", pose, 1, 540, 1830, 1.2);
  return (
    <>
      <Person kind="oldGopal" x={540} y={1830} scale={1.2} pose={pose} face={face} seed={1} />
      {svg(
        <>
          <circle cx={hand.x} cy={hand.y - 20} r={110 + Math.sin(f / 4) * 8} fill="#FFF6C8" opacity={0.25} />
          {f >= F.nakli + 4 && f < F.kharab && (
            <g transform={`translate(${hand.x - 20},${hand.y - 170}) scale(${3.4 - 1.9 * stamp}) rotate(-12)`} opacity={Math.min(1, stamp * 2)}>
              <circle r={92} fill="none" stroke="#E0281E" strokeWidth={10} />
              <text y={20} textAnchor="middle" fontFamily={FONT_FAMILY} fontWeight={800} fontSize={58} fill="#E0281E">
                NAKLI?
              </text>
            </g>
          )}
          <RainCloud x={540} y={820} frame={f} on={interpolate(f, [F.kharab, F.kharab + 8], [0, 1], clamp)} />
        </>,
      )}
    </>
  );
};

/* 2 the stranger tiptoes in, gets chai + samosa */
const StrangerScene: React.FC = () => {
  const f = useCurrentFrame();
  const o = CUTS.stranger;
  const enter = interpolate(f, [F.ajnabi - o - 8, F.ajnabi - o + 18], [1250, 700], clamp);
  const g = usePose([
    { f: -5, pose: { armL: 20, armR: 40, bendR: 40, lookX: 0.8 }, face: { mouth: "smile", eyes: "open" } },
    { f: F.ajnabi - o, pose: { lookX: 1, brow: 8 }, face: { mouth: "o", eyes: "open" } },
    { f: F.chai - o, pose: { armR: 90, bendR: 10, lookX: 1, brow: 0 }, face: { mouth: "grin", itemR: "glass" } },
    { f: F.samosa - o, pose: { armL: 85, bendL: 10 }, face: { itemL: "samosa" } },
    { f: F.samosa - o + 12, pose: { armR: 30, armL: 20, bendR: 40 }, face: { itemR: null, itemL: null } },
  ]);
  const s = usePose([
    { f: -5, pose: { armL: 15, armR: 15, lookX: -0.8, lean: -6 }, face: { mouth: "flat", eyes: "open" } },
    { f: F.ajnabi - o + 18, pose: { lean: 0 } },
    { f: F.chai - o + 6, pose: { armL: 70, bendL: 30 }, face: { itemL: "glass" } },
    { f: F.samosa - o + 8, pose: { armR: 70, bendR: 30 }, face: { itemR: "samosa", mouth: "grin" } },
  ]);
  const tiptoe = f < F.ajnabi - o + 18 ? Math.abs(Math.sin(f / 3)) * 18 : 0;
  const shifty = Math.sin(f / 6);
  return (
    <>
      <Person kind="oldGopal" x={330} y={1830} scale={1.0} pose={g.pose} face={g.face} seed={1} />
      <Person kind="stranger" x={enter} y={1830} scale={1.0} pose={{ ...s.pose, jump: tiptoe, lookX: f < F.chai - o ? shifty : s.pose.lookX }} face={s.face} seed={4} flip />
      <Steam x={120} y={990} />
    </>
  );
};

/* 3 close-up: the 200 note changes hands */
const NoteScene: React.FC = () => {
  const f = useCurrentFrame();
  const o = CUTS.note;
  const slide = interpolate(f, [0, F.thama - o + 4], [1300, 540], clamp);
  const s = spring({ frame: f - (F.doSau - o), fps: 30, config: { damping: 9 } });
  return (
    <>
      <Person kind="oldGopal" x={250} y={1830} scale={1.0} pose={{ armL: 20, armR: 70, bendL: 10, bendR: 30, lean: 0, head: 6, jump: 0, squash: 1, lookX: 0.8, lookY: 0, brow: 8 }} face={{ mouth: "o", eyes: "wide" }} seed={1} />
      {svg(<Note x={slide - 80} y={1000} s={1.3 + 0.2 * s} rot={-6 + Math.sin(f / 8) * 3} />)}
    </>
  );
};

/* 4 the empty galla: a moth flies out */
const GallaScene: React.FC = () => {
  const f = useCurrentFrame();
  const o = CUTS.galla;
  const open = interpolate(f, [4, 14], [0, 1], clamp);
  const g = usePose([
    { f: -5, pose: { armL: 60, bendL: 30, armR: 60, bendR: 30, lookY: 0.8, head: 10 }, face: { mouth: "flat", eyes: "open" } },
    { f: F.chhuttaNahi - o, pose: { armL: 150, bendL: 140, armR: 150, bendR: 140, jump: 30, brow: 16, lookY: -0.6, head: 0 }, face: { mouth: "o", eyes: "wide" } },
    { f: F.chhuttaNahi - o + 8, pose: { jump: 0 } },
  ]);
  return (
    <>
      <Person kind="oldGopal" x={540} y={1830} scale={1.15} pose={g.pose} face={g.face} seed={1} />
      {svg(
        <g>
          <rect x={300} y={1450 + 60 * open} width={480} height={170} rx={12} fill="#8B4513" stroke={OUT} strokeWidth={8} />
          <rect x={330} y={1470 + 60 * open} width={420} height={110} rx={8} fill="#3b2412" />
          <circle cx={540} cy={1620 + 60 * open} r={14} fill="#D4A017" stroke={OUT} strokeWidth={5} />
          <Moth frame={f} at={F.chhuttaNahi - o - 4} x={520} y={1500} />
        </g>,
      )}
    </>
  );
};

/* 5 Pappu paan-wala gives change */
const PappuScene: React.FC = () => {
  const f = useCurrentFrame();
  const o = CUTS.pappu;
  const g = usePose([{ f: -5, pose: { armR: 80, bendR: 20, lookX: 1, head: 4 }, face: { mouth: "smile", eyes: "open", itemR: "note" } }, { f: F.chhutta - o + 6, pose: { armR: 30, bendR: 50 }, face: { mouth: "grin", itemR: null } }]);
  const p = usePose([
    { f: -5, pose: { armL: 20, armR: 20, lookX: -0.8 }, face: { mouth: "grin", eyes: "open" } },
    { f: F.chhutta - o, pose: { armL: 85, bendL: 10, lookX: -1 }, face: { itemL: "note", eyes: "happy" } },
  ]);
  const chew = Math.sin(f / 3) * 4;
  return (
    <>
      {svg(<PaanStall />)}
      <Person kind="pappu" x={820} y={1700} scale={0.95} pose={{ ...p.pose, head: p.pose.head + chew * 0.4 }} face={p.face} seed={6} flip />
      <Person kind="oldGopal" x={380} y={1830} scale={1.0} pose={g.pose} face={g.face} seed={1} />
      <Sparkles at={F.chhutta - o + 4} x={620} y={1250} n={8} />
    </>
  );
};

/* 6 change goes back to the stranger: 120 flies away on wings */
const WapasScene: React.FC = () => {
  const f = useCurrentFrame();
  const o = CUTS.wapas;
  const fly = F.ekSauBees - o;
  const g = usePose([
    { f: -5, pose: { armR: 95, bendR: 10, lookX: 1 }, face: { mouth: "smile", eyes: "open" } },
    { f: fly + 20, pose: { armR: 20, armL: 20, head: 6, brow: 6 }, face: { mouth: "worried" } },
  ]);
  const walk = interpolate(f, [fly + 20, fly + 60], [700, 1250], clamp);
  return (
    <>
      <Person kind="oldGopal" x={300} y={1830} scale={1.0} pose={g.pose} face={g.face} seed={1} />
      <Person kind="stranger" x={walk} y={1830} scale={1.0} pose={{ armL: 60, armR: 70, bendL: 30, bendR: 30, lean: 0, head: -6, jump: f > fly + 20 ? Math.abs(Math.sin(f / 3)) * 10 : 0, squash: 1, lookX: -1, lookY: 0, brow: 0 }} face={{ mouth: "grin", eyes: "open", itemL: "glass", itemR: "samosa" }} seed={4} flip />
      {svg(
        <>
          {[0, 1, 2].map((i) => {
            const d = f - fly - i * 4;
            if (d < 0) return null;
            const x = interpolate(d, [0, 26], [430, 680 + i * 30], clamp);
            const y = interpolate(d, [0, 13, 26], [1300, 1050 - i * 40, 1250], clamp);
            return d < 30 ? <Note key={i} x={x} y={y} s={0.55} rot={Math.sin(d / 3) * 15} wings frame={f} /> : null;
          })}
        </>,
      )}
    </>
  );
};

/* 7 RE-HOOK: evening, Pappu runs in: NOTE NAKLI HAI! */
const ShaamScene: React.FC = () => {
  const f = useCurrentFrame();
  const o = CUTS.shaam;
  const run = interpolate(f, [F.pappu2 - o - 4, F.pappu2 - o + 22], [1300, 690], clamp);
  const stampAt = F.nakliHai - o;
  const fake = spring({ frame: f - stampAt, fps: 30, config: { damping: 8, stiffness: 260 } });
  const g = usePose([
    { f: -5, pose: { armL: 20, armR: 30, lookX: 1 }, face: { mouth: "smile", eyes: "open" } },
    { f: F.chachaYeh - o, pose: { lookX: 1, brow: 10 }, face: { mouth: "o" } },
    { f: stampAt, pose: { armL: 150, armR: 150, bendL: 120, bendR: 120, jump: 60, squash: 1.1, brow: 18 }, face: { mouth: "open", eyes: "wide" } },
    { f: stampAt + 9, pose: { jump: 0, squash: 0.9 } },
    { f: stampAt + 15, pose: { squash: 1 } },
  ]);
  const p = usePose([
    { f: -5, pose: { armL: 60, armR: 60, lean: -10, lookX: -1 }, face: { mouth: "open", eyes: "wide" } },
    { f: F.pappu2 - o + 22, pose: { lean: 0, armL: 120, bendL: 20 }, face: { itemL: "note", mouth: "open" } },
  ]);
  return (
    <>
      <Person kind="oldGopal" x={330} y={1830} scale={1.0} pose={g.pose} face={g.face} seed={1} />
      <Person kind="pappu" x={run} y={1830} scale={0.95} pose={{ ...p.pose, jump: f < F.pappu2 - o + 22 ? Math.abs(Math.sin(f / 2.5)) * 30 : 0 }} face={p.face} seed={6} flip />
      <Dust at={F.pappu2 - o + 22} x={700} y={1825} />
      {f >= stampAt - 2 && svg(<Note x={560} y={980} s={1.5} rot={-4} fake={fake} />)}
    </>
  );
};

/* 8 Gopal pays Pappu 200 real: cries under the rain cloud */
const PappuKoScene: React.FC = () => {
  const f = useCurrentFrame();
  const o = CUTS.pappuKo;
  const give = F.doSauAsli - o;
  const g = usePose([
    { f: -5, pose: { armR: 90, bendR: 10, lookX: 1, head: 8, brow: 8 }, face: { mouth: "worried", eyes: "open", itemR: "note" } },
    { f: give + 6, pose: { armR: 20, head: 12 }, face: { eyes: "closed", itemR: null } },
  ]);
  const nx = interpolate(f, [give, give + 14], [440, 640], clamp);
  return (
    <>
      <Person kind="oldGopal" x={300} y={1830} scale={1.0} pose={g.pose} face={g.face} seed={1} />
      <Person kind="pappu" x={700} y={1830} scale={0.95} pose={{ armL: f > give + 14 ? 100 : 30, armR: 20, bendL: 20, bendR: 10, lean: 0, head: 0, jump: 0, squash: 1, lookX: -1, lookY: 0, brow: 0 }} face={{ mouth: "grin", eyes: f > give + 14 ? "happy" : "open", itemL: f > give + 14 ? "note" : null }} seed={6} flip />
      {svg(
        <>
          {f >= give && f < give + 15 && <Note x={nx} y={1250} s={0.55} rot={Math.sin(f) * 8} />}
          <RainCloud x={300} y={1080} frame={f} on={interpolate(f, [give + 6, give + 14], [0, 1], clamp)} />
          {f > give + 6 &&
            [0, 1].map((i) => <path key={i} d={`M ${270 + i * 60} ${1440} q -6 ${30 + ((f + i * 7) % 20)} 0 ${40 + ((f + i * 7) % 20)}`} stroke="#5DADE2" strokeWidth={10} fill="none" strokeLinecap="round" />)}
        </>,
      )}
    </>
  );
};

/* 9 FINAL BODY: tiles */
const OPTS = [
  { l: "A", v: "120", c: "#3498DB", at: F.optA },
  { l: "B", v: "200", c: "#9B59B6", at: F.optB },
  { l: "C", v: "320", c: "#E67E22", at: F.optC },
  { l: "D", v: "400", c: "#16A085", at: F.optD },
];

const TilesScene: React.FC = () => {
  const o = CUTS.tiles;
  const look = [[-0.8, -1], [0.8, -1], [-0.8, -0.4], [0.8, -0.4]];
  const { pose, face } = usePose([
    { f: -5, pose: { armR: 25, bendR: 140, armL: 15, lookY: -1 }, face: { mouth: "flat", eyes: "open" } },
    ...OPTS.map((op, i) => ({ f: op.at - o, pose: { lookX: look[i][0], lookY: look[i][1], head: look[i][0] * -8 } })),
  ]);
  return (
    <>
      <Person kind="oldGopal" x={540} y={1800} scale={0.95} pose={pose} face={face} seed={1} />
      <QMarks at={F.nuksaan - o} x={540} y={1180} />
    </>
  );
};

const Tiles: React.FC = () => {
  const f = useCurrentFrame();
  if (f < CUTS.tiles || f >= CUTS.comment) return null;
  const focus = OPTS.reduce((acc, op, i) => (f >= op.at ? i : acc), -1);
  return (
    <>
      {OPTS.map((op, i) => {
        if (f < op.at) return null;
        const s = spring({ frame: f - op.at, fps: 30, config: { damping: 9, stiffness: 210 } });
        const x = i % 2 === 0 ? 300 : 740;
        const y = i < 2 ? 700 : 920;
        return (
          <div
            key={op.l}
            style={{
              position: "absolute",
              left: x - 200,
              top: y - 95 + Math.sin(f / 10 + i) * 5,
              width: 400,
              height: 190,
              background: "#fff8e7",
              border: `8px solid ${OUT}`,
              borderRadius: 30,
              boxShadow: `0 12px 0 ${OUT}${focus === i ? ", 0 0 40px #FFE44D" : ""}`,
              display: "flex",
              alignItems: "center",
              gap: 22,
              padding: "0 24px",
              transform: `scale(${s * (focus === i ? 1.05 : 1)})`,
            }}
          >
            <div style={{ width: 116, height: 116, borderRadius: "50%", background: op.c, border: `7px solid ${OUT}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Outlined size={72} color="#fff" stroke={10}>
                {op.l}
              </Outlined>
            </div>
            <span style={{ fontFamily: FONT_FAMILY, fontWeight: 800, fontSize: 96, color: OUT }}>{op.v}</span>
          </div>
        );
      })}
    </>
  );
};

/* 10 comment card, 11 answer locked, 12 follow */
const CommentScene: React.FC = () => {
  const f = useCurrentFrame();
  const { pose, face } = usePose([{ f: -5, pose: { armL: 150, bendL: 20, lookY: -1, head: -5 }, face: { mouth: "grin", eyes: "open" } }, { f: F.comment - CUTS.comment, pose: { armL: 165, bendL: 0, jump: 25 }, face: { mouth: "open", eyes: "happy" } }, { f: F.comment - CUTS.comment + 8, pose: { jump: 0 } }]);
  const card = spring({ frame: f, fps: 30, config: { damping: 10 } });
  return (
    <>
      <Person kind="oldGopal" x={330} y={1800} scale={1.05} pose={pose} face={face} seed={1} />
      {svg(
        <g transform={`translate(540,800) scale(${card})`}>
          <path d="M -380 -170 H 380 V 120 H -150 L -230 200 V 120 H -380 Z" fill="#fff" stroke={OUT} strokeWidth={10} strokeLinejoin="round" />
          {OPTS.map((op, i) => (
            <g key={op.l} transform={`translate(${-255 + i * 170},-25)`}>
              <circle r={62} fill={op.c} stroke={OUT} strokeWidth={8} />
              <text y={26} textAnchor="middle" fontFamily={FONT_FAMILY} fontWeight={800} fontSize={72} fill="#fff" stroke={OUT} strokeWidth={8} paintOrder="stroke">
                {op.l}
              </text>
            </g>
          ))}
        </g>,
      )}
    </>
  );
};

const AnswerScene: React.FC = () => {
  const f = useCurrentFrame();
  const lockT = f - (F.nextReel - CUTS.answer);
  const lockY = lockT < 0 ? -900 : lockT < 9 ? -900 * (1 - (lockT / 9) ** 2) : lockT < 15 ? -40 * Math.sin((Math.PI * (lockT - 9)) / 6) : 0;
  return (
    <>
      <Person kind="oldGopal" x={300} y={1800} scale={1.05} pose={{ armL: 15, armR: -40, bendL: 10, bendR: 138, lean: 0, head: -4, jump: 0, squash: 1, lookX: 0.6, lookY: 0, brow: 0 }} face={{ mouth: "shh", eyes: f % 40 < 8 ? "happy" : "open" }} seed={1} />
      {svg(
        <g transform="translate(700,1240)">
          <rect x={-170} y={-60} width={340} height={230} rx={22} fill="#8B4513" stroke={OUT} strokeWidth={9} />
          <rect x={-185} y={-120} width={370} height={90} rx={22} fill="#A0522D" stroke={OUT} strokeWidth={9} />
          <text x={0} y={140} textAnchor="middle" fontFamily={FONT_FAMILY} fontWeight={800} fontSize={110} fill="#FFE44D" stroke={OUT} strokeWidth={10} paintOrder="stroke">
            ?
          </text>
          <g transform={`translate(0,${lockY - 40})`}>
            <path d="M -38 -10 V -50 A 38 38 0 0 1 38 -50 V -10" fill="none" stroke={OUT} strokeWidth={26} />
            <path d="M -38 -10 V -50 A 38 38 0 0 1 38 -50 V -10" fill="none" stroke="#bbb" strokeWidth={12} />
            <rect x={-55} y={-14} width={110} height={90} rx={14} fill="#F1C40F" stroke={OUT} strokeWidth={8} />
          </g>
        </g>,
      )}
    </>
  );
};

const FollowScene: React.FC = () => {
  const f = useCurrentFrame();
  const wave = Math.sin(f / 4) * 18;
  return <Person kind="oldGopal" x={540} y={1800} scale={1.05} pose={{ armL: 150 + wave * 0.3, armR: 30, bendL: 20 + wave, bendR: 60, lean: 0, head: -4, jump: 0, squash: 1, lookX: 0, lookY: 0, brow: 0 }} face={{ mouth: "grin", eyes: "happy", itemR: "glass" }} seed={1} />;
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
  const cy = interpolate(local, [0, tap - 4, tap, tap + 14, tap + 30], [1500, 900, 890, 920, 1500], { extrapolateRight: "clamp" });
  return (
    <>
      <div style={{ position: "absolute", left: 540, top: 880, transform: `translate(-50%,-50%) scale(${btn * (pressed ? 0.88 : 1)}, ${btn * (pressed ? 0.82 : 1)})` }}>
        <div style={{ background: done ? "#27AE60" : "#E74C3C", border: `9px solid ${OUT}`, borderRadius: 80, padding: "20px 60px 26px", boxShadow: `0 ${pressed ? 4 : 14}px 0 ${OUT}` }}>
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
    <Audio src={staticFile("nakli/voice.wav")} volume={1} />
    <Audio src={staticFile("music/loop.wav")} loop volume={musicVolume} />
    <SFX at={0} name="whoosh" v={0.22} />
    <SFX at={0} name="pop" v={0.25} />
    {CUT_LIST.slice(1).map((c) => (
      <SFX key={`w${c}`} at={c - 3} name="whoosh" v={0.18} />
    ))}
    {[F.kharab, F.ajnabi, F.assi, F.doSau, F.pappu, F.chhutta, F.ekSauBees, F.doSauAsli, F.nuksaan, F.apnaJawab, F.handle].map((f) => (
      <SFX key={`p${f}`} at={f} name="pop" v={0.22} />
    ))}
    <SFX at={F.nakli + 4} name="slam" v={0.25} />
    <SFX at={F.kharab + 4} name="splash" v={0.12} />
    {[0, 6, 12, 18].map((d) => (
      <SFX key={`t${d}`} at={F.ajnabi - 8 + d} name="tick" v={0.15} />
    ))}
    <SFX at={F.chai} name="click" v={0.2} />
    <SFX at={F.thama} name="whoosh" v={0.15} />
    <SFX at={F.chhuttaNahi} name="buzzer" v={0.12} />
    <SFX at={F.chhuttaNahi + 2} name="sparkle" v={0.08} />
    <SFX at={F.chhutta} name="ding" v={0.15} />
    <SFX at={F.ekSauBees} name="whoosh" v={0.2} />
    <SFX at={F.ekSauBees + 6} name="sparkle" v={0.12} />
    {[0, 5, 10, 15, 20].map((d) => (
      <SFX key={`r${d}`} at={F.pappu2 - 4 + d} name="tick" v={0.16} />
    ))}
    <SFX at={F.pappu2 + 22} name="thud" v={0.25} />
    <SFX at={F.nakliHai} name="slam" v={0.3} />
    <SFX at={F.nakliHai + 2} name="buzzer" v={0.12} />
    <SFX at={F.doSauAsli} name="whoosh" v={0.15} />
    <SFX at={F.doSauAsli + 8} name="splash" v={0.1} />
    {[F.optA, F.optB, F.optC, F.optD].map((f) => (
      <SFX key={`o${f}`} at={f} name="pop" v={0.28} />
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

export const NakliNote: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    <Shot cut={CUTS.hook} zoom={[1.15, 1.25]} shakes={[F.nakli + 4]}>
      <HookScene />
    </Shot>
    <Shot cut={CUTS.stranger} zoom={[1.18, 1.25]}>
      <StrangerScene />
    </Shot>
    <Shot cut={CUTS.note} zoom={[1.2, 1.3]} pan={[40, 60]}>
      <NoteScene />
    </Shot>
    <Shot cut={CUTS.galla} zoom={[1.15, 1.22]} shakes={[F.chhuttaNahi - CUTS.galla]}>
      <GallaScene />
    </Shot>
    <Shot cut={CUTS.pappu} zoom={[1.15, 1.22]} pan={[-40, -60]}>
      <PappuScene />
    </Shot>
    <Shot cut={CUTS.wapas} zoom={[1.18, 1.24]}>
      <WapasScene />
    </Shot>
    <Shot cut={CUTS.shaam} zoom={[1.15, 1.25]} evening shakes={[F.nakliHai - CUTS.shaam]}>
      <ShaamScene />
    </Shot>
    <Shot cut={CUTS.pappuKo} zoom={[1.22, 1.3]} evening dim={0.15}>
      <PappuKoScene />
    </Shot>
    <Shot cut={CUTS.tiles} dim={0.45}>
      <TilesScene />
    </Shot>
    <Shot cut={CUTS.comment} dim={0.15}>
      <CommentScene />
    </Shot>
    <Shot cut={CUTS.answer} zoom={[1.15, 1.0]} dim={0.5} shakes={[0, F.nextReel - CUTS.answer + 9]}>
      <AnswerScene />
    </Shot>
    <Shot cut={CUTS.follow}>
      <FollowScene />
    </Shot>
    <SoftLight />
    <Vignette />
    <Grain />

    {/* HOOK: number + stakes from frame 0 */}
    <Chip at={-12} until={CUTS.stranger - 1} x={520} y={250} text="200 KA NAKLI NOTE!" bg="#E74C3C" color="#fff" size={76} />
    <Chip at={F.kharab} until={CUTS.stranger - 1} x={520} y={400} text="POORA DIN KHARAB" bg="#FFE44D" size={66} rotate={2} />
    {/* BODY */}
    <Chip at={F.ajnabi} until={F.assi - 1} x={520} y={270} text="AJNABI AAYA" bg="#34495E" color="#fff" size={80} />
    <Chip at={F.assi} until={CUTS.note - 1} x={520} y={270} text="CHAI + SAMOSA = 80 RS" bg="#FFE44D" size={62} />
    <Chip at={F.doSau} until={CUTS.galla - 1} x={520} y={300} text="NOTE: 200 RS" bg="#F4B740" size={84} />
    <Chip at={F.chhuttaNahi} until={CUTS.pappu - 1} x={520} y={270} text="CHHUTTA NAHI!" bg="#E74C3C" color="#fff" size={84} rotate={-3} slam />
    <Chip at={F.pappu} until={F.chhutta - 1} x={520} y={270} text="PAPPU PAAN-WALA" bg="#27AE60" color="#fff" size={72} />
    <Chip at={F.chhutta} until={CUTS.wapas - 1} x={520} y={270} text="PAPPU SE CHHUTTA" bg="#27AE60" color="#fff" size={70} />
    <Chip at={F.ekSauBees} until={CUTS.shaam - 1} x={520} y={270} text="WAPAS: 120 RS" bg="#5DADE2" color="#fff" size={84} />
    {/* RE-HOOK */}
    <Chip at={F.shaam} until={F.nakliHai - 1} x={520} y={270} text="SHAAM KO..." bg="#9B59B6" color="#fff" size={84} />
    <Chip at={F.nakliHai} until={CUTS.pappuKo - 1} x={520} y={270} text="NOTE NAKLI HAI!" bg="#E74C3C" color="#fff" size={84} rotate={-4} slam />
    <Chip at={F.doSauAsli} until={CUTS.tiles - 1} x={520} y={270} text="PAPPU KO 200 RS" bg="#27AE60" color="#fff" size={74} />
    {/* FINAL BODY */}
    <Chip at={F.batao} until={CUTS.comment - 1} x={520} y={430} text="KUL NUKSAAN?" bg="#FFE44D" size={88} rotate={-2} slam />
    <Tiles />
    {/* CLIFFHANGER */}
    <Chip at={F.apnaJawab} until={CUTS.answer - 1} x={520} y={330} text="COMMENT KARO!" bg="#FFE44D" size={80} />
    <Chip at={F.answer} until={CUTS.follow - 1} x={520} y={380} text="ANSWER NEXT REEL" bg="#E74C3C" color="#fff" size={74} rotate={-4} slam />
    <Chip at={CUTS.follow} until={DURATION + 10} x={520} y={330} text="ROZ NAYI PAHELI!" bg="#FFE44D" size={72} />
    <Chip at={F.handle} until={DURATION + 10} x={520} y={560} text={HANDLE} bg="#fff" size={64} rotate={2} />
    <FollowButton />
    <Sounds />
  </AbsoluteFill>
);
