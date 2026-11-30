import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, spring, staticFile, useCurrentFrame } from "remotion";
import { Chip, Grain, OUT, Outlined, SoftLight, Vignette } from "../../components/fx";
import { FONT_FAMILY } from "../../fonts";
import { QMarks, Sparkles } from "../ChaiPaheli/ChaiPaheli";
import { handPos, Person, Pose, usePose } from "../ChaiPaheli/Person";
import { Camera } from "../ChaiPaheli/worlds";
import { Interior, Stall } from "../NakliNote/shop";
import { CUTS, DURATION, F, SPEECH } from "./timing";

const HANDLE = "@MYSTERY_TOONS_";
const CUT_LIST = Object.values(CUTS).sort((a, b) => a - b);
const nextCut = (c: number) => CUT_LIST.find((x) => x > c) ?? DURATION;
const clamp = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };
const W = 1080;
const H = 1920;
const KEEP_Y = 1520;
const CUST_Y = 1890;

const P = (p: Partial<Pose>): Pose => ({ armL: 10, armR: 10, bendL: 10, bendR: 10, lean: 0, head: 0, jump: 0, squash: 1, lookX: 0, lookY: 0, brow: 0, ...p });
const svg = (children: React.ReactNode) => (
  <svg width={W} height={H} style={{ position: "absolute", inset: 0, pointerEvents: "none", overflow: "visible" }}>
    {children}
  </svg>
);

/* ---------------- props ---------------- */

const NOTE_COL: Record<number, string> = { 100: "#B39DDB", 50: "#4DD0E1", 20: "#F4B740", 10: "#C68E5A" };

const Money: React.FC<{ v: number; x: number; y: number; s?: number; rot?: number; wings?: boolean; frame?: number }> = ({ v, x, y, s = 1, rot = 0, wings, frame = 0 }) => {
  const flap = Math.sin(frame / 2) * 30;
  return (
    <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
      {wings && (
        <>
          <path d={`M -30 -30 C -90 ${-90 - flap} -150 ${-40 - flap} -70 -10 Z`} fill="#fff" stroke={OUT} strokeWidth={5} />
          <path d={`M 30 -30 C 90 ${-90 - flap} 150 ${-40 - flap} 70 -10 Z`} fill="#fff" stroke={OUT} strokeWidth={5} />
        </>
      )}
      <rect x={-110} y={-55} width={220} height={110} rx={10} fill={NOTE_COL[v] ?? "#ddd"} stroke={OUT} strokeWidth={7} />
      <rect x={-96} y={-42} width={192} height={84} rx={6} fill="none" stroke="#00000033" strokeWidth={4} />
      <circle cx={-52} cy={0} r={26} fill="#ffffff66" />
      <text x={36} y={18} textAnchor="middle" fontFamily={FONT_FAMILY} fontWeight={800} fontSize={54} fill={OUT}>
        {v}
      </text>
    </g>
  );
};

const Coin10: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <circle r={40} fill="#E5B84B" stroke={OUT} strokeWidth={6} />
    <circle r={30} fill="none" stroke="#B8860B" strokeWidth={4} />
    <text y={14} textAnchor="middle" fontFamily={FONT_FAMILY} fontWeight={800} fontSize={36} fill={OUT}>
      10
    </text>
  </g>
);

const BillSlip: React.FC<{ amt: number; strike?: number; newAmt?: number; x: number; y: number; s?: number }> = ({ amt, strike = 0, newAmt, x, y, s = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${s}) rotate(-4)`}>
    <path d="M -150 -200 H 150 V 190 l -25 20 l -25 -20 l -25 20 l -25 -20 l -25 20 l -25 -20 l -25 20 l -25 -20 l -25 20 l -25 -20 l -25 20 l -25 -20 Z" fill="#fffdf2" stroke={OUT} strokeWidth={7} />
    <text y={-140} textAnchor="middle" fontFamily={FONT_FAMILY} fontWeight={800} fontSize={40} fill="#C0392B">
      BILL
    </text>
    {["DAL MAKHANI", "ROTI x 9", "PANEER", "LASSI x 3"].map((t, i) => (
      <text key={t} x={-120} y={-80 + i * 40} fontFamily={FONT_FAMILY} fontWeight={700} fontSize={26} fill="#555">
        {t}
      </text>
    ))}
    <line x1={-120} y1={80} x2={120} y2={80} stroke="#999" strokeWidth={3} strokeDasharray="8 6" />
    <text y={150} textAnchor="middle" fontFamily={FONT_FAMILY} fontWeight={800} fontSize={74} fill={OUT}>
      {amt}
    </text>
    {strike > 0 && <line x1={-90} y1={128} x2={-90 + 180 * strike} y2={128} stroke="#E0281E" strokeWidth={12} strokeLinecap="round" />}
    {newAmt !== undefined && strike >= 1 && (
      <g transform="translate(90,40) rotate(-14)">
        <circle r={78} fill="#fff6" stroke="#E0281E" strokeWidth={9} />
        <text y={22} textAnchor="middle" fontFamily={FONT_FAMILY} fontWeight={800} fontSize={60} fill="#E0281E">
          {newAmt}
        </text>
      </g>
    )}
  </g>
);

const Table: React.FC<{ y?: number }> = ({ y = 1660 }) => (
  <g>
    <rect x={80} y={y} width={920} height={40} rx={10} fill="#A0522D" stroke={OUT} strokeWidth={7} />
    <rect x={140} y={y + 40} width={30} height={260} fill="#7a3c12" stroke={OUT} strokeWidth={6} />
    <rect x={910} y={y + 40} width={30} height={260} fill="#7a3c12" stroke={OUT} strokeWidth={6} />
    {[240, 540, 840].map((x) => (
      <g key={x}>
        <ellipse cx={x} cy={y - 6} rx={90} ry={22} fill="#C0C7CF" stroke={OUT} strokeWidth={5} />
        <ellipse cx={x - 30} cy={y - 14} rx={26} ry={10} fill="#E1A040" />
        <ellipse cx={x + 26} cy={y - 14} rx={30} ry={10} fill="#C0392B" opacity={0.85} />
      </g>
    ))}
  </g>
);

/* ---------------- shots ---------------- */

const Shot: React.FC<{ cut: number; zoom?: [number, number]; originY?: number; shakes?: number[]; children: React.ReactNode }> = ({ cut, zoom = [1, 1.06], originY = 1300, shakes = [], children }) => (
  <Sequence from={cut} durationInFrames={nextCut(cut) - cut}>
    <Camera len={nextCut(cut) - cut} from={{ s: zoom[0], x: 0, y: 0 }} to={{ s: zoom[1], x: 0, y: -10 }} shakes={shakes} originY={originY}>
      {children}
    </Camera>
  </Sequence>
);

/** The three friends sitting behind the table (bodies hidden by the table). */
const Friends: React.FC<{ f: number; mood?: "happy" | "shock" | "think" | "eat"; pay?: number; coins?: number }> = ({ f, mood = "happy", pay = 0, coins = 0 }) => {
  const kinds = ["bheem", "monu", "sonu"] as const;
  const face = (i: number) =>
    mood === "shock" ? { mouth: "o" as const, eyes: "wide" as const } : mood === "think" ? { mouth: "worried" as const, eyes: "open" as const } : mood === "eat" ? { mouth: (f + i * 5) % 16 < 8 ? ("open" as const) : ("smile" as const), eyes: "happy" as const } : { mouth: "grin" as const, eyes: "open" as const };
  return (
    <>
      {kinds.map((k, i) => {
        const x = 240 + i * 300;
        const p = P({
          armR: pay > 0 ? 70 + pay * 50 : mood === "eat" ? 60 + Math.max(0, Math.sin(f / 4 + i)) * 50 : 20,
          bendR: mood === "eat" ? 90 : 20,
          armL: mood === "shock" ? 150 : coins > 0 ? 60 : 20,
          bendL: mood === "shock" ? 130 : 30,
          lookX: i === 0 ? 0.5 : i === 2 ? -0.5 : 0,
          lookY: mood === "think" ? -0.6 : 0,
          brow: mood === "shock" ? 16 : 0,
          head: Math.sin(f / 13 + i * 2) * 3,
          jump: mood === "shock" ? Math.abs(Math.sin((f + i * 4) / 5)) * 8 : 0,
        });
        return <Person key={k} kind={k} x={x} y={1900} scale={1.1} pose={p} face={face(i)} seed={10 + i} flip={i === 2} />;
      })}
    </>
  );
};

/* 1 HOOK: three friends, big Rs 10 GAYAB?!, counter shows 300 -> ? */
const HookScene: React.FC = () => {
  const f = useCurrentFrame();
  const shock = f >= F.gayab;
  return (
    <Interior frame={f}>
      <Friends f={f} mood={shock ? "shock" : "happy"} />
      {svg(
        <>
          <Table />
          {[0, 1, 2].map((i) => (
            <Money key={i} v={100} x={240 + i * 300} y={1700} s={0.5} rot={-8 + i * 8} />
          ))}
          {shock && (
            <g transform={`translate(540,880) scale(${spring({ frame: f - F.gayab, fps: 30, config: { damping: 7, stiffness: 240 } })})`}>
              <Coin10 x={0} y={0} s={3.2} />
              <path d="M -170 -170 L 170 170 M 170 -170 L -170 170" stroke="#E0281E" strokeWidth={24} strokeLinecap="round" opacity={0.85} />
            </g>
          )}
        </>,
      )}
    </Interior>
  );
};

/* 2 eating at the dhaba */
const EatScene: React.FC = () => {
  const f = useCurrentFrame();
  const o = CUTS.eat;
  return (
    <Stall
      kind="dhaba"
      frame={f}
      keeper={<Person kind="pappu" x={540} y={KEEP_Y} scale={1.05} pose={P({ armL: 40, armR: 40, bendL: 60, bendR: 60, lookY: 0.5 })} face={{ mouth: "grin", eyes: "open" }} seed={6} />}
      customers={
        <>
          <Friends f={f} mood="eat" />
          {svg(<Table y={1640} />)}
          {[F.raju, F.monu, F.sonu].map((at, i) =>
            f >= at - o ? (
              <g key={i} transform={`translate(${240 + i * 300},1250) scale(${spring({ frame: f - (at - o), fps: 30, config: { damping: 9 } })})`}>
                <rect x={-80} y={-34} width={160} height={68} rx={14} fill="#fff" stroke={OUT} strokeWidth={6} />
                <text y={16} textAnchor="middle" fontFamily={FONT_FAMILY} fontWeight={800} fontSize={42} fill={OUT}>
                  {["RAJU", "MONU", "SONU"][i]}
                </text>
              </g>
            ) : null,
          )}
        </>
      }
    />
  );
};

/* 3 bill 300, each pays 100 */
const BillScene: React.FC = () => {
  const f = useCurrentFrame();
  const o = CUTS.bill;
  const slip = spring({ frame: f - (F.bill - o), fps: 30, config: { damping: 9 } });
  return (
    <Interior frame={f}>
      <Friends f={f} mood="happy" pay={interpolate(f, [F.sauSau - o, F.sauSau - o + 8], [0, 1], clamp)} />
      {svg(
        <>
          <Table />
          <BillSlip amt={300} x={540} y={760} s={slip * 1.15} />
          {[0, 1, 2].map((i) => {
            const d = f - (F.sauSau - o) - i * 5;
            if (d < 0) return null;
            const x = interpolate(d, [0, 14], [240 + i * 300, 540], clamp);
            const y = interpolate(d, [0, 7, 14], [1400, 1150, 1080 + i * 30], clamp);
            return <Money key={i} v={100} x={x} y={y} s={0.6} rot={-10 + i * 10} />;
          })}
        </>,
      )}
    </Interior>
  );
};

/* 4 owner: discount, 300 -> 250 */
const DiscountScene: React.FC = () => {
  const f = useCurrentFrame();
  const o = CUTS.discount;
  const strike = interpolate(f, [F.discount - o, F.discount - o + 10], [0, 1], clamp);
  const { pose, face } = usePose([
    { f: -5, pose: { armL: 30, armR: 40, lookX: 0.6 }, face: { mouth: "grin", eyes: "open" } },
    { f: F.discount - o, pose: { armR: 150, bendR: 20, jump: 20 }, face: { mouth: "open", eyes: "happy" } },
    { f: F.discount - o + 8, pose: { jump: 0 } },
  ]);
  return (
    <Stall
      kind="dhaba"
      frame={f}
      keeper={<Person kind="pappu" x={330} y={KEEP_Y} scale={1.2} pose={pose} face={face} seed={6} />}
      customers={
        <>
          {svg(<BillSlip amt={300} strike={strike} newAmt={250} x={760} y={1500} s={0.95} />)}
          <Sparkles at={F.dhaaiSau - o} x={850} y={1440} n={10} />
        </>
      }
    />
  );
};

/* 5 owner gives Chhotu the 50 to return */
const SendScene: React.FC = () => {
  const f = useCurrentFrame();
  const o = CUTS.sendChhotu;
  const hand = F.pachaas - o;
  const nx = interpolate(f, [hand, hand + 14], [420, 720], clamp);
  return (
    <Stall
      kind="dhaba"
      frame={f}
      keeper={<Person kind="pappu" x={330} y={KEEP_Y} scale={1.15} pose={P({ armR: f < hand + 14 ? 95 : 30, bendR: 10, lookX: 1 })} face={{ mouth: "smile", eyes: "open" }} seed={6} />}
      customers={
        <>
          <Person kind="kidChintu" x={760} y={CUST_Y} scale={1.35} pose={P({ armL: f > hand + 14 ? 100 : 30, bendL: 20, lookX: -0.8 })} face={{ mouth: "grin", eyes: "open", itemL: null }} seed={9} flip />
          {svg(<Money v={50} x={nx} y={interpolate(f, [hand, hand + 14], [1250, 1300], clamp)} s={0.7} rot={Math.sin(f / 4) * 6} />)}
          {svg(
            f >= F.chhotu - o ? (
              <g transform={`translate(760,1060) scale(${spring({ frame: f - (F.chhotu - o), fps: 30, config: { damping: 9 } })})`}>
                <rect x={-110} y={-36} width={220} height={72} rx={14} fill="#fff" stroke={OUT} strokeWidth={6} />
                <text y={16} textAnchor="middle" fontFamily={FONT_FAMILY} fontWeight={800} fontSize={44} fill={OUT}>
                  CHHOTU
                </text>
              </g>
            ) : null,
          )}
        </>
      }
    />
  );
};

/* 6 Chhotu pockets 20 (wink), gives 10 to each friend */
const PocketScene: React.FC = () => {
  const f = useCurrentFrame();
  const o = CUTS.pocket;
  const pocket = F.bees - o;
  const give = F.dusDus - o;
  const { pose, face } = usePose([
    { f: -5, pose: { armL: 60, bendL: 30, armR: 20, lookX: 0.4 }, face: { mouth: "smile", eyes: "open" } },
    { f: pocket - 6, pose: { lookX: -1, lookY: 0, head: -8 }, face: { mouth: "flat" } },
    { f: pocket + 6, pose: { armR: 20, bendR: 120, lookX: 1, head: 6 }, face: { mouth: "grin", eyes: "happy" } },
    { f: give, pose: { armL: 95, bendL: 10, armR: 20, bendR: 20, lookX: -0.6 }, face: { mouth: "grin", eyes: "open" } },
  ]);
  const hand = handPos("kidChintu", pose, 1, 540, 1900, 1.9);
  return (
    <Interior frame={f}>
      <Person kind="kidChintu" x={540} y={1900} scale={1.9} pose={pose} face={face} seed={9} />
      {svg(
        <>
          {f >= pocket && f < pocket + 16 && <Money v={20} x={interpolate(f, [pocket, pocket + 14], [440, hand.x], clamp)} y={interpolate(f, [pocket, pocket + 14], [1280, hand.y], clamp)} s={0.5} rot={20} />}
          {f >= pocket + 16 && f < pocket + 40 && (
            <text x={700} y={900} fontFamily={FONT_FAMILY} fontWeight={800} fontSize={80} fill="#FFE44D" stroke={OUT} strokeWidth={9} paintOrder="stroke">
              +20 RS
            </text>
          )}
          {[0, 1, 2].map((i) => {
            const d = f - give - i * 6;
            if (d < 0) return null;
            const x = interpolate(d, [0, 16], [440, 180 + i * 360], clamp);
            const y = interpolate(d, [0, 8, 16], [1100, 800, 900], clamp);
            return <Coin10 key={i} x={x} y={y} s={1.4} />;
          })}
        </>,
      )}
    </Interior>
  );
};

/* 7 the maths board: 90 x 3 = 270, + 20 = 290, -10?! */
const MathsScene: React.FC = () => {
  const f = useCurrentFrame();
  const o = CUTS.maths;
  const show = (at: number) => (f >= at - o ? spring({ frame: f - (at - o), fps: 30, config: { damping: 9, stiffness: 220 } }) : 0);
  const rows: { at: number; l: string; r: string; c?: string }[] = [
    { at: F.nabbe, l: "90 x 3", r: "= 270" },
    { at: F.chhotuBees, l: "CHHOTU", r: "+ 20" },
    { at: F.doSauNabbe, l: "TOTAL", r: "= 290", c: "#FF8A80" },
  ];
  const minus = show(F.doSauNabbe + 6);
  return (
    <Interior frame={f} dim={0.1}>
      {svg(
        <>
          <rect x={80} y={560} width={920} height={760} rx={30} fill="#1f3b2f" stroke="#7a4a24" strokeWidth={26} />
          {[0, 1, 2].map((i) => (
            <g key={i} transform={`translate(${240 + i * 300},420)`}>
              <circle r={70} fill={["#F5C518", "#3498DB", "#E74C3C"][i]} stroke={OUT} strokeWidth={7} />
              <text y={20} textAnchor="middle" fontFamily={FONT_FAMILY} fontWeight={800} fontSize={56} fill={OUT}>
                90
              </text>
            </g>
          ))}
          {rows.map((r, i) => {
            const s = show(r.at);
            return (
              <g key={i} transform={`translate(540,${720 + i * 190}) scale(${s})`} opacity={s > 0 ? 1 : 0}>
                <text x={-60} y={30} textAnchor="end" fontFamily={FONT_FAMILY} fontWeight={800} fontSize={92} fill="#fdfcf4">
                  {r.l}
                </text>
                <text x={-20} y={30} textAnchor="start" fontFamily={FONT_FAMILY} fontWeight={800} fontSize={104} fill={r.c ?? "#FFE44D"}>
                  {r.r}
                </text>
              </g>
            );
          })}
          <line x1={160} y1={1010} x2={920} y2={1010} stroke="#fdfcf4" strokeWidth={6} opacity={show(F.doSauNabbe) > 0 ? 0.8 : 0} />
          {minus > 0 && (
            <g transform={`translate(540,1460) scale(${minus * (1 + 0.06 * Math.sin(f / 3))}) rotate(-6)`}>
              <rect x={-260} y={-90} width={520} height={180} rx={28} fill="#E0281E" stroke={OUT} strokeWidth={10} />
              <text y={42} textAnchor="middle" fontFamily={FONT_FAMILY} fontWeight={800} fontSize={120} fill="#fff">
                -10 ?!
              </text>
            </g>
          )}
        </>,
      )}
    </Interior>
  );
};

/* 8 where did it go? friends search, question marks */
const WhereScene: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Interior frame={f}>
      <Friends f={f} mood="shock" />
      {svg(<Table />)}
      <QMarks at={4} x={540} y={1020} />
    </Interior>
  );
};

/* 9 tiles on a ledger */
const OPTS = [
  { l: "A", t: "CHHOTU KI DOOSRI JEB", c: "#3498DB", at: F.optA },
  { l: "B", t: "MAALIK KA GALLA", c: "#9B59B6", at: F.optB },
  { l: "C", t: "KUCH GAYAB NAHI", c: "#E67E22", at: F.optC },
  { l: "D", t: "DOSTO NE GALAT GINA", c: "#16A085", at: F.optD },
];

const TilesScene: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Interior frame={f} dim={0.2}>
      <Person kind="kidChintu" x={860} y={1850} scale={1.0} pose={P({ armR: 20, bendR: 120, lookX: -0.8, lookY: -0.6 })} face={{ mouth: "grin", eyes: f % 50 < 10 ? "happy" : "open" }} seed={9} flip />
    </Interior>
  );
};

const Tiles: React.FC = () => {
  const f = useCurrentFrame();
  if (f < CUTS.tiles || f >= CUTS.comment) return null;
  const focus = OPTS.reduce((acc, op, i) => (f >= op.at ? i : acc), -1);
  return (
    <div style={{ position: "absolute", left: 70, top: 560, width: 940, display: "flex", flexDirection: "column", gap: 26 }}>
      {OPTS.map((op, i) => {
        const s = f >= op.at ? spring({ frame: f - op.at, fps: 30, config: { damping: 9, stiffness: 210 } }) : 0;
        return (
          <div
            key={op.l}
            style={{
              height: 150,
              background: "#fff8e7",
              border: `8px solid ${OUT}`,
              borderRadius: 30,
              boxShadow: `0 12px 0 ${OUT}${focus === i ? ", 0 0 40px #FFE44D" : ""}`,
              display: "flex",
              alignItems: "center",
              gap: 24,
              padding: "0 26px",
              transform: `scale(${s * (focus === i ? 1.04 : 1)})`,
              transformOrigin: "0% 50%",
            }}
          >
            <div style={{ width: 100, height: 100, flexShrink: 0, borderRadius: "50%", background: op.c, border: `7px solid ${OUT}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Outlined size={62} color="#fff" stroke={9}>
                {op.l}
              </Outlined>
            </div>
            <span style={{ fontFamily: FONT_FAMILY, fontWeight: 800, fontSize: 56, color: OUT, lineHeight: 1 }}>{op.t}</span>
          </div>
        );
      })}
    </div>
  );
};

/* 10 comment, 11 answer locked, 12 follow */
const CommentScene: React.FC = () => {
  const f = useCurrentFrame();
  const card = spring({ frame: f, fps: 30, config: { damping: 10 } });
  return (
    <Interior frame={f}>
      <Friends f={f} mood="think" />
      {svg(
        <>
          <Table />
          <g transform={`translate(540,880) scale(${card})`}>
            <path d="M -400 -170 H 400 V 120 H -150 L -230 200 V 120 H -400 Z" fill="#fff" stroke={OUT} strokeWidth={10} strokeLinejoin="round" />
            {OPTS.map((op, i) => (
              <g key={op.l} transform={`translate(${-270 + i * 180},-25)`}>
                <circle r={66} fill={op.c} stroke={OUT} strokeWidth={8} />
                <text y={26} textAnchor="middle" fontFamily={FONT_FAMILY} fontWeight={800} fontSize={74} fill="#fff" stroke={OUT} strokeWidth={8} paintOrder="stroke">
                  {op.l}
                </text>
              </g>
            ))}
          </g>
        </>,
      )}
    </Interior>
  );
};

const AnswerScene: React.FC = () => {
  const f = useCurrentFrame();
  const lockT = f - (F.nextReel - CUTS.answer);
  const lockY = lockT < 0 ? -900 : lockT < 9 ? -900 * (1 - (lockT / 9) ** 2) : lockT < 15 ? -40 * Math.sin((Math.PI * (lockT - 9)) / 6) : 0;
  return (
    <Interior frame={f} dim={0.4}>
      <Person kind="kidChintu" x={300} y={1880} scale={1.2} pose={P({ armR: -40, bendR: 138, lookX: 0.6 })} face={{ mouth: "shh", eyes: f % 40 < 8 ? "happy" : "open" }} seed={9} />
      {svg(
        <g transform={`translate(720,${1250 + lockY})`}>
          <Coin10 x={0} y={110} s={2.2} />
          <path d="M -70 -10 V -80 A 70 70 0 0 1 70 -80 V -10" fill="none" stroke={OUT} strokeWidth={40} />
          <path d="M -70 -10 V -80 A 70 70 0 0 1 70 -80 V -10" fill="none" stroke="#bbb" strokeWidth={20} />
          <rect x={-110} y={-20} width={220} height={150} rx={24} fill="#F1C40F" stroke={OUT} strokeWidth={10} />
          <text y={90} textAnchor="middle" fontFamily={FONT_FAMILY} fontWeight={800} fontSize={96} fill={OUT}>
            ?
          </text>
        </g>,
      )}
    </Interior>
  );
};

const FollowScene: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Stall
      kind="dhaba"
      frame={f}
      keeper={<Person kind="pappu" x={540} y={KEEP_Y} scale={1.05} pose={P({ armL: 150, bendL: 20 + Math.sin(f / 4) * 18, armR: 30, lookY: 0 })} face={{ mouth: "grin", eyes: "happy" }} seed={6} />}
      customers={<Person kind="kidChintu" x={930} y={CUST_Y} scale={1.2} pose={P({ armR: 20, bendR: 120, lookX: -0.6 })} face={{ mouth: "grin", eyes: f % 40 < 8 ? "happy" : "open" }} seed={9} flip />}
    />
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
  const cy = interpolate(local, [0, tap - 4, tap, tap + 14, tap + 30], [1700, 1490, 1480, 1510, 1700], { extrapolateRight: "clamp" });
  return (
    <>
      <div style={{ position: "absolute", left: 540, top: 1470, transform: `translate(-50%,-50%) scale(${btn * (pressed ? 0.88 : 1)}, ${btn * (pressed ? 0.82 : 1)})` }}>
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
    <Audio src={staticFile("gayab/voice.wav")} volume={1} />
    <Audio src={staticFile("music/loop.wav")} loop volume={musicVolume} />
    <SFX at={0} name="whoosh" v={0.22} />
    <SFX at={0} name="pop" v={0.25} />
    {CUT_LIST.slice(1).map((c) => (
      <SFX key={`w${c}`} at={c - 3} name="whoosh" v={0.18} />
    ))}
    <SFX at={F.gayab} name="slam" v={0.28} />
    <SFX at={F.gayab + 2} name="buzzer" v={0.1} />
    {[F.raju, F.monu, F.sonu].map((f) => (
      <SFX key={`n${f}`} at={f} name="pop" v={0.22} />
    ))}
    <SFX at={F.bill} name="click" v={0.2} />
    {[0, 5, 10].map((d) => (
      <SFX key={`m${d}`} at={F.sauSau + d} name="whoosh" v={0.12} />
    ))}
    <SFX at={F.discount} name="slam" v={0.2} />
    <SFX at={F.dhaaiSau} name="ding" v={0.15} />
    <SFX at={F.pachaas} name="whoosh" v={0.14} />
    <SFX at={F.bees} name="click" v={0.2} />
    <SFX at={F.jeb} name="sparkle" v={0.12} />
    {[0, 6, 12].map((d) => (
      <SFX key={`c${d}`} at={F.dusDus + d} name="ding" v={0.12} />
    ))}
    <SFX at={F.nabbe} name="pop" v={0.25} />
    <SFX at={F.chhotuBees} name="pop" v={0.25} />
    <SFX at={F.doSauNabbe} name="slam" v={0.25} />
    <SFX at={F.doSauNabbe + 6} name="buzzer" v={0.14} />
    <SFX at={F.baaki} name="whoosh" v={0.15} />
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

export const GayabDus: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    <Shot cut={CUTS.hook} zoom={[1.05, 1.12]} shakes={[F.gayab]}>
      <HookScene />
    </Shot>
    <Shot cut={CUTS.eat}>
      <EatScene />
    </Shot>
    <Shot cut={CUTS.bill} zoom={[1.0, 1.05]}>
      <BillScene />
    </Shot>
    <Shot cut={CUTS.discount} zoom={[1.0, 1.06]} shakes={[F.discount - CUTS.discount]}>
      <DiscountScene />
    </Shot>
    <Shot cut={CUTS.sendChhotu}>
      <SendScene />
    </Shot>
    <Shot cut={CUTS.pocket} zoom={[1.0, 1.08]} originY={1400}>
      <PocketScene />
    </Shot>
    <Shot cut={CUTS.maths} zoom={[1.0, 1.04]} shakes={[F.doSauNabbe - CUTS.maths]}>
      <MathsScene />
    </Shot>
    <Shot cut={CUTS.where} zoom={[1.05, 1.12]}>
      <WhereScene />
    </Shot>
    <Shot cut={CUTS.tiles} zoom={[1.0, 1.0]}>
      <TilesScene />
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

    {/* HOOK */}
    <Chip at={-12} until={CUTS.eat - 1} x={540} y={230} text="300 RS, 3 DOST" bg="#FFE44D" size={78} />
    <Chip at={F.gayab} until={CUTS.eat - 1} x={540} y={380} text="10 RS GAYAB?!" bg="#E74C3C" color="#fff" size={84} rotate={-3} slam />
    {/* BODY */}
    <Chip at={F.raju} until={CUTS.bill - 1} x={540} y={240} text="DHAABE PAR KHANA" bg="#E67E22" color="#fff" size={70} />
    <Chip at={F.billAmt} until={F.sauSau - 1} x={540} y={240} text="BILL: 300 RS" bg="#FFE44D" size={80} />
    <Chip at={F.sauSau} until={CUTS.discount - 1} x={540} y={240} text="100 + 100 + 100" bg="#B39DDB" size={72} />
    <Chip at={F.discount} until={CUTS.sendChhotu - 1} x={540} y={240} text="DISCOUNT! 250 RS" bg="#27AE60" color="#fff" size={72} slam />
    <Chip at={F.pachaas} until={CUTS.pocket - 1} x={540} y={240} text="50 RS WAPAS" bg="#4DD0E1" size={80} />
    <Chip at={F.bees} until={F.dusDus - 1} x={540} y={240} text="20 JEB MEIN!" bg="#F4B740" size={80} rotate={-3} slam />
    <Chip at={F.dusDus} until={CUTS.maths - 1} x={540} y={240} text="SABKO 10 WAPAS" bg="#5DADE2" color="#fff" size={74} />
    {/* RE-HOOK */}
    <Chip at={F.socho} until={CUTS.where - 1} x={540} y={240} text="AB SOCHO..." bg="#9B59B6" color="#fff" size={80} />
    <Chip at={F.baaki} until={CUTS.tiles - 1} x={540} y={240} text="10 RS KAHAN GAYE?" bg="#E74C3C" color="#fff" size={70} rotate={-3} slam />
    {/* FINAL BODY */}
    <Chip at={CUTS.tiles} until={CUTS.comment - 1} x={540} y={380} text="SAHI JAWAB?" bg="#FFE44D" size={80} />
    <Tiles />
    {/* CLIFFHANGER */}
    <Chip at={F.apnaJawab} until={CUTS.answer - 1} x={540} y={300} text="COMMENT KARO!" bg="#FFE44D" size={80} />
    <Chip at={F.answer} until={CUTS.follow - 1} x={540} y={330} text="ANSWER NEXT REEL" bg="#E74C3C" color="#fff" size={74} rotate={-4} slam />
    <Chip at={CUTS.follow} until={DURATION + 10} x={540} y={230} text="ROZ NAYI PAHELI!" bg="#FFE44D" size={72} />
    <Chip at={F.handle} until={DURATION + 10} x={540} y={380} text={HANDLE} bg="#fff" size={60} rotate={2} />
    <FollowButton />
    <Sounds />
  </AbsoluteFill>
);
