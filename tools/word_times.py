#!/usr/bin/env python3
"""Word timestamps for a voice file -> public/words.json

Primary: Whisper ("small" by default) with word_timestamps=True.
Fallback (no Whisper model / blocked download / --fallback): ffmpeg silencedetect
gives the start and end of each spoken LINE (speech between pauses). If you pass
--script <file.txt> with one line per spoken phrase, those lines are matched to the
detected segments in order and words are spread across each line by character length.

Output (always the same shape):
{
  "source": "whisper" | "silencedetect",
  "audio": "public/voice.wav",
  "duration": 12.34,
  "words": [{"word": "HELLO", "start": 0.12, "end": 0.40, "line": 0}, ...],
  "lines": [{"text": "...", "start": 0.1, "end": 2.3}, ...]
}

Usage:
  python3 tools/word_times.py public/voice.wav
  python3 tools/word_times.py public/voice.wav --model small --language hi
  python3 tools/word_times.py public/voice.wav --fallback --script voice/script.txt
"""
import argparse
import json
import os
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
MODELS = ROOT / "models"


def duration(path):
    out = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(path)],
        capture_output=True, text=True, check=True,
    )
    return float(out.stdout.strip())


def whisper_words(path, model_name, language):
    import whisper  # noqa: imported lazily so the fallback works without it

    model = whisper.load_model(model_name, download_root=str(MODELS))
    result = model.transcribe(str(path), word_timestamps=True, language=language, fp16=False, verbose=False)
    words, lines = [], []
    for i, seg in enumerate(result["segments"]):
        lines.append({"text": seg["text"].strip(), "start": round(seg["start"], 3), "end": round(seg["end"], 3)})
        for w in seg.get("words", []):
            words.append({
                "word": w["word"].strip(),
                "start": round(w["start"], 3),
                "end": round(w["end"], 3),
                "line": i,
            })
    return words, lines


def speech_segments(path, noise="-35dB", min_pause=0.25):
    """Speech segments = gaps between silences found by ffmpeg silencedetect."""
    proc = subprocess.run(
        ["ffmpeg", "-hide_banner", "-nostats", "-i", str(path),
         "-af", f"silencedetect=noise={noise}:d={min_pause}", "-f", "null", "-"],
        capture_output=True, text=True,
    )
    starts = [float(x) for x in re.findall(r"silence_start: (-?[\d.]+)", proc.stderr)]
    ends = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", proc.stderr)]
    total = duration(path)
    segs, cursor = [], 0.0
    for i, s in enumerate(starts):
        s = max(0.0, s)
        if s - cursor > 0.05:
            segs.append((cursor, s))
        cursor = ends[i] if i < len(ends) else total
    if total - cursor > 0.05:
        segs.append((cursor, total))
    return segs


def fallback_words(path, script_lines, noise):
    segs = speech_segments(path, noise)
    if script_lines and len(segs) != len(script_lines):
        # auto-tune: try other pause lengths / thresholds until the count matches the script
        for d in (0.2, 0.15, 0.12, 0.3, 0.4, 0.5, 0.1):
            for nz in (noise, "-40dB", "-30dB", "-45dB", "-25dB"):
                cand = speech_segments(path, nz, d)
                if len(cand) == len(script_lines):
                    print(f"fallback: matched {len(cand)} lines with noise={nz} min_pause={d}s", file=sys.stderr)
                    segs = cand
                    break
            else:
                continue
            break
    words, lines = [], []
    if script_lines and len(script_lines) != len(segs):
        print(f"note: script has {len(script_lines)} lines but {len(segs)} speech segments were found; "
              "matching in order (adjust --noise or the script).", file=sys.stderr)
    for i, (s, e) in enumerate(segs):
        text = script_lines[i] if script_lines and i < len(script_lines) else ""
        lines.append({"text": text, "start": round(s, 3), "end": round(e, 3)})
        toks = text.split()
        if not toks:
            continue
        total_chars = sum(len(t) for t in toks)
        t = s
        for tok in toks:
            d = (e - s) * len(tok) / total_chars
            words.append({"word": tok, "start": round(t, 3), "end": round(t + d, 3), "line": i})
            t += d
    return words, lines


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("audio", nargs="?", default="public/voice.wav")
    ap.add_argument("-o", "--out", default=str(ROOT / "public" / "words.json"))
    ap.add_argument("--model", default=os.environ.get("WHISPER_MODEL", "small"))
    ap.add_argument("--language", default=None, help="e.g. en, hi (default: auto-detect)")
    ap.add_argument("--fallback", action="store_true", help="skip Whisper, use silencedetect line times")
    ap.add_argument("--script", help="text file, one spoken line per row (used by the fallback)")
    ap.add_argument("--noise", default="-35dB", help="silencedetect threshold for the fallback")
    a = ap.parse_args()

    script_lines = []
    if a.script:
        script_lines = [l.strip() for l in Path(a.script).read_text(encoding="utf-8").splitlines() if l.strip()]

    source = "whisper"
    if a.fallback:
        source = "silencedetect"
    else:
        try:
            words, lines = whisper_words(a.audio, a.model, a.language)
        except Exception as exc:  # no whisper, blocked download, etc.
            print(f"Whisper unavailable ({type(exc).__name__}: {str(exc)[:200]})\n"
                  "-> falling back to ffmpeg silencedetect LINE times (not exact word times).", file=sys.stderr)
            source = "silencedetect"
    if source == "silencedetect":
        words, lines = fallback_words(a.audio, script_lines, a.noise)

    data = {"source": source, "audio": a.audio, "duration": round(duration(a.audio), 3), "words": words, "lines": lines}
    Path(a.out).parent.mkdir(parents=True, exist_ok=True)
    Path(a.out).write_text(json.dumps(data, indent=1, ensure_ascii=False), encoding="utf-8")
    print(f"word_times: {source}, {len(lines)} lines, {len(words)} words -> {a.out}")


if __name__ == "__main__":
    main()
