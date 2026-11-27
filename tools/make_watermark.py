#!/usr/bin/env python3
"""Write a watermark PNG (white Poppins 800 text, dark outline, transparent background).

Usage: python3 tools/make_watermark.py @yourhandle [public/watermark.png] [--size 54]
The PNG is fully opaque; tools/finish applies the 30% opacity when overlaying.
Uses ffmpeg drawtext with the Poppins 800 font from public/fonts (no extra Python deps).
"""
import argparse
import subprocess
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
FONT_WOFF2 = ROOT / "public/fonts/poppins-latin-800-normal.woff2"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("handle")
    ap.add_argument("out", nargs="?", default=str(ROOT / "public/watermark.png"))
    ap.add_argument("--size", type=int, default=54)
    a = ap.parse_args()
    handle = a.handle if a.handle.startswith("@") else "@" + a.handle

    with tempfile.TemporaryDirectory() as tmp:
        font = str(FONT_WOFF2)
        txt = Path(tmp) / "t.txt"
        txt.write_text(handle, encoding="utf-8")
        pad = a.size
        w = int(len(handle) * a.size * 0.72) + pad * 2
        h = int(a.size * 1.6) + pad
        vf = (f"drawtext=fontfile='{font}':textfile='{txt}':fontsize={a.size}:fontcolor=white:"
              f"borderw={max(3, a.size // 12)}:bordercolor=0x111111:x=(w-tw)/2:y=(h-th)/2")
        cmd = ["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-f", "lavfi",
               "-i", f"color=c=black@0.0:s={w}x{h},format=rgba", "-vf", vf, "-frames:v", "1", a.out]
        Path(a.out).parent.mkdir(parents=True, exist_ok=True)
        subprocess.run(cmd, check=True)
    print(f"make_watermark: {handle} -> {a.out}")


if __name__ == "__main__":
    main()
