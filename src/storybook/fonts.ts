import { continueRender, delayRender, staticFile } from "remotion";

export const HINDI_FONT = "NotoDevanagari";
let loaded = false;

/** Noto Sans Devanagari 700/800 via FontFace; rendering waits until both are ready. */
export const loadHindiFont = () => {
  if (loaded || typeof document === "undefined") return;
  loaded = true;
  const handle = delayRender("Loading Noto Sans Devanagari");
  Promise.all(
    ["700", "800"].map(async (w) => {
      const face = new FontFace(HINDI_FONT, `url(${staticFile(`storybook/fonts/noto-sans-devanagari-devanagari-${w}-normal.woff2`)}) format("woff2")`, { weight: w });
      await face.load();
      document.fonts.add(face);
    }),
  )
    .then(() => continueRender(handle))
    .catch((e) => {
      console.error(e);
      continueRender(handle);
    });
};
