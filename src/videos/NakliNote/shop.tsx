import React from "react";
import { AbsoluteFill } from "remotion";
import { OUT } from "../../components/fx";
import { FONT_FAMILY } from "../../fonts";

/*
 * Our own street-shop sets (front view): Gopal's chai corner and Pappu's paan shop, plus an interior close-up set.
 * Layers: sky + neighbouring walls (back) -> stall frame, sign, awning, garland, shelves (middle) -> keeper (behind the
 * counter) -> counter front -> customers on the road (front).
 */

const W = 1080;
const H = 1920;

const Garland: React.FC<{ y: number; frame: number }> = ({ y, frame }) => (
  <g>
    {[0, 1, 2, 3].map((k) => {
      const x0 = 80 + k * 235;
      return Array.from({ length: 11 }).map((_, i) => {
        const t = i / 10;
        const x = x0 + t * 235;
        const yy = y + Math.sin(t * Math.PI) * 55 + Math.sin(frame / 20 + k) * 3;
        return <circle key={`${k}-${i}`} cx={x} cy={yy} r={13} fill={i % 2 ? "#F39C12" : "#F7C531"} stroke="#B9770E" strokeWidth={3} />;
      });
    })}
    {[80, 315, 550, 785, 1015].map((x) => (
      <g key={x}>
        <line x1={x} y1={y} x2={x} y2={y + 90} stroke="#2E7D32" strokeWidth={4} />
        <circle cx={x} cy={y + 96} r={11} fill="#F39C12" stroke="#B9770E" strokeWidth={3} />
      </g>
    ))}
  </g>
);

const Shelves: React.FC<{ y: number; paan?: boolean }> = ({ y, paan }) => {
  const colors = ["#E74C3C", "#3498DB", "#F1C40F", "#2ECC71", "#9B59B6", "#E67E22", "#1ABC9C", "#ECF0F1"];
  return (
    <g>
      {[0, 1, 2].map((r) => (
        <g key={r}>
          <rect x={110} y={y + r * 140 + 112} width={860} height={18} fill="#8B5A2B" stroke={OUT} strokeWidth={4} />
          {Array.from({ length: 12 }).map((_, i) => {
            const c = colors[(i * 3 + r * 5) % colors.length];
            const h = 60 + ((i * 37 + r * 13) % 40);
            const w = 46 + ((i * 17) % 20);
            const x = 125 + i * 70;
            if (paan && i % 3 === 0)
              return <path key={i} d={`M ${x} ${y + r * 140 + 112} q 26 -70 52 0 q -26 30 -52 0 Z`} fill="#3E8E41" stroke={OUT} strokeWidth={4} />;
            return (
              <g key={i}>
                <rect x={x} y={y + r * 140 + 112 - h} width={w} height={h} rx={i % 4 === 0 ? 14 : 4} fill={c} stroke={OUT} strokeWidth={4} />
                <rect x={x + 6} y={y + r * 140 + 112 - h * 0.65} width={w - 12} height={h * 0.25} fill="#fff" opacity={0.75} />
              </g>
            );
          })}
        </g>
      ))}
    </g>
  );
};

const Clock: React.FC<{ x: number; y: number; frame: number; r?: number }> = ({ x, y, frame, r = 46 }) => (
  <g transform={`translate(${x},${y})`}>
    <circle r={r} fill="#fffaf0" stroke={OUT} strokeWidth={7} />
    <line x1={0} y1={0} x2={0} y2={-r * 0.6} stroke={OUT} strokeWidth={6} strokeLinecap="round" transform={`rotate(${frame * 0.5})`} />
    <line x1={0} y1={0} x2={r * 0.45} y2={0} stroke={OUT} strokeWidth={6} strokeLinecap="round" />
    <circle r={5} fill={OUT} />
  </g>
);

/** Kadhai with samosas + steaming kettle + glass jars, sitting on the counter top. */
const CounterTop: React.FC<{ y: number; frame: number; paan?: boolean }> = ({ y, frame, paan }) => (
  <g>
    {!paan && (
      <>
        <path d={`M 150 ${y - 10} Q 260 ${y + 70} 370 ${y - 10} Z`} fill="#4a4a4a" stroke={OUT} strokeWidth={6} />
        {[0, 1, 2, 3].map((i) => (
          <path key={i} d={`M ${190 + i * 42} ${y - 4} l 22 -40 l 22 40 Z`} fill="#E1A040" stroke={OUT} strokeWidth={4} strokeLinejoin="round" />
        ))}
        <g transform={`translate(830,${y - 10})`}>
          <path d="M -50 0 Q -60 -80 0 -88 Q 60 -80 50 0 Z" fill="#C0C7CF" stroke={OUT} strokeWidth={6} />
          <path d="M -50 -40 L -95 -70" stroke={OUT} strokeWidth={10} strokeLinecap="round" />
          {[0, 1, 2].map((i) => {
            const t = ((frame + i * 14) % 42) / 42;
            return <path key={i} d={`M ${-10 + i * 12} ${-95 - t * 90} q 10 -14 0 -28`} stroke="#fff" strokeWidth={7} fill="none" strokeLinecap="round" opacity={(1 - t) * 0.8} />;
          })}
        </g>
      </>
    )}
    {paan && (
      <>
        <ellipse cx={260} cy={y - 8} rx={120} ry={22} fill="#C0C7CF" stroke={OUT} strokeWidth={6} />
        {[0, 1, 2, 3, 4].map((i) => (
          <path key={i} d={`M ${180 + i * 38} ${y - 12} q 18 -34 36 0 q -18 14 -36 0 Z`} fill="#3E8E41" stroke={OUT} strokeWidth={3} />
        ))}
      </>
    )}
    {[560, 640].map((x, i) => (
      <g key={x}>
        <rect x={x} y={y - 80} width={56} height={80} rx={10} fill="rgba(220,240,255,0.7)" stroke={OUT} strokeWidth={5} />
        <rect x={x + 6} y={y - 50} width={44} height={44} rx={6} fill={i ? "#F1C40F" : "#E67E22"} />
      </g>
    ))}
  </g>
);

export type ShopKind = "chai" | "paan" | "dhaba";

/** Front view of a street stall. `keeper` is drawn behind the counter, `customers` in front of it. */
export const Stall: React.FC<{
  kind?: ShopKind;
  frame: number;
  evening?: boolean;
  keeper?: React.ReactNode;
  customers?: React.ReactNode;
}> = ({ kind = "chai", frame, evening, keeper, customers }) => {
  const paan = kind === "paan";
  const dhaba = kind === "dhaba";
  const awn = paan ? ["#1E8449", "#ffffff"] : dhaba ? ["#E67E22", "#F7DC6F"] : ["#C0392B", "#ffffff"];
  const counterTop = 1330;
  return (
    <AbsoluteFill>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        {/* sky + neighbouring shops (back) */}
        <rect x={0} y={0} width={W} height={H} fill={evening ? "#6d4c8a" : "#f7c9a4"} />
        <rect x={0} y={0} width={W} height={520} fill={evening ? "#8e5a9b" : "#f9d9b8"} />
        <rect x={-20} y={300} width={140} height={1300} fill={evening ? "#4b5e8a" : "#7fb3d5"} stroke={OUT} strokeWidth={6} />
        <rect x={960} y={280} width={160} height={1320} fill={evening ? "#7a5c48" : "#e8b88a"} stroke={OUT} strokeWidth={6} />
        {/* stall frame */}
        <rect x={70} y={520} width={940} height={1060} fill="#A0522D" stroke={OUT} strokeWidth={8} />
        <rect x={100} y={720} width={880} height={620} fill={paan ? "#6d8f4e" : "#c98a55"} />
        {/* sign board */}
        <rect x={110} y={520} width={860} height={110} rx={12} fill={paan ? "#1E8449" : dhaba ? "#7B241C" : "#C0392B"} stroke={OUT} strokeWidth={8} />
        <rect x={124} y={532} width={832} height={86} rx={8} fill="none" stroke="#F7C531" strokeWidth={4} />
        <text x={540} y={592} textAnchor="middle" fontFamily={FONT_FAMILY} fontWeight={800} fontSize={58} fill="#FFE44D" stroke={OUT} strokeWidth={6} paintOrder="stroke">
          {paan ? "PAPPU PAAN BHANDAR" : dhaba ? "HIGHWAY KING DHABA" : "GOPAL CHAI CORNER"}
        </text>
        <text x={540} y={620} textAnchor="middle" fontFamily={FONT_FAMILY} fontWeight={700} fontSize={22} fill="#fff">
          {paan ? "MEETHA PAAN • SAADA PAAN • SAUNF" : dhaba ? "DAL • ROTI • PANEER • LASSI" : "CHAI • SAMOSA • PAKODA"}
        </text>
        {/* striped scalloped awning */}
        {Array.from({ length: 12 }).map((_, i) => (
          <path key={i} d={`M ${70 + i * 78.3} 635 L ${148.3 + i * 78.3} 635 L ${148.3 + i * 78.3} 700 A 39 26 0 0 1 ${70 + i * 78.3} 700 Z`} fill={awn[i % 2]} stroke={OUT} strokeWidth={5} />
        ))}
        <Garland y={705} frame={frame} />
        <Shelves y={800} paan={paan} />
        <Clock x={900} y={850} frame={frame} />
      </svg>
      {/* shopkeeper behind the counter */}
      {keeper}
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <CounterTop y={counterTop} frame={frame} paan={paan} />
        <rect x={80} y={counterTop} width={920} height={260} fill="#8B4513" stroke={OUT} strokeWidth={8} />
        <rect x={80} y={counterTop} width={920} height={26} fill="#A0522D" stroke={OUT} strokeWidth={6} />
        {[0, 1, 2].map((i) => (
          <g key={i}>
            <rect x={120 + i * 300} y={counterTop + 60} width={240} height={150} rx={8} fill="#7a3c12" stroke={OUT} strokeWidth={5} />
            <circle cx={240 + i * 300} cy={counterTop + 135} r={10} fill="#D4A017" stroke={OUT} strokeWidth={4} />
          </g>
        ))}
        {/* road */}
        <rect x={0} y={1590} width={W} height={H - 1590} fill={evening ? "#a3876f" : "#e2c9a0"} />
        {[[160, 1700], [520, 1780], [880, 1690], [300, 1860], [760, 1880]].map(([x, y], i) => (
          <ellipse key={i} cx={x} cy={y} rx={30} ry={8} fill="#c9ab80" opacity={0.7} />
        ))}
      </svg>
      {customers}
      {evening && <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(70,20,110,0.35), rgba(255,120,40,0.18))", mixBlendMode: "multiply" }} />}
    </AbsoluteFill>
  );
};

/** Inside the shop: back wall with shelves and clock, wide counter top in front (for close-ups). */
export const Interior: React.FC<{ frame: number; children?: React.ReactNode; dim?: number }> = ({ frame, children, dim = 0 }) => (
  <AbsoluteFill>
    <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
      <rect x={0} y={0} width={W} height={H} fill="#c98a55" />
      {Array.from({ length: 10 }).map((_, i) => (
        <rect key={i} x={i * 110} y={0} width={10} height={1250} fill="#b8794a" />
      ))}
      <Shelves y={360} />
      <Clock x={880} y={300} frame={frame} r={60} />
      <rect x={0} y={1250} width={W} height={60} fill="#A0522D" stroke={OUT} strokeWidth={6} />
      <rect x={0} y={1310} width={W} height={H - 1310} fill="#8B4513" />
      {[0, 1, 2].map((i) => (
        <line key={i} x1={0} y1={1400 + i * 160} x2={W} y2={1400 + i * 160} stroke="#6e3610" strokeWidth={6} />
      ))}
    </svg>
    {children}
    {dim > 0 && <AbsoluteFill style={{ background: `rgba(20,10,30,${dim})` }} />}
  </AbsoluteFill>
);
