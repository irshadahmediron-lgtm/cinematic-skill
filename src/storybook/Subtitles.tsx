import React from "react";
import { spring } from "remotion";
import { HINDI_FONT } from "./fonts";
import { Caption } from "./types";

/** Jagged polygon (percent coordinates) for a torn paper strip, deterministic per seed. */
const tornClip = (seed: number) => {
  let s = seed * 9301 + 49297;
  const r = () => {
    s = (s * 16807) % 2147483647;
    return (s % 1000) / 1000;
  };
  const pts: string[] = [];
  for (let x = 0; x <= 100; x += 4) pts.push(`${x}% ${(r() * 9).toFixed(1)}%`);
  for (let y = 10; y <= 90; y += 20) pts.push(`${100 - r() * 1.5}% ${y}%`);
  for (let x = 100; x >= 0; x -= 4) pts.push(`${x}% ${100 - r() * 9}%`);
  for (let y = 90; y >= 10; y -= 20) pts.push(`${r() * 1.5}% ${y}%`);
  return `polygon(${pts.join(",")})`;
};

/**
 * Hindi subtitles: bold Devanagari on a white torn-paper strip, keywords in red.
 * Sits in the Instagram/Shorts safe zone: centre ~ y 1430, max width 820 px.
 */
export const Subtitles: React.FC<{ captions: Caption[]; t: number; fps: number }> = ({ captions, t, fps }) => {
  const i = captions.findIndex((c) => t >= c.start && t < c.end + 0.15);
  if (i < 0) return null;
  const c = captions[i];
  const pop = spring({ frame: Math.round((t - c.start) * fps), fps, config: { damping: 14, stiffness: 240 } });
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 1370, display: "flex", justifyContent: "center" }}>
      <div style={{ filter: "drop-shadow(0 8px 10px rgba(40,25,10,0.35))", transform: `translateY(${(1 - pop) * 14}px) scale(${0.94 + 0.06 * pop})` }}>
        <div
          style={{
            maxWidth: 820,
            background: "linear-gradient(180deg, #fffdf6, #f3ecdd)",
            clipPath: tornClip(i + 3),
            padding: "22px 40px 26px",
            textAlign: "center",
            fontFamily: HINDI_FONT,
            fontWeight: 800,
            fontSize: 60,
            lineHeight: 1.35,
            color: "#1f1a16",
          }}
        >
          {c.words.map((w, k) => (
            <span key={k} style={{ color: w.hl ? "#c62828" : undefined }}>
              {w.t}
              {k < c.words.length - 1 ? " " : ""}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};
