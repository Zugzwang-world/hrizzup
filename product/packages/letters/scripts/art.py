#!/usr/bin/env python3
"""Makes the three small pictures that titles are finished with. They lie in product/web/components/remix/art.

    pip install numpy pillow
    python3 scripts/art.py

`worn`: a scan of scratched paint (ambientCG PaintedMetal004, CC0) as a grey picture in which every value covers the same
area, darkest where paint goes first. So "a tenth of it is gone" is a question of one number. `glitter` and `spark`: loose
grains, dark and light, to lie over any ink.
"""

import io
import pathlib
import urllib.request
import zipfile

import numpy as np
from PIL import Image

OUT = pathlib.Path(__file__).resolve().parents[3] / "web/components/remix/art"


def soft(a, r):
    n = a.shape[0]
    y, x = np.fft.fftfreq(n)[:, None], np.fft.rfftfreq(n)[None]
    return np.fft.irfft2(np.fft.rfft2(a) * np.exp(-2 * (np.pi * r) ** 2 * (x * x + y * y)), s=a.shape)


def worn():
    ask = urllib.request.Request("https://ambientcg.com/get?file=PaintedMetal004_1K-JPG.zip", headers={"User-Agent": "art-maker/1"})
    with urllib.request.urlopen(ask, timeout=60) as r:
        pack = zipfile.ZipFile(io.BytesIO(r.read()))
    skin = pack.read(next(n for n in pack.namelist() if n.endswith("_Color.jpg")))
    a = np.asarray(Image.open(io.BytesIO(skin)).convert("RGB").resize((768, 768), Image.LANCZOS), dtype=np.float32) / 255
    gone = 1 - (a.max(2) - a.min(2)) / (a.max(2) + 1e-3)
    field = gone + 0.8 * soft(gone, 2) + 0.9 * soft(gone, 8) + 0.9 * soft(gone, 26)
    order = field.ravel().argsort().argsort().reshape(field.shape) / field.size
    im = Image.fromarray(((1 - order) * 255).astype("uint8")).resize((448, 448), Image.LANCZOS)
    im.save(OUT / "worn.webp", "WEBP", quality=12, method=6)


def grains():
    side, cell = 256, 4
    many = side // cell
    chance = np.random.default_rng(4)
    y, x = np.mgrid[0:side, 0:side]
    cx, cy = x // cell, ((y + (x // cell % 2) * cell // 2) // cell) % many
    light = 0.42 + chance.random((many, many))[cy, cx] * 0.72
    im = np.zeros((side, side, 4), "uint8")
    im[..., :3] = np.where(light < 0.86, 0, 255)[..., None]
    im[..., 3] = np.clip(np.where(light < 0.86, 1 - light, (light - 0.86) * 1.5) * 255, 0, 255)
    Image.fromarray(im).save(OUT / "glitter.webp", lossless=True, method=6)
    few = chance.random((many, many))[cy, cx]
    im[..., :3] = 255
    im[..., 3] = np.where(few > 0.93, 140 + 115 * (few - 0.93) / 0.07, 0)
    Image.fromarray(im).save(OUT / "spark.webp", lossless=True, method=6)


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    worn()
    grains()
    for one in sorted(OUT.glob("*.webp")):
        print(one.name, one.stat().st_size)
