#!/usr/bin/env python3
"""Makes the grounds a page can lie on (paper, cloth, wood, walls) out of real photographs and scans.

    pip install numpy pillow
    python3 scripts/grounds.py [name ...]

Each comes from Poly Haven or ambientCG, both CC0 (no notice needed; the sources stand below all the same). What is kept
is only the relief: even light, no colour, the middle exactly half grey. The page lays it over its own colour with
`background-blend-mode: hard-light`, so any colour, light or dark, looks like that paper, and the average stays the
colour that the words were checked against. All of them repeat without a seam.
"""

import io
import pathlib
import sys
import urllib.request
import zipfile

import numpy as np
from PIL import Image

OUT = pathlib.Path(__file__).resolve().parents[3] / "web/components/remix/grounds"

# name: (whose, which, light: how much of the relief, colour: how much of the drawing, contrast)
GROUNDS = {
    "fine": ("ambientcg", "Paper001", 0.6, 0.6, 0.035),
    "speckled": ("ambientcg", "Paper002", 0.4, 1, 0.05),
    "laid": ("ambientcg", "Paper004", 0.6, 1, 0.045),
    "creased": ("ambientcg", "Paper005", 0.7, 0.5, 0.05),
    "crumpled": ("ambientcg", "Paper003", 0.7, 0.5, 0.058),
    "card": ("ambientcg", "Cardboard004", 0.5, 1, 0.05),
    "linen": ("polyhaven", "rough_linen", 0.5, 1, 0.05),
    "sack": ("polyhaven", "hessian_230", 0.5, 1, 0.075),
    "gingham": ("polyhaven", "gingham_check", 0.1, 1, 0.07),
    "damask": ("polyhaven", "floral_jacquard", 0.2, 1, 0.06),
    "tweed": ("polyhaven", "wool_boucle", 0.3, 1, 0.075),
    "leather": ("polyhaven", "fabric_leather_02", 0.7, 0.7, 0.055),
    "boards": ("polyhaven", "brown_planks_05", 0.5, 1, 0.07),
    "oak": ("polyhaven", "oak_veneer_01", 0.3, 1, 0.07),
    "shed": ("polyhaven", "distressed_painted_planks", 0.5, 1, 0.08),
    "plaster": ("polyhaven", "painted_plaster_wall", 0.6, 0.8, 0.05),
    "brick": ("polyhaven", "painted_brick", 0.7, 0.8, 0.09),
    "cracked": ("polyhaven", "peeling_painted_wall", 0.6, 0.8, 0.075),
    "concrete": ("polyhaven", "concrete_wall_008", 0.5, 1, 0.055),
}
SIZE = 512
WEIGHT = 20_000


def get(url):
    ask = urllib.request.Request(url, headers={"User-Agent": "ground-maker/1"})
    with urllib.request.urlopen(ask, timeout=60) as r:
        return r.read()


def maps(whose, which):
    if whose == "polyhaven":
        base = f"https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/{which}/{which}"
        return get(f"{base}_diff_1k.jpg"), get(f"{base}_nor_gl_1k.jpg")
    pack = zipfile.ZipFile(io.BytesIO(get(f"https://ambientcg.com/get?file={which}_1K-JPG.zip")))
    find = lambda end: pack.read(next(n for n in pack.namelist() if n.endswith(end)))
    return find("_Color.jpg"), find("_NormalGL.jpg")


def pixels(data):
    im = Image.open(io.BytesIO(data)).convert("RGB").resize((1024, 1024), Image.LANCZOS)
    return np.asarray(im, dtype=np.float32) / 255


def soft(a, r):
    """A blur that goes round the edge, so the seam stays invisible."""
    n = a.shape[0]
    y, x = np.fft.fftfreq(n)[:, None], np.fft.rfftfreq(n)[None]
    return np.fft.irfft2(np.fft.rfft2(a) * np.exp(-2 * (np.pi * r) ** 2 * (x * x + y * y)), s=a.shape)


def make(name):
    whose, which, light, colour, contrast = GROUNDS[name]
    skin, bumps = maps(whose, which)
    grey = pixels(skin) @ np.array([0.299, 0.587, 0.114], dtype=np.float32)
    n = pixels(bumps) * 2 - 1
    v = (grey / (soft(grey, 60) + 1e-3) - 1) * colour + light * (n[..., 1] * 0.8 - n[..., 0] * 0.6)
    v -= v.mean()
    v = np.clip(v / v.std() * contrast, -3.2 * contrast, 3.2 * contrast)
    im = Image.fromarray(((0.5 + v) * 255 + 0.5).astype("uint8")).resize((SIZE, SIZE), Image.LANCZOS)
    for quality in range(80, 9, -5):
        box = io.BytesIO()
        im.convert("RGB").save(box, "WEBP", quality=quality, method=6)
        if box.tell() <= WEIGHT:
            break
    (OUT / f"{name}.webp").write_bytes(box.getvalue())
    print(f"{name}: {whose} {which}, {box.tell()} bytes at quality {quality}")


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    for one in sys.argv[1:] or GROUNDS:
        make(one)
