# Storybook video studio (Remotion)

Hand-painted 2D storybook videos (watercolour + coloured pencil), vertical 1080x1920, 30 fps.
The engine animates **layered painted assets**: characters blink, lip-sync to the voice, breathe and move head, arms
and tail; water flows; grass and leaves sway; the camera zooms and pans with parallax; scenes fade or wipe; Hindi
subtitles sit on torn paper with red keywords; music ducks under the voice; sound effects land on their beats.

> No image-generation tool is available inside this studio. The illustrations must be generated outside (ChatGPT /
> Gemini / Midjourney / an illustrator) with the prompts below and dropped into `public/storybook/<story>/`.
> `tools/storybook/make_test_assets.py` paints simple test assets only to prove the pipeline; never ship them.

## Engine files
| File | What it does |
|---|---|
| `src/storybook/types.ts` | The story format (characters, scenes, layers, camera, captions, audio) |
| `src/storybook/Puppet.tsx` | Character rig: parts rotate around pivots; blink, lip-sync, breathing, idle sway, poses, expressions |
| `src/storybook/Scene.tsx` | Painted layers with parallax, water flow (SVG displacement), sway; camera; ripples/sparkles; transitions |
| `src/storybook/Subtitles.tsx` | Devanagari subtitles on torn paper, keywords red, safe-zone placement |
| `src/storybook/StoryVideo.tsx` | Puts it together: scenes, paper texture, vignette, subtitles, voice, ducked music, sfx |
| `src/storybook/fonts.ts` | Noto Sans Devanagari 700/800 via FontFace + delayRender |
| `src/videos/StorybookDemo/story.ts` | Example story definition (pipeline test) |
| `tools/storybook/voice_env.py` | Voice loudness per frame -> lip-sync + speech runs for ducking |
| `tools/storybook/captions.py` | Devanagari script + voice -> timed subtitle chunks (keywords as `*word*`) |
| `tools/storybook/scratch_voice.py` | Robotic espeak-ng Hindi voice, for testing timing only |
| `tools/storybook/make_music.py` | Soft storybook music bed + river ambience (numpy, no downloads) |
| `tools/storybook/make_paper.py` | Paper grain overlay |

## Workflow for a new story
1. Write the script: `src/videos/<Story>/script.txt`, one spoken line per row, Devanagari, keywords as `*शब्द*`.
2. Make the voice (ElevenLabs etc.), save as `public/storybook/<story>/voice.wav` (48 kHz WAV).
3. `python3 tools/storybook/voice_env.py public/storybook/<story>/voice.wav`
4. `python3 tools/storybook/captions.py public/storybook/<story>/voice.wav src/videos/<Story>/script.txt`
   (prints each line's start/end; use these times for scenes, poses and `speaks` windows)
5. Put the painted assets in `public/storybook/<story>/` (rules below).
6. Copy `src/videos/StorybookDemo/story.ts`, set characters, scenes, camera keys, poses, sfx; register in `src/Root.tsx`.
7. Check: `tools/stills <Id> 2s 8s 15s ...` (contact sheet). Fix, check again.
8. Render: `npx remotion render <Id> out/<story>.mp4`, then `tools/finish out/<story>.mp4` (-14 LUFS).

## Asset rules (very important for consistency and animation)
**Characters (one folder per character: `public/storybook/<story>/chars/<name>/`)**
- Every part is a **separate transparent PNG, all exported on the SAME canvas size and already aligned**
  (like exporting the layers of one PSD). Recommended canvas: **1200 x 1600 px** (2x, so close-ups stay sharp).
- Required parts: `tail.png` (if any), `legs.png`, `armL.png`, `body.png`, `armR.png`, `head.png` (head without eyes and mouth),
  `eyes_open.png`, `eyes_closed.png`, `mouth_closed.png`, `mouth_open.png`, `mouth_wide.png`.
- Expression extras (as needed): `eyes_surprised.png`, `eyes_sad.png`, `eyes_angry.png`, `eyes_happy.png`, `mouth_o.png`,
  `mouth_sad.png`, `mouth_smile.png`.
- Arms must hang from the shoulder with a little overlap into the body (so rotating them never shows a gap). Tail must
  overlap the body at its root. Note the pixel position of each pivot: shoulder L, shoulder R, tail root, neck, feet.
- Same character = same files in every scene. Expressions are separate eye/mouth layers, never a re-drawn head.

**Backgrounds (per location: `public/storybook/<story>/bg/<location>_<layer>.png`)**
- **1400 x 1920 px** each (wider than the 1080 frame, for parallax), transparent where empty, paint 2x (2800 x 3840) if possible.
- Layers back to front: `sky` (opaque), `far` (distant hills/village), `mid` (tree line), `water` (river/pond band, will flow),
  `set` (main set piece: tree, house, bank), `fore` (foreground grass/reeds, will sway).

## Image-generation prompts
Use ONE chat/session for the whole story and paste the STYLE block first so every image matches.

**STYLE (paste first, once):**
> Hand-painted children's storybook illustration, watercolour washes with visible paper grain and soft brush strokes,
> coloured-pencil outlines and texture, flat 2D characters with clean outlines, cute expressive animals with big eyes,
> soft cinematic morning light, rich but natural colours, gentle shading. NOT 3D, NOT anime, NOT Pixar, NOT photo-real,
> no text, no letters, no watermark, no border.

**Character reference sheet (one per character):**
> Character reference sheet of [CHIKU, a small cheerful brown monkey with a tan heart-shaped face, round ears, big dark
> eyes, pink cheeks and a long curly tail], full body front view, side view and back view, standing pose, plain warm
> off-white paper background, same proportions in every view, [STYLE].

**Puppet parts (generate from the sheet, same character):**
> Using the exact character from the reference sheet, front view, neutral standing pose with arms hanging down slightly
> away from the body, legs together, mouth closed, eyes open, on a plain flat pure-white background, centred, full body
> visible, [STYLE].

Then cut the parts out in any editor (Photopea is free): separate `head` (without eyes and mouth), `eyes_*`, `mouth_*`,
`body`, `armL`, `armR`, `legs`, `tail` onto their own transparent layers on the same canvas, and export each layer.
For extra expressions, ask: *"Same character, same angle, only change the eyes to wide surprised"* (or sad / angry /
closed), and *"only change the mouth to wide open, talking"* (or small o / smile / sad), and cut out just that part.

**Background layers (per location), example "river bank with jamun tree":**
1. `sky`: *"Soft morning sky with a few painted clouds and a pale sun, empty landscape below, [STYLE], vertical 9:16."*
2. `far`: *"Distant blue-violet hills with a tiny village of thatched huts, only the hills, transparent / plain white sky, [STYLE]."*
3. `mid`: *"A row of rounded green trees and bushes along a riverbank, seen from far, plain white above, [STYLE]."*
4. `water`: *"A calm river band seen from the bank, gentle ripples and light reflections, only the water, [STYLE]."*
5. `set`: *"A big jamun tree on the left with purple fruit and one long horizontal branch reaching right, empty branch,
   no animals, plain white background, [STYLE]."*
6. `fore`: *"Foreground riverbank grass and reeds along the bottom edge, plain white above, [STYLE]."*
Remove the white backgrounds (Photopea: magic wand + delete, or remove.bg), keep everything on a 1400x1920 canvas.

## Limits (honest)
- No AI image generation here: the painted look depends entirely on the supplied assets.
- Lip-sync follows voice loudness (closed/open/wide), not exact phonemes.
- Characters animate as puppets (rotations, swaps, squash); no frame-by-frame redraws like walking cycles with
  bending knees unless the assets include extra leg frames.
- Rendering is heavier than flat videos: the water filter and big PNG layers make a 20 s video take several minutes.
