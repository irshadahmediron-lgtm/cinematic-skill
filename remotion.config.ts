/**
 * Note: When using the Node.JS APIs, the config file
 * doesn't apply. Instead, pass options directly to the APIs.
 *
 * All configuration options: https://remotion.dev/docs/config
 */

import { Config } from "@remotion/cli/config";
import fs from "node:fs";

Config.setRspack(true);
Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);
Config.setDefaultPremountInSeconds(2);
// WebGL for the 3D (Three.js) videos; works with the pre-installed headless shell.
Config.setChromiumOpenGlRenderer("angle");

// Remotion cannot download its own browser in this cloud (remotion.media is blocked),
// so use the pre-installed Chrome headless shell when it exists.
const PREINSTALLED = [
  process.env.REMOTION_BROWSER,
  "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell",
  "/opt/pw-browsers/chromium",
].find((p) => p && fs.existsSync(p));
if (PREINSTALLED) Config.setBrowserExecutable(PREINSTALLED);
