/*
 * PIPELINE TEST story (test assets + scratch voice). Shows every engine feature; swap the assets and voice for a real video.
 * Times are story seconds. Voice/captions/env come from:
 *   python3 tools/storybook/scratch_voice.py src/videos/StorybookDemo/script.txt public/storybook/demo/voice.wav
 *   python3 tools/storybook/voice_env.py public/storybook/demo/voice.wav
 *   python3 tools/storybook/captions.py public/storybook/demo/voice.wav src/videos/StorybookDemo/script.txt
 */
import captions from "../../../public/storybook/demo/captions.json";
import env from "../../../public/storybook/demo/voice_env.json";
import { CharacterDef, LayerDef, StoryDef } from "../../storybook/types";

const BG = "storybook/demo/bg";

export const CHIKU: CharacterDef = {
  dir: "storybook/demo/chars/chiku",
  canvas: [600, 800],
  feet: [300, 760],
  headPivot: [300, 420],
  parts: [
    { name: "tail", file: "tail.png", pivot: [390, 640], idle: { amp: 7, speed: 0.4 } },
    { name: "legs", file: "legs.png" },
    { name: "armL", file: "armL.png", pivot: [190, 470], idle: { amp: 3, speed: 0.3 } },
    { name: "body", file: "body.png" },
    { name: "armR", file: "armR.png", pivot: [410, 470], idle: { amp: 3, speed: 0.3, phase: 1.5 } },
    { name: "head", file: "head.png" },
  ],
  headParts: ["head"],
  eyes: { open: "eyes_open.png", closed: "eyes_closed.png", surprised: "eyes_surprised.png" },
  mouths: { closed: "mouth_closed.png", open: "mouth_open.png", wide: "mouth_wide.png", o: "mouth_o.png" },
};

const layers = (withTree = true): LayerDef[] => [
  { src: `${BG}/sky.png`, depth: 0.0 },
  { src: `${BG}/far.png`, depth: 0.2 },
  { src: `${BG}/mid.png`, depth: 0.4, sway: { amp: 0.3, speed: 0.15 } },
  { src: `${BG}/river.png`, depth: 0.5, water: { amp: 14, speed: 1.2 } },
  ...(withTree ? [{ src: `${BG}/tree.png`, depth: 0.6, sway: { amp: 0.4, speed: 0.2 } }] : []),
  { src: `${BG}/bank.png`, depth: 0.95, sway: { amp: 1.6, speed: 0.35 } },
];

const CHIKU_ON_BRANCH = { x: 340, y: 990, scale: 0.42 };

export const DEMO_STORY: StoryDef = {
  duration: 22.6,
  characters: { chiku: CHIKU },
  voice: { src: "storybook/demo/voice.wav" },
  env,
  captions,
  music: { src: "music/story_soft.wav", speechVolume: 0.08, gapVolume: 0.15 },
  paper: "storybook/paper.png",
  sfx: [
    { at: 6.45, src: "sfx/whoosh.wav", volume: 0.08 },
    { at: 8.0, src: "sfx/sparkle.wav", volume: 0.08 },
    { at: 12.33, src: "sfx/whoosh.wav", volume: 0.1 },
    { at: 14.0, src: "sfx/splash.wav", volume: 0.12 },
    { at: 16.87, src: "sfx/whoosh.wav", volume: 0.08 },
    { at: 17.4, src: "sfx/ding.wav", volume: 0.12 },
  ],
  scenes: [
    {
      id: "wide",
      from: 0,
      to: 6.5,
      layers: layers(),
      camera: [
        { at: 0, zoom: 1.0, x: 540, y: 960 },
        { at: 6.5, zoom: 1.25, x: 420, y: 950 },
      ],
      actors: [{ char: "chiku", keys: [{ at: 0, ...CHIKU_ON_BRANCH, eyes: "open", mouth: "closed" }] }],
    },
    {
      id: "sing",
      from: 6.5,
      to: 12.38,
      enter: "fade",
      layers: layers(),
      camera: [
        { at: 6.5, zoom: 1.9, x: 340, y: 860 },
        { at: 12.38, zoom: 2.05, x: 345, y: 850 },
      ],
      actors: [
        {
          char: "chiku",
          speaks: [[6.8, 11.38]],
          keys: [
            { at: 6.5, ...CHIKU_ON_BRANCH, eyes: "open", parts: { armR: 0, armL: 0 } },
            { at: 7.4, parts: { armR: -75, armL: 0 }, head: -6 },
            { at: 8.6, parts: { armR: -40, armL: 35 }, head: 6 },
            { at: 9.8, parts: { armR: -85, armL: 10 }, head: -4 },
            { at: 11.0, parts: { armR: -20, armL: 0 }, head: 0 },
          ],
        },
      ],
      fx: [{ type: "sparkles", at: 8.0, x: 380, y: 760 }],
    },
    {
      id: "river",
      from: 12.38,
      to: 16.92,
      enter: "wipe",
      layers: layers(),
      ambience: { src: "sfx/river.wav", volume: 0.25 },
      camera: [
        { at: 12.38, zoom: 1.35, x: 620, y: 1450 },
        { at: 16.92, zoom: 1.55, x: 640, y: 1470 },
      ],
      actors: [{ char: "chiku", keys: [{ at: 12.38, ...CHIKU_ON_BRANCH }] }],
      fx: [{ type: "ripples", at: 14.0, x: 640, y: 1480 }],
    },
    {
      id: "surprised",
      from: 16.92,
      to: 22.6,
      enter: "fade",
      layers: layers(),
      camera: [
        { at: 16.92, zoom: 2.0, x: 340, y: 860 },
        { at: 22.6, zoom: 2.25, x: 340, y: 880 },
      ],
      actors: [
        {
          char: "chiku",
          keys: [
            { at: 16.92, ...CHIKU_ON_BRANCH, eyes: "open", mouth: "closed", head: 0, tilt: 0 },
            { at: 17.4, eyes: "surprised", mouth: "o", head: 10, tilt: 3, parts: { armL: 40, armR: -40 } },
            { at: 18.6, head: 16, parts: { armL: 20, armR: -20 } },
          ],
        },
      ],
    },
  ],
};
