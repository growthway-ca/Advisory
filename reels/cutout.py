"""Turn a photo shot on a flat chroma-green background into a transparent PNG cutout, trimmed to the object.

    python3 reels/cutout.py in.png out.png

The key colour is sampled from the image border rather than assumed, because generated "pure green" backgrounds
drift. Edges get a soft alpha ramp and green spill is pulled out of the object's rim.
"""
import sys
import numpy as np
from PIL import Image

src, dst = sys.argv[1], sys.argv[2]
im = np.asarray(Image.open(src).convert('RGB')).astype(np.float32)
h, w, _ = im.shape
border = np.concatenate([im[:8].reshape(-1, 3), im[-8:].reshape(-1, 3), im[:, :8].reshape(-1, 3), im[:, -8:].reshape(-1, 3)])
key = np.median(border, axis=0)
# Refuse images whose backdrop isn't a flat green: the caller regenerates rather than shipping a bad cutout.
if key[1] - max(key[0], key[2]) < 60 or border.std(axis=0).max() > 28:
    sys.exit(f'backdrop is not flat green (key {key.round()}, spread {border.std(axis=0).round()})')
r, g, b = im[..., 0], im[..., 1], im[..., 2]
dist = np.sqrt(((im - key) ** 2).sum(-1))
# Green dominance catches the shadowed parts of the backdrop that drift from the sampled key.
dom = g - np.maximum(r, b)
kdom = key[1] - max(key[0], key[2])
a1 = np.clip((dist - 60) / 90, 0, 1)
a2 = np.clip(1 - (dom - kdom * 0.25) / (kdom * 0.45 + 1e-6), 0, 1)
alpha = np.minimum(a1 + (dom < kdom * 0.2), 1) * a2 if kdom > 30 else a1
alpha = np.clip(alpha, 0, 1)
# Despill: where green leads, bring it down to the stronger of red and blue.
spill = np.maximum(r, b)
g2 = np.where(g > spill, spill + (g - spill) * 0.15, g)
out = np.dstack([r, g2, b, alpha * 255]).clip(0, 255).astype(np.uint8)
img = Image.fromarray(out, 'RGBA')
bbox = img.getchannel('A').point(lambda v: 255 if v > 24 else 0).getbbox()
if bbox:
    pad = 6
    img = img.crop((max(bbox[0] - pad, 0), max(bbox[1] - pad, 0), min(bbox[2] + pad, w), min(bbox[3] + pad, h)))
img.save(dst, optimize=True)
