#!/usr/bin/env python3
"""SCRATCH Hindi voice with espeak-ng (robotic): only for testing timing, lip-sync and subtitles.
Replace with a real voiceover (ElevenLabs etc.) for actual videos.

Reads the same script file as captions.py (one Devanagari line per row, *stars* are stripped) and writes a 48 kHz WAV
with a short pause between lines.
Usage: python3 tools/storybook/scratch_voice.py script.txt public/storybook/<story>/voice.wav
"""
import subprocess
import sys
import tempfile
from pathlib import Path

import numpy as np
import soundfile as sf

script, out = Path(sys.argv[1]), Path(sys.argv[2])
lines = [l.strip().replace("*", "") for l in script.read_text(encoding="utf-8").splitlines() if l.strip() and not l.startswith("#")]
SR = 48000
parts = [np.zeros(int(SR * 0.3))]
with tempfile.TemporaryDirectory() as tmp:
    for i, line in enumerate(lines):
        p = Path(tmp) / f"{i}.wav"
        subprocess.run(["espeak-ng", "-v", "hi", "-s", "135", "-p", "55", "-w", str(p), line], check=True)
        raw = Path(tmp) / f"{i}_48k.wav"
        subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", str(p), "-ar", str(SR), "-ac", "1", str(raw)], check=True)
        x, _ = sf.read(raw)
        parts += [x, np.zeros(int(SR * 0.55))]
y = np.concatenate(parts)
y = y / (np.max(np.abs(y)) + 1e-9) * 0.8
out.parent.mkdir(parents=True, exist_ok=True)
sf.write(out, y.astype(np.float32), SR, subtype="PCM_16")
print(f"scratch_voice: {len(lines)} lines, {len(y) / SR:.2f} s -> {out}")
