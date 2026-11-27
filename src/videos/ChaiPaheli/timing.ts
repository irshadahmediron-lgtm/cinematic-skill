// All times in SECONDS, measured from public/chai/voice.wav (voice/chai_paheli.mp3 after tools/clean_voice).
// Sources: Whisper word times (public/chai/words.json, Hindi mode) checked against an English-mode pass and
// ffmpeg silencedetect speech segments (SPEECH below). Where Whisper skipped a phrase (14.8-16.6, 33.3-36.9)
// the segment edges are used. Never guess: re-measure if the voice changes.
import { sec } from "../../components/fx";

export const T = {
  // 1 HOOK
  nabbe: 0.0,
  chai: 1.8,
  fail: 3.28,
  // 2 BODY
  jabGopal: 4.4,
  das: 5.06,
  chintu: 6.96,
  aadhi: 7.94,
  // 3
  dono: 8.84,
  patang: 9.74,
  makar: 10.6,
  saath: 11.88,
  // 4
  aaj: 12.66,
  chaunsath: 13.52,
  aurStation: 14.8,
  chaiBechta: 15.74,
  // 5 RE-HOOK
  tohBatao: 16.67,
  chintuQ: 17.38,
  kitne: 18.08,
  // 6 FINAL BODY: options
  optA: 19.23,
  optB: 20.32,
  optC: 21.65,
  optD: 23.01,
  // 7
  ekChhoti: 24.27,
  sabBhool: 25.56,
  phas: 27.36,
  // 8 CLIFFHANGER
  apnaJawab: 28.21,
  cA: 29.11,
  cB: 29.45,
  cC: 29.8,
  cD: 30.4,
  comment: 30.82,
  // 9
  answer: 31.72,
  nextReel: 32.18,
  // 10
  aisi: 33.34,
  follow: 34.78,
  handle: 35.5,
  voiceEnd: 36.85,
};

export const F = Object.fromEntries(Object.entries(T).map(([k, v]) => [k, sec(v)])) as Record<keyof typeof T, number>;

/** Video ends 2 s after the voice. */
export const DURATION = sec(T.voiceEnd + 2);

/** Speech segments (silencedetect -35 dB, min pause 0.12 s), used to duck the music. */
export const SPEECH: [number, number][] = [
  [0.0, 6.02], [6.16, 7.47], [7.65, 8.9], [9.04, 10.65], [10.87, 11.87], [12.05, 14.57],
  [14.8, 15.61], [15.74, 16.55], [16.67, 17.12], [17.35, 18.11], [18.25, 19.08], [19.23, 19.52],
  [19.7, 20.84], [21.03, 21.52], [21.65, 22.04], [22.23, 22.79], [23.01, 23.42], [23.6, 24.15],
  [24.27, 26.69], [26.86, 28.09], [28.21, 28.89], [29.11, 30.66], [30.82, 31.57], [31.72, 36.85],
];

/** Scene cuts (hard cuts, whoosh on each). */
export const CUTS = {
  hook: 0,
  flashback: F.jabGopal,
  kites: F.dono,
  present: F.aaj,
  rehook: F.tohBatao,
  options: F.optA - 2,
  trap: F.ekChhoti,
  comment: F.apnaJawab,
  answer: F.answer,
  follow: F.aisi,
};
