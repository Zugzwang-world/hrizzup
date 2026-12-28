#!/usr/bin/env python3
"""Cuts the outlines of the open typefaces out of their font files and writes them as `src/sets/<name>.json`.

    python3 -m venv /tmp/v && /tmp/v/bin/pip install fonttools uharfbuzz
    /tmp/v/bin/python scripts/sets.py

Each font comes from Google's own copy of it (github.com/google/fonts), is checked against the SHA-256 below, and stands
under the SIL Open Font License 1.1; THIRD_PARTY_NOTICES.md holds the notices. The files are written by this script and
never by hand.

A set: `glyphs` maps a letter to [how wide it is, its outline]. An outline is ordinary SVG path data in small letters
(every number counted from the point before), baseline at 0, 1000 units to the em, y downwards. A letter with an accent is
[wide, the outline of the accent, the letter under it, x, y]. `kern` says which followers stand closer to a letter, or
further: "V-60,W-40,".
"""

import hashlib
import io
import json
import pathlib
import sys
import urllib.request

import uharfbuzz as hb
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.ttLib import TTFont

BASE = "https://raw.githubusercontent.com/google/fonts/main/ofl/"
HERE = pathlib.Path(__file__).resolve().parent.parent / "src" / "sets"

SETS = {
    "street": ("shrikhand/Shrikhand-Regular.ttf", "Shrikhand",
        "8ba32f6d6a96fb8dbc92fc1acfbc4d2123d5348063d89b2c3dd784e7afcb81af"),
    "emblem": ("sonsieone/SonsieOne-Regular.ttf", "Sonsie One",
        "af927e627f54066390d6433631106defec38541255083ea36e4c4da27dad7525"),
    "bubble": ("cherrybombone/CherryBombOne-Regular.ttf", "Cherry Bomb One",
        "9596c6793eb0335057d655b13751ce7ccb50ef0cd15cb52c58465fb62de2bb8f"),
    "fat": ("rammettoone/RammettoOne-Regular.ttf", "Rammetto One",
        "0063c5480f7868be5dd95dd668575643ff953199541dce65fe5a88310bd7733f"),
    "toy": ("titanone/TitanOne-Regular.ttf", "Titan One",
        "563ff6de179bbd44bcd7d2a6c448d6dc3bf935834237cf1250e506e65cd86ff1"),
    "pixel": ("pressstart2p/PressStart2P-Regular.ttf", "Press Start 2P",
        "034c77f1f05ec89421e4a63f0e3a4ca1ecf852cc6d2bf611f126f275728e017d"),
    "poster": ("leaguegothic/LeagueGothic%5Bwdth%5D.ttf", "League Gothic",
        "3b0e998c9a0034222394ffecdd383e6948259ad037b95555b139a217629ce1d0"),
    "black": ("pirataone/PirataOne-Regular.ttf", "Pirata One",
        "5347a2e155589ecf667d4b766613c8ee003edde9f83717fd24c09599a4b1ecc0"),
    "stencil": ("sairastencilone/SairaStencilOne-Regular.ttf", "Saira Stencil One",
        "781496fdaf8e04cf6741b31025f6b4ba84f66021b097a8e0d85cbea2180cf223"),
    "brush": ("knewave/Knewave-Regular.ttf", "Knewave",
        "ed3bac761d755b89ab3082c844d4a623d63c7d6eef85d22ba1fb6c680e6a4436"),
    "grand": ("chonburi/Chonburi-Regular.ttf", "Chonburi",
        "aa0dac4df08af10785ba1dc10121492227f8e4288f0a23d11dd1d1f5a7f6ebfa"),
    "script": ("yesteryear/Yesteryear-Regular.ttf", "Yesteryear",
        "17d1b2c57ec648ff9b13d2000bdd9b5c1c326ba14acff4597afe3a730d0a2c94"),
}

LETTERS = (
    [chr(c) for c in range(0x21, 0x7F)]
    + [chr(c) for c in range(0xA1, 0x100) if c != 0xAD]
    + [chr(c) for c in range(0x100, 0x180)]
    + list("ȘșȚțẞ–—‘’“”…•€₹₺₽№™")
)
PAIRED = [c for c in LETTERS if ord(c) < 0x7F]


def number(v):
    return str(int(round(v)))


def path(pen_value, scale):
    """Relative SVG path data. A line of length nothing is left out."""
    out, at, start = [], (0, 0), (0, 0)

    def put(cmd, points):
        nonlocal at
        parts = []
        for x, y in points:
            parts += [x - at[0], y - at[1]]
        # every pair of one command is counted from the point where the command began
        text = cmd + "".join((" " if i and v >= 0 else "") + number(v) for i, v in enumerate(parts))
        at = points[-1]
        out.append(text)

    def p(q):
        return (round(q[0] * scale), round(-q[1] * scale))

    for op, args in pen_value:
        if op == "moveTo":
            put("m", [p(args[0])])
            start = at
        elif op == "lineTo":
            q = p(args[0])
            if q != at:
                put("l", [q])
        elif op == "qCurveTo":
            points = list(args)
            if points[-1] is None:  # a contour without a point on the line: begin in the middle between two
                points = points[:-1]
                first = ((points[-1][0] + points[0][0]) / 2, (points[-1][1] + points[0][1]) / 2)
                put("m", [p(first)])
                start = at
                points.append(first)
            for i in range(len(points) - 1):
                c = points[i]
                e = points[i + 1] if i == len(points) - 2 else ((c[0] + points[i + 1][0]) / 2, (c[1] + points[i + 1][1]) / 2)
                put("q", [p(c), p(e)])
        elif op == "curveTo":
            put("c", [p(a) for a in args])
        elif op in ("closePath", "endPath"):
            out.append("z")
            at = start
    return "".join(out)


def fetch(where):
    with urllib.request.urlopen(BASE + where) as r:
        return r.read()


def write(name):
    where, face, sha = SETS[name]
    data = fetch(where)
    if hashlib.sha256(data).hexdigest() != sha:
        raise SystemExit(f"{name}: another file than the one looked at ({hashlib.sha256(data).hexdigest()})")
    font = TTFont(io.BytesIO(data))
    cmap, glyf, em = font.getBestCmap(), font.getGlyphSet(), font["head"].unitsPerEm
    k = 1000 / em
    hb_font = hb.Font(hb.Face(data))

    def wide(text, kern=True):
        buf = hb.Buffer()
        buf.add_str(text)
        buf.guess_segment_properties()
        hb.shape(hb_font, buf, {"kern": kern, "liga": False, "clig": False, "calt": False, "dlig": False})
        return sum(g.x_advance for g in buf.glyph_positions)

    glyphs, letter_of = {}, {}
    for ch in LETTERS:
        g = cmap.get(ord(ch))
        if not g:
            continue
        pen = DecomposingRecordingPen(glyf)
        glyf[g].draw(pen)
        if not pen.value:
            continue
        glyphs[ch] = [round(glyf[g].width * k), path(pen.value, k)]
        letter_of.setdefault(g, ch)
        # an accented letter that the font itself puts together: only its accent is written down
        parts = font["glyf"][g].components if font["glyf"][g].isComposite() else []
        first = parts[0] if parts else None
        if len(parts) > 1 and first.glyphName in letter_of and not hasattr(first, "transform") and hasattr(first, "x"):
            rest = DecomposingRecordingPen(glyf)
            for c in parts[1:]:
                rest.addComponent(c.glyphName, c.getComponentInfo()[1])
            mark = DecomposingRecordingPen(glyf)
            for op, args in rest.value:
                getattr(mark, op)(*args)
            glyphs[ch] = [glyphs[ch][0], path(mark.value, k), letter_of[first.glyphName], round(first.x * k), round(-first.y * k)]

    kern = {}
    for a in PAIRED:
        if a not in glyphs:
            continue
        for b in PAIRED:
            if b not in glyphs:
                continue
            d = round((wide(a + b) - wide(a + b, False)) * k)
            if abs(d) >= 6:
                kern.setdefault(a, {})[b] = d
    h = font["glyf"][cmap[ord("H")]]
    x = font["glyf"][cmap[ord("x")]]
    names = font["name"]
    record = {
        "name": name,
        "face": face,
        "notice": names.getDebugName(0),
        "licence": "SIL Open Font License 1.1",
        "cap": round(h.yMax * k),
        "low": round(x.yMax * k),
        "space": round(glyf[cmap[32]].width * k),
        "glyphs": glyphs,
        "kern": {a: "".join(f"{b}{d}," for b, d in row.items()) for a, row in kern.items()},
    }
    (HERE / f"{name}.json").write_text(json.dumps(record, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
    pairs = sum(len(v) for v in kern.values())
    print(name, len(glyphs), "letters", pairs, "pairs", (HERE / f"{name}.json").stat().st_size, "bytes", "cap", record["cap"], record["notice"])


if __name__ == "__main__":
    HERE.mkdir(parents=True, exist_ok=True)
    for one in sys.argv[1:] or SETS:
        write(one)
