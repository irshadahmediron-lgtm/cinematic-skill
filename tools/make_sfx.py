#!/usr/bin/env python3
"""Generate the starter sound pack with numpy only (no downloads).

Writes public/sfx/*.wav and public/music/loop.wav (48 kHz).
Usage: python3 tools/make_sfx.py
"""
from pathlib import Path

import numpy as np
import soundfile as sf

SR = 48000
ROOT = Path(__file__).resolve().parent.parent
SFX = ROOT / "public" / "sfx"
MUSIC = ROOT / "public" / "music"
rng = np.random.default_rng(7)


def t(dur):
    return np.arange(int(SR * dur)) / SR


def env(n, attack=0.005, release=None, curve=6.0):
    """Fast attack, exponential decay envelope of length n samples."""
    a = max(1, int(SR * attack))
    e = np.exp(-curve * np.linspace(0, 1, n))
    e[:a] *= np.linspace(0, 1, a)
    if release:
        r = int(SR * release)
        e[-r:] *= np.linspace(1, 0, r)
    return e


def sweep(f0, f1, dur, shape="sine"):
    tt = t(dur)
    f = np.geomspace(f0, f1, len(tt))
    ph = 2 * np.pi * np.cumsum(f) / SR
    if shape == "square":
        return np.sign(np.sin(ph))
    if shape == "saw":
        return 2 * ((ph / (2 * np.pi)) % 1) - 1
    return np.sin(ph)


def lowpass(x, cutoff):
    """One-pole low-pass; cutoff may be an array (time-varying)."""
    cutoff = np.broadcast_to(cutoff, x.shape)
    a = np.exp(-2 * np.pi * cutoff / SR)
    y = np.empty_like(x)
    acc = 0.0
    for i in range(len(x)):
        acc = (1 - a[i]) * x[i] + a[i] * acc
        y[i] = acc
    return y


def bandnoise(dur, lo, hi):
    n = int(SR * dur)
    spec = np.fft.rfft(rng.standard_normal(n))
    freqs = np.fft.rfftfreq(n, 1 / SR)
    spec[(freqs < lo) | (freqs > hi)] = 0
    return np.fft.irfft(spec, n)


def norm(x, peak=0.89):
    x = x - np.mean(x)
    m = np.max(np.abs(x)) or 1
    return x / m * peak


def stereo(x, width=0.0):
    if width == 0:
        return np.stack([x, x], axis=1)
    d = int(SR * 0.0004 * width)
    r = np.concatenate([np.zeros(d), x[:-d] if d else x])
    return np.stack([x, r], axis=1)


def save(path, x, width=0.0, peak=0.89):
    path.parent.mkdir(parents=True, exist_ok=True)
    sf.write(path, stereo(norm(x, peak), width).astype(np.float32), SR, subtype="PCM_16")
    print(f"wrote {path.relative_to(ROOT)}  {len(x) / SR:.2f}s")


def whoosh():
    dur = 0.6
    n = int(SR * dur)
    noise = rng.standard_normal(n)
    cut = np.concatenate([np.geomspace(300, 6000, n // 2), np.geomspace(6000, 400, n - n // 2)])
    x = lowpass(noise, cut)
    e = np.sin(np.pi * np.linspace(0, 1, n)) ** 2
    return x * e


def pop():
    dur = 0.12
    x = sweep(900, 220, dur) * env(int(SR * dur), 0.001, curve=9)
    x[: int(SR * 0.003)] += rng.standard_normal(int(SR * 0.003)) * 0.3
    return x


def ding():
    tt = t(1.4)
    x = sum(a * np.sin(2 * np.pi * f * tt) for f, a in [(1318.5, 1), (2637, 0.4), (3955, 0.15), (1975.5, 0.25)])
    return x * env(len(tt), 0.002, curve=4)


def tick():
    dur = 0.04
    n = int(SR * dur)
    x = np.sin(2 * np.pi * 3200 * t(dur)) * env(n, 0.0005, curve=25)
    return x + bandnoise(dur, 2000, 8000) * env(n, 0.0005, curve=40) * 0.5


def click():
    dur = 0.025
    n = int(SR * dur)
    return bandnoise(dur, 1500, 12000) * env(n, 0.0002, curve=35)


def thud():
    dur = 0.5
    n = int(SR * dur)
    body = sweep(120, 40, dur) * env(n, 0.002, curve=7)
    hit = lowpass(rng.standard_normal(n), 800) * env(n, 0.001, curve=30) * 3
    return body + hit


def splash():
    dur = 1.0
    n = int(SR * dur)
    x = bandnoise(dur, 800, 9000) * env(n, 0.01, curve=5)
    # droplets
    for _ in range(14):
        start = rng.integers(int(SR * 0.05), int(SR * 0.7))
        d = 0.06
        drop = sweep(rng.uniform(900, 1800), rng.uniform(2500, 4000), d) * env(int(SR * d), 0.001, curve=10)
        x[start:start + len(drop)] += drop * rng.uniform(0.2, 0.5)
    return x


def sparkle():
    dur = 1.0
    n = int(SR * dur)
    x = np.zeros(n)
    notes = [2093, 2637, 3136, 3520, 4186, 3136, 4699, 5274]
    for i, f in enumerate(notes):
        start = int(SR * 0.07 * i)
        d = 0.35
        tone = np.sin(2 * np.pi * f * t(d)) * env(int(SR * d), 0.001, curve=8)
        end = min(n, start + len(tone))
        x[start:end] += tone[: end - start] * (1 - i * 0.07)
    return x


def buzzer():
    dur = 0.7
    n = int(SR * dur)
    tt = t(dur)
    x = np.sign(np.sin(2 * np.pi * 110 * tt)) + 0.6 * np.sign(np.sin(2 * np.pi * 116 * tt))
    x = lowpass(x, 2500)
    e = np.ones(n)
    e[: int(SR * 0.01)] = np.linspace(0, 1, int(SR * 0.01))
    e[-int(SR * 0.08):] = np.linspace(1, 0, int(SR * 0.08))
    return x * e


def slam():
    dur = 0.9
    n = int(SR * dur)
    boom = sweep(90, 30, dur) * env(n, 0.001, curve=5)
    crack = bandnoise(dur, 200, 6000) * env(n, 0.0005, curve=18) * 1.5
    return np.tanh((boom + crack) * 2.5)


def add_wrap(x, start, sig, gain):
    """Add sig into x at start, wrapping past the end back to the start (seamless loop)."""
    idx = (start + np.arange(len(sig))) % len(x)
    np.add.at(x, idx, sig * gain)


def moo():
    """Soft cartoon buffalo moo: low buzzy voice with a falling pitch and a mouth-opening filter."""
    dur = 1.3
    n = int(SR * dur)
    tt = t(dur)
    f = 125 - 35 * (tt / dur) + 3 * np.sin(2 * np.pi * 5 * tt)
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = sum(np.sin(k * ph) / k for k in range(1, 14))
    cut = 300 + 900 * np.sin(np.pi * np.clip(tt / dur * 1.2, 0, 1))
    x = lowpass(x, cut)
    e = np.minimum(1, tt / 0.12) * np.minimum(1, (dur - tt) / 0.35)
    return x * e


def music_loop():
    """Soft 8 s loop: 2 bars at 120 bpm, Am-F-C-G pads + soft pluck + light hat."""
    dur = 8.0
    n = int(SR * dur)
    tt = t(dur)
    x = np.zeros(n)
    chords = [[220.0, 261.6, 329.6], [174.6, 220.0, 261.6], [196.0, 261.6, 329.6], [196.0, 246.9, 293.7]]
    seg = n // 4
    for i, ch in enumerate(chords):
        s = slice(i * seg, (i + 1) * seg)
        ts = tt[: seg]
        pad = sum(np.sin(2 * np.pi * f * ts) + 0.3 * np.sin(2 * np.pi * 2 * f * ts) for f in ch)
        fade = np.minimum(1, np.minimum(ts / 0.25, (ts[-1] - ts) / 0.25 + 0.0001))
        x[s] += pad * fade * 0.25
        # bass on each beat
        for b in range(4):
            bs = i * seg + b * (seg // 4)
            d = 0.4
            bass = np.sin(2 * np.pi * ch[0] / 2 * t(d)) * env(int(SR * d), 0.005, curve=5)
            add_wrap(x, bs, bass, 0.5)
        # arpeggio pluck on eighths
        for k in range(8):
            ps = i * seg + k * (seg // 8)
            f = ch[k % 3] * 2
            d = 0.25
            pl = np.sin(2 * np.pi * f * t(d)) * env(int(SR * d), 0.002, curve=10)
            add_wrap(x, ps, pl, 0.18)
    # hats on off-beats
    beat = n // 16
    for k in range(16):
        hs = k * beat + beat // 2
        d = 0.05
        h = bandnoise(d, 6000, 14000) * env(int(SR * d), 0.0005, curve=20)
        add_wrap(x, hs, h, 0.08)
    # filter two copies back to back and keep the second, so the filter state wraps too
    return lowpass(np.concatenate([x, x]), 5000)[n:]


if __name__ == "__main__":
    for name, fn, width in [
        ("whoosh", whoosh, 3), ("pop", pop, 0), ("ding", ding, 1), ("tick", tick, 0),
        ("click", click, 0), ("thud", thud, 0), ("splash", splash, 3), ("sparkle", sparkle, 3),
        ("buzzer", buzzer, 0), ("slam", slam, 1), ("moo", moo, 0),
    ]:
        save(SFX / f"{name}.wav", fn(), width)
    save(MUSIC / "loop.wav", music_loop(), 2, peak=0.5)
