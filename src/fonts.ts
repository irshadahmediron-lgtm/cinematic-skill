import { continueRender, delayRender, staticFile } from "remotion";

export const FONT_FAMILY = "Poppins";

const weights = [
  { weight: "700", file: "fonts/poppins-latin-700-normal.woff2" },
  { weight: "800", file: "fonts/poppins-latin-800-normal.woff2" },
];

let loaded = false;

// Loads Poppins 700 + 800 with the FontFace API. Rendering waits until both
// are ready, so no frame is ever drawn with a fallback font.
export const loadFonts = () => {
  if (loaded || typeof document === "undefined") return;
  loaded = true;
  const handle = delayRender("Loading Poppins 700/800");
  Promise.all(
    weights.map(async ({ weight, file }) => {
      const face = new FontFace(FONT_FAMILY, `url(${staticFile(file)}) format("woff2")`, {
        weight,
        style: "normal",
      });
      await face.load();
      document.fonts.add(face);
    }),
  )
    .then(() => continueRender(handle))
    .catch((err) => {
      console.error("Font load failed", err);
      continueRender(handle);
    });
};

loadFonts();
