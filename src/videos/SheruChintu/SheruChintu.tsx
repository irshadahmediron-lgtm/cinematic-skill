import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, Sequence, spring, staticFile, useCurrentFrame } from "remotion";
import { Grain, OUT, Outlined, Vignette } from "../../components/fx";
import { FONT_FAMILY } from "../../fonts";
import { Cat, CatFace, Mouse } from "./actors";
import { AUDIO_END, CAPS, DURATION, F, LABELS, SCENES } from "./timing";

const LINE = "#2b1b14";
const HANDLE = "@MYSTERY_TOONS_";

/* ---------------- daytime room ---------------- */

type Mood = "day" | "dim" | "red" | "golden";

const Room: React.FC<{ frame: number; mood?: Mood; doorOpen?: number; sill?: boolean }> = ({ frame, mood = "day", doorOpen = 0, sill = false }) => {
  const golden = mood === "golden";
  return (
    <g>
      {/* striped wallpaper */}
      <rect x={0} y={0} width={1080} height={1430} fill={golden ? "#F3B97A" : "#F6D9A8"} />
      {Array.from({ length: 14 }).map((_, i) => (
        <rect key={i} x={i * 80 + 40} y={0} width={36} height={1250} fill={golden ? "#EBA868" : "#F0CB92"} />
      ))}
      <rect x={0} y={1250} width={1080} height={160} fill="#C98A55" stroke={LINE} strokeWidth={4} />
      {Array.from({ length: 6 }).map((_, i) => (
        <rect key={i} x={30 + i * 180} y={1275} width={140} height={110} rx={8} fill="none" stroke="#A8703F" strokeWidth={5} />
      ))}
      <rect x={0} y={1405} width={1080} height={30} fill="#6E4325" />
      {/* mouse hole */}
      <path d="M 860 1435 L 860 1380 A 40 40 0 0 1 940 1380 L 940 1435 Z" fill="#1d120b" stroke={LINE} strokeWidth={4} />
      {/* wooden floor */}
      <rect x={0} y={1435} width={1080} height={800} fill="#B9773F" />
      {Array.from({ length: 10 }).map((_, i) => (
        <line key={i} x1={0} y1={1500 + i * 75} x2={1080} y2={1500 + i * 75} stroke="#9E6232" strokeWidth={4} />
      ))}
      {Array.from({ length: 14 }).map((_, i) => (
        <line key={`v${i}`} x1={(i * 173) % 1080} y1={1435 + (i % 6) * 75} x2={(i * 173) % 1080} y2={1510 + (i % 6) * 75} stroke="#9E6232" strokeWidth={4} />
      ))}
      <ellipse cx={540} cy={1700} rx={380} ry={90} fill="#C0392B" stroke={LINE} strokeWidth={4} />
      <ellipse cx={540} cy={1700} rx={320} ry={66} fill="none" stroke="#F5C542" strokeWidth={6} strokeDasharray="20 14" />
      {/* window */}
      <g>
        <rect x={560} y={330} width={400} height={560} rx={10} fill="#8B5A2B" stroke={LINE} strokeWidth={5} />
        <rect x={585} y={355} width={350} height={510} fill={golden ? "#F59E5B" : "#8FD3F7"} />
        {golden ? (
          <circle cx={760} cy={700} r={90} fill="#FFD166" />
        ) : (
          <>
            <circle cx={840} cy={450} r={50} fill="#FFE66D" />
            <path d={`M ${620 + (frame % 300) * 0.3} 560 c 10 -30 50 -30 60 -6 c 20 -10 50 4 40 24 L ${610 + (frame % 300) * 0.3} 580 Z`} fill="#fff" />
            <path d="M 585 865 L 585 760 C 640 720 700 790 760 740 C 820 700 880 760 935 730 L 935 865 Z" fill="#7BC67E" />
          </>
        )}
        <rect x={755} y={355} width={14} height={510} fill="#8B5A2B" />
        <rect x={585} y={600} width={350} height={14} fill="#8B5A2B" />
        {sill && <rect x={540} y={880} width={440} height={30} rx={6} fill="#A8703F" stroke={LINE} strokeWidth={4} />}
        <path d="M 540 310 L 610 310 C 600 500 640 700 560 900 L 520 900 Z" fill="#E8B23A" stroke={LINE} strokeWidth={4} />
        <path d="M 980 310 L 910 310 C 920 500 880 700 960 900 L 1000 900 Z" fill="#E8B23A" stroke={LINE} strokeWidth={4} />
        <rect x={520} y={300} width={500} height={20} rx={8} fill="#7a4a2a" />
      </g>
      {/* sunbeam on the floor */}
      <path d="M 585 865 L 935 865 L 1000 1920 L 300 1920 Z" fill={golden ? "rgba(255,190,110,0.28)" : "rgba(255,250,210,0.25)"} />
      {/* floor lamp + picture frame */}
      <g>
        <rect x={134} y={700} width={12} height={720} fill="#4a3426" />
        <ellipse cx={140} cy={1425} rx={60} ry={14} fill="#4a3426" />
        <path d="M 70 700 L 210 700 L 180 600 L 100 600 Z" fill="#F7E3A1" stroke={LINE} strokeWidth={4} />
      </g>
      <g>
        <rect x={250} y={430} width={180} height={220} rx={6} fill="#8B5A2B" stroke={LINE} strokeWidth={4} />
        <rect x={268} y={448} width={144} height={184} fill="#BFE3F2" />
        <path d="M 300 560 q 30 -30 60 0 q -30 30 -60 0 Z M 360 560 l 20 -14 l 0 28 Z" fill="#F0973A" stroke={LINE} strokeWidth={3} />
      </g>
      {/* door (right wall corner), opens on the outside daylight */}
      {doorOpen > 0 && (
        <g>
          <rect x={700} y={760} width={300} height={660} fill="#FFF5C8" stroke={LINE} strokeWidth={5} />
          <path d="M 700 1180 C 780 1150 900 1190 1000 1160 L 1000 1420 L 700 1420 Z" fill="#8BD17C" />
          <path d={`M 700 760 L ${700 + 300 * (1 - doorOpen)} ${760 + 30 * doorOpen} L ${700 + 300 * (1 - doorOpen)} ${1420 - 30 * doorOpen} L 700 1420 Z`} fill="#8B5A2B" stroke={LINE} strokeWidth={5} />
          <path d="M 700 1420 L 1000 1420 L 1060 1920 L 520 1920 Z" fill="rgba(255,250,210,0.35)" />
        </g>
      )}
      {mood === "dim" && <rect x={0} y={0} width={1080} height={2300} fill="rgba(25,15,30,0.62)" />}
      {mood === "red" && <rect x={0} y={0} width={1080} height={2300} fill="rgba(60,0,10,0.55)" />}
    </g>
  );
};

/* ---------------- props ---------------- */

const Cage: React.FC<{ x: number; y: number; open?: number }> = ({ x, y, open = 0 }) => (
  <g transform={`translate(${x},${y})`}>
    <rect x={-110} y={-200} width={220} height={200} fill="none" stroke="#9AA3AD" strokeWidth={8} />
    {Array.from({ length: 7 }).map((_, i) => (
      <line key={i} x1={-110 + i * 36.6} y1={-200} x2={-110 + i * 36.6} y2={0} stroke="#9AA3AD" strokeWidth={6} />
    ))}
    <rect x={-120} y={-215} width={240} height={20} rx={6} fill="#6c757d" stroke={LINE} strokeWidth={4} />
    {open > 0 && <rect x={-110} y={-200 - 160 * open} width={220} height={10} fill="#9AA3AD" />}
    <path d="M 0 -215 L 0 -260" stroke={LINE} strokeWidth={5} />
  </g>
);

const Cheese: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <path transform={`translate(${x},${y}) scale(${s})`} d="M -40 0 L 40 0 L 40 -30 L -40 -46 Z M -20 -20 a 6 6 0 1 0 12 0 a 6 6 0 1 0 -12 0" fill="#FFD24A" stroke={LINE} strokeWidth={4} fillRule="evenodd" />
);

const Stars: React.FC<{ frame: number; x: number; y: number }> = ({ frame, x, y }) => (
  <g>
    {[0, 1, 2, 3].map((i) => {
      const a = frame / 6 + (i * Math.PI) / 2;
      return (
        <path
          key={i}
          transform={`translate(${x + Math.cos(a) * 110},${y + Math.sin(a) * 30})`}
          d="M 0 -18 l 5 12 l 13 1 l -10 9 l 3 13 l -11 -7 l -11 7 l 3 -13 l -10 -9 l 13 -1 Z"
          fill="#FFD43B"
          stroke={LINE}
          strokeWidth={3}
        />
      );
    })}
  </g>
);

const OwnerLegs: React.FC<{ frame: number; point?: boolean; angry?: boolean }> = ({ frame, point, angry }) => {
  const stomp = Math.max(0, Math.sin(frame / 4)) * (angry ? 10 : 0);
  return (
    <g>
      <rect x={120} y={-20} width={150} height={1280} rx={30} fill="#34495E" stroke={LINE} strokeWidth={5} />
      <rect x={300} y={-20} width={150} height={1280 - stomp} rx={30} fill="#2C3E50" stroke={LINE} strokeWidth={5} />
      <ellipse cx={200} cy={1280} rx={120} ry={45} fill="#7a4a2a" stroke={LINE} strokeWidth={5} />
      <ellipse cx={380} cy={1280 - stomp} rx={120} ry={45} fill="#6b3f22" stroke={LINE} strokeWidth={5} />
      {point && (
        <g transform={`translate(560,520) rotate(${30 + Math.sin(frame / 3) * 4})`}>
          <rect x={-220} y={-40} width={240} height={80} rx={30} fill="#F2C9A0" stroke={LINE} strokeWidth={5} />
          <rect x={10} y={-16} width={120} height={32} rx={16} fill="#F2C9A0" stroke={LINE} strokeWidth={5} />
        </g>
      )}
    </g>
  );
};

const Monster: React.FC<{ frame: number; grow: number; fangs?: boolean }> = ({ frame, grow, fangs }) => (
  <g transform={`translate(540,1500) scale(${grow})`}>
    <Cat frame={frame} x={0} y={0} s={2.1} silhouette="#14080f" eyesColor="#FF3B30" />
    {fangs &&
      [-60, -20, 20, 60].map((x, i) => <path key={i} d={`M ${x - 14} -470 L ${x + 14} -470 L ${x} ${-400 + (i % 2) * 20} Z`} fill="#fff" />)}
  </g>
);

const Glow: React.FC<{ color: string; x?: number; y?: number; r?: number; o?: number }> = ({ color, x = 540, y = 1100, r = 600, o = 0.7 }) => (
  <g>
    <defs>
      <radialGradient id={`g${color.replace("#", "")}`}>
        <stop offset="0%" stopColor={color} stopOpacity={o} />
        <stop offset="100%" stopColor={color} stopOpacity={0} />
      </radialGradient>
    </defs>
    <circle cx={x} cy={y} r={r} fill={`url(#g${color.replace("#", "")})`} />
  </g>
);

/* ---------------- scenes ---------------- */

const sceneAt = (f: number) => {
  let i = 0;
  for (let k = 0; k < SCENES.length; k++) if (f >= F(SCENES[k][0])) i = k;
  const from = F(SCENES[i][0]);
  const to = i + 1 < SCENES.length ? F(SCENES[i + 1][0]) : DURATION;
  return { id: SCENES[i][1], local: f - from, len: to - from };
};

const lerp = (f: number, a: number, b: number, v0: number, v1: number) =>
  interpolate(f, [a, b], [v0, v1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.sin) });

const Scene: React.FC = () => {
  const f = useCurrentFrame();
  const { id, local, len } = sceneAt(f);
  const t = local / Math.max(1, len);
  // camera: zoom + centre per scene, slow push inside the scene
  const cams: Record<string, [number, number, number]> = {
    villain: [1.0, 540, 1080], frame: [1.0, 540, 880], chase: [1.0, 540, 1230], cage: [1.25, 450, 1230], pan: [1.25, 480, 1180],
    bucket: [1.35, 540, 1130], angry: [1.6, 540, 1080], alone: [1.15, 700, 1180], owner: [1.0, 540, 880], door: [1.1, 640, 1080],
    worried: [1.6, 540, 1080], newcat: [1.0, 540, 980], monster: [1.0, 540, 980], pretend: [1.0, 540, 1230], opencage: [1.25, 480, 1230],
    bandage: [1.4, 500, 1130], scold: [1.0, 540, 880], heart: [1.2, 540, 1130], danger: [1.1, 700, 930], leaving: [1.05, 640, 1130],
    cry: [1.7, 540, 1080], save: [1.15, 640, 980], hug: [1.35, 540, 1130], split: [1.45, 540, 1080], gussa: [1.6, 540, 1080],
    golden: [1.2, 620, 1030], follow: [1.0, 540, 880],
  };
  const [z, cx, cy] = cams[id] ?? [1, 540, 960];
  const zoom = z * (1 + t * 0.06);
  let mood: Mood = "day";
  if (["villain", "frame", "worried", "alone"].includes(id)) mood = "dim";
  if (["angry", "newcat", "monster", "gussa"].includes(id)) mood = "red";
  if (["golden", "follow", "hug"].includes(id)) mood = "golden";
  const shake = ["newcat", "monster", "gussa"].includes(id) && local < 10 ? Math.sin(local * 2.5) * (10 - local) * 2 : 0;
  const catFace = (face: CatFace) => face;
  const content = (() => {
    switch (id) {
      case "villain":
        return (
          <>
            <Glow color="#FFE9A8" x={330} y={1560} r={260} o={0.5} />
            <Cat frame={f} x={560} y={1520} s={1.9} silhouette="#170c18" />
            <Mouse frame={f} x={330} y={1640} s={1.2} face="scared" />
            <Cheese x={420} y={1640} s={1.1} />
          </>
        );
      case "frame":
        return (
          <>
            <Glow color="#FFD166" x={540} y={1100} r={520} o={0.55} />
            <ellipse cx={540} cy={1100} rx={330} ry={430} fill="#3a2418" stroke="#F5C542" strokeWidth={26} />
            <ellipse cx={540} cy={1100} rx={330} ry={430} fill="none" stroke="#FFE7A0" strokeWidth={6} />
            <Cat frame={f} x={500} y={1420} s={1.05} face="happy" armR={40} />
            <Mouse frame={f} x={660} y={1430} s={0.95} face="love" cheese />
          </>
        );
      case "chase": {
        const mx = lerp(local, 0, len, 160, 1000);
        const kx = lerp(local, 6, len, -160, 780);
        return (
          <>
            <Mouse frame={f} x={mx} y={1640} s={0.9} face="laugh" run />
            <Cat frame={f} x={kx} y={1660} s={0.8} face="angry" run armL={70} armR={80} />
          </>
        );
      }
      case "cage": {
        const drop = lerp(local, F(11.72) - F(11.08) - 4, F(11.72) - F(11.08) + 6, -900, 0);
        return (
          <>
            <Cheese x={520} y={1650} />
            <Cage x={520} y={1660 + drop} />
            <Cat frame={f} x={220} y={1680} s={0.75} face="smug" armR={110} />
            <Mouse frame={f} x={900} y={1440} s={0.6} face="happy" />
          </>
        );
      }
      case "pan": {
        const hit = F(13.78) - F(12.66);
        const swing = lerp(local, hit - 8, hit, -90, 10);
        const dizzy = local >= hit;
        return (
          <>
            <Cat frame={f} x={480} y={1680} s={0.95} face={dizzy ? "dizzy" : "smug"} tilt={dizzy ? Math.sin(f / 4) * 6 : 0} />
            {dizzy && <Stars frame={f} x={480} y={1680 - 0.95 * 430} />}
            <g transform={`translate(840,1100) rotate(${swing})`}>
              <rect x={-12} y={0} width={24} height={220} rx={10} fill="#4a3426" stroke={LINE} strokeWidth={4} />
              <ellipse cx={0} cy={-90} rx={110} ry={100} fill="#3d3d3d" stroke={LINE} strokeWidth={6} />
            </g>
            <Mouse frame={f} x={820} y={1680} s={0.85} face="laugh" />
          </>
        );
      }
      case "bucket":
        return (
          <>
            <Cat frame={f} x={540} y={1680} s={1.0} face="dizzy" bucket tilt={Math.sin(f / 5) * 5} />
            <Stars frame={f} x={540} y={1210} />
            <Mouse frame={f} x={840} y={1690} s={0.8} face="laugh" />
          </>
        );
      case "angry":
        return (
          <>
            <Glow color="#FF3B30" x={540} y={1250} r={520} o={0.6} />
            <Cat frame={f} x={540} y={1650} s={1.05} face="angry" />
            <circle cx={540} cy={1470} r={70} fill="#2b0d0d" stroke="#FFD43B" strokeWidth={8} />
            <Mouse frame={f} x={540} y={1505} s={0.42} face="scared" />
          </>
        );
      case "alone":
        return (
          <>
            <Glow color="#FFF2C0" x={720} y={1400} r={360} o={0.55} />
            <Cat frame={f} x={720} y={1640} s={0.85} face="sad" />
          </>
        );
      case "owner":
        return (
          <>
            <OwnerLegs frame={f} point={f >= F(25.36)} angry={f >= F(24.44)} />
            <Cat frame={f} x={760} y={1700} s={0.7} face={f >= F(24.44) ? "scared" : "worried"} />
          </>
        );
      case "door": {
        const open = lerp(local, 0, 12, 0, 1);
        return (
          <>
            <Room frame={f} doorOpen={open} />
            <Cat frame={f} x={420} y={1700} s={0.85} face="worried" flip />
          </>
        );
      }
      case "worried":
        return (
          <>
            <Glow color="#9ED3FF" x={540} y={1250} r={480} o={0.35} />
            <Cat frame={f} x={540} y={1650} s={1.05} face="worried" armR={120} />
          </>
        );
      case "newcat": {
        const grow = lerp(local, 0, 14, 0.5, 0.85);
        return <Monster frame={f} grow={grow} />;
      }
      case "monster":
        return (
          <>
            <Monster frame={f} grow={lerp(local, 0, 10, 0.85, 1.0)} fangs />
            <Mouse frame={f} x={540} y={1720} s={0.9} face="scared" />
          </>
        );
      case "pretend": {
        const mx = lerp(local, 0, len, 200, 980);
        const kx = lerp(local, 4, len, -100, 700);
        return (
          <>
            <Mouse frame={f} x={mx} y={1640} s={0.9} face="laugh" run />
            <Cat frame={f} x={kx} y={1660} s={0.8} face={local % 40 < 20 ? "wink" : "smug"} run armL={70} armR={80} />
          </>
        );
      }
      case "opencage": {
        const open = lerp(local, 6, 20, 0, 1);
        const mx = lerp(local, 30, len, 520, 900);
        return (
          <>
            <Cage x={520} y={1660} open={open} />
            <Mouse frame={f} x={mx} y={1660} s={0.8} face="happy" run={local > 30} cheese />
            <Cat frame={f} x={200} y={1690} s={0.8} face="wink" armR={60} />
          </>
        );
      }
      case "bandage":
        return (
          <>
            <Cat frame={f} x={480} y={1680} s={1.0} face="sad" bandage />
            <Mouse frame={f} x={800} y={1690} s={0.8} face="happy" cheese />
          </>
        );
      case "scold":
        return (
          <>
            <OwnerLegs frame={f} angry />
            {[0, 1, 2].map((i) => (
              <path key={i} d={`M ${560 + i * 30} ${260 + i * 70} l 60 -30 l 30 40 l 60 -30 l 30 40 l 60 -30`} stroke="#E8434F" strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={0.6 + 0.4 * Math.sin(f / 3 + i)} />
            ))}
            <Cat frame={f} x={780} y={1700} s={0.7} face="sad" />
          </>
        );
      case "heart":
        return (
          <>
            <Cat frame={f} x={380} y={1690} s={0.95} face="happy" />
            <g transform={`translate(780,1420) scale(${1 + Math.sin(f / 6) * 0.04})`}>
              <path d="M 0 60 C -200 -60 -150 -240 0 -150 C 150 -240 200 -60 0 60 Z" fill="#FFE0E6" stroke="#E8434F" strokeWidth={10} />
            </g>
            <Mouse frame={f} x={780} y={1440} s={0.8} face="love" />
          </>
        );
      case "danger":
        return (
          <>
            <Room frame={f} sill />
            <Mouse frame={f} x={900} y={880} s={0.75} face="scared" />
            <Cat frame={f} x={720} y={1690} s={0.85} face="worried" armL={150} armR={150} />
          </>
        );
      case "leaving":
        return (
          <>
            <Room frame={f} doorOpen={1} />
            <Mouse frame={f} x={lerp(local, 0, len, 620, 880)} y={1430} s={0.75} face="sad" bindle run />
            <Cat frame={f} x={300} y={1700} s={0.85} face="sad" flip />
          </>
        );
      case "cry":
        return <Cat frame={f} x={540} y={1650} s={1.05} face="cry" />;
      case "save": {
        const fall = lerp(local, 0, 14, 860, 1290);
        return (
          <>
            <Room frame={f} sill />
            <Mouse frame={f} x={820} y={fall} s={0.7} face="scared" />
            <Cat frame={f} x={lerp(local, 0, 12, 420, 760)} y={lerp(local, 0, 12, 1700, 1560)} s={0.85} face="worried" armL={160} armR={160} tilt={-14} />
          </>
        );
      }
      case "hug":
        return (
          <>
            <Glow color="#FFD166" x={540} y={1450} r={420} o={0.5} />
            <Cat frame={f} x={540} y={1690} s={1.0} face="happy" armL={60} armR={60} />
            <Mouse frame={f} x={540} y={1600} s={0.7} face="love" />
          </>
        );
      case "split":
        return (
          <>
            <Cat frame={f} x={540} y={1650} s={1.05} face={local % 30 < 15 ? "angry" : "happy"} />
            <rect x={0} y={0} width={540} height={1920} fill="rgba(200,20,30,0.25)" />
            <rect x={540} y={0} width={540} height={1920} fill="rgba(255,210,120,0.22)" />
            <line x1={540} y1={0} x2={540} y2={1920} stroke="#fff" strokeWidth={6} opacity={0.6} />
          </>
        );
      case "gussa":
        return (
          <>
            <Cat frame={f} x={540} y={1650} s={1.05} face="angry" />
            <rect x={150} y={760} width={780} height={940} rx={30} fill="none" stroke="#FF3B30" strokeWidth={14} opacity={0.6 + 0.4 * Math.sin(f / 3)} />
          </>
        );
      case "golden":
      case "follow":
        return (
          <>
            <Glow color="#FFD166" x={620} y={1300} r={500} o={0.45} />
            <Cat frame={f} x={540} y={1690} s={0.95} face={catFace("happy")} armR={50} />
            <g transform={`translate(540,1575) scale(${1 + Math.sin(f / 5) * 0.08})`}>
              <path d="M 0 30 C -100 -30 -75 -120 0 -75 C 75 -120 100 -30 0 30 Z" fill="#E8434F" opacity={0.9} />
            </g>
            <Mouse frame={f} x={780} y={1700} s={0.8} face="love" />
          </>
        );
      default:
        return null;
    }
  })();
  const ownRoom = id === "door" || id === "danger" || id === "leaving" || id === "save";
  const noRoom = id === "newcat" || id === "monster";
  return (
    <AbsoluteFill style={{ background: noRoom ? "#1a0508" : "#F6D9A8" }}>
      <svg
        width={1080}
        height={1920}
        viewBox="0 0 1080 1920"
        style={{ position: "absolute", inset: 0, transform: `translate(${shake}px,0) scale(${zoom})`, transformOrigin: `${(cx / 1080) * 100}% ${(cy / 1920) * 100}%` }}
      >
        {noRoom && <Glow color="#C0141E" x={540} y={1000} r={800} o={0.75} />}
        {/* everything sits 220 px higher so captions stay under the characters' feet */}
        <g transform="translate(0,-220)">
          {!noRoom && !ownRoom && <Room frame={f} mood={mood} />}
          {content}
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/* ---------------- captions + labels ---------------- */

const Caption: React.FC = () => {
  const f = useCurrentFrame();
  let idx = -1;
  for (let i = 0; i < CAPS.length; i++) if (f >= F(CAPS[i][0])) idx = i;
  if (idx < 0 || f >= F(AUDIO_END)) return null;
  const [at, text, key] = CAPS[idx];
  const pop = spring({ frame: f - F(at), fps: 30, config: { damping: 12, stiffness: 260 } });
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 1515, display: "flex", justifyContent: "center" }}>
      <div
        style={{
          background: "rgba(22,14,10,0.88)",
          borderRadius: 22,
          padding: "12px 30px 16px",
          transform: `scale(${0.85 + 0.15 * pop})`,
          display: "flex",
          gap: 16,
          boxShadow: "0 10px 30px rgba(0,0,0,0.4)",
        }}
      >
        {text.split(" ").map((w, i) => (
          <span key={i} style={{ fontFamily: FONT_FAMILY, fontWeight: 800, fontSize: 56, color: key && w === key ? "#FFD43B" : "#fff", letterSpacing: 1 }}>
            {w}
          </span>
        ))}
      </div>
    </div>
  );
};

const Label: React.FC = () => {
  const f = useCurrentFrame();
  let idx = 0;
  for (let i = 0; i < LABELS.length; i++) if (f >= F(LABELS[i][0])) idx = i;
  const [at, text] = LABELS[idx];
  const pop = spring({ frame: f - F(at) + (idx === 0 ? 10 : 0), fps: 30, config: { damping: 10 } });
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 150, display: "flex", justifyContent: "center" }}>
      <div style={{ background: "rgba(22,14,10,0.85)", borderRadius: 16, padding: "8px 24px 10px", transform: `scale(${pop})`, border: "3px solid #FFD43B" }}>
        <span style={{ fontFamily: FONT_FAMILY, fontWeight: 800, fontSize: 38, color: "#FFD43B", letterSpacing: 1 }}>{text}</span>
      </div>
    </div>
  );
};

const FollowButton: React.FC = () => {
  const f = useCurrentFrame();
  const start = F(AUDIO_END) - 6;
  if (f < start) return null;
  const local = f - start;
  const tap = 18;
  const btn = spring({ frame: local, fps: 30, config: { damping: 9 } });
  const pressed = local >= tap && local < tap + 5;
  const done = local >= tap + 3;
  return (
    <>
      <div style={{ position: "absolute", left: 540, top: 760, transform: `translate(-50%,-50%) scale(${btn * (pressed ? 0.88 : 1)})` }}>
        <div style={{ background: done ? "#27AE60" : "#E74C3C", border: `9px solid ${OUT}`, borderRadius: 70, padding: "16px 48px 22px", boxShadow: `0 ${pressed ? 4 : 12}px 0 ${OUT}` }}>
          <Outlined size={70} color="#fff" stroke={0} style={{ textShadow: "none" }}>
            {done ? "FOLLOWING" : "FOLLOW"}
          </Outlined>
        </div>
      </div>
      <div style={{ position: "absolute", left: 540, top: 600, transform: `translate(-50%,-50%) scale(${btn})` }}>
        <div style={{ background: "#fff", border: `7px solid ${OUT}`, borderRadius: 20, padding: "6px 24px 10px" }}>
          <span style={{ fontFamily: FONT_FAMILY, fontWeight: 800, fontSize: 52, color: OUT }}>{HANDLE}</span>
        </div>
      </div>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        <g transform={`translate(${interpolate(local, [0, tap, tap + 20], [1000, 600, 1100], { extrapolateRight: "clamp" })},${interpolate(local, [0, tap, tap + 20], [1300, 780, 1300], { extrapolateRight: "clamp" })}) rotate(-15) scale(${pressed ? 0.9 : 1})`}>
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

const SFX: React.FC<{ at: number; name: string; v?: number }> = ({ at, name, v = 0.12 }) => (
  <Sequence from={Math.max(0, F(at))} durationInFrames={60} layout="none">
    <Audio src={staticFile(`sfx/${name}.wav`)} volume={v} />
  </Sequence>
);

const Sounds: React.FC = () => (
  <>
    {/* the user's own audio, unchanged (voice + its music bed) */}
    <Audio src={staticFile("sheru/voice.wav")} volume={1} />
    {SCENES.slice(1).map(([s]) => (
      <SFX key={`w${s}`} at={s - 0.08} name="whoosh" v={0.08} />
    ))}
    <SFX at={11.9} name="click" v={0.15} />
    <SFX at={12.0} name="thud" v={0.15} />
    <SFX at={13.78} name="slam" v={0.15} />
    <SFX at={13.9} name="sparkle" v={0.08} />
    <SFX at={16.5} name="thud" v={0.12} />
    <SFX at={20.3} name="buzzer" v={0.06} />
    <SFX at={24.44} name="thud" v={0.12} />
    <SFX at={28.6} name="click" v={0.12} />
    <SFX at={33.2} name="slam" v={0.14} />
    <SFX at={34.86} name="slam" v={0.14} />
    <SFX at={42.1} name="click" v={0.12} />
    <SFX at={47.32} name="thud" v={0.1} />
    <SFX at={48.28} name="buzzer" v={0.06} />
    <SFX at={49.86} name="sparkle" v={0.1} />
    <SFX at={51.54} name="ding" v={0.08} />
    <SFX at={60.24} name="whoosh" v={0.12} />
    <SFX at={61.48} name="sparkle" v={0.1} />
    <SFX at={67.0} name="slam" v={0.1} />
    <SFX at={69.64} name="sparkle" v={0.1} />
    <SFX at={AUDIO_END + 0.4} name="click" v={0.2} />
    <SFX at={AUDIO_END + 0.5} name="ding" v={0.12} />
  </>
);

export const SheruChintu: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    <Scene />
    <Vignette strength={0.45} />
    <Grain opacity={0.05} />
    <Label />
    <Caption />
    <FollowButton />
    <Sounds />
  </AbsoluteFill>
);
