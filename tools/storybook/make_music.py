#!/usr/bin/env python3
"""Soft storybook music bed + river ambience with numpy only (no downloads).
Writes public/music/story_soft.wav (16 s seamless loop) and public/sfx/river.wav (8 s loop).
"""
from pathlib import Path
import numpy as np
import soundfile as sf

SR = 48000
ROOT = Path(__file__).resolve().parents[2]
rng = np.random.default_rng(3)


def add_wrap(x, start, sig, gain):
    idx = (start + np.arange(len(sig))) % len(x)
    np.add.at(x, idx, sig * gain)


def tone(f, dur, decay=3.0, harm=((1, 1), (2, 0.35), (3, 0.12))):
    t = np.arange(int(SR * dur)) / SR
    x = sum(a * np.sin(2 * np.pi * f * k * t) for k, a in harm)
    env = np.exp(-decay * t) * np.minimum(1, t / 0.01)
    return x * env


def lowpass(x, cutoff):
    a = np.exp(-2 * np.pi * cutoff / SR)
    y = np.empty_like(x)
    acc = 0.0
    for i in range(len(x)):
        acc = (1 - a) * x[i] + a * acc
        y[i] = acc
    return y


def music():
    dur = 16.0
    n = int(SR * dur)
    x = np.zeros(n)
    # Cmaj7 - Am7 - Fmaj7 - G6, 4 s each: warm pads + slow music-box arpeggio
    chords = [[261.6, 329.6, 392.0, 493.9], [220.0, 261.6, 329.6, 392.0], [174.6, 220.0, 261.6, 329.6], [196.0, 246.9, 293.7, 329.6]]
    for c, ch in enumerate(chords):
        s = c * 4 * SR
        t = np.arange(4 * SR) / SR
        pad = sum(np.sin(2 * np.pi * f * t) + 0.25 * np.sin(2 * np.pi * f * 2.003 * t) for f in ch)
        fade = np.minimum(1, np.minimum(t / 0.8, (4 - t) / 0.8))
        add_wrap(x, s, pad * fade, 0.05)
        add_wrap(x, s, tone(ch[0] / 2, 3.8, decay=0.8), 0.12)
        for k in range(8):
            f = ch[[0, 2, 1, 3, 2, 1, 3, 2][k]] * 2
            add_wrap(x, s + int(k * 0.5 * SR), tone(f, 1.6, decay=2.2, harm=((1, 1), (4, 0.08))), 0.07)
    # simple echo for space
    d = int(0.33 * SR)
    y = x.copy()
    y[d:] += x[:-d] * 0.3
    y[2 * d:] += x[:-2 * d] * 0.12
    return lowpass(np.concatenate([y, y]), 4500)[n:]


def river():
    dur = 8.0
    n = int(SR * dur)
    x = lowpass(rng.standard_normal(2 * n), 900)[n:] * 0.6
    for _ in range(40):
        p = rng.integers(0, n)
        f = rng.uniform(700, 1600)
        t = np.arange(int(SR * 0.08)) / SR
        blip = np.sin(2 * np.pi * (f + 2000 * t) * t) * np.exp(-40 * t)
        add_wrap(x, p, blip, 0.15)
    return x


for path, sig, peak in [(ROOT / "public/music/story_soft.wav", music(), 0.5), (ROOT / "public/sfx/river.wav", river(), 0.5)]:
    sig = sig - sig.mean()
    sig = sig / np.max(np.abs(sig)) * peak
    sf.write(path, np.stack([sig, sig], 1).astype(np.float32), SR, subtype="PCM_16")
    print("wrote", path.relative_to(ROOT), f"{len(sig) / SR:.1f}s")
