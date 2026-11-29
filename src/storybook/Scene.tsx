import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile } from "remotion";
import { Puppet } from "./Puppet";
import { CamKey, Fx, LayerDef, SceneDef, StoryDef } from "./types";

const W = 1080;
const H = 1920;

/** Camera at time t (story seconds): eased between keys. */
export const cameraAt = (keys: CamKey[], t: number): CamKey => {
  if (t <= keys[0].at) return keys[0];
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i];
    const b = keys[i + 1];
    if (t <= b.at) {
      const e = Easing.inOut(Easing.sin)((t - a.at) / (b.at - a.at));
      return { at: t, zoom: a.zoom + (b.zoom - a.zoom) * e, x: a.x + (b.x - a.x) * e, y: a.y + (b.y - a.y) * e };
    }
  }
  return keys[keys.length - 1];
};

/** One painted layer: parallax offset, optional sway (grass, leaves) and water flow. */
const Layer: React.FC<{ l: LayerDef; frame: number; cam: CamKey; id: string }> = ({ l, frame, cam, id }) => {
  const lw = l.width ?? 1400;
  // parallax: far layers drift less than the camera, near layers a bit more
  const px = (cam.x - W / 2) * (l.depth - 0.6) * 0.35;
  const py = (cam.y - H / 2) * (l.depth - 0.6) * 0.15;
  const left = (W - lw) / 2 + px;
  if (l.water) {
    const fid = `water-${id}`;
    return (
      <svg width={lw} height={H} style={{ position: "absolute", left, top: py }} viewBox={`0 0 ${lw} ${H}`}>
        <defs>
          <filter id={fid} x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.006 0.04" numOctaves={2} seed={3} result="n" />
            <feOffset in="n" dx={(frame * l.water.speed) % lw} dy={0} result="moved" />
            <feTile in="moved" result="tiled" />
            <feDisplacementMap in="SourceGraphic" in2="tiled" scale={l.water.amp} xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </defs>
        <image href={staticFile(l.src)} width={lw} height={H} filter={`url(#${fid})`} />
      </svg>
    );
  }
  const sway = l.sway ? Math.sin((frame / 30) * l.sway.speed * Math.PI * 2) * l.sway.amp : 0;
  return (
    <div style={{ position: "absolute", left, top: py, width: lw, height: H, transform: `skewX(${sway}deg)`, transformOrigin: "50% 100%" }}>
      <Img src={staticFile(l.src)} style={{ width: lw, height: H }} />
    </div>
  );
};

const Effects: React.FC<{ fx: Fx[]; t: number; frame: number }> = ({ fx, t, frame }) => (
  <svg width={W} height={H} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
    {fx.map((e, i) => {
      const d = t - e.at;
      if (d < 0 || d > 3) return null;
      if (e.type === "ripples")
        return (
          <g key={i}>
            {[0, 0.5, 1.0].map((o) => {
              const p = d - o;
              if (p < 0 || p > 2) return null;
              return <ellipse key={o} cx={e.x} cy={e.y} rx={30 + p * 160} ry={8 + p * 40} fill="none" stroke="#eaf6ff" strokeWidth={6 * (1 - p / 2)} opacity={1 - p / 2} />;
            })}
            {[0, 1, 2, 3].map((b) => (
              <circle key={`b${b}`} cx={e.x - 40 + b * 26} cy={e.y - ((frame * 2 + b * 17) % 60)} r={6} fill="none" stroke="#eaf6ff" strokeWidth={3} opacity={0.8 * (1 - d / 3)} />
            ))}
          </g>
        );
      return (
        <g key={i}>
          {Array.from({ length: 8 }).map((_, k) => {
            const a = (k / 8) * Math.PI * 2;
            const r = 30 + d * 160;
            const s = Math.max(0, 1 - d / 1.2);
            return <circle key={k} cx={e.x + Math.cos(a) * r} cy={e.y + Math.sin(a) * r} r={10 * s} fill="#fff4c2" opacity={s} />;
          })}
        </g>
      );
    })}
  </svg>
);

export const Scene: React.FC<{ scene: SceneDef; story: StoryDef; frame: number; fps: number }> = ({ scene, story, frame, fps }) => {
  const t = frame / fps;
  const cam = cameraAt(scene.camera, t);
  // camera: zoom around the target point and keep it centred on screen
  const tx = W / 2 - cam.x * cam.zoom;
  const ty = H / 2 - cam.y * cam.zoom;
  const tx0 = Math.min(0, Math.max(W - W * cam.zoom, tx));
  const ty0 = Math.min(0, Math.max(H - H * cam.zoom, ty));
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#f4ead8" }}>
      <AbsoluteFill style={{ transform: `translate(${tx0}px,${ty0}px) scale(${cam.zoom})`, transformOrigin: "0 0" }}>
        {scene.layers
          .filter((l) => l.depth < 0.9)
          .map((l, i) => (
            <Layer key={i} l={l} frame={frame} cam={cam} id={`${scene.id}-${i}`} />
          ))}
        {scene.actors.map((a, i) => (
          <Puppet key={i} def={story.characters[a.char]} actor={a} frame={frame} fps={fps} env={story.env.env} />
        ))}
        {scene.layers
          .filter((l) => l.depth >= 0.9)
          .map((l, i) => (
            <Layer key={`f${i}`} l={l} frame={frame} cam={cam} id={`${scene.id}-f${i}`} />
          ))}
        <Effects fx={scene.fx ?? []} t={t} frame={frame} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** Opacity / clip for a scene's incoming transition (TR seconds long, centred on scene.from). */
export const TR = 0.5;
export const transitionStyle = (scene: SceneDef, t: number): React.CSSProperties => {
  const p = interpolate(t, [scene.from - TR / 2, scene.from + TR / 2], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  if (!scene.enter || scene.enter === "cut" || p >= 1) return {};
  if (scene.enter === "fade") return { opacity: p };
  // soft painted wipe from left to right
  const edge = p * 130 - 15;
  return {
    WebkitMaskImage: `linear-gradient(90deg, #000 ${edge}%, transparent ${edge + 15}%)`,
    maskImage: `linear-gradient(90deg, #000 ${edge}%, transparent ${edge + 15}%)`,
  };
};
