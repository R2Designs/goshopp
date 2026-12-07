"""
Draw the sample catalogue's home decor pictures: public/products/home-decor/<slug>.jpg.

Simple flat illustrations (vase, cushion, candle, mirror, clock, planter, frame,
wall art, throw, showpiece) in the site's pastel style, 900x900 like the other
sample photos. They show the kind of item, not the exact product. Re-run after
adding a row to `"home-decor"` in lib/mockData.ts:

    python3 scripts/decor-images.py
"""

import hashlib
import math
import re
import sys
import unicodedata
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "products" / "home-decor"
SIZE = 900
S = 2  # supersampling for smooth edges
W = SIZE * S

BACKDROPS = ["#f6d6d6", "#dcd3f0", "#d5e6d3", "#cfe1f2", "#f8ebc4"]
# Object colours: terracotta, sage, ink blue, mustard, blush, cream, brass, plum.
COLOURS = ["#c8735a", "#7f9c7a", "#3f5a7a", "#d9a63a", "#e7a3a3", "#efe4cf", "#b8913f", "#6b4a6e"]

KINDS = [
    ("cushion", ["cushion"]),
    ("candle", ["candle"]),
    ("mirror", ["mirror"]),
    ("clock", ["clock"]),
    ("planter", ["planter", "plant pot", "pot "]),
    ("frame", ["photo frame", "frame"]),
    ("art", ["wall art", "painting", "print", "canvas", "wall plate", "wall decor", "wall hanging"]),
    ("throw", ["throw", "blanket", "rug"]),
    ("vase", ["vase"]),
    ("showpiece", ["showpiece", "figurine", "sculpture", "statue", "bowl", "tray"]),
]


def slugify(s: str) -> str:
    """Same rules as slugify() in lib/mockData.ts."""
    s = unicodedata.normalize("NFKD", s)
    s = "".join(c for c in s if not unicodedata.combining(c)).lower().replace("&", "and")
    return re.sub(r"[^a-z0-9]+", "-", s).strip("-")


def kind_of(title: str) -> str:
    t = f" {title.lower()} "
    for kind, words in KINDS:
        if any(w in t for w in words):
            return kind
    return "showpiece"


def read_rows() -> list[str]:
    src = (ROOT / "lib" / "mockData.ts").read_text()
    block = re.search(r'\n  "home-decor": \[(.*?)\n  \],', src, re.S)
    if not block:
        sys.exit('No "home-decor" rows found in lib/mockData.ts')
    return re.findall(r'\[\s*"((?:[^"\\]|\\.)*)",', block.group(1))


def shade(c: str, t: float) -> tuple[int, int, int]:
    """t < 0 darkens, t > 0 lightens."""
    rgb = [int(c[i : i + 2], 16) for i in (1, 3, 5)]
    target = 255 if t > 0 else 0
    return tuple(round(x + (target - x) * abs(t)) for x in rgb)


def p(*xs):
    return [x * S for x in xs]


def draw_item(d: ImageDraw.ImageDraw, kind: str, c: str, c2: str, title: str = "") -> None:
    dark, light = shade(c, -0.25), shade(c, 0.35)
    if kind == "vase":
        d.ellipse(p(300, 330, 600, 720), fill=c)
        d.rectangle(p(395, 210, 505, 420), fill=c)
        d.ellipse(p(375, 195, 525, 235), fill=dark)
        d.ellipse(p(340, 380, 420, 560), fill=light)
        # stems
        for x, top, r in ((420, 120, 26), (470, 90, 30), (520, 140, 24)):
            d.line(p(450, 215, x, top + r), fill="#6f8a5e", width=6 * S)
            d.ellipse(p(x - r, top - r, x + r, top + r), fill=c2)
    elif kind == "cushion":
        d.rounded_rectangle(p(220, 260, 680, 680), 70 * S, fill=c)
        d.rounded_rectangle(p(270, 310, 630, 630), 50 * S, outline=light, width=8 * S)
        for i in range(3):
            y = 380 + i * 70
            d.line(p(300, y, 600, y), fill=c2, width=10 * S)
        for x, y in ((220, 260), (680, 260), (220, 680), (680, 680)):
            d.ellipse(p(x - 22, y - 22, x + 22, y + 22), fill=dark)
    elif kind == "candle":
        d.rounded_rectangle(p(300, 380, 600, 700), 30 * S, fill=c2)
        d.rounded_rectangle(p(320, 330, 580, 650), 24 * S, fill=c)
        d.ellipse(p(320, 310, 580, 360), fill=light)
        d.line(p(450, 335, 450, 290), fill="#3a3340", width=5 * S)
        d.ellipse(p(425, 200, 475, 295), fill="#f4b23e")
        d.ellipse(p(438, 240, 462, 290), fill="#fff1c7")
        d.rectangle(p(360, 470, 540, 560), fill=shade(c2, 0.6))
    elif kind == "mirror":
        d.ellipse(p(250, 150, 650, 750), fill=c)
        d.ellipse(p(290, 190, 610, 710), fill="#e9f1f6")
        d.polygon(p(360, 300, 420, 260, 330, 520, 300, 480), fill="#ffffff")
        for a in range(0, 360, 20):
            r1, r2 = 300, 340
            x1 = 450 + r1 * math.cos(math.radians(a)) * 0.68
            y1 = 450 + r1 * math.sin(math.radians(a))
            x2 = 450 + r2 * math.cos(math.radians(a)) * 0.68
            y2 = 450 + r2 * math.sin(math.radians(a))
            d.line(p(x1, y1, x2, y2), fill=dark, width=6 * S)
    elif kind == "clock":
        d.ellipse(p(220, 220, 680, 680), fill=c)
        d.ellipse(p(255, 255, 645, 645), fill="#fbf7ef")
        for h in range(12):
            a = math.radians(h * 30)
            r1, r2 = 160, 185 if h % 3 else 150
            d.line(p(450 + r2 * math.sin(a), 450 - r2 * math.cos(a), 450 + 175 * math.sin(a), 450 - 175 * math.cos(a)), fill="#3a3340", width=(8 if h % 3 == 0 else 4) * S)
        d.line(p(450, 450, 450, 320), fill="#3a3340", width=10 * S)
        d.line(p(450, 450, 545, 500), fill="#3a3340", width=8 * S)
        d.ellipse(p(438, 438, 462, 462), fill=c2)
    elif kind == "planter":
        for x, y, r in ((450, 250, 90), (360, 300, 70), (540, 300, 70), (410, 200, 60), (500, 190, 65)):
            d.ellipse(p(x - r, y - r, x + r, y + r), fill="#6f8a5e")
            d.ellipse(p(x - r + 20, y - r + 15, x + r - 40, y + r - 50), fill="#8fae7a")
        d.polygon(p(290, 400, 610, 400, 570, 720, 330, 720), fill=c)
        d.rectangle(p(275, 380, 625, 430), fill=dark)
        d.line(p(320, 520, 580, 520), fill=light, width=10 * S)
    elif kind == "frame" and "set of" in title.lower():
        # gallery wall: several frames of different sizes
        for x0, y0, x1, y1 in ((170, 170, 400, 440), (430, 170, 730, 360), (430, 390, 590, 560), (620, 390, 730, 560), (170, 470, 400, 640), (430, 590, 730, 730)):
            d.rectangle(p(x0, y0, x1, y1), fill=c)
            m = 16
            d.rectangle(p(x0 + m, y0 + m, x1 - m, y1 - m), fill="#fbf7ef")
            d.rectangle(p(x0 + 2 * m, y0 + 2 * m, x1 - 2 * m, y1 - 2 * m), fill=shade(c2, 0.35))
    elif kind == "frame":
        d.rectangle(p(260, 180, 640, 700), fill=c)
        d.rectangle(p(300, 220, 600, 660), fill="#fbf7ef")
        d.rectangle(p(330, 250, 570, 630), fill=c2)
        d.ellipse(p(400, 300, 500, 400), fill=shade(c2, 0.5))
        d.polygon(p(330, 630, 430, 470, 500, 560, 570, 480, 570, 630), fill=shade(c2, -0.3))
    elif kind == "art":
        d.rectangle(p(200, 170, 700, 730), fill=shade(c, -0.45))
        d.rectangle(p(225, 195, 675, 705), fill="#fbf7ef")
        d.ellipse(p(280, 260, 520, 500), fill=c)
        d.rectangle(p(430, 430, 620, 640), fill=c2)
        d.arc(p(300, 480, 560, 700), 180, 360, fill=dark, width=14 * S)
    elif kind == "throw":
        d.rounded_rectangle(p(200, 300, 700, 640), 40 * S, fill=c)
        for i in range(5):
            y = 330 + i * 64
            d.rectangle(p(200, y, 700, y + 22), fill=c2)
        d.rounded_rectangle(p(200, 560, 700, 680), 40 * S, fill=dark)
        for x in range(220, 700, 26):
            d.line(p(x, 680, x, 720), fill=dark, width=5 * S)
    else:  # showpiece: a bowl on a stand with a sphere
        d.ellipse(p(250, 430, 650, 600), fill=c)
        d.chord(p(250, 330, 650, 680), 0, 180, fill=c)
        d.ellipse(p(260, 440, 640, 520), fill=dark)
        d.rectangle(p(400, 680, 500, 720), fill=c2)
        d.ellipse(p(360, 300, 470, 410), fill=c2)
        d.ellipse(p(450, 330, 540, 420), fill=light)


def picture(title: str) -> Image.Image:
    h = int(hashlib.md5(title.encode()).hexdigest(), 16)
    bg = BACKDROPS[h % len(BACKDROPS)]
    c = COLOURS[(h // 5) % len(COLOURS)]
    c2 = COLOURS[(h // 41) % len(COLOURS)]
    for word, colour in (("brown", "#8a5a3b"), ("black", "#2f2b30"), ("white", "#f4f1ea")):
        if word in title.lower():
            c = colour
    if c2 == c:
        c2 = COLOURS[(COLOURS.index(c) + 3) % len(COLOURS)]

    img = Image.new("RGB", (W, W), bg)
    shadow = Image.new("L", (W, W), 0)
    ImageDraw.Draw(shadow).ellipse(p(240, 700, 660, 790), fill=90)
    img.paste(Image.new("RGB", (W, W), "#3a3340"), (0, 0), shadow.filter(ImageFilter.GaussianBlur(30 * S)))
    draw_item(ImageDraw.Draw(img), kind_of(title), c, c2, title)
    return img.resize((SIZE, SIZE), Image.LANCZOS)


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    titles = read_rows()
    for title in titles:
        picture(title).save(OUT / f"{slugify(title)}.jpg", quality=86, optimize=True, progressive=True)
    print(f"Wrote {len(titles)} pictures to {OUT.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
