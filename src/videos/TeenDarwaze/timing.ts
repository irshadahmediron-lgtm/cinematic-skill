// Times in SECONDS from public/darwaze/voice.wav (voice/teen_darwaze.mp3 = the corrected re-take, after clean_voice).
// Whisper Hindi + English passes; 13.6-22.3 s re-transcribed separately (full Hindi pass skipped it). The cheetah line
// is confirmed: "jisne paanch saal se kuch bhi nahi khaya" (paanch 21.10, saal 21.54).
import { sec } from "../../components/fx";

export const T = {
  teen: 0.0,
  maut: 1.4,
  tees: 2.44,
  daku: 3.32,
  bheem: 4.4,
  pakad: 5.08,
  hansa: 6.6,
  sahi: 6.9,
  azaad: 8.72,
  galat: 9.28,
  khatam: 10.44,
  pehle: 10.94,
  tel: 13.0,
  doosre: 13.6,
  sau: 15.04,
  bandook: 15.36,
  nishana: 16.82,
  chookta: 18.04,
  teesre: 18.62,
  cheetah: 20.04,
  paanch: 21.1,
  saal: 21.54,
  paseena: 23.94,
  ghadi: 24.44,
  tikTik: 24.92,
  tumBheem: 26.0,
  kaunsa: 27.24,
  ek: 28.28,
  do: 28.72,
  ya: 29.2,
  teen3: 29.56,
  apnaJawab: 29.92,
  comment: 30.64,
  answer: 31.46,
  nextReel: 32.06,
  aisi: 33.24,
  follow: 34.5,
  handle: 35.2,
  voiceEnd: 36.53,
};

export const F = Object.fromEntries(Object.entries(T).map(([k, v]) => [k, sec(v)])) as Record<keyof typeof T, number>;
export const DURATION = sec(T.voiceEnd + 2);

export const SPEECH: [number, number][] = [
  [0.0, 1.0], [1.13, 1.75], [1.88, 2.44], [2.59, 3.29], [3.43, 4.5], [4.65, 5.75], [5.88, 8.36], [8.61, 12.34],
  [12.56, 13.87], [13.99, 14.94], [15.11, 17.4], [17.59, 19.7], [19.9, 20.62], [20.84, 21.11], [21.25, 22.02],
  [22.16, 22.88], [23.02, 24.43], [24.63, 24.96], [25.12, 26.97], [27.13, 28.28], [28.4, 28.74], [28.92, 29.25],
  [29.39, 30.66], [30.8, 31.48], [31.61, 32.15], [32.31, 33.12], [33.25, 34.48], [34.63, 35.23], [35.38, 36.53],
];

/** The on-screen countdown runs 30 -> 0 over exactly these frames (real seconds). */
export const CLOCK_FROM = sec(0);
export const CLOCK_TO = sec(30.0);

export const CUTS = {
  hook: 0,
  caught: F.daku,
  laugh: sec(5.88),
  door1: F.pehle,
  door2: F.doosre,
  door3: F.teesre,
  sweat: sec(23.02),
  choose: F.tumBheem,
  comment: F.apnaJawab,
  answer: F.answer,
  follow: F.aisi,
};
