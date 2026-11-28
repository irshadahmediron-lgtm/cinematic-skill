import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Grain, Vignette } from "../../components/fx";
import { Crow, Fox, Grapes, Hare, Leaf, Monkey } from "./animals";
import { PaperDefs, TornCaption } from "./paper";

const Layer: React.FC<{ children: React.ReactNode; blur?: number; dx?: number }> = ({ children, blur = 0, dx = 0 }) => (
  <svg
    width={1080}
    height={1920}
    viewBox="0 0 1080 1920"
    style={{ position: "absolute", inset: 0, filter: blur ? `blur(${blur}px)` : undefined, transform: `translateX(${dx}px)`, overflow: "visible" }}
  >
    <PaperDefs />
    {children}
  </svg>
);

export const LomdiStyleTest: React.FC = () => {
  const f = useCurrentFrame();
  const push = 1 + f * 0.0008;
  return (
    <AbsoluteFill style={{ background: "#f3c9a0" }}>
      <AbsoluteFill style={{ transform: `scale(${push})`, transformOrigin: "50% 60%" }}>
        {/* sky */}
        <AbsoluteFill style={{ background: "linear-gradient(180deg, #f2a98a 0%, #f6c49a 35%, #f9dcae 55%, #f4e2bd 70%)" }} />
        {/* sun + clouds (far) */}
        <Layer blur={1.2} dx={-f * 0.05}>
          <circle cx={300} cy={760} r={95} fill="#fff1c9" filter="url(#paperFar)" />
          <circle cx={300} cy={760} r={190} fill="#fff1c9" opacity={0.25} />
          <path d="M 560 420 C 600 360 690 360 720 410 C 770 390 830 420 820 470 L 540 470 C 520 450 530 430 560 420 Z" fill="#fbe9d3" filter="url(#paperFar)" />
          <path d="M 80 300 C 110 250 190 250 210 290 C 250 280 290 300 280 340 L 70 340 C 50 320 60 305 80 300 Z" fill="#fbe9d3" filter="url(#paperFar)" />
        </Layer>
        {/* far hills */}
        <Layer blur={1.6} dx={-f * 0.1}>
          <path d="M -40 1000 C 120 830 300 860 420 930 C 560 820 760 800 900 900 C 980 860 1060 870 1120 900 L 1120 1200 L -40 1200 Z" fill="#9b84b8" filter="url(#paperFar)" />
          {[150, 260, 700, 820].map((x, i) => (
            <g key={x} filter="url(#paperFar)">
              <rect x={x} y={960 - (i % 2) * 20} width={30} height={26} fill="#e9c58f" />
              <path d={`M ${x - 6} ${962 - (i % 2) * 20} L ${x + 15} ${942 - (i % 2) * 20} L ${x + 36} ${962 - (i % 2) * 20} Z`} fill="#a0614a" />
            </g>
          ))}
        </Layer>
        {/* mid hills + far trees */}
        <Layer blur={0.8} dx={-f * 0.18}>
          <path d="M -40 1110 C 180 1000 380 1050 520 1080 C 700 1010 900 1020 1120 1090 L 1120 1400 L -40 1400 Z" fill="#6f9a6b" filter="url(#paperLight)" />
          {[90, 200, 330].map((x, i) => (
            <g key={x} filter="url(#paperLight)">
              <rect x={x - 6} y={1010 + i * 10} width={12} height={60} fill="#5a3d26" />
              <circle cx={x} cy={1000 + i * 10} r={44} fill={["#4f7f4a", "#5a8c50", "#477542"][i]} />
            </g>
          ))}
        </Layer>
        {/* the big grape tree (middle layer) */}
        <Layer dx={-f * 0.3}>
          <path d="M 860 1400 C 850 1200 870 1000 840 820 C 830 760 860 700 900 660 L 960 690 C 920 740 910 800 930 880 C 950 1050 960 1250 990 1400 Z" fill="#6b4426" filter="url(#paper)" />
          <path d="M 860 900 C 760 880 640 880 520 920" stroke="#6b4426" strokeWidth={34} fill="none" strokeLinecap="round" filter="url(#paper)" />
          <path d="M 870 760 C 800 720 720 700 640 720" stroke="#6b4426" strokeWidth={24} fill="none" strokeLinecap="round" filter="url(#paper)" />
          {[
            [930, 560, 170, "#3f7a3a"],
            [790, 600, 140, "#4b8a42"],
            [1010, 690, 130, "#3a7034"],
            [880, 450, 120, "#559647"],
            [700, 660, 100, "#4b8a42"],
          ].map(([x, y, r, c], i) => (
            <g key={i} filter="url(#paper)">
              <circle cx={x as number} cy={y as number} r={r as number} fill={c as string} />
              {/* lighter paper layer on the sunny side */}
              <circle cx={(x as number) - (r as number) * 0.22} cy={(y as number) - (r as number) * 0.22} r={(r as number) * 0.68} fill="#6aa95a" opacity={0.55} />
              <circle cx={(x as number) - (r as number) * 0.35} cy={(y as number) - (r as number) * 0.35} r={(r as number) * 0.32} fill="#8cc070" opacity={0.6} />
            </g>
          ))}
          {/* vine hanging from the low branch */}
          <path d="M 560 915 C 580 960 600 1000 590 1040 M 680 905 C 700 950 690 990 705 1030 M 800 895 C 790 940 815 985 800 1020" stroke="#4e6b2a" strokeWidth={6} fill="none" filter="url(#paperLight)" />
          <g filter="url(#paper)">
            <Leaf x={560} y={960} s={0.8} r={-20} />
            <Leaf x={640} y={930} s={0.9} r={10} c="#5a9644" />
            <Leaf x={740} y={945} s={0.85} r={-8} />
            <Leaf x={820} y={925} s={0.8} r={18} c="#5a9644" />
          </g>
          <Grapes frame={f} x={590} y={1040} s={0.9} />
          <Grapes frame={f} x={705} y={1030} s={1.0} seed={1} />
          <Grapes frame={f} x={800} y={1020} s={0.85} seed={2} />
          <Monkey frame={f} x={930} y={900} s={0.85} />
          <Crow frame={f} x={690} y={712} s={0.85} />
        </Layer>
        {/* ground */}
        <Layer dx={-f * 0.45}>
          <path d="M -60 1330 C 200 1290 420 1320 620 1300 C 820 1285 980 1310 1140 1300 L 1140 1920 L -60 1920 Z" fill="#9dbb5e" filter="url(#paperLight)" />
          <path d="M -60 1430 C 240 1400 520 1440 760 1420 C 920 1410 1040 1430 1140 1420 L 1140 1920 L -60 1920 Z" fill="#b3c96f" filter="url(#paperLight)" />
          {[180, 420, 640, 900].map((x, i) => (
            <circle key={x} cx={x} cy={1450 + (i % 2) * 40} r={9} fill={["#f4d35e", "#ffffff", "#f08a8a", "#f4d35e"][i]} filter="url(#paperLight)" />
          ))}
        </Layer>
        {/* stream with lily pads and reeds (lower third, like the reference's water) */}
        <Layer dx={-f * 0.55}>
          <path d="M -60 1520 C 240 1490 520 1530 780 1505 C 920 1495 1040 1510 1140 1500 L 1140 1920 L -60 1920 Z" fill="#5b7fa8" filter="url(#paperLight)" />
          <path d="M -60 1600 C 260 1570 560 1610 820 1590 C 960 1580 1060 1590 1140 1585 L 1140 1920 L -60 1920 Z" fill="#4c6f98" filter="url(#paperLight)" />
          {Array.from({ length: 7 }).map((_, i) => {
            const x = (i * 170 + f * 1.2) % 1240 - 80;
            const y = 1560 + (i % 3) * 70;
            return <path key={i} d={`M ${x} ${y} q 30 -10 60 0 q 30 10 60 0`} stroke="#9fc0e0" strokeWidth={5} fill="none" opacity={0.7} strokeLinecap="round" />;
          })}
          {[[150, 1650], [430, 1720], [760, 1680], [960, 1760]].map(([x, y], i) => (
            <g key={i} filter="url(#paperLight)">
              <path d={`M ${x} ${y} m -46 0 a 46 20 0 1 0 92 0 a 46 20 0 1 0 -92 0 Z M ${x} ${y} L ${x + 40} ${y - 8} L ${x + 40} ${y + 8} Z`} fill={i % 2 ? "#6c9c4a" : "#5f8f42"} fillRule="evenodd" />
              {i === 1 && <circle cx={x - 10} cy={y - 10} r={12} fill="#f3a6c0" />}
            </g>
          ))}
        </Layer>
        {/* characters */}
        <Layer dx={-f * 0.45}>
          <Hare frame={f} x={880} y={1395} s={0.9} />
          <Fox frame={f} x={470} y={1395} s={1.15} flip />
        </Layer>
        {/* foreground grass, slightly out of focus */}
        <Layer blur={2.2} dx={-f * 0.7}>
          {Array.from({ length: 16 }).map((_, i) => {
            const x = i * 75 - 20;
            const h = 150 + (i % 3) * 70;
            const sway = Math.sin(f / 15 + i) * 6;
            return <path key={i} d={`M ${x} 1920 C ${x + 10} ${1880 - h / 2} ${x + sway} ${1890 - h} ${x + 20 + sway} ${1880 - h} C ${x + 20} ${1880 - h / 2} ${x + 30} 1900 ${x + 40} 1920 Z`} fill={i % 2 ? "#5c8a3a" : "#4b7a30"} filter="url(#paperLight)" />;
          })}
        </Layer>
      </AbsoluteFill>
      {/* warm light + vignette + grain */}
      <AbsoluteFill style={{ background: "radial-gradient(circle at 28% 40%, rgba(255,230,170,0.35) 0%, rgba(255,230,170,0) 45%)", mixBlendMode: "screen" }} />
      <Vignette strength={0.5} />
      <Grain opacity={0.08} />
      {/* yellow hook label + torn caption */}
      <TornCaption words={["LOMDI", "HAAR", "GAYI?"]} x={540} y={230} size={78} bg="#f5d33f" seed={3} rotate={-1.5} />
      <TornCaption words={["LOMDI", "*HAAR*", "GAYI"]} x={540} y={1530} size={62} seed={9} />
    </AbsoluteFill>
  );
};
