import React from "react";
import { FONT_FAMILY } from "../../fonts";

/**
 * Paper cut-out look, all in SVG filters:
 *  - edges slightly rough (displacement by low-frequency noise)
 *  - paper-fibre texture multiplied over the flat colour
 *  - a soft drop shadow so each piece sits on the layer behind it
 */
export const PaperDefs: React.FC = () => (
  <defs>
    {[
      { id: "paper", shadow: 0.35, dy: 7, blur: 7 },
      { id: "paperLight", shadow: 0.22, dy: 4, blur: 5 },
      { id: "paperFar", shadow: 0.15, dy: 3, blur: 4 },
    ].map((f) => (
      <filter key={f.id} id={f.id} x="-10%" y="-10%" width="120%" height="125%" colorInterpolationFilters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves={2} seed={3} result="edgeNoise" />
        <feDisplacementMap in="SourceGraphic" in2="edgeNoise" scale={5} xChannelSelector="R" yChannelSelector="G" result="rough" />
        <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={3} seed={11} result="fibres" />
        <feColorMatrix in="fibres" type="saturate" values="0" result="fibresGrey" />
        <feComponentTransfer in="fibresGrey" result="fibresTone">
          <feFuncR type="linear" slope={0.32} intercept={0.8} />
          <feFuncG type="linear" slope={0.32} intercept={0.8} />
          <feFuncB type="linear" slope={0.32} intercept={0.8} />
          <feFuncA type="linear" slope={0} intercept={1} />
        </feComponentTransfer>
        <feTurbulence type="fractalNoise" baseFrequency="0.008" numOctaves={2} seed={5} result="blotch" />
        <feColorMatrix in="blotch" type="saturate" values="0" result="blotchGrey" />
        <feComponentTransfer in="blotchGrey" result="blotchTone">
          <feFuncR type="linear" slope={0.3} intercept={0.85} />
          <feFuncG type="linear" slope={0.3} intercept={0.85} />
          <feFuncB type="linear" slope={0.3} intercept={0.85} />
          <feFuncA type="linear" slope={0} intercept={1} />
        </feComponentTransfer>
        <feBlend in="rough" in2="fibresTone" mode="multiply" result="tex1" />
        <feBlend in="tex1" in2="blotchTone" mode="multiply" result="tex2" />
        <feComposite in="tex2" in2="rough" operator="in" result="tex" />
        <feDropShadow in="tex" dx={0} dy={f.dy} stdDeviation={f.blur} floodColor="#1a0f08" floodOpacity={f.shadow} />
      </filter>
    ))}
    <filter id="soften" x="-5%" y="-5%" width="110%" height="110%">
      <feGaussianBlur stdDeviation={1.6} />
    </filter>
  </defs>
);

/** Deterministic pseudo-random. */
export const rand = (seed: number) => {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
};

/** Jagged polygon points for a torn paper strip. */
const tornPath = (w: number, h: number, seed: number) => {
  const r = rand(seed);
  const pts: string[] = [];
  const step = 14;
  for (let x = 0; x <= w; x += step) pts.push(`${x},${(r() * 7).toFixed(1)}`);
  for (let y = 0; y <= h; y += step) pts.push(`${w - r() * 6},${y}`);
  for (let x = w; x >= 0; x -= step) pts.push(`${x},${h - r() * 7}`);
  for (let y = h; y >= 0; y -= step) pts.push(`${r() * 6},${y}`);
  return pts.join(" ");
};

/**
 * Caption on a torn white paper strip: 2-3 words in capitals, the spoken word in red.
 * `words` like ["LOMDI", "*HAAR*", "GAYI"]: a word wrapped in * is the red keyword.
 */
export const TornCaption: React.FC<{ words: string[]; x: number; y: number; size?: number; seed?: number; bg?: string; scale?: number; rotate?: number }> = ({
  words,
  x,
  y,
  size = 64,
  seed = 7,
  bg = "#f7f3ea",
  scale = 1,
  rotate = 0,
}) => {
  const text = words.map((w) => w.replace(/\*/g, "")).join(" ");
  const w = Math.round(text.length * size * 0.62 + size * 0.9);
  const h = Math.round(size * 1.45);
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${rotate}deg) scale(${scale})` }}>
      <svg width={w} height={h} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        <PaperDefs />
        <polygon points={tornPath(w, h, seed)} fill={bg} filter="url(#paperLight)" />
      </svg>
      <div
        style={{
          position: "relative",
          width: w,
          height: h,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: size * 0.28,
          fontFamily: FONT_FAMILY,
          fontWeight: 800,
          fontSize: size,
          letterSpacing: -1,
          lineHeight: 1,
        }}
      >
        {words.map((wd, i) => {
          const red = wd.startsWith("*");
          return (
            <span key={i} style={{ color: red ? "#d7261e" : "#1b1410" }}>
              {wd.replace(/\*/g, "")}
            </span>
          );
        })}
      </div>
    </div>
  );
};
