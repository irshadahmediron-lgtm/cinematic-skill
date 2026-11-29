#!/usr/bin/env python3
"""Per-frame loudness envelope of a voiceover, for lip-sync and music ducking.

Writes JSON: {"fps": 30, "duration": s, "env": [0..1 per frame], "speech": [[start_s, end_s], ...]}
Usage: python3 tools/storybook/voice_env.py public/storybook/<story>/voice.wav [out.json] [--fps 30]
"""
import argparse
import json
from pathlib import Path

import numpy as np
import soundfile as sf


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("audio")
    ap.add_argument("out", nargs="?")
    ap.add_argument("--fps", type=int, default=30)
    a = ap.parse_args()
    x, sr = sf.read(a.audio, always_2d=True)
    x = x.mean(axis=1)
    hop = sr / a.fps
    n = int(np.ceil(len(x) / hop))
    rms = np.array([np.sqrt(np.mean(x[int(i * hop): int((i + 1) * hop)] ** 2) + 1e-12) for i in range(n)])
    db = 20 * np.log10(rms)
    # map -50 dB .. peak to 0..1, gentle smoothing so the mouth does not flicker
    top = np.percentile(db, 98)
    env = np.clip((db + 50) / (top + 50), 0, 1)
    env = np.convolve(env, [0.25, 0.5, 0.25], mode="same")
    speaking = env > 0.18
    speech, start = [], None
    for i, s in enumerate(speaking):
        t = i / a.fps
        if s and start is None:
            start = t
        if not s and start is not None:
            if t - start > 0.08:
                speech.append([round(start, 3), round(t, 3)])
            start = None
    if start is not None:
        speech.append([round(start, 3), round(n / a.fps, 3)])
    # merge tiny gaps (< 0.15 s) between speech runs
    merged = []
    for s in speech:
        if merged and s[0] - merged[-1][1] < 0.15:
            merged[-1][1] = s[1]
        else:
            merged.append(s)
    out = Path(a.out) if a.out else Path(a.audio).with_name("voice_env.json")
    out.write_text(json.dumps({"fps": a.fps, "duration": round(len(x) / sr, 3), "env": [round(float(v), 3) for v in env], "speech": merged}))
    print(f"voice_env: {len(env)} frames, {len(merged)} speech runs -> {out}")


if __name__ == "__main__":
    main()
