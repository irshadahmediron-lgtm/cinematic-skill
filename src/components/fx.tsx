import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT_FAMILY } from "../fonts";

export const OUT = "#1d1230";

/** Seconds -> frame at 30 fps. */
export const sec = (s: number) => Math.round(s * 30);

/** Big outlined Poppins text in Roman capitals. */
export const Outlined: React.FC<{
  children: React.ReactNode;
  size: number;
  color?: string;
  stroke?: number;
  weight?: 700 | 800;
  style?: React.CSSProperties;
}> = ({ children, size, color = "#fff", stroke, weight = 800, style }) => (
  <span
    style={{
      fontFamily: FONT_FAMILY,
      fontWeight: weight,
      fontSize: size,
      lineHeight: 1.05,
      color,
      WebkitTextStroke: `${stroke ?? Math.round(size / 7)}px ${OUT}`,
      paintOrder: "stroke fill",
      textShadow: `0 ${Math.round(size / 12)}px 0 ${OUT}`,
      whiteSpace: "nowrap",
      ...style,
    }}
  >
    {children}
  </span>
);

/** A chip that pops in at `at` (frame) with squash and stretch, and pops out at `until`. */
export const Chip: React.FC<{
  at: number;
  until?: number;
  x: number;
  y: number;
  text: React.ReactNode;
  bg?: string;
  color?: string;
  size?: number;
  rotate?: number;
  slam?: boolean;
}> = ({ at, until = 99999, x, y, text, bg = "#FFE44D", color = OUT, size = 74, rotate = -3, slam }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < at || frame >= until + 6) return null;
  const s = spring({
    frame: frame - at,
    fps,
    config: slam ? { damping: 7, stiffness: 260, mass: 0.7 } : { damping: 10, stiffness: 200, mass: 0.7 },
  });
  const from = slam ? 2.6 : 0;
  const base = from + (1 - from) * s;
  const out = frame >= until ? interpolate(frame, [until, until + 6], [1, 0], { extrapolateRight: "clamp" }) : 1;
  const squash = interpolate(s, [0, 0.6, 1, 1.15], [0.7, 1.18, 1, 0.96], { extrapolateRight: "clamp" });
  const wobble = Math.sin((frame - at) / 9) * 1.2;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(-50%,-50%) rotate(${rotate + wobble}deg) scale(${base * squash * out}, ${base * (2 - squash) * out})`,
        opacity: slam ? Math.min(1, (frame - at + 1) / 3) : 1,
      }}
    >
      <div
        style={{
          background: bg,
          border: `8px solid ${OUT}`,
          borderRadius: 28,
          padding: "10px 30px 14px",
          boxShadow: `0 12px 0 ${OUT}, 0 22px 40px rgba(0,0,0,0.35)`,
        }}
      >
        <span
          style={{
            fontFamily: FONT_FAMILY,
            fontWeight: 800,
            fontSize: size,
            color,
            lineHeight: 1.05,
            whiteSpace: "nowrap",
          }}
        >
          {text}
        </span>
      </div>
    </div>
  );
};

export const Vignette: React.FC<{ strength?: number }> = ({ strength = 0.55 }) => (
  <AbsoluteFill
    style={{
      background: `radial-gradient(ellipse 75% 60% at 50% 45%, rgba(0,0,0,0) 55%, rgba(10,0,20,${strength}) 100%)`,
      pointerEvents: "none",
    }}
  />
);

export const Grain: React.FC<{ opacity?: number }> = ({ opacity = 0.07 }) => {
  const frame = useCurrentFrame();
  const ox = -((frame * 137) % 512);
  const oy = -((frame * 251) % 512);
  const tiles = [];
  for (let r = 0; r < 5; r++) for (let c = 0; c < 4; c++) tiles.push([c, r]);
  return (
    <AbsoluteFill style={{ opacity, mixBlendMode: "overlay", pointerEvents: "none", overflow: "hidden" }}>
      {tiles.map(([c, r]) => (
        <Img
          key={`${c}-${r}`}
          src={staticFile("grain.png")}
          style={{ position: "absolute", left: ox + c * 512, top: oy + r * 512, width: 512, height: 512 }}
        />
      ))}
    </AbsoluteFill>
  );
};

/** Soft warm light leak from a corner. */
export const SoftLight: React.FC<{ color?: string; x?: string; y?: string; opacity?: number }> = ({
  color = "255,200,120",
  x = "15%",
  y = "10%",
  opacity = 0.35,
}) => (
  <AbsoluteFill
    style={{
      background: `radial-gradient(circle at ${x} ${y}, rgba(${color},${opacity}) 0%, rgba(${color},0) 45%)`,
      mixBlendMode: "screen",
      pointerEvents: "none",
    }}
  />
);
