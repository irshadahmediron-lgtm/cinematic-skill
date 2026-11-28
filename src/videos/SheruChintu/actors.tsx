import React from "react";

/* Our own flat-vector cat and mouse (orange tabby + beige mouse with a red scarf). Drawn around the feet at (0,0). */

const LINE = "#2b1b14";
const LW = 5;

export type CatFace = "happy" | "smug" | "angry" | "sad" | "cry" | "dizzy" | "wink" | "scared" | "worried";

export const Cat: React.FC<{
  frame: number;
  x: number;
  y: number;
  s?: number;
  face?: CatFace;
  armL?: number; // degrees, 0 = down, + = raise outward
  armR?: number;
  tilt?: number;
  flip?: boolean;
  run?: boolean;
  bandage?: boolean;
  bucket?: boolean;
  silhouette?: string; // fill colour for a silhouette version
  eyesColor?: string;
}> = ({ frame, x, y, s = 1, face = "happy", armL = 10, armR = 10, tilt = 0, flip = false, run = false, bandage = false, bucket = false, silhouette, eyesColor }) => {
  const sil = !!silhouette;
  const OR = sil ? silhouette! : "#F0973A";
  const DK = sil ? silhouette! : "#C9671F";
  const CR = sil ? silhouette! : "#FBE3C0";
  const ln = sil ? "none" : LINE;
  const breathe = 1 + Math.sin(frame / 12) * 0.015;
  const blink = !sil && face !== "dizzy" && (frame % 95 < 4 || frame % 230 < 4);
  const tail = Math.sin(frame / 10) * 10;
  const runBob = run ? Math.abs(Math.sin(frame / 3)) * -18 : 0;
  const legSwing = run ? Math.sin(frame / 3) * 30 : 0;
  const arm = (side: -1 | 1, a: number) => (
    <g transform={`translate(${side * 72},-205) rotate(${side * -a})`}>
      <rect x={-17} y={0} width={34} height={110} rx={17} fill={OR} stroke={ln} strokeWidth={LW} />
      <circle cx={0} cy={108} r={22} fill={CR} stroke={ln} strokeWidth={LW} />
    </g>
  );
  const eye = (side: -1 | 1) => {
    const cx = side * 40;
    const cy = -315;
    if (sil) return <ellipse cx={cx} cy={cy} rx={22} ry={12} fill={eyesColor ?? "#FFD43B"} transform={`rotate(${side * 18},${cx},${cy})`} />;
    if (blink) return <path d={`M ${cx - 24} ${cy} Q ${cx} ${cy + 14} ${cx + 24} ${cy}`} stroke={LINE} strokeWidth={6} fill="none" strokeLinecap="round" />;
    if (face === "dizzy")
      return <path d={`M ${cx} ${cy} m -2 0 a 4 4 0 1 1 8 0 a 9 9 0 1 1 -18 0 a 14 14 0 1 1 28 0 a 19 19 0 1 1 -38 0`} stroke={LINE} strokeWidth={4} fill="#fff" />;
    if (face === "wink" && side === 1) return <path d={`M ${cx - 24} ${cy + 2} Q ${cx} ${cy - 12} ${cx + 24} ${cy + 2}`} stroke={LINE} strokeWidth={6} fill="none" strokeLinecap="round" />;
    const lid = face === "angry" || face === "smug" ? 0.45 : face === "sad" || face === "cry" || face === "worried" ? 0.3 : 0;
    return (
      <g>
        <ellipse cx={cx} cy={cy} rx={27} ry={33} fill="#fff" stroke={LINE} strokeWidth={LW} />
        <circle cx={cx + side * 3} cy={cy + 6} r={17} fill="#3FAE5A" />
        <circle cx={cx + side * 3} cy={cy + 6} r={9} fill="#14110f" />
        <circle cx={cx + side * 3 + 5} cy={cy} r={4} fill="#fff" />
        {lid > 0 && (
          <path
            d={face === "angry" || face === "smug"
              ? `M ${cx - 30} ${cy - 36} L ${cx + 30} ${cy - 36} L ${cx + 30} ${cy - 36 + 66 * lid} L ${cx - 30} ${cy - 36 + 66 * lid + side * 12} Z`
              : `M ${cx - 30} ${cy - 36} L ${cx + 30} ${cy - 36} L ${cx + 30} ${cy - 36 + 66 * lid - side * 10} L ${cx - 30} ${cy - 36 + 66 * lid} Z`}
            fill={OR}
            stroke={LINE}
            strokeWidth={4}
          />
        )}
      </g>
    );
  };
  const mouth = (() => {
    if (sil) return null;
    switch (face) {
      case "angry":
        return <path d="M -30 -248 Q 0 -262 30 -248" stroke={LINE} strokeWidth={6} fill="none" strokeLinecap="round" />;
      case "sad":
      case "cry":
      case "worried":
        return <path d="M -24 -244 Q 0 -262 24 -244" stroke={LINE} strokeWidth={6} fill="none" strokeLinecap="round" />;
      case "scared":
      case "dizzy":
        return <ellipse cx={0} cy={-246} rx={16} ry={20} fill="#6b1d1d" stroke={LINE} strokeWidth={4} />;
      case "smug":
      case "wink":
        return <path d="M -26 -258 Q 0 -238 30 -262" stroke={LINE} strokeWidth={6} fill="none" strokeLinecap="round" />;
      default:
        return <path d="M -28 -258 Q -14 -238 0 -256 Q 14 -238 28 -258" stroke={LINE} strokeWidth={6} fill="none" strokeLinecap="round" />;
    }
  })();
  return (
    <g transform={`translate(${x},${y + runBob}) scale(${flip ? -s : s},${s}) rotate(${tilt + (run ? -8 : 0)})`}>
      {/* tail */}
      <path d={`M 70 -60 C 170 -60 ${190 + tail} -170 ${150 + tail} -230`} stroke={ln} strokeWidth={36} fill="none" strokeLinecap="round" />
      <path d={`M 70 -60 C 170 -60 ${190 + tail} -170 ${150 + tail} -230`} stroke={OR} strokeWidth={26} fill="none" strokeLinecap="round" />
      {/* feet */}
      <g transform={`rotate(${legSwing},-45,-40)`}>
        <ellipse cx={-45} cy={-10} rx={42} ry={22} fill={CR} stroke={ln} strokeWidth={LW} />
      </g>
      <g transform={`rotate(${-legSwing},45,-40)`}>
        <ellipse cx={45} cy={-10} rx={42} ry={22} fill={CR} stroke={ln} strokeWidth={LW} />
      </g>
      {/* body */}
      <g transform={`translate(0,-10) scale(1,${breathe}) translate(0,10)`}>
        <ellipse cx={0} cy={-125} rx={96} ry={122} fill={OR} stroke={ln} strokeWidth={LW} />
        {!sil && (
          <>
            <ellipse cx={0} cy={-108} rx={56} ry={86} fill={CR} />
            <path d="M -92 -150 q 22 6 34 -4 M -96 -110 q 24 6 36 -4 M 92 -150 q -22 6 -34 -4 M 96 -110 q -24 6 -36 -4" stroke={DK} strokeWidth={8} fill="none" strokeLinecap="round" />
          </>
        )}
      </g>
      {arm(-1, armL)}
      {arm(1, armR)}
      {/* head */}
      <g transform={`translate(0,${Math.sin(frame / 12) * 2})`}>
        <path d="M -98 -350 L -86 -432 L -30 -392 Z" fill={OR} stroke={ln} strokeWidth={LW} strokeLinejoin="round" />
        <path d="M 98 -350 L 86 -432 L 30 -392 Z" fill={OR} stroke={ln} strokeWidth={LW} strokeLinejoin="round" />
        {!sil && <path d="M -86 -360 L -80 -414 L -46 -388 Z M 86 -360 L 80 -414 L 46 -388 Z" fill="#F3A2A8" />}
        <ellipse cx={0} cy={-300} rx={112} ry={100} fill={OR} stroke={ln} strokeWidth={LW} />
        {!sil && (
          <>
            <ellipse cx={-62} cy={-262} rx={46} ry={34} fill={CR} />
            <ellipse cx={62} cy={-262} rx={46} ry={34} fill={CR} />
            <path d="M -14 -396 l 6 26 M 0 -400 l 0 28 M 14 -396 l -6 26" stroke={DK} strokeWidth={8} strokeLinecap="round" />
            <path d="M -12 -282 L 12 -282 L 0 -268 Z" fill="#E86F88" stroke={LINE} strokeWidth={3} strokeLinejoin="round" />
            <path d="M -40 -270 L -110 -284 M -40 -262 L -112 -258 M 40 -270 L 110 -284 M 40 -262 L 112 -258" stroke={LINE} strokeWidth={3} />
          </>
        )}
        {eye(-1)}
        {eye(1)}
        {!sil && (face === "angry" || face === "smug") && (
          <path d="M -70 -356 L -16 -340 M 70 -356 L 16 -340" stroke={LINE} strokeWidth={9} strokeLinecap="round" />
        )}
        {!sil && (face === "sad" || face === "cry" || face === "worried") && (
          <path d="M -66 -350 L -18 -362 M 66 -350 L 18 -362" stroke={LINE} strokeWidth={8} strokeLinecap="round" />
        )}
        {mouth}
        {face === "cry" && !sil && (
          <>
            <path d={`M -44 -282 q -8 ${30 + (frame % 20)} 0 ${40 + (frame % 20)}`} stroke="#6EC6FF" strokeWidth={10} fill="none" strokeLinecap="round" />
            <path d={`M 44 -282 q 8 ${30 + ((frame + 10) % 20)} 0 ${40 + ((frame + 10) % 20)}`} stroke="#6EC6FF" strokeWidth={10} fill="none" strokeLinecap="round" />
          </>
        )}
        {bandage && (
          <g>
            <rect x={-70} y={-410} width={140} height={30} rx={8} fill="#fff" stroke={LINE} strokeWidth={4} transform="rotate(-12,0,-395)" />
            <rect x={30} y={-300} width={46} height={20} rx={6} fill="#f6d7b0" stroke={LINE} strokeWidth={3} transform="rotate(30,53,-290)" />
          </g>
        )}
        {bucket && (
          <g transform={`rotate(${Math.sin(frame / 5) * 6},0,-390)`}>
            <path d="M -70 -470 L 70 -470 L 56 -380 L -56 -380 Z" fill="#E5733A" stroke={LINE} strokeWidth={LW} strokeLinejoin="round" />
            <rect x={-74} y={-478} width={148} height={16} rx={6} fill="#F58A4E" stroke={LINE} strokeWidth={4} />
          </g>
        )}
      </g>
    </g>
  );
};

export type MouseFace = "happy" | "scared" | "laugh" | "sad" | "love";

export const Mouse: React.FC<{ frame: number; x: number; y: number; s?: number; face?: MouseFace; flip?: boolean; run?: boolean; bindle?: boolean; cheese?: boolean }> = ({
  frame,
  x,
  y,
  s = 1,
  face = "happy",
  flip = false,
  run = false,
  bindle = false,
  cheese = false,
}) => {
  const bob = run ? Math.abs(Math.sin(frame / 2.5)) * -10 : Math.sin(frame / 10) * 2;
  const shiver = face === "scared" ? Math.sin(frame * 2) * 3 : 0;
  const blink = frame % 80 < 3;
  return (
    <g transform={`translate(${x + shiver},${y + bob}) scale(${flip ? -s : s},${s})`}>
      <path d={`M 34 -24 C 90 -20 100 -70 ${70 + Math.sin(frame / 8) * 10} -90`} stroke={LINE} strokeWidth={9} fill="none" strokeLinecap="round" />
      <path d={`M 34 -24 C 90 -20 100 -70 ${70 + Math.sin(frame / 8) * 10} -90`} stroke="#E9A6A6" strokeWidth={4} fill="none" strokeLinecap="round" />
      <ellipse cx={-18} cy={-6} rx={18} ry={9} fill="#E9A6A6" stroke={LINE} strokeWidth={4} />
      <ellipse cx={18} cy={-6} rx={18} ry={9} fill="#E9A6A6" stroke={LINE} strokeWidth={4} />
      <ellipse cx={0} cy={-52} rx={40} ry={48} fill="#D9C2A3" stroke={LINE} strokeWidth={LW} />
      <ellipse cx={0} cy={-44} rx={24} ry={32} fill="#F4E6D2" />
      {/* red scarf */}
      <path d="M -34 -86 Q 0 -70 34 -86 L 30 -74 Q 0 -60 -30 -74 Z" fill="#D7372E" stroke={LINE} strokeWidth={3} />
      <path d="M 18 -76 L 30 -46 L 18 -48 Z" fill="#D7372E" stroke={LINE} strokeWidth={3} />
      <g transform="translate(0,-118)">
        <circle cx={-38} cy={-30} r={26} fill="#D9C2A3" stroke={LINE} strokeWidth={LW} />
        <circle cx={-38} cy={-30} r={15} fill="#F3A2A8" />
        <circle cx={38} cy={-30} r={26} fill="#D9C2A3" stroke={LINE} strokeWidth={LW} />
        <circle cx={38} cy={-30} r={15} fill="#F3A2A8" />
        <ellipse cx={0} cy={0} rx={42} ry={38} fill="#D9C2A3" stroke={LINE} strokeWidth={LW} />
        {face === "laugh" || face === "love" || blink ? (
          <>
            <path d="M -22 -6 q 8 -10 16 0 M 6 -6 q 8 -10 16 0" stroke={LINE} strokeWidth={4} fill="none" strokeLinecap="round" />
          </>
        ) : (
          <>
            <ellipse cx={-14} cy={-6} rx={7} ry={face === "scared" ? 11 : 9} fill="#14110f" />
            <ellipse cx={14} cy={-6} rx={7} ry={face === "scared" ? 11 : 9} fill="#14110f" />
            <circle cx={-12} cy={-9} r={2.5} fill="#fff" />
            <circle cx={16} cy={-9} r={2.5} fill="#fff" />
          </>
        )}
        <circle cx={0} cy={10} r={7} fill="#E86F88" stroke={LINE} strokeWidth={3} />
        {face === "scared" ? (
          <ellipse cx={0} cy={24} rx={7} ry={8} fill="#6b1d1d" />
        ) : face === "sad" ? (
          <path d="M -10 28 Q 0 20 10 28" stroke={LINE} strokeWidth={3} fill="none" strokeLinecap="round" />
        ) : (
          <path d="M -12 20 Q 0 32 12 20" stroke={LINE} strokeWidth={3} fill={face === "laugh" ? "#6b1d1d" : "none"} strokeLinecap="round" />
        )}
        {face === "love" && <path d="M 30 -50 c -6 -10 -20 -4 -14 6 l 14 12 l 14 -12 c 6 -10 -8 -16 -14 -6 Z" fill="#E8434F" />}
      </g>
      {bindle && (
        <g transform="translate(-30,-90) rotate(-30)">
          <line x1={0} y1={0} x2={0} y2={-110} stroke="#8B5A2B" strokeWidth={8} strokeLinecap="round" />
          <circle cx={0} cy={-116} r={24} fill="#E74C3C" stroke={LINE} strokeWidth={4} />
          <circle cx={-8} cy={-122} r={4} fill="#fff" />
          <circle cx={8} cy={-110} r={4} fill="#fff" />
        </g>
      )}
      {cheese && <path d="M 30 -60 L 90 -40 L 90 -10 L 30 -20 Z" fill="#FFD24A" stroke={LINE} strokeWidth={4} strokeLinejoin="round" />}
    </g>
  );
};
