import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { OUT } from "../../components/fx";
import { FONT_FAMILY } from "../../fonts";

/** Smooth camera move within a scene (local frames), plus optional shake impulses. */
export const Camera: React.FC<{
  children: React.ReactNode;
  len: number;
  from?: { s: number; x: number; y: number };
  to?: { s: number; x: number; y: number };
  shakes?: number[];
  originY?: number;
}> = ({ children, len, from = { s: 1, x: 0, y: 0 }, to = { s: 1.08, x: 0, y: 0 }, shakes = [], originY = 1100 }) => {
  const frame = useCurrentFrame();
  const t = interpolate(frame, [0, len], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.sin) });
  const s = from.s + (to.s - from.s) * t;
  const x = from.x + (to.x - from.x) * t;
  const y = from.y + (to.y - from.y) * t;
  let sx = 0;
  let sy = 0;
  for (const at of shakes) {
    const d = frame - at;
    if (d >= 0 && d < 14) {
      const amp = 22 * (1 - d / 14);
      sx += Math.sin(d * 2.3) * amp;
      sy += Math.cos(d * 3.1) * amp * 0.7;
    }
  }
  return (
    <AbsoluteFill style={{ transform: `translate(${x + sx}px,${y + sy}px) scale(${s})`, transformOrigin: `540px ${originY}px` }}>
      {children}
    </AbsoluteFill>
  );
};

const Coach: React.FC<{ x: number; y: number; color: string }> = ({ x, y, color }) => (
  <g transform={`translate(${x},${y})`}>
    <rect x={0} y={0} width={640} height={250} rx={26} fill={color} stroke={OUT} strokeWidth={8} />
    <rect x={0} y={150} width={640} height={30} fill="#F1C40F" stroke={OUT} strokeWidth={6} />
    {[0, 1, 2, 3, 4].map((i) => (
      <rect key={i} x={40 + i * 118} y={40} width={80} height={80} rx={12} fill="#FFE8A3" stroke={OUT} strokeWidth={6} />
    ))}
    {[0, 1, 2, 3, 4].map((i) => (
      <line key={`b${i}`} x1={48 + i * 118} y1={60 + 0} x2={112 + i * 118} y2={60} stroke={OUT} strokeWidth={4} opacity={0.5} />
    ))}
    <circle cx={110} cy={262} r={30} fill="#333" stroke={OUT} strokeWidth={6} />
    <circle cx={530} cy={262} r={30} fill="#333" stroke={OUT} strokeWidth={6} />
  </g>
);

/** Railway platform at golden hour. `trainSpeed` px/frame (0 = parked). `dim` darkens for drama. */
export const Platform: React.FC<{ trainSpeed?: number; trainStart?: number; dim?: number; red?: number; children?: React.ReactNode }> = ({
  trainSpeed = 26,
  trainStart = 0,
  dim = 0,
  red = 0,
  children,
}) => {
  const frame = useCurrentFrame();
  const trainX = (trainStart + frame * trainSpeed) % 2700;
  const swing = Math.sin(frame / 18) * 7;
  return (
    <AbsoluteFill>
      {/* BACKGROUND: sky, sun, city */}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, #ff7e5f 0%, #feb47b 38%, #ffd88a 60%, #ffe9b0 75%)" }} />
      <div
        style={{
          position: "absolute",
          left: 640,
          top: 520,
          width: 260,
          height: 260,
          borderRadius: "50%",
          background: "radial-gradient(circle, #fff6c8 0%, #ffd36b 45%, rgba(255,200,90,0) 70%)",
          transform: `scale(${1 + Math.sin(frame / 30) * 0.03})`,
        }}
      />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {/* distant city */}
        <g transform={`translate(${-frame * 0.3},0)`} opacity={0.55}>
          {Array.from({ length: 16 }).map((_, i) => {
            const h = 120 + ((i * 73) % 160);
            return <rect key={i} x={i * 90 - 40} y={1000 - h} width={78} height={h + 40} fill="#c0607a" />;
          })}
        </g>
        {/* overhead wires */}
        <path d="M -20 760 Q 540 820 1100 760" stroke={OUT} strokeWidth={4} fill="none" opacity={0.6} />
        <path d="M -20 790 Q 540 850 1100 790" stroke={OUT} strokeWidth={3} fill="none" opacity={0.5} />
        {/* track bed */}
        <rect x={0} y={1110} width={1080} height={70} fill="#6b4f3a" />
        {/* train (moving, middle-back layer) */}
        <g transform={`translate(${1080 - trainX},0)`}>
          {[0, 1, 2, 3].map((i) => (
            <Coach key={i} x={i * 670} y={860} color={i % 2 ? "#1f4e8c" : "#2c63a8"} />
          ))}
        </g>
        {/* motion streaks while the train runs */}
        {trainSpeed > 0 &&
          [0, 1, 2].map((i) => (
            <line
              key={i}
              x1={((frame * 50 + i * 400) % 1400) - 200}
              y1={900 + i * 70}
              x2={((frame * 50 + i * 400) % 1400) - 20}
              y2={900 + i * 70}
              stroke="#fff"
              strokeWidth={6}
              opacity={0.35}
              strokeLinecap="round"
            />
          ))}
        {/* PLATFORM (middle) */}
        <polygon points="0,1180 1080,1180 1080,1920 0,1920" fill="#d9c7a7" />
        <rect x={0} y={1172} width={1080} height={26} fill="#F1C40F" stroke={OUT} strokeWidth={6} />
        {Array.from({ length: 9 }).map((_, i) => (
          <line key={i} x1={540 + (i - 4) * 60} y1={1198} x2={540 + (i - 4) * 260} y2={1920} stroke="#b8a586" strokeWidth={4} />
        ))}
        {[1320, 1500, 1720].map((y) => (
          <line key={y} x1={0} y1={y} x2={1080} y2={y} stroke="#b8a586" strokeWidth={4} />
        ))}
        {/* chai stall behind Gopal (left) */}
        <g>
          <rect x={30} y={1000} width={330} height={300} rx={14} fill="#8B4513" stroke={OUT} strokeWidth={8} />
          <rect x={30} y={1000} width={330} height={40} fill="#A0522D" stroke={OUT} strokeWidth={6} />
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x={60 + i * 72} y={960} width={44} height={44} rx={6} fill="#f6e7d0" stroke={OUT} strokeWidth={5} />
          ))}
          <rect x={20} y={830} width={350} height={110} rx={16} fill="#E74C3C" stroke={OUT} strokeWidth={8} />
          <text x={195} y={912} textAnchor="middle" fontFamily={FONT_FAMILY} fontWeight={800} fontSize={74} fill="#FFE44D" stroke={OUT} strokeWidth={8} paintOrder="stroke">
            CHAI
          </text>
          {/* stove glow */}
          <ellipse cx={290} cy={995} rx={50} ry={14} fill="#ff7a00" opacity={0.6 + Math.sin(frame / 4) * 0.2} />
        </g>
        {/* station bench (right) */}
        <g>
          <rect x={760} y={1250} width={300} height={26} rx={8} fill="#2E86DE" stroke={OUT} strokeWidth={6} />
          <rect x={760} y={1200} width={300} height={22} rx={8} fill="#2E86DE" stroke={OUT} strokeWidth={6} />
          <rect x={790} y={1270} width={18} height={70} fill="#555" stroke={OUT} strokeWidth={5} />
          <rect x={1010} y={1270} width={18} height={70} fill="#555" stroke={OUT} strokeWidth={5} />
        </g>
        {/* canopy */}
        <rect x={0} y={0} width={1080} height={70} fill="#5b3a29" />
        <path d="M 0 70 L 1080 70 L 1080 100 L 0 100 Z" fill="#7a4f37" stroke={OUT} strokeWidth={6} />
      </svg>
      {children}
      {/* FOREGROUND: hanging bulb + pillar */}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        <g transform={`rotate(${swing},150,100)`}>
          <line x1={150} y1={100} x2={150} y2={330} stroke={OUT} strokeWidth={6} />
          <path d="M 105 330 L 195 330 L 175 300 L 125 300 Z" fill="#333" stroke={OUT} strokeWidth={6} />
          <circle cx={150} cy={360} r={30} fill="#FFF3B0" stroke={OUT} strokeWidth={6} />
          <circle cx={150} cy={360} r={110} fill="#FFE8A3" opacity={0.22} />
        </g>
        <rect x={-30} y={0} width={110} height={1920} fill="#3d2618" opacity={0.95} style={{ filter: "blur(3px)" }} />
        <rect x={60} y={0} width={14} height={1920} fill="#5e3b26" opacity={0.9} style={{ filter: "blur(3px)" }} />
      </svg>
      {dim > 0 && <AbsoluteFill style={{ background: `rgba(15,5,30,${dim})` }} />}
      {red > 0 && <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 45%, rgba(255,40,60,${red * 0.25}) 0%, rgba(120,0,20,${red * 0.75}) 80%)` }} />}
    </AbsoluteFill>
  );
};

export const Kite: React.FC<{ x: number; y: number; size?: number; color?: string; color2?: string; rot?: number; tailPhase?: number }> = ({
  x,
  y,
  size = 1,
  color = "#E74C3C",
  color2 = "#F1C40F",
  rot = 0,
  tailPhase = 0,
}) => (
  <g transform={`translate(${x},${y}) rotate(${rot}) scale(${size})`}>
    <path d={`M 0 60 Q ${12 + Math.sin(tailPhase) * 20} 110 ${-8 + Math.sin(tailPhase + 1) * 22} 160`} stroke={OUT} strokeWidth={5} fill="none" />
    <path d="M 0 -70 L 55 0 L 0 70 L -55 0 Z" fill={color} stroke={OUT} strokeWidth={7} strokeLinejoin="round" />
    <path d="M 0 -70 L 55 0 L 0 0 Z" fill={color2} />
    <path d="M 0 -70 L 55 0 L 0 70 L -55 0 Z" fill="none" stroke={OUT} strokeWidth={7} strokeLinejoin="round" />
    <line x1={0} y1={-70} x2={0} y2={70} stroke={OUT} strokeWidth={4} />
    <line x1={-55} y1={0} x2={55} y2={0} stroke={OUT} strokeWidth={4} />
  </g>
);

/** Rooftop on Makar Sankranti (flashback). */
export const Rooftop: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  const frame = useCurrentFrame();
  const kites = [
    { x: 160, y: 360, s: 0.5, c: "#9B59B6", c2: "#fff" },
    { x: 420, y: 250, s: 0.4, c: "#2ECC71", c2: "#F1C40F" },
    { x: 860, y: 420, s: 0.55, c: "#E67E22", c2: "#fff" },
    { x: 700, y: 200, s: 0.35, c: "#3498DB", c2: "#E74C3C" },
    { x: 300, y: 620, s: 0.3, c: "#E91E63", c2: "#fff" },
  ];
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, #6ec6ff 0%, #a8dcff 50%, #e3f5ff 80%)" }} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {/* sun + clouds */}
        <circle cx={880} cy={180} r={80} fill="#FFF3B0" />
        <circle cx={880} cy={180} r={150} fill="#FFF3B0" opacity={0.3} />
        {[0, 1, 2].map((i) => {
          const cx = ((i * 420 + frame * (0.6 + i * 0.2)) % 1400) - 200;
          const cy = 140 + i * 230;
          return (
            <g key={i} opacity={0.9}>
              <ellipse cx={cx} cy={cy} rx={120} ry={46} fill="#fff" />
              <ellipse cx={cx + 60} cy={cy - 30} rx={70} ry={50} fill="#fff" />
              <ellipse cx={cx - 50} cy={cy - 20} rx={60} ry={40} fill="#fff" />
            </g>
          );
        })}
        {/* far kites (background) */}
        {kites.map((k, i) => (
          <Kite
            key={i}
            x={k.x + Math.sin(frame / 20 + i) * 18}
            y={k.y + Math.cos(frame / 25 + i * 2) * 14}
            size={k.s}
            color={k.c}
            color2={k.c2}
            rot={Math.sin(frame / 15 + i) * 10}
            tailPhase={frame / 6 + i}
          />
        ))}
        {/* birds */}
        {[0, 1, 2].map((i) => {
          const bx = ((frame * 4 + i * 90) % 1300) - 100;
          const by = 520 + i * 26 + Math.sin(frame / 5 + i) * 6;
          const w = Math.sin(frame / 3 + i) * 10;
          return <path key={i} d={`M ${bx - 18} ${by + w} Q ${bx - 8} ${by - 6} ${bx} ${by} Q ${bx + 8} ${by - 6} ${bx + 18} ${by + w}`} stroke={OUT} strokeWidth={4} fill="none" />;
        })}
        {/* city rooftops (middle-back) */}
        {Array.from({ length: 8 }).map((_, i) => {
          const colors = ["#F8C471", "#F1948A", "#85C1E9", "#F7DC6F", "#BB8FCE", "#82E0AA", "#F0B27A", "#AED6F1"];
          const h = 220 + ((i * 97) % 200);
          const x = i * 140 - 30;
          return (
            <g key={i}>
              <rect x={x} y={1300 - h} width={150} height={h + 100} fill={colors[i]} stroke={OUT} strokeWidth={6} />
              {[0, 1].map((r) => (
                <rect key={r} x={x + 25} y={1300 - h + 40 + r * 90} width={36} height={46} fill="#5d6d7e" stroke={OUT} strokeWidth={4} />
              ))}
              {i % 2 === 0 && (
                <g>
                  <rect x={x + 80} y={1300 - h - 70} width={56} height={70} rx={10} fill="#1c1c1c" stroke={OUT} strokeWidth={5} />
                  <ellipse cx={x + 108} cy={1300 - h - 70} rx={28} ry={8} fill="#333" stroke={OUT} strokeWidth={4} />
                </g>
              )}
            </g>
          );
        })}
        {/* our roof floor */}
        <rect x={0} y={1380} width={1080} height={540} fill="#c96f4a" />
        <rect x={0} y={1380} width={1080} height={20} fill="#a8573a" />
        {[1500, 1640, 1800].map((y) => (
          <line key={y} x1={0} y1={y} x2={1080} y2={y} stroke="#b05f3f" strokeWidth={4} />
        ))}
        {/* clothesline with a dupatta */}
        <path d="M 40 1060 Q 540 1110 1040 1060" stroke={OUT} strokeWidth={4} fill="none" />
        <path
          d={`M 700 1086 L 840 1083 L ${835 + Math.sin(frame / 10) * 8} 1230 L ${705 + Math.sin(frame / 10 + 1) * 8} 1236 Z`}
          fill="#E91E63"
          stroke={OUT}
          strokeWidth={5}
        />
        <line x1={40} y1={1060} x2={40} y2={1400} stroke={OUT} strokeWidth={10} />
        <line x1={1040} y1={1060} x2={1040} y2={1400} stroke={OUT} strokeWidth={10} />
      </svg>
      {children}
      {/* FOREGROUND parapet */}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        <rect x={-10} y={1790} width={1100} height={140} fill="#e8d5b5" stroke={OUT} strokeWidth={8} />
        <rect x={-10} y={1770} width={1100} height={34} fill="#d1bb95" stroke={OUT} strokeWidth={6} />
        {/* warm flashback haze */}
      </svg>
      <AbsoluteFill style={{ background: "rgba(255,210,140,0.12)", mixBlendMode: "multiply" }} />
    </AbsoluteFill>
  );
};
