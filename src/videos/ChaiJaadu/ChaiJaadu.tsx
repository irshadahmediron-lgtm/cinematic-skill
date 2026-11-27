import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, spring, staticFile, useCurrentFrame } from "remotion";
import { Chip, Grain, OUT, Outlined, SoftLight, Vignette } from "../../components/fx";
import { FONT_FAMILY } from "../../fonts";
import { QMarks, Sparkles, Steam } from "../ChaiPaheli/ChaiPaheli";
import { handPos, Person, usePose } from "../ChaiPaheli/Person";
import { Camera, Platform } from "../ChaiPaheli/worlds";
import { CUTS, DURATION, F, SPEECH } from "./timing";

const HANDLE = "@MYSTERY_TOONS_";

/* ---------------- the phone calculator (screen space, always readable) ---------------- */

type Disp = { op?: string; val: string; hint?: string };

// What Gopal's phone shows over time (his own example: battery 64, born 1996, birthday passed)
const DISPLAY: { at: number; d: Disp }[] = [
  { at: -999, d: { val: "?", hint: "BATTERY ?%" } },
  { at: F.calculator, d: { val: "0" } },
  { at: F.pehle + 6, d: { val: "64", hint: "BATTERY 64%" } },
  { at: F.paanch, d: { op: "64 × 5", val: "64" } },
  { at: F.paanch + 12, d: { op: "64 × 5", val: "320" } },
  { at: F.saat, d: { op: "320 + 7", val: "320" } },
  { at: F.saat + 10, d: { op: "320 + 7", val: "327" } },
  { at: F.bees, d: { op: "327 × 20", val: "327" } },
  { at: F.bees + 12, d: { op: "327 × 20", val: "6540" } },
  { at: F.n1886, d: { op: "6540 + 1886", val: "6540", hint: "BIRTHDAY HO GAYA ✓" } },
  { at: F.n1886 + 12, d: { op: "6540 + 1886", val: "8426", hint: "BIRTHDAY HO GAYA ✓" } },
  { at: F.janamSaal, d: { op: "8426 - 1996", val: "8426", hint: "JANAM: 1996" } },
  { at: F.ghatao + 4, d: { op: "8426 - 1996", val: "????", hint: "JANAM: 1996" } },
  { at: F.asliJaadu, d: { val: "6430" } },
  { at: F.par, d: { val: "?", hint: "RAAZ?" } },
];

const dispAt = (f: number) => DISPLAY.reduce((acc, e) => (f >= e.at ? e : acc), DISPLAY[0]);

const Phone: React.FC = () => {
  const f = useCurrentFrame();
  const e = dispAt(f);
  const changed = f - e.at;
  const bump = changed >= 0 && changed < 8 ? 1 + 0.12 * Math.sin((changed / 8) * Math.PI) : 1;
  const intro = f < F.calculator ? 0.92 + Math.sin(f / 6) * 0.03 : 1;
  const glow = 0.5 + 0.5 * Math.sin(f / 5);
  const reveal = f >= F.asliJaadu && f < F.par;
  const splitUmar = f >= F.aakhriDo;
  const splitBattery = f >= F.baaki;
  const dark = f >= F.par;
  const lockY = f >= F.nextReel ? interpolate(f, [F.nextReel, F.nextReel + 8, F.nextReel + 12], [-500, 0, -20], { extrapolateRight: "clamp" }) : -800;
  const tilt = Math.sin(f / 22) * 2;
  return (
    <div
      style={{
        position: "absolute",
        left: 500,
        top: 520,
        width: 420,
        height: 700,
        transform: `rotate(${tilt}deg) scale(${intro})`,
        transformOrigin: "50% 50%",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "#1d1230",
          borderRadius: 56,
          border: `8px solid ${OUT}`,
          boxShadow: `0 16px 0 ${OUT}, 0 0 ${40 + glow * 40}px rgba(120,220,255,${f < F.calculator || dark ? 0.6 : 0.25})`,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 18,
          top: 18,
          right: 18,
          bottom: 18,
          borderRadius: 42,
          background: dark ? "#0b0614" : "linear-gradient(180deg, #232a3d 0%, #11151f 100%)",
          overflow: "hidden",
        }}
      >
        {/* status bar with battery */}
        <div style={{ position: "absolute", left: 26, right: 26, top: 16, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontFamily: FONT_FAMILY, fontWeight: 700, fontSize: 26, color: "#ccd" }}>9:41</span>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ fontFamily: FONT_FAMILY, fontWeight: 800, fontSize: 28, color: f >= F.pehle && f < F.paanch ? "#FFE44D" : "#ccd" }}>
              {f < F.pehle ? "?%" : "64%"}
            </span>
            <div style={{ width: 52, height: 26, border: "4px solid #ccd", borderRadius: 6, padding: 2 }}>
              <div style={{ width: f < F.pehle ? "50%" : "64%", height: "100%", background: "#2ECC71", borderRadius: 2 }} />
            </div>
          </div>
        </div>
        {e.d.hint && (
          <div style={{ position: "absolute", top: 70, left: 0, right: 0, textAlign: "center", fontFamily: FONT_FAMILY, fontWeight: 800, fontSize: 30, color: "#FFE44D" }}>
            {e.d.hint}
          </div>
        )}
        {/* expression + result */}
        <div style={{ position: "absolute", left: 24, right: 24, top: 120, height: 220, display: "flex", flexDirection: "column", alignItems: "flex-end", justifyContent: "flex-end" }}>
          {e.d.op && <span style={{ fontFamily: FONT_FAMILY, fontWeight: 700, fontSize: 44, color: "#9fb3d1" }}>{e.d.op}</span>}
          {!reveal && !dark && (
            <span style={{ fontFamily: FONT_FAMILY, fontWeight: 800, fontSize: e.d.val.length > 4 ? 100 : 120, color: "#fff", transform: `scale(${bump})`, transformOrigin: "100% 100%", lineHeight: 1.05 }}>
              {e.d.val}
            </span>
          )}
          {reveal && (
            <div style={{ display: "flex", gap: 4, transform: `scale(${spring({ frame: f - F.asliJaadu, fps: 30, config: { damping: 7 } })})`, transformOrigin: "50% 100%" }}>
              <span
                style={{
                  fontFamily: FONT_FAMILY,
                  fontWeight: 800,
                  fontSize: 112,
                  lineHeight: 1.05,
                  color: splitBattery ? "#FF9F43" : "#fff",
                  textShadow: splitBattery ? "0 0 30px #FF9F43" : "none",
                }}
              >
                64
              </span>
              <span
                style={{
                  fontFamily: FONT_FAMILY,
                  fontWeight: 800,
                  fontSize: 112,
                  lineHeight: 1.05,
                  color: splitUmar ? "#2ECC71" : "#fff",
                  textShadow: splitUmar ? "0 0 30px #2ECC71" : "none",
                }}
              >
                30
              </span>
            </div>
          )}
        </div>
        {/* labels under the split digits */}
        {reveal && (
          <div style={{ position: "absolute", top: 380, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 30 }}>
            {splitBattery && <span style={{ fontFamily: FONT_FAMILY, fontWeight: 800, fontSize: 40, color: "#FF9F43" }}>BATTERY</span>}
            {splitUmar && <span style={{ fontFamily: FONT_FAMILY, fontWeight: 800, fontSize: 40, color: "#2ECC71" }}>UMAR</span>}
          </div>
        )}
        {/* keypad (hidden during the reveal so the labels have room) */}
        {!dark && !reveal && (
          <div style={{ position: "absolute", left: 22, right: 22, bottom: 22, display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12 }}>
            {["7", "8", "9", "×", "4", "5", "6", "-", "1", "2", "3", "+", "0", ".", "C", "="].map((k, i) => {
              const hot =
                (k === "×" && ((f >= F.paanch && f < F.paanch + 10) || (f >= F.bees && f < F.bees + 10))) ||
                (k === "+" && ((f >= F.saat && f < F.saat + 10) || (f >= F.n1886 && f < F.n1886 + 10))) ||
                (k === "-" && f >= F.janamSaal && f < F.janamSaal + 10) ||
                (k === "=" && [F.paanch, F.saat, F.bees, F.n1886].some((a) => f >= a + 8 && f < a + 14));
              return (
                <div
                  key={i}
                  style={{
                    height: 64,
                    borderRadius: 32,
                    background: hot ? "#FFE44D" : "+-×=".includes(k) ? "#F39C12" : "#3b4357",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontFamily: FONT_FAMILY,
                    fontWeight: 800,
                    fontSize: 32,
                    color: hot ? OUT : "#fff",
                    transform: hot ? "scale(0.9)" : undefined,
                  }}
                >
                  {k}
                </div>
              );
            })}
          </div>
        )}
        {/* the secret is locked for the next reel */}
        {dark && (
          <>
            <div style={{ position: "absolute", top: 110, left: 0, right: 0, textAlign: "center" }}>
              <Outlined size={170} color="#FFE44D">
                ?
              </Outlined>
            </div>
            <svg width={384} height={300} style={{ position: "absolute", left: 0, top: 380 + lockY }} viewBox="0 0 384 300">
              <g transform="translate(192,120)">
                <path d="M -50 -10 V -60 A 50 50 0 0 1 50 -60 V -10" fill="none" stroke={OUT} strokeWidth={30} />
                <path d="M -50 -10 V -60 A 50 50 0 0 1 50 -60 V -10" fill="none" stroke="#bbb" strokeWidth={14} />
                <rect x={-72} y={-16} width={144} height={116} rx={18} fill="#F1C40F" stroke={OUT} strokeWidth={9} />
                <circle cx={0} cy={30} r={15} fill={OUT} />
              </g>
            </svg>
          </>
        )}
        {/* pause overlay */}
        {f >= F.pause && f < F.hoGaya && (
          <div style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.45)", display: "flex", alignItems: "center", justifyContent: "center", gap: 22 }}>
            <div style={{ width: 44, height: 140, background: "#fff", borderRadius: 10, border: `6px solid ${OUT}` }} />
            <div style={{ width: 44, height: 140, background: "#fff", borderRadius: 10, border: `6px solid ${OUT}` }} />
          </div>
        )}
      </div>
    </div>
  );
};

/* ---------------- Gopal the magician ---------------- */

const GX = 300;
const GY = 1830;
const GS = 1.1;

const Gopal: React.FC = () => {
  const f = useCurrentFrame();
  const flick = (at: number) => [
    { f: at - 4, pose: { armR: 150, bendR: 0, head: 6, lookX: 0.9, lookY: -0.6 }, face: { mouth: "grin" as const } },
    { f: at + 3, pose: { armR: 100, bendR: 10, head: 2 } },
  ];
  const { pose, face } = usePose([
    { f: -20, pose: { armR: 150, bendR: 10, armL: 40, bendL: 60, head: -5, lookX: 0.8, lookY: -0.4 }, face: { mouth: "grin", eyes: "open", itemR: "wand" } },
    { f: F.battery, pose: { armR: 100, bendR: 0, lookX: 1, head: 6 } },
    { f: F.umar, pose: { armL: 150, bendL: 120, lookX: 0.2 }, face: { mouth: "smile", eyes: "happy" } }, // taps his head
    { f: F.calculator, pose: { armL: 150, bendL: 10, armR: 160, bendR: 0, jump: 40, squash: 1.08, lookX: 0.6 }, face: { mouth: "open", eyes: "open" } },
    { f: F.calculator + 8, pose: { jump: 0, squash: 0.94 } },
    { f: F.calculator + 14, pose: { squash: 1, armL: 30, bendL: 40 }, face: { mouth: "grin" } },
    ...flick(F.paanch),
    ...flick(F.saat),
    ...flick(F.bees),
    { f: F.dhyan, pose: { armL: 165, bendL: 0, armR: 60, bendR: 20, brow: 14, lookX: 0.2, lookY: -0.2, head: -4 }, face: { mouth: "o", eyes: "wide" } }, // finger up: careful!
    ...flick(F.n1886),
    { f: F.nahiHua, pose: { armL: 110, bendL: 70, armR: 110, bendR: 70, head: 8, brow: 8 }, face: { mouth: "worried", eyes: "open" } }, // shrug
    { f: F.aakhir, pose: { armL: 30, bendL: 40 }, face: { mouth: "grin" } },
    ...flick(F.ghatao),
    { f: F.pause, pose: { armL: 95, bendL: 0, lookX: -0.2 }, face: { mouth: "o" } }, // palm out: pause
    { f: F.hoGaya, pose: { armL: 60, bendL: 50, armR: 60, bendR: 50, jump: 20, lookX: 0.8 }, face: { mouth: "grin", eyes: "open" } },
    { f: F.hoGaya + 6, pose: { jump: 0 } },
    { f: F.asliJaadu, pose: { armL: 165, armR: 165, bendL: 0, bendR: 0, jump: 70, squash: 1.12 }, face: { mouth: "open", eyes: "happy" } },
    { f: F.asliJaadu + 9, pose: { jump: 0, squash: 0.88 } },
    { f: F.asliJaadu + 15, pose: { squash: 1, armL: 40, armR: 100, bendL: 40, bendR: 0 }, face: { mouth: "grin", eyes: "open" } },
    { f: F.umar2, pose: { armR: 95, bendR: 0, lookX: 1 } },
    { f: F.battery2, pose: { armR: 110, bendR: 0, lookX: 1, head: 4 } },
    { f: F.sahi, pose: { armL: 150, bendL: 30, armR: 40, head: -6, lookX: 0 }, face: { mouth: "grin", eyes: "happy" } },
    { f: F.comment, pose: { armL: 165, bendL: 0, jump: 25 }, face: { mouth: "open", eyes: "open" } },
    { f: F.comment + 7, pose: { jump: 0 } },
    { f: F.par, pose: { armR: -40, bendR: 138, armL: 20, bendL: 10, head: -4, lookX: 0.5 }, face: { mouth: "shh", eyes: "open", itemR: null } }, // shh, it is a secret
    { f: F.aise, pose: { armL: 150, bendL: 20, armR: 60, bendR: 30, head: -4, lookX: 0 }, face: { mouth: "grin", eyes: "open", itemR: "wand" } },
    { f: F.follow, pose: { armR: 150, bendR: 0, jump: 30 }, face: { mouth: "open", eyes: "happy" } },
    { f: F.follow + 8, pose: { jump: 0 } },
  ]);
  const wave = f >= F.aise ? Math.sin(f / 4) * 18 : 0;
  const tip = handPos("oldGopal", pose, 1, GX, GY, GS, 150);
  const wink = f >= F.par && f < F.aise && f % 40 < 8;
  return (
    <>
      <Person
        kind="oldGopal"
        x={GX}
        y={GY}
        scale={GS}
        pose={{ ...pose, bendL: pose.bendL + wave }}
        face={{ ...face, eyes: wink ? "happy" : face.eyes }}
        seed={1}
        cape
      />
      {/* wand tip sparkles on every flick */}
      {face.itemR === "wand" && (
        <>
          {[F.paanch, F.saat, F.bees, F.n1886, F.ghatao, F.calculator].map((a) => (
            <Sparkles key={a} at={a} x={tip.x} y={tip.y} n={6} />
          ))}
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            <circle cx={tip.x} cy={tip.y} r={26 + Math.sin(f / 3) * 6} fill="#FFE44D" opacity={0.35} />
          </svg>
        </>
      )}
    </>
  );
};

/* ---------------- shots (hard cuts) ---------------- */

const SHOTS = [
  { from: { s: 1.05, x: 0, y: 0 }, to: { s: 1.12, x: 20, y: -20 }, dim: 0 }, // hook
  { from: { s: 1.0, x: 0, y: 0 }, to: { s: 1.05, x: 0, y: -10 }, dim: 0 }, // calculator steps
  { from: { s: 1.15, x: 60, y: -60 }, to: { s: 1.2, x: 70, y: -80 }, dim: 0.25 }, // "ab dhyan se" twist
  { from: { s: 1.02, x: 0, y: 0 }, to: { s: 1.07, x: 0, y: -10 }, dim: 0.1 }, // last step + pause
  { from: { s: 1.12, x: 40, y: -40 }, to: { s: 1.18, x: 50, y: -60 }, dim: 0.45 }, // drumroll
  { from: { s: 1.0, x: 0, y: 0 }, to: { s: 1.06, x: 0, y: -10 }, dim: 0 }, // reveal
  { from: { s: 1.05, x: 0, y: 0 }, to: { s: 1.1, x: 10, y: -10 }, dim: 0 }, // comment
  { from: { s: 1.15, x: 40, y: -40 }, to: { s: 1.2, x: 50, y: -50 }, dim: 0.5 }, // the secret
  { from: { s: 1.0, x: 0, y: 0 }, to: { s: 1.05, x: 0, y: 0 }, dim: 0 }, // follow
];

const Shot: React.FC<{ i: number }> = ({ i }) => {
  const sh = SHOTS[i];
  const len = (i + 1 < CUTS.length ? CUTS[i + 1] : DURATION) - CUTS[i];
  const f = useCurrentFrame();
  const shakes = i === 5 ? [0] : i === 7 ? [F.raaz - CUTS[7]] : [];
  return (
    <Camera len={len} from={sh.from} to={sh.to} shakes={shakes} originY={1500}>
      <Platform trainSpeed={i === 0 ? 30 : i === 8 ? 8 : 0} trainStart={i === 0 ? 0 : 2800} dim={sh.dim}>
        <Sequence from={-CUTS[i]} layout="none">
          <Gopal />
        </Sequence>
        <Steam x={120} y={990} n={3} />
      </Platform>
      {i === 4 && <QMarks at={4} x={GX} y={1100} />}
      {i === 5 && f < 30 && <Sparkles at={0} x={710} y={760} n={14} />}
    </Camera>
  );
};

/* ---------------- follow button ---------------- */

const FollowButton: React.FC = () => {
  const f = useCurrentFrame();
  if (f < F.aise) return null;
  const local = f - F.aise;
  const tap = F.follow - F.aise;
  const btn = spring({ frame: local, fps: 30, config: { damping: 9 } });
  const pressed = local >= tap && local < tap + 5;
  const done = local >= tap + 3;
  const cx = interpolate(local, [0, tap - 4, tap, tap + 14, tap + 30], [980, 620, 610, 650, 1100], { extrapolateRight: "clamp" });
  const cy = interpolate(local, [0, tap - 4, tap, tap + 14, tap + 30], [1500, 1350, 1340, 1370, 1500], { extrapolateRight: "clamp" });
  return (
    <>
      <div style={{ position: "absolute", left: 700, top: 1330, transform: `translate(-50%,-50%) scale(${btn * (pressed ? 0.88 : 1)}, ${btn * (pressed ? 0.82 : 1)})` }}>
        <div style={{ background: done ? "#27AE60" : "#E74C3C", border: `9px solid ${OUT}`, borderRadius: 70, padding: "16px 40px 20px", boxShadow: `0 ${pressed ? 4 : 12}px 0 ${OUT}`, display: "flex", alignItems: "center", gap: 14 }}>
          <svg width={50} height={50} viewBox="0 0 64 64">
            {done ? (
              <path d="M 10 34 L 26 50 L 54 16" stroke="#fff" strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            ) : (
              <path d="M 32 6 C 18 6 14 18 14 30 V 42 L 8 50 H 56 L 50 42 V 30 C 50 18 46 6 32 6 Z M 25 54 A 7 7 0 0 0 39 54" fill="#fff" />
            )}
          </svg>
          <Outlined size={64} color="#fff" stroke={0} style={{ textShadow: "none" }}>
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
            strokeLinejoin="round"
          />
        </g>
        {pressed && <circle cx={610} cy={1340} r={30 + (local - tap) * 14} fill="none" stroke="#fff" strokeWidth={8} opacity={1 - (local - tap) / 5} />}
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
  const fadeOut = interpolate(f, [DURATION - 30, DURATION - 1], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (acc / 9) * fadeOut;
};

const Sounds: React.FC = () => (
  <>
    <Audio src={staticFile("jaadu/voice.wav")} volume={1} />
    <Audio src={staticFile("music/loop.wav")} loop volume={musicVolume} />
    <SFX at={0} name="sparkle" v={0.2} />
    <SFX at={0} name="whoosh" v={0.22} />
    <SFX at={0} name="pop" v={0.25} />
    {CUTS.slice(1).map((c) => (
      <SFX key={`w${c}`} at={c - 3} name="whoosh" v={0.2} />
    ))}
    {[F.battery, F.calculator, F.paanch, F.saat, F.bees, F.birthday, F.nahiHua, F.janamSaal, F.aakhriDo, F.baaki, F.comment, F.handle].map((f) => (
      <SFX key={`p${f}`} at={f} name="pop" v={0.25} />
    ))}
    {/* wand flicks + calculator beeps */}
    {[F.paanch, F.saat, F.bees, F.n1886, F.ghatao].map((f) => (
      <React.Fragment key={`k${f}`}>
        <SFX at={f - 2} name="sparkle" v={0.12} />
        <SFX at={f + 8} name="click" v={0.25} />
        <SFX at={f + 12} name="tick" v={0.2} />
      </React.Fragment>
    ))}
    <SFX at={F.umar} name="tick" v={0.15} />
    <SFX at={F.dhyan} name="slam" v={0.22} />
    <SFX at={F.pause} name="click" v={0.25} />
    {/* drumroll before the reveal */}
    {Array.from({ length: 12 }).map((_, i) => (
      <SFX key={`d${i}`} at={F.hoGaya + 8 + i * 3} name="tick" v={0.12 + i * 0.01} />
    ))}
    <SFX at={F.asliJaadu} name="slam" v={0.28} />
    <SFX at={F.asliJaadu + 2} name="sparkle" v={0.2} />
    <SFX at={F.asliJaadu + 4} name="ding" v={0.18} />
    <SFX at={F.umar2} name="ding" v={0.12} />
    <SFX at={F.battery2} name="ding" v={0.12} />
    <SFX at={F.par} name="whoosh" v={0.18} />
    <SFX at={F.raaz} name="slam" v={0.28} />
    <SFX at={F.nextReel + 8} name="thud" v={0.3} />
    <SFX at={F.follow} name="click" v={0.3} />
    <SFX at={F.follow + 2} name="sparkle" v={0.15} />
    <SFX at={F.follow + 4} name="ding" v={0.15} />
  </>
);

/* ---------------- main ---------------- */

export const ChaiJaadu: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    {CUTS.map((c, i) => (
      <Sequence key={c} from={c} durationInFrames={(i + 1 < CUTS.length ? CUTS[i + 1] : DURATION) - c}>
        <Shot i={i} />
      </Sequence>
    ))}
    <SoftLight />
    <Vignette />
    <Grain />
    <Phone />

    {/* HOOK: title from frame 0 */}
    <Chip at={-12} until={F.calculator - 1} x={520} y={240} text="GOPAL KA JAADU" bg="#9B59B6" color="#fff" size={84} />
    <Chip at={-9} until={F.calculator - 1} x={520} y={385} text="BATTERY + UMAR?" bg="#FFE44D" size={72} rotate={2} />

    {/* BODY: the steps */}
    <Chip at={F.calculator} until={F.paanch - 1} x={520} y={270} text="CALCULATOR KHOLO" bg="#FFE44D" size={72} />
    <Chip at={F.paanch} until={F.saat - 1} x={520} y={270} text="STEP 1: BATTERY × 5" bg="#5DADE2" color="#fff" size={64} />
    <Chip at={F.saat} until={F.bees - 1} x={520} y={270} text="STEP 2: + 7" bg="#5DADE2" color="#fff" size={74} />
    <Chip at={F.bees} until={F.dhyan - 1} x={520} y={270} text="STEP 3: × 20" bg="#5DADE2" color="#fff" size={74} />
    <Chip at={F.dhyan} until={F.birthday - 1} x={520} y={270} text="AB DHYAN SE!" bg="#E74C3C" color="#fff" size={80} rotate={-3} slam />
    <Chip at={F.birthday} until={F.aakhir - 1} x={520} y={250} text="BIRTHDAY HUA? + 1886" bg="#2ECC71" color="#fff" size={60} />
    <Chip at={F.nahiHua} until={F.aakhir - 1} x={520} y={390} text="NAHI HUA? + 1885" bg="#F4D03F" size={60} rotate={2} />
    <Chip at={F.aakhir} until={F.pause - 1} x={520} y={270} text="STEP 5: - JANAM SAAL" bg="#5DADE2" color="#fff" size={60} />
    <Chip at={F.pause} until={F.hoGaya - 1} x={520} y={270} text="PAUSE KARO!" bg="#E74C3C" color="#fff" size={84} rotate={-3} slam />

    {/* RE-HOOK */}
    <Chip at={F.hoGaya} until={F.asliJaadu - 1} x={520} y={270} text="HO GAYA?" bg="#FFE44D" size={88} />
    <Chip at={F.asliJaadu} until={F.aakhriDo - 1} x={520} y={270} text="ASLI JAADU!" bg="#9B59B6" color="#fff" size={88} rotate={-3} slam />

    {/* FINAL BODY */}
    <Chip at={F.aakhriDo} until={F.sahi - 1} x={520} y={250} text="AAKHRI 2 = UMAR" bg="#2ECC71" color="#fff" size={70} />
    <Chip at={F.baaki} until={F.sahi - 1} x={520} y={395} text="BAAKI = BATTERY" bg="#FF9F43" color="#fff" size={68} rotate={2} />

    {/* CLIFFHANGER */}
    <Chip at={F.sahi} until={F.par - 1} x={520} y={270} text="SAHI NIKLA?" bg="#FFE44D" size={84} />
    <Chip at={F.comment} until={F.par - 1} x={520} y={410} text="COMMENT KARO!" bg="#E74C3C" color="#fff" size={70} rotate={2} />
    <Chip at={F.par} until={F.raaz - 1} x={520} y={270} text="KAISE HUA?" bg="#9B59B6" color="#fff" size={84} />
    <Chip at={F.raaz} until={F.aise - 1} x={520} y={270} text="RAAZ NEXT REEL" bg="#E74C3C" color="#fff" size={78} rotate={-3} slam />
    <Chip at={F.aise} until={DURATION + 10} x={520} y={250} text="ROZ NAYA JAADU!" bg="#FFE44D" size={74} />
    <Chip at={F.handle} until={DURATION + 10} x={520} y={395} text={HANDLE} bg="#fff" size={62} rotate={2} />
    <FollowButton />

    <Sounds />
  </AbsoluteFill>
);
