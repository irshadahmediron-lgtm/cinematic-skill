#!/usr/bin/env python3
"""Hindi (Devanagari) subtitle chunks aligned to a voiceover.

Input: a script file with one spoken line per row, in Devanagari, keywords wrapped in *stars* (shown in red).
Line times come from the voice's speech segments (ffmpeg silencedetect, auto-tuned until the number of segments matches
the number of script lines); inside a line the words are spread by syllable weight and split into chunks of up to N words.
The script text is used as-is, so spelling is always correct (Whisper's Devanagari spelling is not used).

Writes JSON: [{"start": s, "end": s, "words": [{"t": "चीकू", "hl": true}, ...]}, ...]
Usage: python3 tools/storybook/captions.py public/storybook/<story>/voice.wav script.txt [out.json] [--max-words 4]
"""
import argparse
import json
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from word_times import speech_segments  # noqa: E402

VOWEL_SIGNS = re.compile(r"[ा-ौॢॣ]")


def weight(word):
    """Rough spoken length of a Devanagari word: consonant/vowel letters, with matras counting half."""
    letters = len(re.findall(r"[ऀ-ॿ]", word)) or len(word)
    return max(1.0, letters - 0.5 * len(VOWEL_SIGNS.findall(word)))


def align_lines(audio, n_lines):
    best = None
    for d in (0.35, 0.3, 0.25, 0.2, 0.4, 0.5, 0.15, 0.6):
        for nz in ("-35dB", "-40dB", "-30dB", "-45dB"):
            segs = speech_segments(audio, nz, d)
            if len(segs) == n_lines:
                return segs
            # remember the closest count with at least as many segments
            if len(segs) >= n_lines and (best is None or len(segs) < len(best)):
                best = segs
    if best is None:
        raise SystemExit("could not find enough speech segments; check the audio or the script line count")
    # too many segments: merge the closest neighbours until the count matches
    segs = list(best)
    while len(segs) > n_lines:
        gaps = [segs[i + 1][0] - segs[i][1] for i in range(len(segs) - 1)]
        i = gaps.index(min(gaps))
        segs[i] = (segs[i][0], segs[i + 1][1])
        del segs[i + 1]
    return segs


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("audio")
    ap.add_argument("script")
    ap.add_argument("out", nargs="?")
    ap.add_argument("--max-words", type=int, default=4)
    a = ap.parse_args()
    lines = [l.strip() for l in Path(a.script).read_text(encoding="utf-8").splitlines() if l.strip() and not l.startswith("#")]
    segs = align_lines(a.audio, len(lines))
    caps = []
    for line, (s, e) in zip(lines, segs):
        words = [w for w in re.split(r"\s+", line) if w]
        ws = [weight(w.strip("*,.।!?\"'")) for w in words]
        total = sum(ws)
        # split into chunks, preferring breaks after punctuation
        chunks, cur = [], []
        for w in words:
            cur.append(w)
            if len(cur) >= a.max_words or re.search(r"[,।!?]$", w):
                chunks.append(cur)
                cur = []
        if cur:
            chunks.append(cur)
        t = s
        for ch in chunks:
            dur = (e - s) * sum(weight(w.strip("*,.।!?\"'")) for w in ch) / total
            caps.append({
                "start": round(t, 3),
                "end": round(t + dur, 3),
                "words": [{"t": w.replace("*", ""), "hl": w.startswith("*")} for w in ch],
            })
            t += dur
    out = Path(a.out) if a.out else Path(a.audio).with_name("captions.json")
    out.write_text(json.dumps(caps, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"captions: {len(lines)} lines -> {len(caps)} chunks -> {out}")
    for (s, e), line in zip(segs, lines):
        print(f"  {s:6.2f}-{e:6.2f}  {line}")


if __name__ == "__main__":
    main()
