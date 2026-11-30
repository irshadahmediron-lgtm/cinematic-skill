# NOTES

## Studio setup (2026-11-27)
Remotion 4.0.547 (blank, TypeScript) at the repo root. Videos live in `src/videos/<name>/` and are registered in `src/Root.tsx`.

### Pipeline
1. Voice arrives in `voice/` -> `tools/clean_voice voice/raw.m4a public/voice.wav`
   (pauses > 0.3 s become 0.15 s, 1.1x speed with pitch kept, -16 LUFS)
2. `python3 tools/word_times.py public/voice.wav [--language hi] [--script voice/script.txt]` -> `public/words.json`
3. Build the video in `src/videos/<Name>/`, timing everything from `public/words.json`
4. Contact sheet: `tools/stills <Name> 0 w:WORD w:WORD#2 12.5s ... --out out/<name>_sheet.png`
5. Render: `npx remotion render <Name> out/<name>.mp4`
6. Master: `python3 tools/make_watermark.py @handle` once, then `tools/finish out/<name>.mp4`
   (-14 LUFS, true peak under -1.5, watermark at 30%; `POS=tl|tr|bl|br|center`)

### Assets
- `src/components/fx.tsx`: Chip (pop/slam), Outlined text, Vignette, Grain (`public/grain.png`, tiled <Img>), SoftLight, `sec()`.
- Fonts: `public/fonts/poppins-latin-{700,800}-normal.woff2`, loaded in `src/fonts.ts` (FontFace + delayRender). Import `FONT_FAMILY` from there.
- SFX (`public/sfx`): whoosh, pop, ding, tick, click, thud, splash, sparkle, buzzer, slam, moo. Music: `public/music/loop.wav` (8 s, seamless). Regenerate: `python3 tools/make_sfx.py`.

### Cloud quirks
- Remotion cannot download its own browser (`remotion.media` blocked). `remotion.config.ts` and `tools/stills.mjs` use the pre-installed
  `/opt/pw-browsers/chromium_headless_shell-1243/.../chrome-headless-shell` (override with `REMOTION_BROWSER=`).
  CLI equivalent: `--browser-executable=<that path>`.
- Whisper model downloads come from `openaipublic.azureedge.net`. It is allowed in the personal cloud environment
  "cinematic-skill" (created 2026-11-27, with a setup script that installs ffmpeg, the Python packages and npm deps).
  On an environment without it, `word_times.py` falls back to ffmpeg silencedetect LINE times (`"source": "silencedetect"`);
  pass `--script` (one spoken line per row) so lines get text. Models cache in `models/` (git-ignored, ~480 MB for small).
- Whisper splits "99%" into "99" and "%": look up `w:99`, not `w:99%`.
- ffmpeg 6.1's `silenceremove` keeps ~0.46 s per pause, so `clean_voice` uses silencedetect + aselect instead to get exactly 0.15 s.
- `tools/finish` in dynamic mode lands about 0.4 LU under target (-14.4 for -14); fine for upload.
- Watermark: use `POS=bl` for reels (top-left collides with the top chips); if a character stands bottom-left, use `POS=br`; for street-shop scenes use `POS=bc`.
- loudnorm two-pass linear mode overshoots true peak when big gain is needed; `finish` uses dynamic mode in that case.

## Videos
- `Test`: 5 s smoke test (gradient, STUDIO READY! pop-in, pop sfx). Output sent 2026-11-27.
- `ChaiPaheli`: age riddle (idea only from an "older sibling half my age" reel). Gopal 10 / Chintu 5 then, Gopal 64 now -> **B) 59**.
  Script: `src/videos/ChaiPaheli/script.md`. Voice: `voice/chai_paheli.mp3` (ElevenLabs) -> `public/chai/voice.wav` (36.85 s)
  -> `public/chai/words.json`. Whisper (Hindi mode) skipped 14.8-16.6 s and 33.3-36.9 s; those cues use silencedetect
  segment edges, cross-checked with an English-mode pass. All cue times live in `src/videos/ChaiPaheli/timing.ts`.
  Recording says "at mystery toons" (handle @mystery_toons_). Options on screen: A 32, B 59, C 69, D 54.
  Build: `Person.tsx` (SVG rig, poses via usePose keys, `handPos` for props), `worlds.tsx` (Platform, Rooftop, Camera),
  `ChaiPaheli.tsx` (10 scenes on the cuts, chips, tiles, follow tap, sfx, ducked music). 38.85 s, 1166 frames.
  Status (2026-11-27): FINAL sent: `out/chai_paheli_final.mp4` (not in git), 38.9 s, -14.4 LUFS, true peak -2.2.
  Watermark @mystery_toons_ (size 46) at POS=bl: top-left touched the top chips. Caption + pinned comment in `post.md`.
  Part 2 should reveal B) 59 (gap stays 5 years).
  Fixed in review: kettle no longer near the face on FAIL, FAIL stamp moved off the age boards, trap-scene tile row out of
  the camera zoom (was clipped at the right edge), "shh" pose = hand under chin + finger over lips (arms can't reach the mouth).
- `BhainsBatwara`: buffalo split riddle, remake of the user's own reel (@mind_hex_real, user confirmed it is theirs, so
  copying its 3D look is allowed for this one). Chhotu (younger) feeds, Bablu (elder) takes the milk, buffalo Lali.
  Answer **A) chara band kar de**. Script: `src/videos/BhainsBatwara/script.md`.
  Voice: `voice/bhains_batwara.mp3` (ElevenLabs "Lauren", s50 sim75) -> `public/bhains/voice.wav` (36.93 s).
  Times in `src/videos/BhainsBatwara/timing.ts`; options section re-transcribed separately (full Hindi pass skipped "D").
  Real 3D: @remotion/three + three + @react-three/fiber. `three/parts.tsx` (primitives, eyes, canvas textures),
  `three/actors.tsx` (Buffalo with half glows, Person3D with wave/nod/turn, Hen, Chick, Courtyard),
  `BhainsBatwara.tsx` (one 3D world, camera shots per scene with hard cuts, 2D chips/tiles/follow overlay).
  WebGL needs `gl: angle` (set in remotion.config.ts and tools/stills.mjs). Half-size draft renders in ~7 min.
  Status (2026-11-27): FINAL sent: `out/bhains_batwara_final.mp4` (not in git), 38.9 s, -14.1 LUFS, true peak -1.6,
  watermark POS=bl. Full-size 3D render took ~15 min. Caption + pinned comment in `post.md`. Part 2 reveals A) chara band.
  Ideas offered but not done (user chose "go to final"): warmer light + rim light, depth of field, fabric/fur textures,
  fingers, mouth movement, charpai/matka, distant fields.
- `ChaiJaadu`: battery + age maths trick (idea from a Mystiqo reel's audio; not the user's account, so idea only).
  Our steps x5, +7, x20, +1886/+1885, minus birth year (= 100b + age). VALID ONLY IN 2026 (2027: 1887/1886).
  2D, same Gopal chacha + platform as ChaiPaheli. Script in `src/videos/ChaiJaadu/script.md`.
  Voice: `voice/chai_jaadu.mp3` (ElevenLabs "Viraj - Rich and Soft", s50 sim75) -> `public/jaadu/voice.wav` (34.48 s).
  Times in `src/videos/ChaiJaadu/timing.ts` (Hindi pass skipped the birthday line; English pass + segments used).
  Gopal got a magician cape (`cape` prop) and a chai-ladle wand (item "wand") in `ChaiPaheli/Person.tsx`;
  `handPos(..., extra)` gives the wand tip. Phone calculator is screen-space HTML (always readable), worked example
  64 -> 320 -> 327 -> 6540 -> 8426 -> 6430. ChaiPaheli.tsx now exports Dust/Sparkles/Steam/QMarks for reuse.
  Half-size draft renders in ~1 min (2D), full size ~2.5 min.
  Status (2026-11-27): FINAL sent: `out/chai_jaadu_final.mp4` (not in git), 36.5 s, -14.2 LUFS, true peak -2.4.
  Watermark POS=br here (bl sat on Gopal's chin because he stands bottom-left). Caption + pinned comment in `post.md`.
  Part 2 reveals the secret. Post before 31 Dec 2026.
- `FitratNahiBadalti`: moral reel in the painted AI-illustration look of a Socho Zara TV reel (idea only; not the user's
  account). User wants the SAME painted look, so images come from the user's ChatGPT/Gemini (prompts in script.md),
  saved to `refs/fitrat/01..14.png`; we animate them. Status: waiting for images + voice.
- `LomdiAngoor`: story reel in the paper cut-out / felt look of a Naman Gupta reel (format + look only; our own story:
  the fox could reach the grapes but saw a nest of sleeping chicks, said "khatte hain" and left hungry). All drawn in code.
  Script in `src/videos/LomdiAngoor/script.md`. ~45-50 s. Status: waiting for voice (suggested Viraj).
- `PaperRabbit`: 6 s style test from the user's own prompt (layered paper cut-out night scene). `Sheet` = flat sheet +
  lighter sliver below (paper thickness) + fibre texture + soft drop shadow; concentric moon sheets, punched-out stars
  (evenodd holes over a warm back sheet), scalloped pines, paper clouds, hopping rabbit with squash/stretch and a contact
  shadow that tightens on each landing. This crisp-paper look matches well in code (better than the felt/watercolour look).
- `SheruChintu` (composition id SheruChintu): remake of the user's Story Wala Tom & Jerry reel. User says Story Wala is
  their own account, so their audio and script are reused unchanged (`public/sheru/voice.wav`, extracted from the reel;
  it already has a music bed and sits at -14.2 LUFS, so no extra music, only quiet sfx). The narration still says
  "Tom" and "Jerry"; the user accepted that risk. Characters are OUR designs (orange tabby cat, beige mouse with a red
  scarf), not Tom & Jerry likenesses. Daytime flat-vector room (user asked for day instead of night).
  Captions from Whisper word times (full pass + separate passes for 37.6-71 s). Scenes shifted up 220 px so the bottom
  caption sits under the characters' feet (never on a face). 72.5 s (audio 71.03 s + 1.5 s Follow tap).
  User then asked for the classic cartoon colours (blue-grey cat with white muzzle/chest, brown mouse, no scarf),
  for private use, not for posting. Shapes are still our own designs.
  Status (2026-11-28): FINAL sent: `out/sheru_final.mp4` (not in git), 72.5 s, finished with tools/finish.
- Storybook engine (2026-11-29): `src/storybook/*`, `tools/storybook/*`, guide in `STORYBOOK.md`. Asset-driven
  (layered painted PNG parts + background layers). User asked for Devanagari subtitles for these storybook videos,
  which overrides the "never Devanagari" rule in CLAUDE.md for this format only. No image generation in this studio:
  real videos need AI/hand-painted assets (prompts in STORYBOOK.md). Pipeline test `StorybookDemo` rendered and
  verified: 22.7 s, 1080x1920, 30 fps, AAC 48 kHz; speech ~-18 dB vs gaps ~-29 dB (music ducks); lip-sync alternates
  open/wide on speech; -15.0 LUFS after finish (dynamic loudnorm lands ~1 LU low). Render time ~10+ min for 23 s
  (water displacement filter + big PNG layers).
- `NakliNote`: fake-note loss riddle (idea from a Riddle Lantern reel; our own story). Gopal chacha, stranger, Pappu
  paan-wala; Rs 80 goods, fake Rs 200 note, Rs 120 change. Answer **B) Rs 200**. Script in `src/videos/NakliNote/script.md`.
  2D like ChaiPaheli. Voice: `voice/nakli_note.mp3` (ElevenLabs "Viraj") -> `public/nakli/voice.wav` (35.22 s).
  New Person kinds "stranger" (dark coat, sunglasses, fedora) and "pappu" (green kurta, curly hair, paan-red lips),
  new items "note" and "samosa" (note text counter-flips when the character is flipped). Gags: NAKLI? stamp, rain cloud,
  moth from the empty galla, winged notes, Pappu running with dust, NAKLI stamp on a white patch.
  Re-staged (user asked for the background/look of the Riddle Lantern reel, keeping his own Viraj audio and our script):
  `src/videos/NakliNote/shop.tsx` = our own front-view street stalls (GOPAL CHAI CORNER, PAPPU PAAN BHANDAR) with sign,
  striped awning, marigold garland, product shelves, clock, counter (keeper behind it), road for customers, plus an
  `Interior` set for close-ups (note slide, cash chest + moth, AAJ KA HISAAB ledger with A-D tiles + countdown, locked chest).
  Status (2026-11-29): FINAL sent: `out/nakli_note_final.mp4` (not in git), 37.1 s, -14.0 LUFS, true peak -2.2.
  Watermark POS=bc (new in tools/finish: bottom centre over the road; bl/br sat on customers' faces). Follow button moved
  onto the counter front so it does not cover Gopal. Caption + pinned comment in `post.md`. Part 2 reveals B) Rs 200.
- `TeenDarwaze`: 3-doors riddle (idea from a Riddle Lantern reel). User asked for Bheem + Daku Mangal Singh and NO Gopal
  chacha. Our doors: boiling oil, 100 rifle dacoits, a cheetah starved 5 years -> answer **3**. Script in
  `src/videos/TeenDarwaze/script.md`. Voice: first take dropped "saal se kuch" (breaks the riddle) -> user re-generated;
  `voice/teen_darwaze.mp3` (Viraj re-take) -> `public/darwaze/voice.wav` (36.71 s), cheetah line verified.
  New Person kinds "bheem" (yellow kurta, spiky hair) and "daku" (black turban with red band, curled moustache, scar,
  bandolier, red sash), item "rifle". Fort courtyard + 3 arched doors (Door opens with two leaves), dangers inside
  (oil well, dacoit silhouettes, cheetah + flipping "5 SAAL" calendar), real 30 s countdown clock at the top.
  Status (2026-11-29): FINAL sent: `out/teen_darwaze_final.mp4` (not in git), 38.6 s, -14.0 LUFS, true peak -1.5,
  watermark POS=bc. Caption + pinned comment in `post.md`. Part 2 reveals door 3.
- `GayabDus`: "missing Rs 10" riddle (classic missing-rupee paradox, our own dhaba story: Raju, Monu, Sonu, owner,
  waiter Chhotu). Answer **C) nothing is missing**. Script in `src/videos/GayabDus/script.md`.
  Voice `voice/gayab_dus.mp3` (Viraj) -> `public/gayab/voice.wav` (42.73 s); times from the English Whisper pass (Hindi
  garbled). New Person kinds "monu" (blue) and "sonu" (red); friends = bheem/monu/sonu, owner = pappu kind, Chhotu =
  kidChintu. Stall kind "dhaba" (HIGHWAY KING DHABA). Bill slip with 300 -> 250 stamp, notes/coins, chalkboard maths.
  Status (2026-11-30): FINAL sent: `out/gayab_dus_final.mp4` (not in git), 44.7 s, -14.2 LUFS, true peak -2.3,
  watermark POS=bc. Caption + pinned comment in `post.md`. Part 2 reveals C.
