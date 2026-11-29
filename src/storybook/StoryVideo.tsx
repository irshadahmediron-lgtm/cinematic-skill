import React from "react";
import { AbsoluteFill, Audio, Img, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { loadHindiFont } from "./fonts";
import { Scene, transitionStyle, TR } from "./Scene";
import { Subtitles } from "./Subtitles";
import { StoryDef } from "./types";

loadHindiFont();

/** Music: ~speechVolume under the voice, gapVolume in pauses, smoothed over 1/3 s, fades in and out. */
const musicVolume = (story: StoryDef, fps: number) => (f: number) => {
  const speaking = (s: number) => story.env.speech.some(([a, b]) => s >= a - 0.1 && s <= b + 0.2);
  let acc = 0;
  for (let k = -5; k <= 5; k++) acc += speaking((f + k) / fps) ? story.music.speechVolume : story.music.gapVolume;
  const fade = interpolate(f, [0, 20, story.duration * fps - 40, story.duration * fps - 1], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (acc / 11) * fade;
};

export const StoryVideo: React.FC<{ story: StoryDef }> = ({ story }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  return (
    <AbsoluteFill style={{ background: "#f4ead8" }}>
      {/* scenes: each is mounted from half a transition before it starts until half a transition after it ends */}
      {story.scenes.map((s) => {
        const from = Math.max(0, Math.round((s.from - TR / 2) * fps));
        const to = Math.round((s.to + TR / 2) * fps);
        return (
          <Sequence key={s.id} from={from} durationInFrames={Math.max(1, to - from)} layout="none">
            <AbsoluteFill style={transitionStyle(s, t)}>
              <Scene scene={s} story={story} frame={frame} fps={fps} />
            </AbsoluteFill>
            {s.ambience && <Audio src={staticFile(s.ambience.src)} loop volume={s.ambience.volume} />}
          </Sequence>
        );
      })}
      {/* paper grain + soft light + vignette over everything */}
      {story.paper && <Img src={staticFile(story.paper)} style={{ position: "absolute", inset: 0, width: 1080, height: 1920, mixBlendMode: "multiply", opacity: 0.55 }} />}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 65% at 50% 42%, rgba(255,240,210,0) 55%, rgba(60,35,15,0.38) 100%)" }} />
      <Subtitles captions={story.captions} t={t} fps={fps} />
      <Audio src={staticFile(story.voice.src)} volume={story.voice.volume ?? 1} />
      <Audio src={staticFile(story.music.src)} loop volume={musicVolume(story, fps)} />
      {story.sfx.map((s, i) => (
        <Sequence key={i} from={Math.round(s.at * fps)} durationInFrames={90} layout="none">
          <Audio src={staticFile(s.src)} volume={s.volume} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
