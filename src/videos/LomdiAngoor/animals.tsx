import React from "react";

/* Paper cut-out animals. Each is drawn around its feet at (0,0), facing right, and wrapped in the paper filter. */

const INK = "#2a1a12";

export const Fox: React.FC<{ frame: number; x: number; y: number; s?: number; noseUp?: number; walk?: boolean; flip?: boolean }> = ({
  frame,
  x,
  y,
  s = 1,
  noseUp = 1,
  walk = true,
  flip = false,
}) => {
  const step = walk ? Math.sin(frame / 4) : 0;
  const bob = walk ? Math.abs(Math.sin(frame / 4)) * -6 : Math.sin(frame / 14) * 2;
  const tail = Math.sin(frame / 9) * 6;
  const leg = (lx: number, phase: number, dark: string) => (
    <g transform={`translate(${lx},-92) rotate(${step * 18 * phase})`}>
      <rect x={-13} y={0} width={26} height={92} rx={12} fill={dark} />
      <ellipse cx={4} cy={90} rx={18} ry={9} fill="#1c120c" />
    </g>
  );
  return (
    <g transform={`translate(${x},${y}) scale(${flip ? -s : s},${s})`} filter="url(#paper)">
      {leg(-70, -1, "#5a2f17")}
      {leg(60, 1, "#5a2f17")}
      <g transform={`translate(0,${bob})`}>
        {/* tail */}
        <g transform={`rotate(${tail},-110,-120)`}>
          <path d="M -105 -118 C -215 -95 -290 -175 -255 -262 C -215 -238 -168 -186 -92 -152 Z" fill="#e2702a" />
          <path d="M -255 -262 C -250 -235 -238 -214 -222 -200 C -235 -215 -262 -222 -272 -238 Z" fill="#fbf4e8" />
        </g>
        {/* body + belly */}
        <ellipse cx={-10} cy={-128} rx={125} ry={64} fill="#e8762e" />
        <ellipse cx={22} cy={-104} rx={74} ry={32} fill="#f6e6cf" />
        {leg(-40, 1, "#6b3a1e")}
        {leg(85, -1, "#6b3a1e")}
        {/* head, tilted up when proud */}
        <g transform={`translate(112,-182) rotate(${-14 * noseUp})`}>
          <path d="M -40 -48 L -30 -112 L 4 -60 Z" fill="#e8762e" />
          <path d="M -32 -60 L -28 -96 L -10 -64 Z" fill="#3a2015" />
          <path d="M 2 -58 L 28 -114 L 40 -52 Z" fill="#e8762e" />
          <path d="M 10 -60 L 26 -96 L 32 -58 Z" fill="#3a2015" />
          <path d="M -66 8 C -70 -62 30 -78 82 -24 L 140 -6 C 108 22 34 44 -46 38 Z" fill="#ee7f33" />
          <path d="M -8 30 C 36 32 96 16 136 -2 C 104 24 34 44 -36 38 Z" fill="#fbf4e8" />
          <circle cx={140} cy={-6} r={12} fill="#1c120c" />
          {/* smug closed eye */}
          <path d="M 18 -26 Q 36 -14 54 -24" stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />
          <path d="M 60 14 Q 80 22 100 12" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
        </g>
      </g>
    </g>
  );
};

export const Monkey: React.FC<{ frame: number; x: number; y: number; s?: number; laugh?: boolean }> = ({ frame, x, y, s = 1, laugh = true }) => {
  const shake = laugh ? Math.sin(frame / 2.2) * 4 : 0;
  return (
    <g transform={`translate(${x},${y + Math.abs(shake)}) scale(${s})`} filter="url(#paper)">
      {/* tail curling around the branch */}
      <path d="M 30 -30 C 90 -10 100 50 60 60 C 40 62 36 46 50 44" stroke="#7a4a2a" strokeWidth={14} fill="none" strokeLinecap="round" />
      <ellipse cx={0} cy={-60} rx={52} ry={62} fill="#8a5530" />
      <ellipse cx={0} cy={-48} rx={32} ry={40} fill="#e2b98c" />
      {/* arms: one holding belly, one pointing */}
      <path d="M -40 -80 C -90 -90 -120 -70 -150 -86" stroke="#8a5530" strokeWidth={22} strokeLinecap="round" fill="none" />
      <circle cx={-152} cy={-86} r={14} fill="#e2b98c" />
      <path d="M 40 -76 C 50 -40 20 -30 0 -34" stroke="#8a5530" strokeWidth={22} strokeLinecap="round" fill="none" />
      <g transform={`translate(0,-140) rotate(${shake})`}>
        <circle cx={-48} cy={0} r={20} fill="#e2b98c" />
        <circle cx={48} cy={0} r={20} fill="#e2b98c" />
        <circle r={50} fill="#8a5530" />
        <path d="M -38 6 C -42 -30 -8 -34 0 -14 C 8 -34 42 -30 38 6 C 36 40 -36 40 -38 6 Z" fill="#e2b98c" />
        <path d="M -24 -10 Q -16 -18 -8 -10" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
        <path d="M 8 -10 Q 16 -18 24 -10" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
        <path d="M -20 10 Q 0 40 20 10 Z" fill="#7a1e1e" />
      </g>
    </g>
  );
};

export const Crow: React.FC<{ frame: number; x: number; y: number; s?: number }> = ({ frame, x, y, s = 1 }) => {
  const caw = Math.max(0, Math.sin(frame / 3)) * 10;
  return (
    <g transform={`translate(${x},${y}) scale(${s})`} filter="url(#paper)">
      <path d="M -60 -40 C -80 -60 -110 -60 -130 -50 C -100 -40 -80 -30 -60 -20 Z" fill="#1f2433" />
      <ellipse cx={-10} cy={-45} rx={58} ry={38} fill="#2b3145" />
      <path d="M -40 -50 C -10 -70 30 -60 40 -40 C 10 -40 -20 -30 -40 -50 Z" fill="#3a4258" />
      <circle cx={40} cy={-80} r={30} fill="#2b3145" />
      <path d={`M 62 -86 L 104 ${-80 - caw * 0.2} L 64 -78 Z`} fill="#4a4f5e" />
      <path d={`M 62 -76 L 98 ${-66 + caw} L 62 -70 Z`} fill="#4a4f5e" />
      <circle cx={48} cy={-88} r={6} fill="#f5f0e6" />
      <circle cx={50} cy={-88} r={3} fill="#111" />
      <rect x={-20} y={-12} width={6} height={14} fill="#4a4f5e" />
      <rect x={4} y={-12} width={6} height={14} fill="#4a4f5e" />
    </g>
  );
};

export const Hare: React.FC<{ frame: number; x: number; y: number; s?: number }> = ({ frame, x, y, s = 1 }) => {
  const shake = Math.sin(frame / 2.4) * 3;
  return (
    <g transform={`translate(${x},${y}) scale(${s})`} filter="url(#paper)">
      <ellipse cx={0} cy={-60} rx={58} ry={62} fill="#c9c2b6" />
      <ellipse cx={8} cy={-44} rx={34} ry={38} fill="#f3eee4" />
      <circle cx={-56} cy={-30} r={18} fill="#f3eee4" />
      <ellipse cx={-20} cy={-4} rx={30} ry={12} fill="#b8b0a2" />
      <ellipse cx={34} cy={-4} rx={30} ry={12} fill="#b8b0a2" />
      <g transform={`translate(10,-136) rotate(${shake})`}>
        <ellipse cx={-22} cy={-78} rx={14} ry={52} fill="#c9c2b6" transform="rotate(-12,-22,-78)" />
        <ellipse cx={-22} cy={-78} rx={7} ry={40} fill="#e9b7b2" transform="rotate(-12,-22,-78)" />
        <ellipse cx={22} cy={-76} rx={14} ry={52} fill="#c9c2b6" transform="rotate(14,22,-76)" />
        <ellipse cx={22} cy={-76} rx={7} ry={40} fill="#e9b7b2" transform="rotate(14,22,-76)" />
        <circle r={44} fill="#d4cdc1" />
        <path d="M -24 -8 Q -16 -16 -8 -8" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
        <path d="M 8 -8 Q 16 -16 24 -8" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
        <circle cx={0} cy={6} r={6} fill="#d98a8a" />
        <path d="M -16 16 Q 0 38 16 16 Z" fill="#7a1e1e" />
      </g>
    </g>
  );
};

/** A bunch of grapes (dark purple balls with highlights), swaying from its stem. */
export const Grapes: React.FC<{ frame: number; x: number; y: number; s?: number; seed?: number }> = ({ frame, x, y, s = 1, seed = 0 }) => {
  const rows = [5, 4, 4, 3, 2, 1];
  const sway = Math.sin(frame / 20 + seed) * 4;
  return (
    <g transform={`translate(${x},${y}) rotate(${sway}) scale(${s})`} filter="url(#paper)">
      <path d="M 0 -30 C 6 -14 -4 -6 0 6" stroke="#5a3d1e" strokeWidth={7} fill="none" />
      {rows.map((n, r) =>
        Array.from({ length: n }).map((_, i) => {
          const cx = (i - (n - 1) / 2) * 30;
          const cy = 18 + r * 26;
          return (
            <g key={`${r}-${i}`}>
              <circle cx={cx} cy={cy} r={17} fill={(r + i) % 3 === 0 ? "#3b1f4f" : "#4b2763"} />
              <circle cx={cx - 5} cy={cy - 6} r={4.5} fill="#b79ad0" opacity={0.75} />
            </g>
          );
        }),
      )}
    </g>
  );
};

/** Vine leaf (5 lobes) with veins. */
export const Leaf: React.FC<{ x: number; y: number; s?: number; r?: number; c?: string }> = ({ x, y, s = 1, r = 0, c = "#4f8a3a" }) => (
  <g transform={`translate(${x},${y}) rotate(${r}) scale(${s})`}>
    <path d="M 0 0 C -20 -10 -60 -6 -64 -36 C -44 -38 -40 -58 -50 -76 C -24 -70 -12 -90 0 -104 C 12 -90 24 -70 50 -76 C 40 -58 44 -38 64 -36 C 60 -6 20 -10 0 0 Z" fill={c} />
    <path d="M 0 0 L 0 -90 M 0 -40 L -44 -56 M 0 -40 L 44 -56 M 0 -20 L -40 -26 M 0 -20 L 40 -26" stroke="#3a6a2a" strokeWidth={3} fill="none" />
  </g>
);
