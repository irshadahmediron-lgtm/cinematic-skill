// Times in SECONDS from public/gayab/voice.wav (voice/gayab_dus.mp3 after clean_voice). Whisper English pass
// (public/gayab/words_en.json; the Hindi pass garbled after 13 s) checked against silencedetect segments.
import { sec } from "../../components/fx";

export const T = {
  teenDost: 0.0,
  teenSau: 0.9,
  gayab: 2.62,
  kahan: 3.24,
  raju: 4.18,
  monu: 4.82,
  sonu: 5.26,
  khana: 5.66,
  bill: 6.9,
  billAmt: 7.5,
  teeno: 8.2,
  sauSau: 8.6,
  maalik: 9.56,
  discount: 10.32,
  dhaaiSau: 11.86,
  chhotu: 12.6,
  pachaas: 13.14,
  chhotu2: 15.06,
  bees: 15.72,
  jeb: 17.22,
  dusDus: 18.76,
  socho: 20.52,
  nabbe: 21.9,
  teenBaar: 22.9,
  doSauSattar: 23.74,
  chhotuBees: 24.66,
  total: 25.96,
  doSauNabbe: 26.52,
  baaki: 27.3,
  kahan2: 28.12,
  optA: 28.9,
  optB: 31.18,
  optC: 32.88,
  optD: 34.52,
  apnaJawab: 36.2,
  comment: 36.96,
  answer: 37.78,
  nextReel: 38.56,
  aisi: 39.34,
  follow: 40.62,
  handle: 41.24,
  voiceEnd: 42.6,
};

export const F = Object.fromEntries(Object.entries(T).map(([k, v]) => [k, sec(v)])) as Record<keyof typeof T, number>;
export const DURATION = sec(T.voiceEnd + 2);

export const SPEECH: [number, number][] = [
  [0.0, 0.83], [0.99, 1.69], [1.9, 4.11], [4.24, 7.42], [7.55, 10.12], [10.26, 11.25], [11.45, 13.24], [13.44, 19.11],
  [19.25, 22.88], [23.03, 23.52], [23.7, 24.55], [24.68, 26.35], [26.56, 28.53], [28.77, 29.52], [29.74, 31.06],
  [31.18, 31.52], [31.71, 33.24], [33.45, 34.9], [35.04, 36.88], [37.03, 38.34], [38.48, 41.25], [41.41, 42.6],
];

export const CUTS = {
  hook: 0,
  eat: F.raju,
  bill: sec(6.85),
  discount: F.maalik,
  sendChhotu: F.chhotu - 3,
  pocket: F.chhotu2 - 4,
  maths: F.socho,
  where: F.baaki,
  tiles: F.optA - 3,
  comment: F.apnaJawab,
  answer: F.answer,
  follow: F.aisi,
};
