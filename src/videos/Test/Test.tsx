import React from "react";
import {
  AbsoluteFill,
  Audio,
  interpolate,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { FONT_FAMILY } from "../../fonts";

const POP_FRAME = 6;

export const Test: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // moving gradient: hue and angle drift every frame, so frame 0 is already in motion
  const hue = (frame * 2) % 360;
  const angle = 135 + Math.sin(frame / 20) * 40;
  const bg = `linear-gradient(${angle}deg, hsl(${hue},85%,55%) 0%, hsl(${(hue + 60) % 360},80%,45%) 50%, hsl(${(hue + 140) % 360},75%,35%) 100%)`;

  // pop-in: spring with overshoot (squash & stretch), then gentle breathing
  const s = spring({ frame: frame - POP_FRAME, fps, config: { damping: 9, stiffness: 180, mass: 0.8 } });
  const breathe = 1 + Math.sin((frame - POP_FRAME) / 8) * 0.02 * Math.min(1, Math.max(0, (frame - 25) / 15));
  const squash = interpolate(s, [0, 0.7, 1, 1.1], [0.6, 1.25, 1, 0.95], { extrapolateRight: "clamp" });
  const scaleX = s * squash * breathe;
  const scaleY = s * (2 - squash) * breathe;
  const rot = interpolate(s, [0, 1], [-12, -3]);

  // floating light blobs (middle layer)
  const blobs = [0, 1, 2, 3, 4].map((i) => ({
    x: 540 + Math.sin(frame / 30 + i * 1.3) * 380,
    y: 400 + i * 300 + Math.cos(frame / 25 + i) * 80,
    r: 160 + i * 30,
  }));

  return (
    <AbsoluteFill style={{ background: bg }}>
      {blobs.map((b, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: b.x - b.r,
            top: b.y - b.r,
            width: b.r * 2,
            height: b.r * 2,
            borderRadius: "50%",
            background: "radial-gradient(circle, rgba(255,255,255,0.35), rgba(255,255,255,0) 70%)",
            filter: "blur(10px)",
          }}
        />
      ))}

      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", paddingBottom: 300 }}>
        <div
          style={{
            fontFamily: FONT_FAMILY,
            fontWeight: 800,
            fontSize: 150,
            lineHeight: 1.0,
            textAlign: "center",
            color: "#FFE44D",
            WebkitTextStroke: "14px #1a1033",
            paintOrder: "stroke fill",
            textShadow: "0 14px 0 #1a1033, 0 24px 40px rgba(0,0,0,0.45)",
            transform: `scale(${scaleX}, ${scaleY}) rotate(${rot}deg)`,
          }}
        >
          STUDIO
          <br />
          READY!
        </div>
      </AbsoluteFill>

      {/* vignette */}
      <AbsoluteFill
        style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,0.45) 100%)" }}
      />

      <Audio src={staticFile("music/loop.wav")} volume={0.18} />
      <Sequence from={POP_FRAME}>
        <Audio src={staticFile("sfx/pop.wav")} volume={0.3} />
      </Sequence>
    </AbsoluteFill>
  );
};
