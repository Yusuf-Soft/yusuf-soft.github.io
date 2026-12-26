"""Client logos in our one ink. Reads the originals from a folder (one file per client id), writes src/logos/<id>.webp.
A logo of one colour becomes solid ink; a logo of several keeps its light and dark parts as shades of the same ink.
Run: python src/logos.py <folder of originals>"""
import glob, os, site, sys
sys.path.append(site.getusersitepackages())
import numpy as np
from PIL import Image
SRC, OUT = sys.argv[1], os.path.join(os.path.dirname(os.path.abspath(__file__)), "logos")
CROP = {"sakkary1958": (.42, 0, 1, 1), "twoemms": (0, 0, 1, .55)}   # the English half of a logo written in two languages
LIGHT = {"cxperts"}                                                  # light letters on a solid dark plate
INK = (20, 18, 18); AREA = 30000; BOX = (400, 168)
box = lambda g: g.crop(g.point(lambda v: 255 if v > 24 else 0).getbbox())
for f in sorted(glob.glob(os.path.join(SRC, "*.*"))):
    k = os.path.splitext(os.path.basename(f))[0]
    im = Image.open(f).convert("RGBA")
    if max(im.size) > 2400: im.thumbnail((2400, 2400), Image.LANCZOS)
    a = np.asarray(im).astype(float); lum = a[..., :3] @ [.299, .587, .114]; al = a[..., 3] / 255
    if k in LIGHT: al = np.clip((lum - 70) / 150, 0, 1); lum = np.zeros_like(lum)
    elif al.min() > .98: al = np.clip((245 - lum) / 90, 0, 1)
    on = al > .6; lo, hi = np.percentile(lum[on], [4, 96])
    if hi - lo > 45: al = al * (1 - .58 * np.clip((lum - lo) / (hi - lo), 0, 1))
    al = np.where(al < .14, 0, al)
    g = box(Image.fromarray((al * 255).astype(np.uint8)))
    if k in CROP: x, y, X, Y = CROP[k]; w, h = g.size; g = box(g.crop((int(x * w), int(y * h), int(X * w), int(Y * h))))
    s = min((AREA / (g.width * g.height)) ** .5, BOX[0] / g.width, BOX[1] / g.height); g = g.resize((round(g.width * s), round(g.height * s)), Image.LANCZOS)
    o = Image.new("RGBA", g.size, INK + (0,)); o.putalpha(g); o.save(os.path.join(OUT, k + ".webp"), quality=88, method=6, exact=True)
