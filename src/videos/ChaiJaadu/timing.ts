// All times in SECONDS, measured from public/jaadu/voice.wav (voice/chai_jaadu.mp3 after tools/clean_voice).
// Sources: Whisper word times (public/jaadu/words.json Hindi, words_en.json English) and silencedetect segments.
// The Hindi pass skipped the birthday line (11.0-16.5 s); those cues come from the English pass + segment edges.
import { sec } from "../../components/fx";

export const T = {
  gopal: 0.0,
  battery: 1.9,
  umar: 3.02,
  calculator: 4.22,
  pehle: 5.12,
  paanch: 6.94,
  saat: 8.32,
  bees: 9.92,
  dhyan: 10.9,
  birthday: 12.18,
  n1886: 12.58,
  nahiHua: 14.75,
  n1885: 15.34,
  aakhir: 16.6,
  janamSaal: 17.26,
  ghatao: 18.14,
  pause: 18.78,
  hoGaya: 19.28,
  asliJaadu: 20.84,
  joNumber: 21.18,
  aakhriDo: 22.52,
  umar2: 23.96,
  baaki: 24.59,
  battery2: 25.62,
  sahi: 26.08,
  comment: 27.52,
  par: 28.26,
  kaiseHua: 29.04,
  raaz: 29.66,
  nextReel: 30.44,
  aise: 31.2,
  follow: 32.5,
  handle: 33.14,
  voiceEnd: 34.48,
};

export const F = Object.fromEntries(Object.entries(T).map(([k, v]) => [k, sec(v)])) as Record<keyof typeof T, number>;

export const DURATION = sec(T.voiceEnd + 2);

export const SPEECH: [number, number][] = [
  [0.0, 3.27], [3.41, 4.27], [4.42, 5.17], [5.3, 6.99], [7.15, 7.9], [8.04, 8.88], [9.0, 10.88], [11.0, 14.63],
  [14.75, 15.19], [15.34, 16.48], [16.6, 17.14], [17.26, 22.04], [22.17, 23.51], [23.66, 24.37], [24.59, 25.14],
  [25.28, 26.13], [26.27, 26.83], [26.96, 27.54], [27.66, 28.29], [28.41, 29.07], [29.24, 32.44], [32.59, 33.17], [33.31, 34.48],
];

/** Hard cuts (camera changes), whoosh on each. */
export const CUTS = [0, F.calculator, F.dhyan, F.aakhir, F.hoGaya, F.asliJaadu, F.sahi, F.par, F.aise];
