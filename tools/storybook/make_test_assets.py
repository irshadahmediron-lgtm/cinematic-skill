#!/usr/bin/env python3
"""Paint TEST assets for the storybook engine (watercolour + coloured-pencil look) with Pillow + numpy.

These are stand-ins so the pipeline can be rendered and verified end to end. Real videos should use
AI-painted / hand-painted assets with the SAME file names and canvas rules (see STORYBOOK.md).

Output: public/storybook/demo/
  bg/sky.png far.png mid.png tree.png river.png bank.png   (1400x1920, transparent where empty)
  chars/chiku/<part>.png                                    (600x800 canvas, all parts aligned)
Usage: python3 tools/storybook/make_test_assets.py
"""
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "public" / "storybook" / "demo"
RNG = np.random.default_rng(42)


# ---------------------------------------------------------------- painting helpers
def noise(w, h, scale, seed):
    """Smooth value noise in 0..1 (blurred random field)."""
    r = np.random.default_rng(seed).random((max(2, h // scale + 2), max(2, w // scale + 2)))
    img = Image.fromarray((r * 255).astype(np.uint8)).resize((w, h), Image.BICUBIC)
    return np.asarray(img.filter(ImageFilter.GaussianBlur(scale / 3)), dtype=np.float32) / 255.0


def hex2rgb(c):
    c = c.lstrip("#")
    return np.array([int(c[i:i + 2], 16) for i in (0, 2, 4)], dtype=np.float32)


def paint(mask_img, color, seed=0, edge=0.28, wobble=3, pencil="#3b2a1e", pencil_w=3, grain=0.06):
    """Watercolour fill of a mask (L image) -> RGBA numpy array."""
    w, h = mask_img.size
    # wobbly edge: displace the mask a little with noise, then soften
    m = np.asarray(mask_img, dtype=np.float32) / 255.0
    if wobble:
        dx = (noise(w, h, 40, seed + 1) - 0.5) * 2 * wobble
        dy = (noise(w, h, 40, seed + 2) - 0.5) * 2 * wobble
        yy, xx = np.mgrid[0:h, 0:w]
        xs = np.clip((xx + dx).astype(int), 0, w - 1)
        ys = np.clip((yy + dy).astype(int), 0, h - 1)
        m = m[ys, xs]
    soft = np.asarray(Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.2)), dtype=np.float32) / 255.0
    # pigment variation (blooms) + granulation
    base = hex2rgb(color)
    bloom = (noise(w, h, 90, seed + 3) - 0.5) * 0.22 + (noise(w, h, 25, seed + 4) - 0.5) * 0.1
    gran = (np.random.default_rng(seed + 5).random((h, w)) - 0.5) * grain
    # edge darkening (pigment pools at the edges of a wash)
    inner = np.asarray(Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(9)).filter(ImageFilter.GaussianBlur(6)), dtype=np.float32) / 255.0
    edge_band = np.clip(soft - inner, 0, 1)
    shade = 1 + bloom + gran - edge * edge_band
    rgb = np.clip(base[None, None, :] * shade[..., None], 0, 255)
    alpha = soft * (0.93 + 0.07 * noise(w, h, 60, seed + 6))
    out = np.dstack([rgb, alpha * 255])
    # coloured-pencil outline: thin, broken, slightly darker strokes along the edge
    if pencil:
        hard = (m > 0.5).astype(np.uint8) * 255
        er = np.asarray(Image.fromarray(hard).filter(ImageFilter.MinFilter(pencil_w * 2 + 1)), dtype=np.float32)
        line = (hard.astype(np.float32) - er) / 255.0
        line *= (np.random.default_rng(seed + 7).random((h, w)) > 0.25) * (0.6 + 0.4 * noise(w, h, 12, seed + 8))
        pc = hex2rgb(pencil)
        a = line[..., None] * 0.85
        out[..., :3] = out[..., :3] * (1 - a) + pc[None, None, :] * a
        out[..., 3] = np.maximum(out[..., 3], line * 230)
    return out


def comp(layers, w, h):
    """Alpha-composite painted layers (numpy RGBA float) into one RGBA uint8 image."""
    acc = np.zeros((h, w, 4), dtype=np.float32)
    for L in layers:
        a = L[..., 3:4] / 255.0
        acc[..., :3] = L[..., :3] * a + acc[..., :3] * (1 - a)
        acc[..., 3:4] = a * 255 + acc[..., 3:4] * (1 - a)
    return Image.fromarray(np.clip(acc, 0, 255).astype(np.uint8), "RGBA")


def mask(w, h, draw_fn):
    m = Image.new("L", (w, h), 0)
    d = ImageDraw.Draw(m)
    # shapes are filled by default on masks
    for name in ("ellipse", "rectangle"):
        orig = getattr(d, name)
        setattr(d, name, lambda xy, fill=255, _o=orig, **k: _o(xy, fill=fill, **k))
    draw_fn(d)
    return m


def paper(img, strength=0.08, seed=99):
    """Multiply a paper grain into an RGBA image (keeps alpha)."""
    a = np.asarray(img, dtype=np.float32)
    h, w = a.shape[:2]
    g = 1 - strength / 2 + strength * (noise(w, h, 3, seed) * 0.6 + np.random.default_rng(seed).random((h, w)) * 0.4)
    a[..., :3] *= g[..., None]
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8), "RGBA")


def save(img, path):
    path.parent.mkdir(parents=True, exist_ok=True)
    img.save(path)
    print("wrote", path.relative_to(ROOT), img.size)


# ---------------------------------------------------------------- backgrounds (1400 x 1920)
BW, BH = 1400, 1920


def bg_sky():
    a = np.zeros((BH, BW, 4), dtype=np.float32)
    top, bot = hex2rgb("#9cc9e8"), hex2rgb("#fbe3c4")
    t = np.linspace(0, 1, BH)[:, None, None]
    a[..., :3] = top * (1 - t) + bot * t
    a[..., 3] = 255
    a[..., :3] *= (1 + (noise(BW, BH, 160, 11) - 0.5) * 0.12)[..., None]
    layers = [a]
    for i, (cx, cy, s) in enumerate([(300, 320, 1.0), (980, 220, 0.8), (700, 520, 0.6)]):
        m = mask(BW, BH, lambda d, cx=cx, cy=cy, s=s: [d.ellipse([cx - 160 * s + k * 70 * s, cy - 50 * s - (k % 2) * 30 * s, cx - 20 * s + k * 70 * s, cy + 40 * s]) for k in range(4)])
        layers.append(paint(m, "#fffaf0", seed=20 + i, edge=0.12, pencil=None))
    m = mask(BW, BH, lambda d: d.ellipse([1050, 380, 1230, 560]))
    layers.append(paint(m, "#ffe9a8", seed=30, edge=0.2, pencil=None))
    return paper(comp(layers, BW, BH), 0.06)


def hills(y0, amp, color, seed, freq=1.0):
    def fn(d):
        pts = [(0, BH)]
        for x in range(0, BW + 20, 20):
            y = y0 + np.sin(x / (220 / freq) + seed) * amp + np.sin(x / (90 / freq) + seed * 2) * amp * 0.25
            pts.append((x, y))
        pts.append((BW, BH))
        d.polygon(pts, fill=255)
    return mask(BW, BH, fn)


def bg_far():
    layers = [paint(hills(980, 70, "#8fa7c9", 1), "#8fa7c9", seed=41, edge=0.18, pencil=None)]
    # little village huts on the far hills
    for i, x in enumerate([260, 420, 980, 1120]):
        y = 980 + np.sin(x / 220 + 1) * 70 + 60
        layers.append(paint(mask(BW, BH, lambda d, x=x, y=y: d.rectangle([x, y - 40, x + 50, y])), "#e8c48a", seed=50 + i, edge=0.15, pencil="#7a5a3a", pencil_w=2))
        layers.append(paint(mask(BW, BH, lambda d, x=x, y=y: d.polygon([(x - 10, y - 38), (x + 25, y - 70), (x + 60, y - 38)], fill=255)), "#b5604a", seed=60 + i, edge=0.2, pencil="#6a3a2a", pencil_w=2))
    return paper(comp(layers, BW, BH), 0.05)


def bg_mid():
    layers = [paint(hills(1150, 50, "#6f9a5e", 3, 1.3), "#6f9a5e", seed=71, edge=0.22, pencil=None)]
    for i, x in enumerate(range(60, BW, 150)):
        y = 1150 + np.sin(x / (220 / 1.3) + 3) * 50
        r = 70 + (i % 3) * 20
        layers.append(paint(mask(BW, BH, lambda d, x=x, y=y, r=r: d.ellipse([x - r, y - r * 1.6, x + r, y + r * 0.2])), ["#4f7f45", "#5d8c4c", "#46713d"][i % 3], seed=80 + i, edge=0.3, pencil="#2f4a2a", pencil_w=2))
    return paper(comp(layers, BW, BH), 0.06)


def bg_tree():
    layers = []
    trunk = mask(BW, BH, lambda d: d.polygon([(150, 1500), (230, 1500), (250, 1000), (300, 700), (260, 690), (190, 1000)], fill=255))
    layers.append(paint(trunk, "#7b5234", seed=91, edge=0.3, pencil="#3b2a1e"))
    branch = mask(BW, BH, lambda d: d.polygon([(230, 1020), (720, 960), (740, 990), (240, 1060)], fill=255))
    layers.append(paint(branch, "#7b5234", seed=92, edge=0.3, pencil="#3b2a1e"))
    for i, (x, y, r) in enumerate([(260, 560, 260), (520, 640, 200), (80, 700, 180), (400, 420, 200), (700, 820, 150)]):
        layers.append(paint(mask(BW, BH, lambda d, x=x, y=y, r=r: d.ellipse([x - r, y - r * 0.85, x + r, y + r * 0.85])), ["#3f7a3a", "#4b8a42", "#3a7034", "#559647", "#4b8a42"][i], seed=100 + i, edge=0.32, pencil="#24401f"))
    # jamun fruits
    for i in range(26):
        x, y = 120 + RNG.random() * 640, 520 + RNG.random() * 400
        layers.append(paint(mask(BW, BH, lambda d, x=x, y=y: d.ellipse([x - 14, y - 18, x + 14, y + 18])), "#4b2763", seed=120 + i, edge=0.35, pencil="#2a1238", pencil_w=2, wobble=1))
    return paper(comp(layers, BW, BH), 0.07)


def bg_river():
    m = mask(BW, BH, lambda d: d.rectangle([0, 1260, BW, BH]))
    layers = [paint(m, "#5b8fbf", seed=131, edge=0.1, pencil=None)]
    for i in range(30):
        x, y, L = RNG.random() * BW, 1290 + RNG.random() * 520, 80 + RNG.random() * 160
        layers.append(paint(mask(BW, BH, lambda d, x=x, y=y, L=L: d.line([(x, y), (x + L, y + 4)], fill=255, width=6)), "#a8cbe8", seed=140 + i, edge=0.0, pencil=None, wobble=1))
    return paper(comp(layers, BW, BH), 0.05)


def bg_bank():
    m = mask(BW, BH, lambda d: d.polygon([(0, 1700)] + [(x, 1700 + np.sin(x / 120) * 30) for x in range(0, BW + 20, 20)] + [(BW, BH), (0, BH)], fill=255))
    layers = [paint(m, "#7aa656", seed=171, edge=0.25, pencil=None)]
    for i in range(70):
        x = RNG.random() * BW
        h = 90 + RNG.random() * 160
        y = 1720 + np.sin(x / 120) * 30
        layers.append(paint(mask(BW, BH, lambda d, x=x, y=y, h=h: d.polygon([(x - 7, y + 10), (x + 4, y - h), (x + 9, y + 10)], fill=255)), ["#4f7f35", "#5f9440", "#6ea84a"][i % 3], seed=180 + i, edge=0.2, pencil="#2f4a22", pencil_w=1, wobble=1))
    return paper(comp(layers, BW, BH), 0.07)


# ---------------------------------------------------------------- character: Chiku the monkey (600 x 800 canvas)
CW, CH = 600, 800
BROWN, TAN, PINK, INK = "#8b5a3c", "#e8c49a", "#f2a9a0", "#3b2a1e"


def part(draw_fn, color, seed, **kw):
    return paper(comp([paint(mask(CW, CH, draw_fn), color, seed=seed, **kw)], CW, CH), 0.05)


def multi(parts):
    layers = [paint(mask(CW, CH, fn), c, seed=s, **kw) for fn, c, s, kw in parts]
    return paper(comp(layers, CW, CH), 0.05)


def capsule(d, x1, y1, x2, y2, r):
    for t in np.linspace(0, 1, 30):
        x, y = x1 + (x2 - x1) * t, y1 + (y2 - y1) * t
        d.ellipse([x - r, y - r, x + r, y + r], fill=255)


def chiku():
    P = {}
    P["tail"] = part(lambda d: [capsule(d, 380 + 60 * np.sin(t * 3), 640 - t * 260, 380 + 60 * np.sin((t + 0.05) * 3), 640 - (t + 0.05) * 260, 18) for t in np.linspace(0, 0.95, 20)], BROWN, 201)
    P["legs"] = multi([
        (lambda d: d.ellipse([180, 690, 290, 760]), TAN, 202, {}),
        (lambda d: d.ellipse([310, 690, 420, 760]), TAN, 203, {}),
    ])
    P["body"] = multi([
        (lambda d: d.ellipse([160, 400, 440, 740]), BROWN, 204, {}),
        (lambda d: d.ellipse([220, 470, 380, 710]), TAN, 205, {"pencil": None}),
    ])
    P["armL"] = multi([
        (lambda d: capsule(d, 190, 470, 150, 640, 30), BROWN, 206, {}),
        (lambda d: d.ellipse([118, 615, 182, 675]), TAN, 207, {}),
    ])
    P["armR"] = multi([
        (lambda d: capsule(d, 410, 470, 450, 640, 30), BROWN, 208, {}),
        (lambda d: d.ellipse([418, 615, 482, 675]), TAN, 209, {}),
    ])
    P["head"] = multi([
        (lambda d: d.ellipse([130, 240, 210, 330]), BROWN, 210, {}),
        (lambda d: d.ellipse([150, 260, 192, 310]), TAN, 211, {"pencil": None}),
        (lambda d: d.ellipse([390, 240, 470, 330]), BROWN, 212, {}),
        (lambda d: d.ellipse([408, 260, 450, 310]), TAN, 213, {"pencil": None}),
        (lambda d: d.ellipse([160, 160, 440, 440]), BROWN, 214, {}),
        (lambda d: [d.ellipse([200, 230, 300, 340]), d.ellipse([300, 230, 400, 340]), d.ellipse([215, 290, 385, 425])], TAN, 215, {"pencil": None}),
        (lambda d: d.ellipse([200, 335, 240, 360]), PINK, 216, {"pencil": None, "edge": 0.1}),
        (lambda d: d.ellipse([360, 335, 400, 360]), PINK, 217, {"pencil": None, "edge": 0.1}),
        (lambda d: [d.ellipse([288, 335, 298, 345]), d.ellipse([303, 335, 313, 345])], INK, 218, {"pencil": None, "wobble": 0}),
        (lambda d: [d.line([(150, 200), (180, 170), (210, 190)], fill=255, width=10)], BROWN, 219, {"pencil": None}),
    ])
    eye_white = lambda d: [d.ellipse([225, 255, 285, 325]), d.ellipse([315, 255, 375, 325])]
    P["eyes_open"] = multi([
        (eye_white, "#fffdf8", 220, {"pencil": INK, "pencil_w": 2, "wobble": 1, "edge": 0.1}),
        (lambda d: [d.ellipse([248, 278, 278, 312]), d.ellipse([338, 278, 368, 312])], "#2a1a10", 221, {"pencil": None, "wobble": 0, "edge": 0.1}),
        (lambda d: [d.ellipse([262, 284, 272, 294]), d.ellipse([352, 284, 362, 294])], "#ffffff", 222, {"pencil": None, "wobble": 0, "edge": 0}),
        (lambda d: [d.line([(225, 240), (285, 232)], fill=255, width=7), d.line([(315, 232), (375, 240)], fill=255, width=7)], INK, 223, {"pencil": None, "wobble": 1}),
    ])
    P["eyes_closed"] = multi([
        (lambda d: [d.arc([225, 270, 285, 320], 200, 340, fill=255, width=7), d.arc([315, 270, 375, 320], 200, 340, fill=255, width=7)], INK, 224, {"pencil": None, "wobble": 1}),
        (lambda d: [d.line([(225, 245), (285, 237)], fill=255, width=7), d.line([(315, 237), (375, 245)], fill=255, width=7)], INK, 225, {"pencil": None, "wobble": 1}),
    ])
    P["eyes_surprised"] = multi([
        (lambda d: [d.ellipse([218, 245, 292, 330]), d.ellipse([308, 245, 382, 330])], "#fffdf8", 226, {"pencil": INK, "pencil_w": 2, "wobble": 1, "edge": 0.1}),
        (lambda d: [d.ellipse([245, 280, 265, 302]), d.ellipse([335, 280, 355, 302])], "#2a1a10", 227, {"pencil": None, "wobble": 0}),
        (lambda d: [d.line([(222, 222), (288, 212)], fill=255, width=7), d.line([(312, 212), (378, 222)], fill=255, width=7)], INK, 228, {"pencil": None, "wobble": 1}),
    ])
    P["mouth_closed"] = part(lambda d: d.arc([265, 360, 335, 400], 20, 160, fill=255, width=7), INK, 229, pencil=None, wobble=1)
    P["mouth_open"] = multi([
        (lambda d: d.ellipse([275, 365, 325, 405]), "#6b1d1d", 230, {"pencil": INK, "pencil_w": 2, "wobble": 1}),
        (lambda d: d.ellipse([285, 388, 315, 404]), "#e07a7a", 231, {"pencil": None, "wobble": 0}),
    ])
    P["mouth_wide"] = multi([
        (lambda d: d.ellipse([265, 360, 335, 420]), "#6b1d1d", 232, {"pencil": INK, "pencil_w": 2, "wobble": 1}),
        (lambda d: d.ellipse([280, 395, 320, 418]), "#e07a7a", 233, {"pencil": None, "wobble": 0}),
    ])
    P["mouth_o"] = part(lambda d: d.ellipse([288, 368, 312, 398]), "#6b1d1d", 234, pencil=INK, pencil_w=2, wobble=1)
    for k, v in P.items():
        save(v, OUT / "chars" / "chiku" / f"{k}.png")


if __name__ == "__main__":
    for name, fn in [("sky", bg_sky), ("far", bg_far), ("mid", bg_mid), ("tree", bg_tree), ("river", bg_river), ("bank", bg_bank)]:
        save(fn(), OUT / "bg" / f"{name}.png")
    chiku()
