import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Vignette } from "../../components/fx";

/*
 * Layered paper cut-out night scene: a white rabbit hops across cut-paper hills under a paper moon.
 * Every layer is one flat sheet: soft shadow on the sheet behind it, plus a lighter sliver along the
 * lower edge that shows the paper's thickness. Light paper-fibre texture on every sheet.
 */

const W = 1080;
const H = 1920;

const Defs: React.FC = () => (
  <defs>
    {/* sheet: fibre texture + soft shadow cast on the sheet behind */}
    <filter id="sheet" x="-10%" y="-10%" width="120%" height="130%" colorInterpolationFilters="sRGB">
      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={3} seed={4} result="fib" />
      <feColorMatrix in="fib" type="saturate" values="0" result="fibG" />
      <feComponentTransfer in="fibG" result="fibT">
        <feFuncR type="linear" slope={0.22} intercept={0.86} />
        <feFuncG type="linear" slope={0.22} intercept={0.86} />
        <feFuncB type="linear" slope={0.22} intercept={0.86} />
        <feFuncA type="linear" slope={0} intercept={1} />
      </feComponentTransfer>
      <feBlend in="SourceGraphic" in2="fibT" mode="multiply" result="tex" />
      <feComposite in="tex" in2="SourceGraphic" operator="in" result="texIn" />
      <feDropShadow in="texIn" dx={0} dy={10} stdDeviation={9} floodColor="#050815" floodOpacity={0.55} />
    </filter>
    <filter id="sheetSoft" x="-10%" y="-10%" width="120%" height="130%" colorInterpolationFilters="sRGB">
      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={3} seed={9} result="fib" />
      <feColorMatrix in="fib" type="saturate" values="0" result="fibG" />
      <feComponentTransfer in="fibG" result="fibT">
        <feFuncR type="linear" slope={0.2} intercept={0.88} />
        <feFuncG type="linear" slope={0.2} intercept={0.88} />
        <feFuncB type="linear" slope={0.2} intercept={0.88} />
        <feFuncA type="linear" slope={0} intercept={1} />
      </feComponentTransfer>
      <feBlend in="SourceGraphic" in2="fibT" mode="multiply" result="tex" />
      <feComposite in="tex" in2="SourceGraphic" operator="in" result="texIn" />
      <feDropShadow in="texIn" dx={0} dy={5} stdDeviation={5} floodColor="#050815" floodOpacity={0.45} />
    </filter>
    <filter id="blurShadow">
      <feGaussianBlur stdDeviation={6} />
    </filter>
  </defs>
);

/** One sheet of paper: lighter sliver (thickness) just below, the sheet itself on top, shadow via filter. */
const Sheet: React.FC<{ d: string; fill: string; edge: string; thick?: number; soft?: boolean; evenOdd?: boolean }> = ({
  d,
  fill,
  edge,
  thick = 5,
  soft,
  evenOdd,
}) => (
  <g filter={soft ? "url(#sheetSoft)" : "url(#sheet)"}>
    <path d={d} fill={edge} transform={`translate(0,${thick})`} fillRule={evenOdd ? "evenodd" : undefined} />
    <path d={d} fill={fill} fillRule={evenOdd ? "evenodd" : undefined} />
  </g>
);

const circle = (cx: number, cy: number, r: number) => `M ${cx - r} ${cy} a ${r} ${r} 0 1 0 ${2 * r} 0 a ${r} ${r} 0 1 0 ${-2 * r} 0 Z`;

const star = (cx: number, cy: number, r: number, rot = 0) => {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const a = rot + (i * Math.PI) / 5 - Math.PI / 2;
    const rr = i % 2 ? r * 0.45 : r;
    pts.push(`${(cx + Math.cos(a) * rr).toFixed(1)} ${(cy + Math.sin(a) * rr).toFixed(1)}`);
  }
  return `M ${pts.join(" L ")} Z`;
};

/** Hill as a smooth sheet whose top follows y(x). */
const hillPath = (y: (x: number) => number) => {
  let d = `M -60 ${H + 40} L -60 ${y(-60).toFixed(1)}`;
  for (let x = -60; x <= W + 60; x += 20) d += ` L ${x} ${y(x).toFixed(1)}`;
  return d + ` L ${W + 60} ${H + 40} Z`;
};

/** Scalloped paper pine: stacked tiers whose lower edge is a row of half-circles. */
const pinePath = (x: number, base: number, h: number) => {
  const tiers = 4;
  let d = "";
  for (let t = 0; t < tiers; t++) {
    const top = base - h + (t * h) / (tiers + 0.6);
    const bot = top + h / 2.4;
    const half = (h / 5.2) * (0.55 + t * 0.32);
    const n = 3 + t;
    const sw = (half * 2) / n;
    d += `M ${x} ${top} L ${x + half} ${bot} `;
    for (let i = 0; i < n; i++) {
      const sx = x + half - i * sw;
      d += `A ${sw / 2} ${sw / 2.4} 0 0 1 ${sx - sw} ${bot} `;
    }
    d += `L ${x} ${top} Z `;
  }
  // trunk
  d += `M ${x - 9} ${base - h * 0.1} L ${x + 9} ${base - h * 0.1} L ${x + 9} ${base + 6} L ${x - 9} ${base + 6} Z`;
  return d;
};

const cloudPath = (x: number, y: number, s: number) =>
  `M ${x} ${y} c ${-10 * s} ${-36 * s} ${40 * s} ${-56 * s} ${62 * s} ${-30 * s} c ${14 * s} ${-40 * s} ${86 * s} ${-40 * s} ${96 * s} ${4 * s} c ${30 * s} ${-14 * s} ${66 * s} ${6 * s} ${56 * s} ${26 * s} Z`;

/* front hill: the rabbit hops along this curve */
const frontY = (x: number) => 1470 + Math.sin(x / 210) * 46 + Math.sin(x / 90 + 1) * 10;

const Rabbit: React.FC<{ frame: number }> = ({ frame }) => {
  const period = 30; // frames per hop
  const hopLen = 190; // px per hop
  const t = (frame % period) / period;
  const hop = Math.floor(frame / period);
  const x0 = -120 + hop * hopLen;
  const x = x0 + hopLen * t;
  const ground = frontY(x);
  const height = Math.sin(Math.PI * t) * 170;
  // squash on take-off and landing, stretch in the air
  const land = Math.min(t, 1 - t) * period; // frames from the ground
  const squash = land < 2.5 ? 0.8 + (land / 2.5) * 0.2 : 1 + Math.sin(Math.PI * t) * 0.12;
  const sx = 1 / Math.sqrt(squash);
  const tilt = Math.cos(Math.PI * t) * -14; // nose up going up, down coming down
  const ears = Math.sin(Math.PI * t) * -18;
  const shadowScale = 1 - height / 260;
  return (
    <g>
      {/* contact shadow on the hill: tight and dark on each landing, soft and small in the air */}
      <ellipse cx={x} cy={ground + 4} rx={62 * shadowScale} ry={11 * shadowScale} fill="#04060f" opacity={0.55 * shadowScale + 0.08} filter="url(#blurShadow)" />
      <g transform={`translate(${x},${ground - height}) rotate(${tilt}) scale(${sx},${squash})`} filter="url(#sheetSoft)">
        {/* thickness sliver for the whole rabbit */}
        <g transform="translate(0,4)" fill="#cfd5e3">
          <ellipse cx={-6} cy={-58} rx={66} ry={52} />
          <circle cx={54} cy={-104} r={36} />
          <ellipse cx={42} cy={-170} rx={13} ry={46} transform={`rotate(${-12 + ears},42,-130)`} />
          <ellipse cx={66} cy={-166} rx={13} ry={46} transform={`rotate(${10 + ears},66,-130)`} />
        </g>
        {/* back ear */}
        <ellipse cx={42} cy={-170} rx={13} ry={46} fill="#eceff6" transform={`rotate(${-12 + ears},42,-130)`} />
        {/* body, back foot, tail */}
        <ellipse cx={-6} cy={-58} rx={66} ry={52} fill="#f7f8fc" />
        <ellipse cx={-30} cy={-12} rx={40} ry={14} fill="#eef0f7" />
        <circle cx={-72} cy={-74} r={20} fill="#ffffff" />
        {/* head */}
        <circle cx={54} cy={-104} r={36} fill="#f7f8fc" />
        <ellipse cx={66} cy={-166} rx={13} ry={46} fill="#f7f8fc" transform={`rotate(${10 + ears},66,-130)`} />
        <ellipse cx={66} cy={-166} rx={6} ry={34} fill="#f2b8c6" transform={`rotate(${10 + ears},66,-130)`} />
        <circle cx={66} cy={-110} r={5.5} fill="#1d2235" />
        <circle cx={89} cy={-98} r={5} fill="#e98aa0" />
        {/* front paw */}
        <ellipse cx={34} cy={-14} rx={16} ry={10} fill="#eef0f7" />
      </g>
    </g>
  );
};

export const PaperRabbit: React.FC = () => {
  const f = useCurrentFrame();
  const drift = (speed: number) => -f * speed;
  const moonX = 720;
  const moonY = 520;
  const starPts = [
    [120, 220, 22], [260, 400, 14], [420, 170, 18], [560, 330, 12], [930, 240, 20], [1000, 420, 13],
    [180, 640, 12], [380, 560, 16], [880, 760, 12], [120, 860, 15], [520, 760, 11], [980, 620, 15],
  ];
  // night-sky sheet with punched-out stars (holes reveal the lighter sheet behind)
  const skySheet = `M -40 -40 L ${W + 40} -40 L ${W + 40} 1500 L -40 1500 Z ` + starPts.map(([x, y, r], i) => star(x, y, r, i * 0.4)).join(" ");
  const twinkle = (i: number) => 0.6 + 0.4 * Math.abs(Math.sin(f / 9 + i));
  return (
    <AbsoluteFill style={{ background: "#1b2a55" }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
        <Defs />
        {/* back sheet: warm light paper seen through the star holes */}
        <rect x={0} y={0} width={W} height={H} fill="#f6e7b8" />
        {starPts.map(([x, y, r], i) => (
          <circle key={i} cx={x} cy={y} r={r * 1.6} fill="#fff6d6" opacity={twinkle(i) * 0.6} />
        ))}
        <Sheet d={skySheet} fill="#22336a" edge="#3a4f8c" evenOdd thick={4} />
        {/* concentric cut sheets around the moon */}
        <g transform={`translate(${drift(0.04)},0)`}>
          {[
            [300, "#2b3f7c", "#3f5694"],
            [235, "#34498a", "#4b62a2"],
            [175, "#4057a0", "#5a72b5"],
            [122, "#f4e3a8", "#fff3c9"],
          ].map(([r, fill, edge], i) => (
            <Sheet key={i} d={circle(moonX, moonY, r as number)} fill={fill as string} edge={edge as string} thick={i === 3 ? 5 : 6} />
          ))}
          {/* moon craters cut from a slightly darker sheet */}
          {[[690, 490, 22], [760, 560, 15], [735, 455, 10]].map(([x, y, r], i) => (
            <Sheet key={i} d={circle(x, y, r)} fill="#e6d08e" edge="#f6e7b3" thick={2} soft />
          ))}
        </g>
        {/* paper clouds drifting */}
        {[
          [80, 760, 1.4, 0.35],
          [560, 880, 1.1, 0.25],
          [820, 300, 1.0, 0.45],
        ].map(([x, y, s, sp], i) => {
          const xx = (((x as number) + f * (sp as number)) % (W + 400)) - 200;
          return <Sheet key={i} d={cloudPath(xx, y as number, s as number)} fill="#d9e1f2" edge="#f2f5fc" thick={5} soft />;
        })}
        {/* far hills + pines */}
        <g transform={`translate(${drift(0.15)},0)`}>
          <Sheet d={hillPath((x) => 1180 + Math.sin(x / 260 + 2) * 60)} fill="#25407a" edge="#36559a" thick={6} />
          {[60, 230, 520, 780, 1010].map((x, i) => (
            <Sheet key={i} d={pinePath(x, 1180 + Math.sin(x / 260 + 2) * 60 + 8, 150 + (i % 2) * 40)} fill="#1d3a5e" edge="#2f5683" thick={4} soft />
          ))}
        </g>
        {/* middle hills + pines */}
        <g transform={`translate(${drift(0.35)},0)`}>
          <Sheet d={hillPath((x) => 1320 + Math.sin(x / 200 + 0.5) * 70)} fill="#1f4a66" edge="#2f6487" thick={7} />
          {[140, 400, 690, 930].map((x, i) => (
            <Sheet key={i} d={pinePath(x, 1320 + Math.sin(x / 200 + 0.5) * 70 + 10, 210 + (i % 2) * 50)} fill="#183f4f" edge="#28607a" thick={5} soft />
          ))}
        </g>
        {/* front hill (the rabbit's path) */}
        <Sheet d={hillPath(frontY)} fill="#2a5f5a" edge="#3f8079" thick={8} />
        <Rabbit frame={f} />
        {/* foreground sheet, slightly out of focus */}
        <g style={{ filter: "blur(2px)" }} transform={`translate(${drift(0.25)},0)`}>
          <Sheet d={hillPath((x) => 1800 + Math.sin(x / 120) * 30)} fill="#173a3a" edge="#24534f" thick={8} />
          {[60, 1020].map((x, i) => (
            <Sheet key={i} d={pinePath(x, 1800 + Math.sin(x / 120) * 30 + 10, 260)} fill="#0f2e2e" edge="#1d4747" thick={6} />
          ))}
        </g>
      </svg>
      {/* moonlight + vignette */}
      <AbsoluteFill style={{ background: `radial-gradient(circle at ${(moonX / W) * 100}% ${(moonY / H) * 100}%, rgba(255,240,190,0.22) 0%, rgba(255,240,190,0) 40%)`, mixBlendMode: "screen" }} />
      <Vignette strength={0.45} />
    </AbsoluteFill>
  );
};
