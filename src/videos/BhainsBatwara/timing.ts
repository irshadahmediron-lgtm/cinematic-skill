// All times in SECONDS, measured from public/bhains/voice.wav (voice/bhains_batwara.mp3 after tools/clean_voice).
// Sources: Whisper word times (public/bhains/words.json Hindi, words_en.json English) and ffmpeg silencedetect
// speech segments (SPEECH). The options/comment section (25.6-29.6 s) was re-transcribed on its own and matched to
// its silence gaps, because the full-file Hindi pass skipped "D, poonch pakad le". Never guess: re-measure if the voice changes.
import { sec } from "../../components/fx";

export const T = {
  // 1 HOOK
  ek: 0.0,
  doBhai: 1.18,
  batwara: 2.72,
  dimaag: 3.54,
  // 2 BODY
  dadaji: 4.68,
  chhotu: 5.3,
  bablu: 5.88,
  bhains: 6.76,
  lali: 7.3,
  badaBablu: 7.82,
  aage: 9.1,
  peeche: 10.46,
  seedhe: 11.4,
  haan: 12.54,
  munh: 13.44,
  chara: 14.64,
  saara: 16.08,
  doodh: 16.54,
  // 3 RE-HOOK
  par: 17.76,
  vaada: 18.32,
  jhagda: 19.62,
  mukarna: 20.34,
  sirf: 21.12,
  kyaKare: 22.68,
  // 4 FINAL BODY
  optA: 23.3,
  optB: 24.62,
  optC: 25.98,
  optD: 27.52,
  // 5 CLIFFHANGER
  apnaJawab: 28.77,
  cA: 29.62,
  cB: 30.0,
  cC: 30.18,
  cD: 30.66,
  comment: 31.08,
  answer: 31.93,
  nextReel: 32.61,
  aisi: 33.62,
  follow: 34.98,
  handle: 35.56,
  voiceEnd: 36.93,
};

export const F = Object.fromEntries(Object.entries(T).map(([k, v]) => [k, sec(v)])) as Record<keyof typeof T, number>;

export const DURATION = sec(T.voiceEnd + 2);

export const SPEECH: [number, number][] = [
  [0.0, 2.27], [2.4, 7.68], [7.82, 10.31], [10.43, 11.2], [11.34, 15.7], [15.89, 19.32], [19.54, 22.54],
  [22.74, 26.4], [26.64, 27.87], [28.01, 29.49], [29.62, 30.95], [31.08, 31.8], [31.93, 32.47], [32.61, 33.48], [33.62, 36.93],
];

/** Scene cuts (hard cuts, whoosh on each). */
export const CUTS = {
  hook: 0,
  dadaji: F.dadaji,
  brothers: F.chhotu,
  lali: F.bhains,
  bablu: F.badaBablu,
  split: F.aage - 8,
  haan: F.seedhe,
  feed: F.munh,
  milk: F.saara,
  rehook: F.par,
  options: F.optA - 1,
  comment: F.apnaJawab,
  answer: F.answer,
  follow: F.aisi,
};
