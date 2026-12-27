"""Cuts the drawn cat into the pieces of a puppet (body with head, near front leg, near back leg, tail) and packs them with her other drawings on one sheet.
Run: python src/catparts.py   Output: src/scene/cat-parts.webp and src/scene/cat-parts.json   (every piece: x, y, w, h on the sheet, and ox, oy, k: where it sits in its drawing and how much it was reduced)"""
import json, os, numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as nd
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); RAW = os.path.join(ROOT, "brand", "scenery", "raw", "cat"); OUT = os.path.join(ROOT, "src", "scene")
def key(f):  # the paper outside her becomes clear, the white strokes of her fur stay; every colour is black, grey or the one yellow
    a = np.asarray(Image.open(f).convert("RGB")).astype(float); lum = a.max(2); lab, _ = nd.label(lum > 150); rim = np.unique(np.r_[lab[0], lab[-1], lab[:, 0], lab[:, -1]]); out = np.isin(lab, rim[rim > 0]); near = nd.binary_dilation(out, iterations=2)
    al = np.where(near, np.clip((235 - lum) / 175, 0, 1), 1.); y = np.minimum(a[..., 0], a[..., 1]) - a[..., 2] > 50; g = np.where(near, 18, np.clip(a.mean(2), 18, 245)); rgb = np.dstack([g, g * .985, g * .96]); rgb[y] = np.array([253, 190, 20]) * (np.maximum(a[..., 0], a[..., 1])[y][:, None] / 255); return np.dstack([rgb, al * 255]).astype("uint8")
def poly(shape, pts, soft=0):
    m = Image.new("L", (shape[1], shape[0]), 0); ImageDraw.Draw(m).polygon([tuple(p) for p in pts], fill=255); return np.asarray(m.filter(ImageFilter.GaussianBlur(soft)) if soft else m).astype(float) / 255
S = key(os.path.join(RAW, "stand-7.png")); H, W = S.shape[:2]; yy = np.arange(H)[:, None]
FRONT = [(226, 290), (300, 290), (302, 415), (300, 434), (288, 470), (266, 530), (252, 562), (242, 600), (226, 608), (178, 608), (170, 590), (176, 573), (203, 571), (209, 556), (215, 500), (223, 440), (226, 420), (214, 380), (216, 330)]
BACK = [(486, 320), (600, 320), (606, 380), (596, 440), (604, 476), (616, 495), (614, 530), (603, 580), (594, 603), (535, 604), (526, 592), (529, 574), (550, 564), (562, 530), (560, 514), (541, 491), (512, 472), (491, 432), (477, 400), (478, 350)]
TAIL = [(572, 297), (608, 279), (640, 249), (662, 207), (668, 165), (659, 122), (637, 88), (608, 66), (582, 70), (562, 86)]  # the middle of her tail, from the root to the tip
BODY = [(0, 0), (560, 0), (566, 262), (600, 296), (640, 330), (640, 390), (600, 408), (560, 424), (510, 424), (482, 415), (440, 420), (302, 432), (262, 436), (226, 424), (196, 398), (0, 398)]
def cut(pts, fade=None, soft=1.2):
    a = S.copy(); m = poly((H, W), pts, soft); m *= 1 if fade is None else np.clip((yy - fade[0]) / (fade[1] - fade[0]), 0, 1); a[..., 3] = (a[..., 3] * m).astype("uint8"); return a
parts = {"body": cut(BODY), "front": cut(FRONT, (296, 350)), "back": cut(BACK, (326, 385))}
def straight(pts, half=34):  # the tail is pulled straight, so the page can bend it any way it likes
    from scipy.interpolate import splprep, splev
    q = np.array(pts, float); tck, _ = splprep(q.T, s=0); u = np.linspace(0, 1, 800); c = np.array(splev(u, tck)); L = np.r_[0, np.cumsum(np.hypot(*np.diff(c)))]; n = int(L[-1]); v = np.interp(np.arange(n), L, u); x, y = splev(v, tck); dx, dy = splev(v, tck, der=1); m = np.hypot(dx, dy); dx, dy = dx / m, dy / m; o = np.arange(-half, half + 1)[:, None]
    a = S.astype(float); a[..., :3] *= a[..., 3:] / 255; t = np.dstack([nd.map_coordinates(a[..., i], [y + dx * o, x - dy * o], order=1) for i in range(4)]); al = np.maximum(t[..., 3:], 1e-3); t[..., :3] = np.where(t[..., 3:] > 1, t[..., :3] * 255 / al, 18); N = n - 14; X = np.arange(n)[None]; round_ = np.minimum(np.clip(24.5 - np.hypot(np.maximum(0, X - (N - 24)), o), 0, 1), np.clip(20 - np.hypot(np.maximum(0, 20 - X), o), 0, 1) + (X > 20)); t[..., 3] *= round_; t = t[:, :N]; print("tail", n, "px"); return np.clip(t, 0, 255).astype("uint8")
parts["tail"] = straight(TAIL)
for n in ("loaf", "wash"):
    f = os.path.join(RAW, n + "-7.png")
    if os.path.exists(f): parts[n] = key(f)
    if n == "wash" and n in parts:  # the drawing came with foam on her paw: the paw is made dry
        a = parts[n]; m = poly((H, W), [(104, 250), (118, 236), (166, 226), (176, 250), (178, 285), (150, 316), (136, 308), (104, 292)]) > 0; a[m & (a[..., :3].max(2) > 60) & (a[..., 3] > 200)] = (18, 18, 17, 255); a[poly((H, W), [(90, 294), (104, 294), (137, 311), (151, 320), (146, 352), (90, 352)]) > 0, 3] = 0
        d_ = Image.fromarray(a); g = ImageDraw.Draw(d_); [g.line(q, fill=(214, 210, 204, 255), width=2) for q in ([(112, 262), (108, 280)], [(124, 266), (121, 288)], [(137, 268), (136, 292)])]; a = np.asarray(d_).copy(); b = a[226:300, 150:222]; b[(b[..., :3].min(2) > 170) & nd.binary_opening(b[..., :3].min(2) > 170, iterations=2), 3] = 0; b = a[380:596, 180:430]; w_ = b[..., :3].min(2) > 170; b[nd.binary_dilation(nd.binary_opening(w_, iterations=4), iterations=3) & w_, 3] = 0; parts[n] = a
K = .54; tiles = []
for n, a in parts.items():
    lab, _ = nd.label(a[..., 3] > 40); big = np.argmax(np.bincount(lab.ravel())[1:]) + 1 if n not in ("body", "front", "back", "tail") else 0
    if big: a[..., 3] = np.where(nd.binary_dilation(lab == big, iterations=9), a[..., 3], 0)
    ys, xs = np.where(a[..., 3] > 8); x0, y0, x1, y1 = xs.min() - 3, ys.min() - 3, xs.max() + 4, ys.max() + 4; p = np.zeros((y1 - y0, x1 - x0, 4), "uint8"); X0, Y0 = max(0, x0), max(0, y0); s = a[Y0:min(H, y1), X0:min(W, x1)]; p[Y0 - y0:Y0 - y0 + s.shape[0], X0 - x0:X0 - x0 + s.shape[1]] = s
    im = Image.fromarray(p); im = im.resize((round(im.width * K), round(im.height * K)), Image.LANCZOS); tiles.append((n, im, int(x0), int(y0)))
x = y = row = 0; sheet = Image.new("RGBA", (1024, 1400)); info = {}
for n, im, ox, oy in sorted(tiles, key=lambda t: -t[1].height):
    if x + im.width + 4 > 1024: x, y, row = 0, y + row + 4, 0
    sheet.paste(im, (x, y)); info[n] = dict(x=x, y=y, w=im.width, h=im.height, ox=ox, oy=oy); x += im.width + 4; row = max(row, im.height)
sheet = sheet.crop((0, 0, 1024, y + row)); sheet.save(os.path.join(OUT, "cat-parts.webp"), quality=80, method=6); info = {"k": K, "w": 1024, "h": sheet.height, "parts": info}; json.dump(info, open(os.path.join(OUT, "cat-parts.json"), "w"), separators=(",", ":"))
print(json.dumps(info), os.path.getsize(os.path.join(OUT, "cat-parts.webp")) // 1024, "KB"); bg = Image.new("RGBA", sheet.size, (237, 200, 200, 255)); bg.alpha_composite(sheet); bg.convert("RGB").save(os.path.join(os.environ["TEMP"], "parts.png"))
