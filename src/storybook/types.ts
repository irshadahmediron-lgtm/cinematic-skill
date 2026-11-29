/* Storybook engine: everything a story needs is described as data (see src/videos/StorybookDemo/story.ts). */

export type Vec = [number, number];

/** A character made of transparent PNG parts that all share one canvas size and are already aligned. */
export type CharacterDef = {
  dir: string; // folder under public/, e.g. "storybook/demo/chars/chiku"
  canvas: Vec; // [width, height] of every part PNG
  /** Body parts drawn back to front. Each rotates around its pivot (canvas px). */
  parts: { name: string; file: string; pivot?: Vec; idle?: { amp: number; speed: number; phase?: number } }[];
  /** Parts that move with the head (rotate around the head pivot). */
  headParts: string[];
  headPivot: Vec;
  /** Eye and mouth sets: key -> file. Need at least eyes.open, eyes.closed, mouths.closed, mouths.open, mouths.wide. */
  eyes: Record<string, string>;
  mouths: Record<string, string>;
  /** Point on the canvas that stands on the ground (bottom centre of the feet). */
  feet: Vec;
};

export type PoseKey = {
  at: number; // seconds, story time
  x?: number;
  y?: number;
  scale?: number;
  head?: number; // degrees
  tilt?: number; // whole body lean, degrees
  parts?: Record<string, number>; // extra rotation per part, degrees (e.g. armR: -60)
  eyes?: string; // eye set key
  mouth?: string; // mouth set key when not speaking
};

export type ActorDef = {
  char: string; // key in StoryDef.characters
  flip?: boolean;
  /** Story-time windows where this character speaks (mouth follows the voice loudness). */
  speaks?: Vec[];
  keys: PoseKey[]; // at least one key; values carry forward
  seed?: number;
};

export type LayerDef = {
  src: string; // under public/
  depth: number; // 0 = far (moves least) .. 1 = near
  sway?: { amp: number; speed: number }; // grass / leaves: degrees of skew
  water?: { amp: number; speed: number }; // flowing water: displacement px, scroll speed px/frame
  width?: number; // default 1400 (wider than 1080 for parallax room)
};

export type CamKey = { at: number; zoom: number; x: number; y: number }; // screen point to centre on

export type Fx = { type: "ripples"; at: number; x: number; y: number } | { type: "sparkles"; at: number; x: number; y: number };

export type SceneDef = {
  id: string;
  from: number; // seconds, story time
  to: number;
  layers: LayerDef[];
  actors: ActorDef[];
  camera: CamKey[];
  enter?: "cut" | "fade" | "wipe"; // how this scene comes in
  ambience?: { src: string; volume: number };
  fx?: Fx[];
};

export type Caption = { start: number; end: number; words: { t: string; hl: boolean }[] };

export type StoryDef = {
  duration: number; // seconds
  characters: Record<string, CharacterDef>;
  scenes: SceneDef[];
  voice: { src: string; volume?: number };
  env: { fps: number; env: number[]; speech: number[][] };
  captions: Caption[];
  music: { src: string; speechVolume: number; gapVolume: number };
  sfx: { at: number; src: string; volume: number }[];
  paper?: string; // paper texture overlay under public/
};
