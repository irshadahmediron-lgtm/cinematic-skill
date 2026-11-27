#!/usr/bin/env node
// Render a list of frames from a composition and tile them into one contact sheet (4 per row).
//
// Usage:
//   node tools/stills.mjs <CompositionId> <frames...> [--out out/sheet.png] [--cols 4] [--width 360]
// A frame can be:
//   45          -> frame 45
//   1.5s        -> 1.5 seconds (rounded to a frame)
//   w:FOLLOW    -> start of the first word "FOLLOW" in public/words.json (w:FOLLOW#2 = 2nd match)
// Example:
//   tools/stills Test 0 15 30 45 60 90 120 149
//   tools/stills MyVideo 0 w:SECRET w:ANSWER 35s
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition, ensureBrowser } from "@remotion/renderer";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const args = process.argv.slice(2);
const opt = (name, def) => {
  const i = args.indexOf(`--${name}`);
  if (i === -1) return def;
  const v = args[i + 1];
  args.splice(i, 2);
  return v;
};
const out = path.resolve(ROOT, opt("out", "out/contact-sheet.png"));
const cols = Number(opt("cols", "4"));
const tileW = Number(opt("width", "360"));
const [compId, ...frameSpecs] = args;
if (!compId || frameSpecs.length === 0) {
  console.error("usage: tools/stills <CompositionId> <frame|1.5s|w:WORD> ... [--out file.png]");
  process.exit(1);
}

// Use the pre-installed browser if present (works offline); otherwise let Remotion fetch its own.
const browserCandidates = [
  process.env.REMOTION_BROWSER,
  "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell",
  "/opt/pw-browsers/chromium",
  "/usr/bin/google-chrome",
].filter(Boolean);
const browserExecutable = browserCandidates.find((p) => fs.existsSync(p)) ?? null;
if (!browserExecutable) await ensureBrowser();

let words = null;
const wordTime = (spec) => {
  if (!words) {
    const f = path.join(ROOT, "public/words.json");
    if (!fs.existsSync(f)) throw new Error("public/words.json not found (run tools/word_times.py)");
    words = JSON.parse(fs.readFileSync(f, "utf8")).words;
  }
  const [w, nth = "1"] = spec.split("#");
  const norm = (s) => s.toUpperCase().replace(/[^\p{L}\p{N}]/gu, "");
  const hits = words.filter((x) => norm(x.word) === norm(w));
  const hit = hits[Number(nth) - 1];
  if (!hit) throw new Error(`word "${spec}" not found in words.json`);
  return hit.start;
};

console.log("Bundling...");
const serveUrl = await bundle({ entryPoint: path.join(ROOT, "src/index.ts") });
const chromiumOptions = { gl: process.env.REMOTION_GL ?? "angle" }; // WebGL for 3D (Three.js) videos
const composition = await selectComposition({ serveUrl, id: compId, browserExecutable, chromiumOptions });
const { fps, durationInFrames } = composition;

const toFrame = (spec) => {
  let f;
  if (spec.startsWith("w:")) f = Math.round(wordTime(spec.slice(2)) * fps);
  else if (spec.endsWith("s")) f = Math.round(parseFloat(spec) * fps);
  else f = parseInt(spec, 10);
  if (Number.isNaN(f)) throw new Error(`bad frame spec "${spec}"`);
  return Math.min(Math.max(0, f), durationInFrames - 1);
};
const frames = frameSpecs.map((s) => ({ spec: s, frame: toFrame(s) }));

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "stills-"));
try {
  for (const [i, { spec, frame }] of frames.entries()) {
    const file = path.join(tmp, `s_${String(i).padStart(3, "0")}.png`);
    await renderStill({ composition, serveUrl, output: file, frame, browserExecutable, chromiumOptions, imageFormat: "png" });
    // label each tile with frame, time and the spec used
    const label = `${spec.replace(/[:']/g, " ")}  f${frame}  ${(frame / fps).toFixed(2)}s`;
    execFileSync("ffmpeg", [
      "-hide_banner", "-loglevel", "error", "-y", "-i", file, "-vf",
      `scale=${tileW}:-1,drawbox=y=0:w=iw:h=34:color=black@0.7:t=fill,` +
        `drawtext=text='${label}':x=8:y=8:fontsize=18:fontcolor=white,pad=iw+6:ih+6:3:3:color=0x222222`,
      file.replace(".png", "_t.png"),
    ]);
    console.log(`  still ${i + 1}/${frames.length}: frame ${frame} (${spec})`);
  }
  const rows = Math.ceil(frames.length / cols);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  execFileSync("ffmpeg", [
    "-hide_banner", "-loglevel", "error", "-y", "-framerate", "1", "-i", path.join(tmp, "s_%03d_t.png"),
    "-vf", `tile=${cols}x${rows}:color=0x222222`, "-frames:v", "1", out,
  ]);
  console.log(`Contact sheet: ${path.relative(ROOT, out)} (${frames.length} stills, ${cols} per row)`);
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
  fs.rmSync(serveUrl, { recursive: true, force: true });
}
