"""
Procesa las ilustraciones originales de Yum. (sin redibujar nada):
  - recorta el espacio transparente sobrante
  - lleva el azul de cada archivo al azul oficial de la marca y el crema al crema oficial
    (remapeo duotono: se conserva el grano de serigrafía y el canal alfa)
  - exporta a WebP/PNG optimizados en src/assets/art

Uso: python3 tools/process-assets.py <carpeta con los originales>
"""
import sys, pathlib
import numpy as np
from PIL import Image

SRC = pathlib.Path(sys.argv[1])
OUT = pathlib.Path(__file__).resolve().parent.parent / "src/assets/art"
OUT.mkdir(parents=True, exist_ok=True)

BRAND_BLUE = np.array([3, 66, 234], float)    # #0342EA  (azul medido en las ilustraciones)
BRAND_CREAM = np.array([250, 247, 239], float)  # #FAF7EF

# archivo original -> (nombre final, altura/anchura máxima en px)
FILES = {
    "891cfde7": ("botanicals", 1700),
    "dc71b2e7": ("logo", 1200),
    "cc8e7bcc": ("bag", 900),
    "c8b03050": ("cheese", 700),
    "a6a6028b": ("garlic", 700),
    "78960e04": ("tomato", 800),
    "c0bc9b5d": ("skillet", 1100),
    "87ae53a7": ("whisk", 1100),
    "c46fd547": ("cocktail", 1100),
    "784a426f": ("fish", 1100),
    "ec3c94a5": ("artichoke", 1100),
    "7629694a": ("knife", 1100),
}

INVERT = {"fridge", "tomato", "garlic", "cheese", "bag", "skillet", "artichoke"}

def find(prefix):
    return next(SRC.glob(prefix + "*"))

def endpoints(rgb, a):
    """azul y crema originales del archivo (medianas de los extremos)."""
    m = a > 200
    px = rgb[m]
    lum = px @ np.array([.299, .587, .114])
    dark = px[lum < np.percentile(lum, 35)]
    light = px[lum > np.percentile(lum, 97)]
    blue = np.median(dark, axis=0)
    cream = np.median(light, axis=0) if len(light) else np.array([250, 247, 239.])
    return blue, cream

def remap(rgb, blue, cream, new_blue=BRAND_BLUE, new_cream=BRAND_CREAM):
    d = cream - blue
    t = ((rgb - blue) @ d) / (d @ d)
    t = np.clip(t, 0, 1)[..., None]
    return new_blue + (new_cream - new_blue) * t

def save(img, name, maxdim, fmt="webp"):
    w, h = img.size
    s = min(1, maxdim / max(w, h))
    if s < 1:
        img = img.resize((round(w * s), round(h * s)), Image.LANCZOS)
    path = OUT / f"{name}.{fmt}"
    if fmt == "webp":
        img.save(path, "WEBP", quality=90, method=6)
    else:
        img.save(path, optimize=True)
    print(f"{path.name:22s} {img.size}  {path.stat().st_size//1024} KB")
    return img

# Ilustraciones entregadas después, guardadas en design-source/
SOURCES = pathlib.Path(__file__).resolve().parent.parent / "design-source"
EXTRA = {"fridge-open.webp": ("fridge", 1400)}

import os
jobs = ([] if os.environ.get("ONLY_EXTRA") else [(find(k), n, m) for k, (n, m) in FILES.items()]) + [(SOURCES / f, n, m) for f, (n, m) in EXTRA.items()]

for path, name, maxdim in jobs:
    im = Image.open(path).convert("RGBA")
    arr = np.array(im).astype(float)
    rgb, a = arr[..., :3], arr[..., 3]
    # recorte por alfa visible
    bb = Image.fromarray(a.astype("uint8")).point(lambda v: 255 if v > 10 else 0).getbbox()
    pad = 6
    bb = (max(bb[0]-pad,0), max(bb[1]-pad,0), min(bb[2]+pad, im.width), min(bb[3]+pad, im.height))
    rgb, a = rgb[bb[1]:bb[3], bb[0]:bb[2]], a[bb[1]:bb[3], bb[0]:bb[2]]
    if name == "logo":
        # logotipo plano: dos variantes de color, mismo alfa
        for variant, col in (("logo-blue", BRAND_BLUE), ("logo-cream", BRAND_CREAM)):
            out = np.dstack([np.tile(col, (*a.shape, 1)), a]).astype("uint8")
            save(Image.fromarray(out, "RGBA"), variant, maxdim, "png")
        continue
    blue, cream = endpoints(rgb, a)
    out = np.dstack([remap(rgb, blue, cream), a]).clip(0, 255).astype("uint8")
    save(Image.fromarray(out, "RGBA"), name, maxdim)
    if name in INVERT:
        # versión en negativo (crema con detalle azul) para fondos azules
        inv = np.dstack([remap(rgb, blue, cream, BRAND_CREAM, BRAND_BLUE), a]).clip(0, 255).astype("uint8")
        save(Image.fromarray(inv, "RGBA"), name + "-inv", maxdim)

# Ilustración aprobada de la mesa: se recorta bajo el rotulado "yum." del póster
# (el logotipo oficial se coloca aparte) y se lleva al azul de marca.
p = Image.open(find("9417670b")).convert("RGB")
arr = np.array(p).astype(float)[570:]
blue = np.median(arr[:40, :40].reshape(-1, 3), axis=0)
cream = np.array([252, 243, 234.])
out = remap(arr, blue, cream).clip(0, 255).astype("uint8")
save(Image.fromarray(out), "dinner", 1122)

# Iconos de la app: logotipo oficial en crema sobre azul
logo = Image.open(OUT / "logo-cream.png")
for size, name in ((180, "apple-touch-icon"), (192, "icon-192"), (512, "icon-512")):
    cv = Image.new("RGB", (size, size), tuple(int(v) for v in BRAND_BLUE))
    w = int(size * .66); h = round(w * logo.height / logo.width)
    lg = logo.resize((w, h), Image.LANCZOS)
    cv.paste(lg, ((size - w) // 2, (size - h) // 2), lg)
    pub = OUT.parent.parent.parent / "public"
    pub.mkdir(exist_ok=True)
    cv.save(pub / f"{name}.png", optimize=True)
