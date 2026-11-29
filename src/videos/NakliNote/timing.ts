// Times in SECONDS from public/nakli/voice.wav (voice/nakli_note.mp3 after tools/clean_voice). Whisper word times
// (public/nakli/words.json Hindi, words_en.json English) checked against silencedetect speech segments.
import { sec } from "../../components/fx";

export const T = {
  nakli: 0.32,
  gopal: 1.26,
  kharab: 3.38,
  subah: 4.08,
  ajnabi: 4.74,
  assi: 5.56,
  chai: 6.2,
  samosa: 6.7,
  doSau: 7.72,
  thama: 8.46,
  galle: 8.88,
  chhuttaNahi: 9.48,
  pappu: 10.84,
  chhutta: 11.94,
  ajnabiKo: 12.86,
  ekSauBees: 13.58,
  wapas: 14.48,
  shaam: 15.28,
  pappu2: 15.8,
  chachaYeh: 17.1,
  nakliHai: 18.1,
  pappuKo: 19.2,
  doSauAsli: 19.96,
  batao: 21.57,
  nuksaan: 22.9,
  optA: 23.74,
  optB: 24.86,
  optC: 26.02,
  optD: 27.34,
  apnaJawab: 28.5,
  comment: 29.16,
  answer: 30.08,
  nextReel: 30.58,
  aisi: 31.74,
  follow: 33.1,
  handle: 33.68,
  voiceEnd: 35.02,
};

export const F = Object.fromEntries(Object.entries(T).map(([k, v]) => [k, sec(v)])) as Record<keyof typeof T, number>;
export const DURATION = sec(T.voiceEnd + 2);

export const SPEECH: [number, number][] = [
  [0.0, 1.31], [1.45, 2.59], [2.77, 4.11], [4.24, 7.35], [7.58, 8.9], [9.02, 10.93], [11.08, 12.49], [12.72, 13.47],
  [13.67, 17.53], [17.76, 19.85], [20.01, 21.44], [21.57, 21.96], [22.19, 25.3], [25.51, 26.41], [26.53, 27.24],
  [27.44, 27.77], [27.96, 29.17], [29.29, 29.98], [30.12, 30.66], [30.8, 32.94], [33.09, 33.71], [33.85, 35.02],
];

export const CUTS = {
  hook: 0,
  stranger: F.subah,
  note: sec(7.58),
  galla: F.galle,
  pappu: F.pappu,
  wapas: sec(12.72),
  shaam: F.shaam,
  pappuKo: F.pappuKo,
  tiles: F.batao,
  comment: F.apnaJawab,
  answer: F.answer,
  follow: F.aisi,
};
