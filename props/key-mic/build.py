"""Parreira.ca key microphone prop: a yellow key that holds a DJI Mic transmitter, open at the back.

    pip install manifold3d trimesh shapely scikit-image pillow networkx lxml mapbox_earcut
    python3 build.py        -> out/*.stl (print-ready, one part each) and out/*-multicolour.3mf

Units are mm. Modelling axes: x right and y up as seen from the front, front face at z = D, open back at z = 0.
Fits the original DJI Mic Mini transmitter (DMMT01). Overall size is from DJI's spec page. Body depth and button
positions are measured off the side view on page 6 of DJI's manual, so expect about +/-0.3 mm. The corner radius is an
estimate. Print fit-test.stl before a full body.
"""
import os
import numpy as np
import trimesh
from manifold3d import Manifold, CrossSection
from PIL import Image
from skimage import measure
from shapely.geometry import Polygon

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, 'out')
os.makedirs(OUT, exist_ok=True)

MIC = (26.55, 26.06, 15.96)   # height, width, depth including the clip
BUTTONS = (-7.6, 7.2)          # both buttons, from the mic's mid-height; they face left as you look at the DJI logo
BUTTON_Z = 11.2                # how far in from the back they reach once seated
VGAP = 0.15                    # gap above and below the mic
CLEAR = 0.35      # gap each side between mic and pocket; the ribs take it up
SQUEEZE = 0.20    # how far each rib bites past the mic's side. Raise if loose, lower if tight
D = 22.0          # depth of the key head
HEAD_W, HEAD_H, CUT = 54.0, 48.0, 12.5
SHAFT_W, SHAFT_L, SHAFT_D = 17.0, 66.0, 18.0
INLAY = 1.2       # recess depth for the black parts; they stand 1.0 proud
GLUE = 0.15       # gap around glued-in parts
BALL_R, BALL_UP = 10.0, 5.0
PLUG_R, PLUG_L, BORE_R = 7.8, 6.0, 6.0
SEG = 96


def cyl(r, h, seg=SEG):
    return Manifold.cylinder(h, r, r, seg)


def box(x0, x1, y0, y1, z0, z1):
    return Manifold.cube([x1 - x0, y1 - y0, z1 - z0]).translate([x0, y0, z0])


def bead(c):
    """Small bevelled disc. Hulling beads gives a convex slab with 45-degree edges, which print without support."""
    a, b = 0.35 * c, c
    lower = Manifold.cylinder(b - a, a, b, 40).translate([0, 0, -b])
    return lower + Manifold.cylinder(2 * a, b, b, 40).translate([0, 0, -a]) + Manifold.cylinder(b - a, b, a, 40).translate([0, 0, a])


def slab(pts, z0, z1, c=3.2):
    b = bead(c)
    return Manifold.batch_hull([b.translate([x, y, z]) for x, y in pts for z in (z0 + c, z1 - c)])


def ring(cx, cy, r, c, a0=0, a1=360, n=24):
    return [(cx + (r - c) * np.cos(t), cy + (r - c) * np.sin(t)) for t in np.radians(np.linspace(a0, a1, n))]


def trace(mask, width):
    """Bitmap -> cross-section, scaled to `width` mm and centred on its bounding box."""
    m = np.pad(mask.astype(float), 2)
    polys = []
    for c in measure.find_contours(m, 0.5):
        p = Polygon(c[:, ::-1] * [1, -1]).simplify(0.8)
        if p.area > 40:
            polys.append(np.array(p.exterior.coords)[:-1])
    allp = np.vstack(polys)
    lo, hi = allp.min(0), allp.max(0)
    k = width / (hi[0] - lo[0])
    return CrossSection.even_odd([(p - (lo + hi) / 2) * k for p in polys])


rgba = np.asarray(Image.open(os.path.join(HERE, 'logo-p.png')).convert('RGBA')).astype(int)
LOGO = trace((rgba[..., 3] > 128) & (rgba[..., :3].sum(-1) < 330), 29.0)

HEAD_Y = SHAFT_L                       # underside of the head; the shaft tip is at y = 0
TOP = HEAD_Y + HEAD_H
LOGO_AT = (0.5, HEAD_Y + HEAD_H / 2 - 0.5)


def stripe():
    w, y0, y1 = 2.8, 8.0, HEAD_Y - 3.0
    return CrossSection.batch_hull([CrossSection.circle(w / 2, 32).translate([0, y]) for y in (y0, y1)])


def blank():
    c, w, h = 3.2, HEAD_W / 2, HEAD_H
    # Beads are inset so the outside of the octagon lands on the nominal size.
    k = c * np.tan(np.radians(22.5))
    oct_ = [(sx * (w - c), HEAD_Y + y) for sx in (-1, 1) for y in (CUT + k, h - CUT - k)] + \
           [(sx * (w - CUT - k), HEAD_Y + y) for sx in (-1, 1) for y in (c, h - c)]
    body = slab(oct_, 0, D, c)
    z0 = D - SHAFT_D
    r = SHAFT_W / 2
    body += slab(ring(0, r, r, c, 180, 360) + [(-(r - c), HEAD_Y + 8), (r - c, HEAD_Y + 8)], z0, D, c)
    # Curved flare where the shaft meets the head.
    # Each slab is the corner cut by one tangent of a radius-f arc; together they make a smooth concave fillet.
    f = 5.5
    cx, cy = r + f, HEAD_Y - f
    for t in np.radians(np.linspace(8, 82, 12)):
        nx, ny, k = np.cos(t), np.sin(t), f + c
        x1 = cx - (k - k * ny) / nx
        y1 = cy + (k - k * nx) / ny
        body += slab([(s * x1, HEAD_Y + c) for s in (-1, 1)] + [(s * (r - c), y1) for s in (-1, 1)], z0, D, c)
    # Two key teeth on the right, as on the drawing.
    for y in (17.0, 31.0):
        t = 4.8
        body += slab([(0, y - t + c), (0, y + t - c)] + ring(r + 8.0 - t, y, t, c, -90, 90, 12), z0, D, c)
    return body


def pocket(mic, depth, squeeze=SQUEEZE, y_bottom=0.0):
    """Negative of the mic, open towards -z, with four grip ribs left standing clear of the buttons."""
    L, W, _ = mic
    w, h, R = W / 2 + CLEAR, L + 2 * VGAP, 4.0
    sq = CrossSection.batch_hull([CrossSection.circle(R, 40).translate([sx * (w - R), y]) for sx in (-1, 1) for y in (R, h - R)])
    cut = Manifold.extrude(sq, depth + 1).translate([0, y_bottom, -1])
    mid = y_bottom + h / 2
    # Button window: open to the left and to the back, wider outside so a fingertip gets in.
    lo, hi, zw = BUTTONS[0] - 0.5, BUTTONS[1] + 0.6, BUTTON_Z + 2.0
    cut += Manifold.batch_hull([box(-w - .1, -w + 1, mid + lo, mid + hi, -1, zw), box(-HEAD_W / 2 - 1, -HEAD_W / 2, mid + lo - 1.2, mid + hi + 1.2, -1, zw)])
    # Pinch slot on the right, and relief under the clip, to get the mic out.
    cut += slab([(x, mid + y) for x in (w - 2, w + 4) for y in (-1.8, 1.8)], -4, depth - 2.5, 3.0)
    cut += box(-8, 8, y_bottom - 2.5, y_bottom + 1, -1, 5.5)
    ribs = Manifold()
    # (side, height, extra reach): the left pair sits where the mic's corners begin to curve away.
    for sx, dy, extra in ((-1, -9.2, .3), (-1, 9.0, .3), (1, -6.4, 0), (1, 6.4, 0)):
        rib = cyl(0.9, depth - 2.5, 24).translate([0, 0, 2.5]) + Manifold.cylinder(1.5, 0.3, 0.9, 24).translate([0, 0, 1.0])
        ribs += rib.translate([sx * (W / 2 - squeeze - extra + 0.9), mid + dy, 0])
    return cut - ribs


def body(mic=MIC, glue=GLUE):
    b = blank()
    depth = mic[2] + 1.0                       # mic sits 1 mm below the back edge; the clip stays reachable
    h = mic[0] + 2 * VGAP
    y0 = TOP - 10.5 - h
    b -= pocket(mic, depth, SQUEEZE, y0)
    # Sound path: a chamber above the mic, open at the back, feeding the ball.
    b -= box(-7.5, 7.5, y0 + h - 1.5, y0 + h + 3.0, -1, depth)
    top = Manifold.cylinder(30, BORE_R, BORE_R, SEG).rotate([-90, 0, 0]).translate([0, y0 + h - 1, D / 2])
    b -= top
    b -= cyl(PLUG_R + glue, 20).rotate([-90, 0, 0]).translate([0, TOP - PLUG_L - 0.3, D / 2])
    b -= Manifold.sphere(BALL_R + glue, SEG).translate([0, TOP + BALL_UP, D / 2])
    b -= Manifold.extrude(LOGO.offset(glue), 5).translate([*LOGO_AT, D - INLAY])
    b -= Manifold.extrude(stripe().offset(glue), 5).translate([0, 0, D - INLAY])
    return b


def logo_part():
    return Manifold.extrude(LOGO, INLAY + 1.0)


def stripe_part():
    return Manifold.extrude(stripe(), INLAY + 0.6)


def grille():
    """Hollow ball with real diamond openings, on a hollow plug. z up, plug on the bed."""
    zc = PLUG_L + BALL_UP
    g = Manifold.sphere(BALL_R, SEG).translate([0, 0, zc])
    g = g.trim_by_plane([0, 0, 1], PLUG_L) + cyl(PLUG_R, PLUG_L + 1.5)
    g -= Manifold.sphere(BALL_R - 1.6, SEG).translate([0, 0, zc]) + cyl(BORE_R, zc).translate([0, 0, -1])
    holes = []
    for i, lat in enumerate(range(-8, 80, 16)):
        n = max(5, round(2 * np.pi * BALL_R * np.cos(np.radians(lat)) / 3.3))
        for j in range(n):
            d = Manifold.cylinder(8, 1.45, 1.45, 4).translate([0, 0, 5]).rotate([0, 90 - lat, 0])
            holes.append(d.rotate([0, 0, 360 * (j + 0.5 * (i % 2)) / n]).translate([0, 0, zc]))
    holes.append(Manifold.cylinder(8, 1.45, 1.45, 4).translate([0, 0, zc + 5]))
    return g - Manifold.batch_boolean(holes, __import__('manifold3d').OpType.Add)


def fit_test():
    """Three slices of the pocket: 1, 2, 3 dots = loose, standard, tight (squeeze 0.05, 0.20, 0.35)."""
    out, H = Manifold(), 12.0
    for i, q in enumerate((0.05, 0.20, 0.35)):
        part = box(-19, 23, -7, 31, 0, H) - pocket(MIC, 20, q)
        for k in range(i + 1):
            part -= cyl(1.2, 3, 24).translate([(k - i / 2) * 4, -4.7, -2])
        out += part.translate([i * 41.5, 0, 0])
    return out


def tm(m):
    q = m.to_mesh()
    t = trimesh.Trimesh(q.vert_properties[:, :3], q.tri_verts, process=True)
    return t


def bed(m):
    b = m.bounding_box()
    return m.translate([-(b[0] + b[3]) / 2, -(b[1] + b[4]) / 2, -b[2]])


def save(m, name):
    m = bed(m)
    t = tm(m)
    assert t.is_watertight, name
    t.export(os.path.join(OUT, name + '.stl'))
    print(f'{name:28s} {"x".join(f"{v:.1f}" for v in t.extents):>20s} mm  {t.volume / 1000:5.1f} cm3  pieces {len(m.decompose())}')


if __name__ == '__main__':
    flip = lambda m: m.rotate([0, 180, 0])
    save(flip(body()), 'key-body')           # front face on the bed, open back up
    # One-piece version for a multicolour printer: logo and stripe flush, front on the bed, no glue, no supports.
    parts = {'body (yellow)': (body(MIC, 0.0), [255, 214, 10, 255]),
             'logo (black)': (Manifold.extrude(LOGO, INLAY).translate([*LOGO_AT, D - INLAY]), [17, 17, 17, 255]),
             'stripe (black)': (Manifold.extrude(stripe(), INLAY).translate([0, 0, D - INLAY]), [17, 17, 17, 255])}
    sc = trimesh.Scene()
    for n, (m, col) in parts.items():
        t = tm(flip(m).translate([0, 0, D]))
        t.visual = trimesh.visual.TextureVisuals(material=trimesh.visual.material.PBRMaterial(name=n, baseColorFactor=col))
        sc.add_geometry(t, node_name=n, geom_name=n)
    sc.export(os.path.join(OUT, 'key-multicolour.3mf'))
    save(logo_part(), 'logo-p')
    save(stripe_part(), 'stripe')
    save(grille(), 'mic-ball')
    save(flip(fit_test()), 'fit-test')
