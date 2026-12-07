"""
Draw the sample catalogue's book covers: public/products/books/<slug>.jpg.

They are simple typographic covers (title + author on a solid colour), not the
publishers' cover art, in the same 900x900 square as the other sample photos.
Re-run after adding a book to the `book` rows in lib/mockData.ts:

    python3 scripts/book-covers.py
"""

import hashlib
import re
import sys
import unicodedata
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "products" / "books"
SIZE = 900

# Pastel backdrops from the site palette (globals.css) and deep cover colours.
BACKDROPS = ["#f6d6d6", "#dcd3f0", "#d5e6d3", "#cfe1f2", "#f8ebc4"]
COVERS = [
    ("#1f2a44", "#f3e6c8"),  # navy / cream
    ("#5a1e24", "#f6dcc8"),  # oxblood / blush
    ("#22302a", "#e4efd9"),  # forest / mint
    ("#2b2b2e", "#f2d27a"),  # charcoal / gold
    ("#3b2350", "#ead9f2"),  # aubergine / lilac
    ("#0f3b47", "#cfe9ee"),  # teal / ice
]

SERIF_BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf"
SANS = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"


def slugify(s: str) -> str:
    """Same rules as slugify() in lib/mockData.ts."""
    s = unicodedata.normalize("NFKD", s)
    s = "".join(c for c in s if not unicodedata.combining(c)).lower().replace("&", "and")
    return re.sub(r"[^a-z0-9]+", "-", s).strip("-")


def read_books() -> list[tuple[str, str]]:
    src = (ROOT / "lib" / "mockData.ts").read_text()
    block = re.search(r"\n  book: \[(.*?)\n  \],", src, re.S)
    if not block:
        sys.exit("No `book` rows found in lib/mockData.ts")
    return re.findall(r'\["((?:[^"\\]|\\.)*)", "((?:[^"\\]|\\.)*)"', block.group(1))


def wrap(draw: ImageDraw.ImageDraw, text: str, font, width: int) -> list[str]:
    lines, line = [], ""
    for word in text.split():
        trial = f"{line} {word}".strip()
        if draw.textlength(trial, font=font) <= width or not line:
            line = trial
        else:
            lines.append(line)
            line = word
    lines.append(line)
    return lines


def cover(title: str, author: str) -> Image.Image:
    h = int(hashlib.md5(title.encode()).hexdigest(), 16)
    bg = BACKDROPS[h % len(BACKDROPS)]
    base, ink = COVERS[(h // 7) % len(COVERS)]

    img = Image.new("RGB", (SIZE, SIZE), bg)
    bw, bh = 500, 720
    x0, y0 = (SIZE - bw) // 2, (SIZE - bh) // 2

    shadow = Image.new("L", (SIZE, SIZE), 0)
    ImageDraw.Draw(shadow).rounded_rectangle((x0 + 18, y0 + 26, x0 + bw + 18, y0 + bh + 26), 10, fill=110)
    shadow = shadow.filter(ImageFilter.GaussianBlur(22))
    img.paste(Image.new("RGB", (SIZE, SIZE), "#3a3340"), (0, 0), shadow)

    d = ImageDraw.Draw(img)
    d.rounded_rectangle((x0, y0, x0 + bw, y0 + bh), 8, fill=base)
    # Spine shading and a hairline frame.
    for i in range(26):
        d.line((x0 + i, y0 + 2, x0 + i, y0 + bh - 2), fill=_mix(base, "#000000", 0.35 * (1 - i / 26)))
    d.rectangle((x0 + 46, y0 + 34, x0 + bw - 28, y0 + bh - 34), outline=_mix(base, ink, 0.45), width=2)

    inner = bw - 130
    size = 64
    while size > 34:
        font = ImageFont.truetype(SERIF_BOLD, size)
        lines = wrap(d, title.upper(), font, inner)
        if len(lines) <= 4 and all(d.textlength(l, font=font) <= inner for l in lines):
            break
        size -= 4
    lh = int(size * 1.18)
    ty = y0 + 150
    cx = x0 + 13 + bw // 2
    for i, line in enumerate(lines):
        d.text((cx, ty + i * lh), line, font=font, fill=ink, anchor="ma")

    rule_y = ty + len(lines) * lh + 26
    d.line((cx - 40, rule_y, cx + 40, rule_y), fill=ink, width=3)

    afont = ImageFont.truetype(SANS, 28)
    alines = wrap(d, author.upper(), afont, inner)
    for i, line in enumerate(reversed(alines)):
        d.text((cx, y0 + bh - 90 - i * 38), line, font=afont, fill=ink, anchor="ma")
    return img


def _mix(a: str, b: str, t: float) -> tuple[int, int, int]:
    ca = [int(a[i : i + 2], 16) for i in (1, 3, 5)]
    cb = [int(b[i : i + 2], 16) for i in (1, 3, 5)]
    return tuple(round(x + (y - x) * t) for x, y in zip(ca, cb))


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    books = read_books()
    for title, author in books:
        path = OUT / f"{slugify(title)}.jpg"
        cover(title.replace("\\'", "'"), author).save(path, quality=86, optimize=True, progressive=True)
    print(f"Wrote {len(books)} covers to {OUT.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
