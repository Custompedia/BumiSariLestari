"""
One look for every photo of the site: calm plastics, deep greens, slightly warm light, and light that falls on the
subject while the edges sink. Two recipes: WORK (people, packing house) and FRESH (fields and produce, which keep
their real colour). Works on this computer only; nothing is uploaded.

The untouched photos live in docs/foto-asli/ (not in git), in the same folders as public/img. This reads them from
there and writes public/img, so a photo is never edited twice. New photo: put it in docs/foto-asli/<folder>/, add a
line to PHOTOS, then

    python scripts/photo-look.py [folder/name ...]
    npm run images

Needs Python with numpy and Pillow.
"""
import shutil
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
ORIGINALS, SITE = ROOT / "docs/foto-asli", ROOT / "public/img"

WORK = dict(balance=0.8, middle=0.55, lift=0.85, curve=0.085, chroma=0.95, green=0.86, lean=0.7, blue=0.32, pink=0.55, edge=0.40)
FRESH = dict(balance=0, middle=0.50, lift=1.0, curve=0.07, chroma=1.0, green=0.98, lean=0.45, blue=0.40, pink=1.0, edge=0.30)

# photo: (recipe, where the light falls, changes). `crop` = left, top, right, bottom in parts of the original;
# `source` = made from another original; `width` = enlarged to this width, for a photo shown across the screen.
PHOTOS = {
    "home/hero": (FRESH, (0.5, 0.6), dict(edge=0.2)),
    "home/farmers": (FRESH, (0.65, 0.5), {}),
    "home/field": (FRESH, (0.5, 0.55), {}),
    "home/avocado-basket": (FRESH, (0.5, 0.5), {}),
    "home/crates": (WORK, (0.55, 0.65), dict(balance=0)),
    "home/crates-purple": (FRESH, (0.5, 0.55), dict(pink=0.7)),
    "home/melon-packing": (WORK, (0.45, 0.5), {}),
    "home/melon-sorting": (WORK, (0.6, 0.5), {}),
    "home/weighing-wide": (WORK, (0.52, 0.5), dict(green=0.55)),
    "home/weighing-hands": (WORK, (0.5, 0.65), dict(source="home/weighing-wide", crop=(0.33, 0.4, 0.74, 1), width=1080, green=0.55)),
    "home/packing-hall": (WORK, (0.5, 0.62), dict(width=1920)),
    "home/potato-sorting": (WORK, (0.6, 0.5), dict(width=1920)),
    "home/beans-packing": (WORK, (0.5, 0.65), {}),
    "home/container-loading": (WORK, (0.55, 0.45), dict(width=1920)),
    "home/loading": (WORK, (0.5, 0.5), {}),
    "home/cold-storage": (WORK, (0.5, 0.55), {}),
    "home/cartons": (WORK, (0.6, 0.5), dict(balance=0.3)),
    "home/pallet": (WORK, (0.5, 0.4), {}),
    "home/warehouse": (WORK, (0.4, 0.45), dict(edge=0.25, pink=0.9, blue=0.6, green=1)),
    "about/watermelon-wall": (FRESH, (0.5, 0.5), {}),
    "about/watermelon-harvest": (FRESH, (0.5, 0.5), {}),
    "about/salak-heap": (FRESH, (0.5, 0.5), {}),
    "about/pineapple-rows": (FRESH, (0.5, 0.5), {}),
    "about/papaya": (FRESH, (0.5, 0.5), {}),
    "about/packs-in-carton": (WORK, (0.5, 0.55), dict(pink=0.8)),
    "about/baby-potato-packs": (WORK, (0.5, 0.5), dict(green=0.7)),
    "categories/granola-potato": (FRESH, (0.5, 0.5), {}),
    "categories/purple-sweet-potato": (FRESH, (0.5, 0.45), {}),
    "categories/sweet-potato-crates": (WORK, (0.55, 0.65), dict(balance=0)),
    **{f"harvest/{n}": (FRESH, (0.5, 0.5), {}) for n in ("rock-melon", "salak", "purple-sweet-potato")},
    **{
        f"products/{n}": (FRESH, (0.5, 0.5), dict(edge=0.2))
        for n in ("avocado", "baby-potato", "granola-potato", "honey-sweet-potato", "kabocha", "papaya-california", "papaya-rows", "pineapple", "rock-melon", "salak", "watermelon")
    },
}

# OKLab: lightness and colour apart, so one can change without the other
TO_LMS = np.array([[0.4122214708, 0.5363325363, 0.0514459929], [0.2119034982, 0.6806995451, 0.1073969566], [0.0883024619, 0.2817188376, 0.6299787005]], np.float32)
TO_LAB = np.array([[0.2104542553, 0.793617785, -0.0040720468], [1.9779984951, -2.428592205, 0.4505937099], [0.0259040371, 0.7827717662, -0.808675766]], np.float32)
FROM_LMS, FROM_LAB = np.linalg.inv(TO_LMS).astype(np.float32), np.linalg.inv(TO_LAB).astype(np.float32)


def to_lab(rgb):
    linear = np.where(rgb <= 0.04045, rgb / 12.92, ((rgb + 0.055) / 1.055) ** 2.4)
    return np.cbrt(linear @ TO_LMS.T) @ TO_LAB.T


def to_rgb(lab):
    linear = np.clip(((lab @ FROM_LAB.T) ** 3) @ FROM_LMS.T, 0, 1)
    return np.where(linear <= 0.0031308, linear * 12.92, 1.055 * linear ** (1 / 2.4) - 0.055)


def around(hue, centre, width):
    """1 at this hue, falling to 0 at `width` degrees from it."""
    return np.clip(1 - np.abs((hue - centre + 180) % 360 - 180) / width, 0, 1) ** 0.8


def look(image, light, balance, middle, lift, curve, chroma, green, lean, blue, pink, edge):
    lab = to_lab(np.asarray(image.convert("RGB"), np.float32) / 255)
    l, a, b = lab[..., 0], lab[..., 1], lab[..., 2]

    # what should be grey becomes grey
    grey = (np.hypot(a, b) < 0.05) & (l > 0.3) & (l < 0.95)
    if balance and grey.mean() > 0.04:
        a, b = a - balance * np.median(a[grey]), b - balance * np.median(b[grey])

    # the same black, white and middle for all, then a soft film curve
    low, high = np.percentile(l, [0.5, 99.5])
    low, high = min(low, 0.22), max(high, 0.86)
    l = np.clip((l - low) / (high - low), 0, 1)
    l = l ** np.clip(np.log(middle) / np.log(np.clip(np.median(l), 0.05, 0.95)), lift, 1.3)
    l = 0.135 + 0.83 * (l + curve * np.sin(2 * np.pi * (l - 0.5)))

    # blue and pink plastic step back, greens lean to the green of the logo
    c, hue = np.hypot(a, b), np.degrees(np.arctan2(b, a)) % 360
    blues, pinks, greens = around(hue, 245, 70), around(hue, 12, 40), around(hue, 135, 45)
    l = l - 0.07 * blues * np.clip(c / 0.12, 0, 1) - 0.16 * pinks * np.clip(c / 0.18, 0, 1) * (1 - pink) - 0.035 * greens * np.clip(c / 0.12, 0, 1)
    c = c * chroma * (1 - (1 - blue) * blues) * (1 - (1 - pink) * pinks) * (1 - (1 - green) * greens)
    c = np.where(c > 0.13, 0.13 + (c - 0.13) * 0.55, c)
    hue = np.radians(hue + greens * np.clip(140 - hue, -10, 14) * lean)
    a, b = c * np.cos(hue), c * np.sin(hue)

    # shadows towards the forest green, lights towards the paper
    shadow, bright = np.clip(1 - l / 0.55, 0, 1), np.clip((l - 0.55) / 0.4, 0, 1)
    a, b = a - 0.009 * shadow, b + 0.005 * shadow + 0.006 + 0.012 * bright

    # the light falls on the subject
    h, w = l.shape
    y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    away = np.clip((np.hypot(x / w - light[0], y / h - light[1]) / 0.66 - 0.35) / 1.1, 0, 1)
    away = away * away * (3 - 2 * away)
    lab = np.dstack([np.clip(l * (1 - edge * away), 0, 1), a * (1 - 0.25 * away), b * (1 - 0.25 * away)]).astype(np.float32)
    return Image.fromarray((np.clip(to_rgb(lab), 0, 1) * 255 + 0.5).astype(np.uint8))


def original(name):
    """The untouched photo; the first time it is taken from the site."""
    kept = ORIGINALS / f"{name}.jpg"
    if not kept.exists():
        kept.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(SITE / f"{name}.jpg", kept)
    return Image.open(kept)


def edit(name):
    recipe, light, changes = PHOTOS[name]
    settings = {**recipe, **changes}
    image, crop, width = original(settings.pop("source", name)), settings.pop("crop", None), settings.pop("width", None)
    if crop:
        image = image.crop([round(part * side) for part, side in zip(crop, image.size * 2)])
    image = look(image, light, **settings)
    if width and width > image.width:
        # enlarged with a fine grain: the eye reads grain as detail, and a soft photo as out of focus
        image = image.resize((width, round(image.height * width / image.width)), Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.8, 70, 2))
        grain = np.random.default_rng(7).normal(0, 3.2, (image.height, image.width, 1))
        image = Image.fromarray(np.clip(np.asarray(image, np.float32) + grain, 0, 255).astype(np.uint8))
    else:
        image = image.filter(ImageFilter.UnsharpMask(1.1, 40, 2))
    image.save(SITE / f"{name}.jpg", quality=92, optimize=True, progressive=True)
    return f"{name} {image.width}x{image.height}"


if __name__ == "__main__":
    names = sys.argv[1:] or list(PHOTOS)
    # originals first, one by one: two photos may share one
    for name in names:
        original(PHOTOS[name][2].get("source", name))
    with ThreadPoolExecutor(3) as pool:
        for line in pool.map(edit, names):
            print(line)
