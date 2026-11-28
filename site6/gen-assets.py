#!/usr/bin/env python3
"""Generate the JALANAN asset set: 36 garment plates + hero + lips poster.

The reference store uses drawn product plates on a soft grey circle, wired
together like a graph. Stock photo scraping is unreliable from this host
(Pexels/Bing blocked or returning duplicates), so the plates are drawn here as
SVG: consistent line weights, identical framing, and they scale crisply in the
zoom state. Output is SVG, so index.html must point at .svg, not .jpg.
"""
import math
import os
import random

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "img")
INK = "#16150f"
RED = "#e63329"
GREY = "#f0f0ee"
W = 400  # plate size

# each garment is drawn in a 200x200 box, centred later
TEE = "M62 42 L82 32 Q100 42 118 32 L138 42 L152 74 L134 82 L134 168 Q100 176 66 168 L66 82 L48 74 Z"
HOOD = "M84 34 Q100 20 116 34 Q100 46 84 34"
JACKET = "M66 44 L84 34 L100 44 L116 34 L134 44 L148 78 L132 86 L132 170 L68 170 L68 86 L52 78 Z"
ZIP = "M100 44 L100 170"
PANTS = "M62 36 L138 36 L136 96 L120 178 L104 178 L100 110 L96 178 L80 178 L64 96 Z"
SHORTS = "M64 40 L136 40 L134 104 L106 104 L100 74 L94 104 L66 104 Z"
CAP = "M58 108 Q58 52 100 52 Q142 52 142 108 Z M142 96 Q178 96 178 112 L142 112"
BUCKET = "M66 92 Q66 44 100 44 Q134 44 134 92 Z M52 92 L148 92 L156 112 L44 112 Z"
TOTE = "M64 82 L136 82 L130 168 L70 168 Z M80 82 Q80 46 100 46 Q120 46 120 82"
SHOE = "M44 132 L104 132 Q124 132 140 116 Q156 100 168 108 L172 132 Q172 148 152 148 L52 148 Q44 148 44 140 Z"
SOCK = "M86 40 L114 40 L114 118 Q114 150 96 158 Q78 166 72 148 Q68 134 86 128 Z"
BELT = "M40 94 L160 94 L160 116 L40 116 Z M140 86 L172 86 L172 124 L140 124 Z"
LONGSLEEVE = "M66 42 L84 32 Q100 42 116 32 L134 42 L150 96 L134 104 L132 168 L68 168 L66 104 L50 96 Z"
COACH = "M68 46 L100 32 L132 46 L146 80 L132 88 L132 168 L68 168 L68 88 L54 80 Z M100 32 L100 168"
SCARF = "M74 46 L126 46 L126 88 Q150 120 136 160 L104 148 L72 160 Q58 120 74 88 Z"


def plate(inner: str, accent: bool = False, bg: bool = True) -> str:
    color = RED if accent else INK
    circle = f'<circle cx="200" cy="200" r="152" fill="{GREY}"/>' if bg else ""
    return f'''<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{W}" viewBox="0 0 400 400">
<rect width="400" height="400" fill="#fafaf8"/>
{circle}
<g transform="translate(100 96)" fill="none" stroke="{color}" stroke-width="5"
   stroke-linecap="round" stroke-linejoin="round">
{inner}
</g>
</svg>
'''


def tee():
    return f'<path d="{TEE}"/>'


def hoodie():
    return f'<path d="{TEE}"/><path d="{HOOD}"/><path d="M78 108 L122 108 L122 140 L78 140 Z"/>'


def jacket():
    return (f'<path d="{JACKET}"/><path d="{ZIP}"/>'
            '<path d="M84 34 L100 60 L116 34"/><path d="M68 120 L92 120"/><path d="M108 120 L132 120"/>')


def pants():
    return f'<path d="{PANTS}"/><path d="M64 96 L136 96"/><path d="M74 120 L92 120"/><path d="M108 120 L126 120"/>'


def shorts():
    return f'<path d="{SHORTS}"/><path d="M64 74 L136 74"/>'


def cap():
    return f'<path d="{CAP}"/><path d="M78 88 L100 66 L122 88"/>'


def bucket():
    return f'<path d="{BUCKET}"/><path d="M56 92 L144 92"/>'


def tote():
    return f'<path d="{TOTE}"/><path d="M76 108 L124 108"/>'


def shoe():
    return f'<path d="{SHOE}"/><path d="M92 132 L96 148"/><path d="M112 132 L116 148"/>'


def sock():
    return f'<path d="{SOCK}"/><path d="M86 56 L114 56"/>'


def belt():
    return f'<path d="{BELT}"/><path d="M150 102 L162 102"/>'


def longsleeve():
    return f'<path d="{LONGSLEEVE}"/><path d="M84 32 Q100 44 116 32"/>'


def coach():
    return f'<path d="{COACH}"/><path d="M68 120 L132 120"/>'


def scarf():
    return f'<path d="{SCARF}"/><path d="M74 88 L126 88"/>'


ITEMS = [tee, hoodie, jacket, pants, shorts, cap, bucket, tote, shoe, sock,
         belt, longsleeve, coach, scarf]


def hero() -> str:
    """Tall card: bare technical drawing of the shell, no labels.

    The product panel already prints its own labels (Butiran / Bahan / sizes), so
    any text baked into the card collides with them. Keep it to the drawing,
    registration ticks and two hairlines.
    """
    return f'''<svg xmlns="http://www.w3.org/2000/svg" width="900" height="1200" viewBox="0 0 900 1200">
<rect width="900" height="1200" fill="#fafaf8"/>
<g stroke="#dcdcd8" stroke-width="1">
<path d="M40 150 H860"/><path d="M40 1050 H860"/>
<path d="M450 150 V210"/><path d="M450 990 V1050"/>
</g>
<g transform="translate(270 330) scale(1.8)" fill="none" stroke="{INK}" stroke-width="2.2"
   stroke-linecap="round" stroke-linejoin="round">
<path d="{JACKET}"/>
<path d="{ZIP}"/>
<path d="M84 34 L100 66 L116 34"/>
<path d="M68 108 L94 108"/><path d="M106 108 L132 108"/>
<path d="M68 140 L132 140" stroke-dasharray="5 7" stroke-width="1.4"/>
</g>
<g stroke="{INK}" stroke-width="1">
<path d="M450 330 V300 M450 690 V726"/>
<path d="M60 1120 V1140 M50 1130 H70"/>
<path d="M840 1120 V1140 M830 1130 H850"/>
</g>
</svg>
'''


def lips() -> str:
    """Poster graphic: black lips, transparent background, for the red panel."""
    upper = ("M40 150 Q110 96 170 140 Q200 162 230 140 Q290 96 360 150 "
             "Q330 236 200 252 Q70 236 40 150 Z")
    return f'''<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 400 300">
<path d="{upper}" fill="#0d0d0c"/>
<path d="M78 152 Q200 120 322 152 Q200 176 78 152 Z" fill="#f7f5f0"/>
<path d="M96 156 Q200 196 304 156 Q200 176 96 156 Z" fill="#f7f5f0" opacity="0.9"/>
<path d="M150 130 Q200 118 250 130" stroke="#f7f5f0" stroke-width="3" fill="none"/>
</svg>
'''


def main() -> None:
    os.makedirs(OUT, exist_ok=True)
    rnd = random.Random(26)
    for i in range(36):
        fn = ITEMS[i % len(ITEMS)]
        accent = (i % 9 == 4)          # every ninth plate in red
        bg = (i % 7 != 3)              # a few plates without the grey disc
        open(os.path.join(OUT, f"g{i + 1:02d}.svg"), "w").write(plate(fn(), accent, bg))
    open(os.path.join(OUT, "hero.svg"), "w").write(hero())
    open(os.path.join(OUT, "lips.svg"), "w").write(lips())
    for f in ("g01..g36.jpg", "hero.jpg", "lips.jpg"):
        pass
    # drop the failed fetch log so nothing points at the dead jpgs
    stale = os.path.join(OUT, "_cand.json")
    if os.path.exists(stale):
        os.remove(stale)
    print(f"wrote 38 svg plates to {OUT}")


if __name__ == "__main__":
    main()
