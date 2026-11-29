#!/usr/bin/env python3
"""Paper texture overlay (1080x1920): cold-press grain, fibres and faint watercolour blooms. Multiply it over the video."""
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parents[2]
W, H = 1080, 1920
rng = np.random.default_rng(5)


def smooth(scale, seed):
    r = np.random.default_rng(seed).random((H // scale + 2, W // scale + 2))
    im = Image.fromarray((r * 255).astype(np.uint8)).resize((W, H), Image.BICUBIC).filter(ImageFilter.GaussianBlur(scale / 3))
    return np.asarray(im, dtype=np.float32) / 255


grain = smooth(3, 1) * 0.5 + rng.random((H, W)) * 0.5
blooms = smooth(160, 2)
v = 0.93 + 0.07 * grain - 0.05 * (blooms - 0.5)
fib = Image.new("L", (W, H), 0)
from PIL import ImageDraw
d = ImageDraw.Draw(fib)
for _ in range(900):
    x, y = rng.random() * W, rng.random() * H
    a = rng.random() * np.pi
    L = 10 + rng.random() * 40
    d.line([(x, y), (x + np.cos(a) * L, y + np.sin(a) * L)], fill=int(40 + rng.random() * 60), width=1)
v -= np.asarray(fib, dtype=np.float32) / 255 * 0.05
rgb = np.stack([v * 255, v * 248, v * 236], -1)
out = ROOT / "public/storybook/paper.png"
Image.fromarray(np.clip(rgb, 0, 255).astype(np.uint8)).save(out)
print("wrote", out.relative_to(ROOT))
