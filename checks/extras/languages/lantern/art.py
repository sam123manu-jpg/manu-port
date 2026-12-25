"""python3 -I art.py <happy folder>   the paper lantern with its light inside (img/welcome/lantern.webp) and its picture in Find (img/worlds/fnd-r-lang.webp).
   ../draft/lan.webp is the Blender render (../draft/lantern.py)."""
import sys, pathlib
from PIL import Image, ImageFilter, ImageChops, ImageDraw
import numpy as np
W = pathlib.Path(sys.argv[1]); H = pathlib.Path(__file__).resolve().parent
im = Image.open(H.parent / 'draft/lan.webp').convert('RGBA'); w, h = im.size
a = np.asarray(im).astype('float32') / 255; y, x = np.mgrid[0:h, 0:w].astype('float32')
d = np.hypot((x / w - .5) / .62, (y / h - .82) / .56); g = np.interp(d, [0, .48, 1], [.95, .42, 0]) * np.clip((.915 - y / h) / .02, 0, 1)
c = np.stack([np.interp(d, [0, .48, 1], v) for v in ((1, 1, 1), (.973, .886, .784), (.804, .588, .43))], -1) * g[..., None]
a[..., :3] = 1 - (1 - a[..., :3]) * (1 - c)                       # light from the candle, brightest low in the paper
lan = Image.fromarray((a.clip(0, 1) * 255).astype('uint8'), 'RGBA'); (W / 'img/welcome').mkdir(exist_ok=True); lan.save(W / 'img/welcome/lantern.webp', quality=86, alpha_quality=90, method=6)
# Find: the same wall and shelf as the other small pictures, at night
bg = Image.open(W / 'img/worlds/fnd-r-me.webp').convert('RGB'); n = np.asarray(bg).astype('float32'); L, R, T, B = 200, 640, 110, 488
wall = n.copy(); u = np.linspace(0, 1, R - L)[None, :, None]; wall[T:B, L:R] = wall[T:B, L - 8:L].mean(1, keepdims=True) * (1 - u) + wall[T:B, R:R + 8].mean(1, keepdims=True) * u
m = Image.new('L', bg.size, 0); ImageDraw.Draw(m).rectangle((L + 14, T + 14, R - 14, B - 4), fill=255); m = m.filter(ImageFilter.GaussianBlur(9)); k = np.asarray(m)[..., None] / 255.; n = n * (1 - k) + np.asarray(Image.fromarray(wall.clip(0, 255).astype('uint8')).filter(ImageFilter.GaussianBlur(5))) * k
l = n.mean(-1, keepdims=True) / 255; blue = l * np.array([62, 92, 190]); yy, xx = np.mgrid[0:760, 0:760]; s = ((yy > 503) & (yy < 620))[..., None] * 1.   # the wall turns blue, the shelf stays wood
o = blue * (1 - s) + n * np.array([.62, .6, .74]) * s
gl = np.clip(1 - np.hypot(xx - 380, (yy - 330) * 1.05) / 400, 0, 1)[..., None] ** 1.7; o = 255 - (255 - o) * (1 - gl * np.array([1, .68, .32]) * .8)
out = Image.fromarray(o.clip(0, 255).astype('uint8')); q = lan.resize((330, 326), Image.LANCZOS); ImageDraw.Draw(out).line((380, 0, 380, 180), fill=(52, 38, 40), width=4); out.paste(q, (215, 170), q)
out.save(W / 'img/worlds/fnd-r-lang.webp', quality=80, method=6)
