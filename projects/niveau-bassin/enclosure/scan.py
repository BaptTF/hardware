"""Build the photorealistic pond shown on the site from the private photos and 3D scan.

Concrete, bottom, hatch and manhole: photos straightened onto the surfaces of
assets/bassin.json. Ground: 3D scan. Plants: plants.py. Pipes and fence are modelled by
render.py; the photos are only used where none of them stands in the way.

Input: raw scan and photo archives kept in infra-private.
Output: scan.glb, scan-2k.glb and plants.glb, in the units of wiring.py (50 per metre, coping at 100).
Frame: metres, x along the pond (valves at -x), y towards the bank, z = 0 on the coping.
"""

import io
import json
import subprocess
import sys
from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZipFile

import cv2
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from scipy.interpolate import RegularGridInterpolator
from scipy.sparse import coo_matrix
from scipy.sparse.linalg import spsolve

from plants import grow, pack

Image.MAX_IMAGE_PIXELS = None
METRE, COPING = 50, 100
POND = json.loads((Path(__file__).resolve().parents[1] / "assets/bassin.json").read_text())
# Scanner axes to pond axes, fitted on the four walls and the coping.
ALIGN = np.array([[-0.274587, 0, -0.961562, -1.709761], [-0.961562, 0, 0.274587, 0.983377], [0, 1, 0, -1.73]])
X0, X1, Y0, Y1, BASE = -4.96, 4.24, -3.32, 3.76, -1.75
STEP, PPM, ATLAS, PAD = 0.04, 200, 4096, 6
LX, LY = (n / 2 for n in POND["inside"])
OX, OY = LX + POND["wall"], LY + POND["wall"]
FENCE = POND["fence"]
CHAMBER = [POND["chamber"][k] for k in "xyz"]
MANHOLE, RADIUS = np.array(POND["manhole"]["at"]), POND["manhole"]["radius"]
BOTTOM = lambda x, y: -1.487 + 0.0174 * x + 0.0041 * y  # as seen through the water
rng = np.random.default_rng(3)


def blur(image, sigma):
    return cv2.GaussianBlur(image, (0, 0), max(sigma, 0.3), borderType=cv2.BORDER_REFLECT)


def soft(image, mask, sigma):
    """Blur that ignores what lies outside the mask."""
    m = mask.astype("f4")
    top = blur(image * m[..., None], sigma)
    return top / np.maximum(blur(m, sigma), 1e-3)[..., None]


# ---------------------------------------------------------------- photos


class Shot:
    """One photo and its pose, solved by COLMAP and scaled on IGN LiDAR data."""

    def __init__(self, name, pose, lens, frame, data):
        w, x, y, z = pose[:4]
        self.name, self.lens, self.data = name, lens, data
        self.turn = np.array([
            [1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)],
            [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)],
            [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)],
        ])
        self.shift, (self.axes, self.origin) = np.array(pose[4:7]), frame
        self.eye = (-self.turn.T @ self.shift - self.origin) @ np.linalg.inv(self.axes)
        self.gain, self.screen = np.zeros(3), None

    def project(self, p):
        width, height, fx, fy, cx, cy, k1, k2, p1, p2 = self.lens
        q = (p @ self.axes + self.origin) @ self.turn.T + self.shift
        depth = q[:, 2]
        x, y = q[:, 0] / np.maximum(depth, 1e-6), q[:, 1] / np.maximum(depth, 1e-6)
        r = x * x + y * y
        d = 1 + k1 * r + k2 * r * r
        u = fx * (x * d + 2 * p1 * x * y + p2 * (r + 2 * x * x)) + cx - 0.5
        v = fy * (y * d + p1 * (r + 2 * y * y) + 2 * p2 * x * y) + cy - 0.5
        # Further out, the lens model folds back into the picture.
        fair = (depth > 0) & (r < (1.3 * np.hypot(width, height) / 2 / fx) ** 2)
        inside = fair & (u > 6) & (u < width - 7) & (v > 6) & (v < height - 7)
        return np.nan_to_num(np.c_[u, v], nan=-1, posinf=-1, neginf=-1).clip(-1e6, 1e6), depth, fair, inside

    def hide(self, things):
        """Depth map of pipes, posts and trunks, at half resolution."""
        width, height = self.lens[:2]
        self.screen = np.full((height // 2, width // 2), 1e6, "f4")
        quads = []
        for path, radius in things:
            path = np.array(path, float)
            for a, b in zip(path, path[1:]):
                n = max(1, int(np.linalg.norm(b - a) / 0.15))
                for k in range(n):
                    ends = np.array([a + (b - a) * k / n, a + (b - a) * (k + 1) / n])
                    side = np.cross(b - a, self.eye - ends)
                    side *= radius / np.linalg.norm(side, axis=1)[:, None]
                    uv, depth, fair, _ = self.project(np.r_[ends + side, (ends - side)[::-1]])
                    if fair.all() and depth.min() > 0.05 and abs(uv).max() < 2e4:
                        quads.append((depth.mean(), (uv / 2).round().astype("i4")))
        for depth, quad in sorted(quads, key=lambda q: -q[0]):
            cv2.fillConvexPoly(self.screen, quad, float(depth))

    def look(self, p, normal, inside):
        """Pixel, usefulness and visibility of each point."""
        flat = p.reshape(-1, 3)
        uv, depth, _, ok = self.project(flat)
        ray = self.eye - flat
        far = np.linalg.norm(ray, axis=1)
        cos = (ray * normal.reshape(-1, 3)).sum(1) / far
        ok &= cos > 0.06
        if inside:
            k = self.eye[2] / (self.eye[2] - flat[:, 2])
            gate = self.eye - ray * k[:, None]
            ok &= (abs(gate[:, 0]) < LX) & (abs(gate[:, 1]) < LY)
        else:
            blocks = [((-OX, OX), (-OY, OY), (-3, 0)), (*CHAMBER[:2], (-3, CHAMBER[2][0]))]
            for block in blocks:
                low, high = np.array(block).T
                with np.errstate(divide="ignore", invalid="ignore"):
                    a, b = (low + 0.012 - flat) / ray, (high - 0.012 - flat) / ray
                enter, leave = np.nanmax(np.minimum(a, b), 1), np.nanmin(np.maximum(a, b), 1)
                ok &= ~((enter < leave) & (leave > 1e-3) & (enter < 1))
        rows, cols = (uv[:, 1] / 2).astype(int), (uv[:, 0] / 2).astype(int)
        rows, cols = rows.clip(0, self.screen.shape[0] - 1), cols.clip(0, self.screen.shape[1] - 1)
        ok &= self.screen[rows, cols] > depth - 0.03
        score = self.lens[2] / far * np.sqrt(cos.clip(0, 1))
        # Seen through the wire mesh: last choice.
        for axis, at, half in ((0, FENCE["corner"][0] - 0.026, FENCE["corner"][1]), (1, FENCE["corner"][1] - 0.026, FENCE["corner"][0])):
            for side in (-at, at):
                with np.errstate(divide="ignore", invalid="ignore"):
                    k = (side - flat[:, axis]) / ray[:, axis]
                hit = flat + ray * k[:, None]
                score = np.where((k > 0) & (k < 1) & (hit[:, 2] > 0) & (hit[:, 2] < FENCE["height"]) & (abs(hit[:, 1 - axis]) < half), score * 0.12, score)
        shape = p.shape[:2]
        return uv.astype("f4").reshape(*shape, 2), np.where(ok, score, 0).astype("f4").reshape(shape)

    def pixels(self):
        return cv2.imdecode(np.frombuffer(self.data, "u1"), cv2.IMREAD_COLOR)


def shots(path):
    with ZipFile(path) as archive:
        names = archive.namelist()
        text = lambda name: archive.read(f"photogrammetrie/{name}").decode()
        rows = lambda name: [line.split() for line in text(name).splitlines() if not line.startswith("#")]
        lenses = {row[0]: (int(row[2]), int(row[3]), *map(float, row[4:])) for row in rows("cameras.txt")}
        fit, start = json.loads(text("calage.json")), json.loads(text("repere0.json"))
        base = np.array(start["B"])
        middle = np.array([sum(fit["x"]) / 2, sum(fit["y"]) / 2, 1.164])
        axes = np.array([[0, -1, 0], [1, 0, 0.018], [0, 0, 1]]) / fit["s"] @ base
        frame = axes, middle @ base + np.array(start["o"])
        out = []
        for row in rows("images.txt")[::2]:
            name = Path(row[9]).stem
            photo = next(n for n in names if n.startswith("photos/") and name in n)
            out.append(Shot(name, [float(v) for v in row[1:8]], lenses[row[8]], frame, archive.read(photo)))
    return out


# -------------------------------------------------------------- surfaces


def relief(t):
    """Mortar band standing out of the wall."""
    top, low = -POND["band"][1], -POND["band"][0]
    return np.interp(t, [top - 0.012, top, low - 0.012, low + 0.004], [0, 0.014, 0.014, 0])


def surfaces():
    """name: width, height, pixels per metre, map (right, down) -> point, inside the pond."""
    deep = 1.56
    (a, b), (c, d), (low, high) = CHAMBER
    slope = lambda x: low + (x - a) / (b - a) * (high - low)
    turn = lambda s: s / RADIUS + np.pi / 2
    flat = lambda s, v: v + 0 * s
    return {
        "valves": (2 * LY, deep, 440, lambda s, t: (relief(t) - LX - 0.005 + 0.022 * t, s - LY, -t), True),
        "far": (2 * LY, deep, 400, lambda s, t: (LX - relief(t), LY - s, -t), True),
        "bank": (2 * LX, deep, 360, lambda s, t: (s - LX, LY - relief(t), -t), True),
        "low": (2 * LX, deep, 340, lambda s, t: (LX - s, relief(t) - LY - 0.003 + 0.027 * t, -t), True),
        "bottom": (2 * LX, 2 * LY, 270, lambda s, t: (s - LX, LY - t, BOTTOM(s - LX, LY - t)), True),
        "coping bank": (2 * OX, OY - LY, 300, lambda s, t: (s - OX, OY - t, flat(s, 0)), False),
        "coping low": (2 * OX, OY - LY, 300, lambda s, t: (s - OX, -LY - t, flat(s, 0)), False),
        "coping valves": (2 * LY, OX - LX, 300, lambda s, t: (-LX - t, LY - s, flat(s, 0)), False),
        "coping far": (2 * LY, OX - LX, 300, lambda s, t: (LX + t, s - LY, flat(s, 0)), False),
        "out valves": (2 * OY, 1.3, 250, lambda s, t: (flat(s, -OX), OY - s, -t), False),
        "out bank": (2 * OX, 1.5, 240, lambda s, t: (OX - s, flat(s, OY), -t), False),
        "out far": (2 * OY, 1.2, 240, lambda s, t: (flat(s, OX), s - OY, -t), False),
        "out low": (2 * OX, 1.0, 240, lambda s, t: (s - OX, flat(s, -OY), -t), False),
        "hatch": (b - a, d - c, 340, lambda s, t: (a + s, d - t, slope(a + s)), False),
        "chamber bank": (b - a, 1.1, 220, lambda s, t: (b - s, flat(s, d), slope(b - s) - t), False),
        "chamber front": (d - c, 1.1, 220, lambda s, t: (flat(s, a), d - s, low - t), False),
        "chamber low": (b - a, 1.1, 220, lambda s, t: (a + s, flat(s, c), slope(a + s) - t), False),
        "lid": (2 * RADIUS, 2 * RADIUS, 300, lambda s, t: (MANHOLE[0] - RADIUS + s, MANHOLE[1] + RADIUS - t, flat(s, MANHOLE[2])), False),
        "ring": (2 * np.pi * RADIUS, 0.9, 170, lambda s, t: (MANHOLE[0] + RADIUS * np.cos(turn(s)), MANHOLE[1] + RADIUS * np.sin(turn(s)), MANHOLE[2] - t), False),
    }


def grid(surface, ppm):
    width, height, _, place, _ = surface
    s = (np.arange(round(width * ppm)) + 0.5) / ppm
    t = (np.arange(round(height * ppm)) + 0.5) / ppm
    at = lambda s, t: np.stack(np.broadcast_arrays(*place(*np.meshgrid(s, t))), -1).astype(float)
    p = at(s, t)
    normal = np.cross(at(s, t + 1e-3) - p, at(s + 1e-3, t) - p)
    return p, normal / np.linalg.norm(normal, axis=2)[..., None]


# Best photo first. The next ones only fill what a pipe or a post hides.
SOURCES = {
    "valves": ("151006311", "151022406", "150909071"),
    "far": ("151034095", "150659348", "150711307"),
    "bank": ("151224610", "151232589", "151220739", "151519895"),
    "low": ("151039868", "150909071", "150711307", "150659348"),
    "bottom": ("150909071", "150659348", "150711307", "150512223"),
    "coping valves": ("151006311", "151022406", "151224610", "150243792", "150230119"),
    "coping bank": ("151224610", "151232589", "151220739", "150659348", "150711307"),
    "coping far": ("150333904", "151034095", "150659348", "150313027", "150711307"),
    "coping low": ("150313027", "150333904", "150909071", "150243792", "150659348"),
    "out valves": ("150230119", "150243792", "150529460"),
    "out bank": ("150313027", "150333904"),
    "hatch": ("150535881", "150243792", "150230119"),
    "chamber bank": ("150243792", "150230119", "150529460"),
    "lid": ("150230119", "150529460", "150243792"),
    "ring": ("150230119", "150529460", "150243792"),
}


def expose(photos, patches):
    """The same coping shows in every photo: one gain per photo and colour."""
    tones = {}
    for shot in photos:
        small = cv2.resize(shot.pixels(), None, fx=0.25, fy=0.25, interpolation=cv2.INTER_AREA).astype("f4")
        found = []
        for name, surface in patches.items():
            if name.startswith("coping"):
                uv, score = shot.look(*grid(surface, 40), surface[4])
                found.append(cv2.remap(small, uv[..., 0] / 4, uv[..., 1] / 4, cv2.INTER_LINEAR)[score > 0])
        found = np.concatenate(found)
        if len(found) > 200:
            tones[shot.name] = np.median(found, 0)
    middle = np.median(list(tones.values()), 0)
    for shot in photos:
        shot.gain = (middle / tones.get(shot.name, middle)) ** 0.7


def compose(name, surface, photos):
    ppm = surface[2]
    p, normal = grid(surface, ppm)
    views, images = [], []
    for shot in (photos[n] for n in SOURCES[name]):
        uv, score = shot.look(p, normal, surface[4])
        # Stay clear of the edges of the photo and of what hides the surface.
        edge = cv2.distanceTransform(np.pad(score > 0, 1).astype("u1"), cv2.DIST_L2, 5)[1:-1, 1:-1]
        mask = edge > 0.012 * ppm
        if mask.mean() < 0.01:
            continue
        image = cv2.remap(shot.pixels(), uv[..., 0], uv[..., 1], cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE).astype("f4") * shot.gain.astype("f4")
        tone = np.where(mask[..., None], soft(image, mask, 0.12 * ppm), 0)
        if views:
            # Same light as the main photo.
            both = mask & views[0][0]
            if both.sum() > 500:
                gain = np.median((views[0][2][both] + 4) / (tone[both] + 4), 0)
                image, tone = image * gain, tone * gain
        views.append((mask, blur(score, 0.06 * ppm) * (0.2 + 0.8 * (edge / (0.12 * ppm)).clip(0, 1)) * mask, tone))
        images.append(image)
    known = np.any([v[0] for v in views], 0)
    if name.startswith("coping"):
        # Mesh and shadows fall elsewhere in each photo: the median drops them.
        stack = np.stack([np.where(v[0][..., None], i, np.nan) for v, i in zip(views, images)])
        with np.errstate(all="ignore"):
            out = np.nan_to_num(np.nanmedian(stack, 0))
    else:
        if name == "bottom":
            # The sky is added on top of the bottom, at a different place in each photo.
            tones = [np.where(m[..., None], t, 1e4) for m, _, t in views]
            floor = blur(np.minimum.reduce(tones).clip(0, 255), 0.1 * ppm)
            images = [i - np.where(m[..., None], t - floor, 0) for i, (m, _, t) in zip(images, views)]
        weights = np.stack([v[1] * 0.25**k for k, v in enumerate(views)])
        best = weights.argmax(0)
        low, high = (np.zeros((*known.shape, 3), "f4") for _ in "ab")
        low_sum, high_sum = (np.full(known.shape, 1e-6, "f4") for _ in "ab")
        for k, (image, (mask, _, _)) in enumerate(zip(images, views)):
            pick = ((best == k) & known).astype("f4")
            tone = soft(image, mask, 0.05 * ppm)
            wide, tight = blur(pick, 0.08 * ppm) * mask + 1e-4 * pick, blur(pick, 1.2) * mask
            low += tone * wide[..., None]
            high += (image - tone) * tight[..., None]
            low_sum += wide
            high_sum += tight
        out = low / low_sum[..., None] + high / high_sum[..., None]
    print(f"{name}: {known.mean():.0%} seen, {out.shape[1]} x {out.shape[0]}, {len(views)} photos")
    out = patch(out, known) if not known.all() else out
    if name.startswith("coping"):
        return trim(out, int(0.02 * ppm), int(0.02 * ppm))
    return trim(out, int(0.015 * ppm)) if surface[4] and name != "bottom" else out


def trim(image, top, bottom=0):
    """Mirror the first centimetres over an edge where two surfaces mix."""
    image[:top] = image[top : 2 * top][::-1]
    if bottom:
        image[-bottom:] = image[-2 * bottom : -bottom][::-1]
    return image


def patch(image, known):
    """Fill what no photo shows: surrounding tone, and grain from the mirror image."""
    scale = min(1, 500 / max(known.shape))
    size = (max(1, int(known.shape[1] * scale)), max(1, int(known.shape[0] * scale)))
    small = cv2.resize(np.where(known[..., None], image, 0).clip(0, 255).astype("u1"), size, interpolation=cv2.INTER_AREA)
    hole = cv2.resize((~known).astype("u1"), size, interpolation=cv2.INTER_NEAREST)
    small = cv2.inpaint(small, cv2.dilate(hole, np.ones((3, 3))), 5, cv2.INPAINT_TELEA)
    tone = cv2.resize(small, known.shape[::-1], interpolation=cv2.INTER_CUBIC).astype("f4")
    grain = image - soft(image, known, 9)
    for flipped, seen in ((grain[:, ::-1], known[:, ::-1]), (grain[::-1], known[::-1])):
        tone = np.where((seen & ~known)[..., None], tone + 0.8 * flipped, tone)
        if (seen | known).all():
            break
    share = blur(known.astype("f4"), 3)[..., None] * known[..., None]
    return np.where(known[..., None], image, tone) * share + tone * (1 - share)


# ---------------------------------------------------------------- ground


def load(path):
    with ZipFile(path) as archive:
        names = archive.namelist()
        obj = archive.read(next(n for n in names if n.endswith(".obj"))).decode()
        photo = cv2.imdecode(np.frombuffer(archive.read(next(n for n in names if n.endswith(".jpg"))), "u1"), cv2.IMREAD_COLOR)
    points, uvs, faces = [], [], []
    for line in obj.splitlines():
        kind, *values = line.split() or [""]
        if kind == "v":
            points.append([float(v) for v in values[:3]])
        elif kind == "vt":
            uvs.append([float(v) for v in values[:2]])
        elif kind == "f":
            faces.append([[int(i) for i in v.split("/")[:2]] for v in values])
    points, uvs, faces = np.array(points), np.array(uvs), np.array(faces) - 1
    points = np.c_[points, np.ones(len(points))] @ ALIGN.T
    height, width = photo.shape[:2]
    return points[faces[:, :, 0]], np.c_[uvs[:, 0] * width, (1 - uvs[:, 1]) * height][faces[:, :, 1]], photo


def raster(tri, tex, photo):
    """Top view of the block at PPM: height and colour."""
    height, width = round((Y1 - Y0) * PPM), round((X1 - X0) * PPM)
    depth, colour = np.full((height, width), np.nan), np.zeros((height, width, 3), "f4")
    q = np.stack([(tri[:, :, 0] - X0) * PPM, (Y1 - tri[:, :, 1]) * PPM], 2) - 0.5
    for p, z, t in zip(q, tri[:, :, 2], tex):
        low, high = np.maximum(np.ceil(p.min(0)).astype(int), 0), np.minimum(np.floor(p.max(0)).astype(int), (width - 1, height - 1))
        (a, b), (c, d) = p[1] - p[0], p[2] - p[0]
        det = a * d - b * c
        if (low > high).any() or abs(det) < 1e-9:
            continue
        px, py = np.meshgrid(np.arange(low[0], high[0] + 1), np.arange(low[1], high[1] + 1))
        u, v = px - p[0, 0], py - p[0, 1]
        w1, w2 = (u * d - v * c) / det, (v * a - u * b) / det
        level = z[0] + w1 * (z[1] - z[0]) + w2 * (z[2] - z[0])
        ok = (w1 >= -1e-6) & (w2 >= -1e-6) & (w1 + w2 <= 1 + 1e-6) & ~(level <= depth[py, px])
        px, py, w1, w2 = px[ok], py[ok], w1[ok, None], w2[ok, None]
        depth[py, px] = level[ok]
        s = (t[0] + w1 * (t[1] - t[0]) + w2 * (t[2] - t[0])).astype(int)
        colour[py, px] = photo[s[:, 1].clip(0, photo.shape[0] - 1), s[:, 0].clip(0, photo.shape[1] - 1)]
    return depth, colour


def laplace(mask, known, values, detail=None):
    """Fill the mask from its border, following the gradients of `detail`."""
    index = -np.ones(mask.shape, int)
    cells = np.argwhere(mask)
    index[mask] = np.arange(len(cells))
    right, degree, links = np.zeros((len(cells), values.shape[2])), np.zeros(len(cells)), []
    for step in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        near = (cells + step).clip(0, np.array(mask.shape) - 1)
        other = index[tuple(near.T)]
        border = (other < 0) & known[tuple(near.T)]
        used = (other >= 0) | border
        if detail is not None:
            right[used] += 0.9 * (detail[mask] - detail[tuple(near.T)])[used]
        right[border] += values[tuple(near.T)][border]
        degree += used
        links.append(np.c_[np.flatnonzero(other >= 0), other[other >= 0]])
    links, n = np.concatenate(links), len(cells)
    rows, cols = np.r_[links[:, 0], np.arange(n)], np.r_[links[:, 1], np.arange(n)]
    system = coo_matrix((np.r_[-np.ones(len(links)), np.maximum(degree, 1)], (rows, cols)), shape=(n, n)).tocsr()
    return np.stack([spsolve(system, column) for column in right.T], 1)


def footprint(x, y, margin):
    """Where concrete stands instead of ground."""
    (a, b), (c, d), _ = CHAMBER
    pond = (abs(x) < OX + margin) & (abs(y) < OY + margin)
    chamber = (x > a - margin) & (x < b + margin) & (y > c - margin) & (y < d + margin)
    return pond | chamber | (np.hypot(x - MANHOLE[0], y - MANHOLE[1]) < RADIUS + margin)


def ground(scan, coping):
    tri, tex, photo = scan
    x, y, z = tri.mean(1).T
    keep = (x > X0 - 0.2) & (x < X1 + 0.2) & (y > Y0 - 0.2) & (y < Y1 + 0.2) & (z > -2.2)
    top, colour = raster(tri[keep & (abs(z) < 0.06)], tex[keep & (abs(z) < 0.06)], photo)
    # Same light as the photos: compare the coping, seen by both.
    rows, cols = np.mgrid[0 : top.shape[0], 0 : top.shape[1]]
    px, py = X0 + (cols + 0.5) / PPM, Y1 - (rows + 0.5) / PPM
    ring = ~np.isnan(top) & (abs(px) < OX - 0.03) & (abs(py) < OY - 0.03) & ((abs(px) > LX + 0.03) | (abs(py) > LY + 0.03))
    gain = coping / np.median(colour[ring], 0)
    # Lowest sheet of each 30 cm cell: the rest is fence or floating leaves.
    cell = np.floor(np.c_[x, y] / 0.3).astype(int)
    _, inverse = np.unique(cell, axis=0, return_inverse=True)
    inverse, keep = inverse.reshape(-1), keep & ~footprint(x, y, 0.07) & (z < 1.3)
    order = np.lexsort((z[keep], inverse[keep]))
    group, first, count = np.unique(inverse[keep][order], return_index=True, return_counts=True)
    level = np.full(inverse.max() + 1, 9.0)
    level[group] = z[keep][order][first + (0.15 * count).astype(int)]
    keep &= z - level[inverse] < 0.4
    depth, colour = raster(tri[keep], tex[keep], photo)
    seen = ~np.isnan(depth) & ~footprint(px, py, 0.05)
    # Pipes are modelled: drop their flattened image.
    for name in ("supply", "feed", "drain"):
        path = np.array(POND["pipes"][name]["path"])[:, :2]
        for a, b in zip(path, path[1:]):
            u, v = b - a
            t = (((px - a[0]) * u + (py - a[1]) * v) / (u * u + v * v)).clip(0, 1)
            seen &= np.hypot(px - a[0] - t * u, py - a[1] - t * v) > 0.1
    colour = (colour * gain).clip(0, 255)
    # Heights on the mesh nodes.
    gx, gy = np.linspace(X0, X1, round((X1 - X0) / STEP) + 1), np.linspace(Y0, Y1, round((Y1 - Y0) / STEP) + 1)
    r, c = ((Y1 - gy) * PPM).astype(int).clip(0, depth.shape[0] - 1), ((gx - X0) * PPM).astype(int).clip(0, depth.shape[1] - 1)
    height = np.where(seen, depth, np.nan)[r][:, c]
    known = ~np.isnan(height)
    height[~known] = laplace(~known, known, np.nan_to_num(height)[..., None])[:, 0]
    # The scanner sees the top of the plants: follow the surveyed ground, add its gentle relief.
    survey = POND["ground"]
    level = RegularGridInterpolator((survey["y"], survey["x"]), survey["z"], method="cubic")
    level = level(np.stack(np.meshgrid(gy, gx, indexing="ij"), -1).reshape(-1, 2)).reshape(height.shape)
    offset = nd.percentile_filter(height - level, 30, size=15)
    level += nd.gaussian_filter(offset, 7).clip(-0.18, 0.18)
    rise = nd.percentile_filter(height - level, 75, size=7)
    height = level + nd.gaussian_filter(nd.median_filter(height, 5) - level, 1).clip(-0.05, 0.08)
    # Missing ground: grass copied from a well scanned strip.
    hole = ~seen
    strip = colour[int((Y1 + 2.4) * PPM) : int((Y1 + 3.1) * PPM), int((-2.2 - X0) * PPM) : int((1.6 - X0) * PPM)]
    strip = np.concatenate([strip, strip[::-1]])
    strip = np.concatenate([strip, strip[:, ::-1]], 1)
    grass = np.tile(strip, (hole.shape[0] // len(strip) + 1, hole.shape[1] // strip.shape[1] + 1, 1))[: hole.shape[0], : hole.shape[1]]
    visible = hole & ~footprint(px, py, -0.1)
    colour[visible] = laplace(visible, seen, colour, grass).clip(0, 255)
    print(f"ground: {(seen & ~footprint(px, py, 0)).sum() / (~footprint(px, py, 0)).sum():.0%} scanned")
    # Tufts grow on top: keep the tone of the ground, drop the grass flattened by the scanner.
    tone = blur(colour, 0.05 * PPM)
    return (gx, gy, height, tone * 0.85 + (colour - tone) * 0.35), rise, tone


# ----------------------------------------------------------------- model


def soil(gx, gy, height):
    """Sides of the block, from the cut ground down to a flat base."""
    depths = [0, 0.10, 0.24, 0.5, 0.85, 3]
    tones = np.array([[105, 85, 55], [145, 115, 80], [215, 175, 125], [185, 150, 108], [235, 195, 140], [160, 130, 95]]) / 1000
    out, shades = [], []

    def shade(p, k):
        a, b = p[0], p[1]
        wave = 0.5 * np.sin(3.1 * a + 2.3 * b + 1.7 * k) + 0.3 * np.sin(7.7 * a - 5.9 * b + 2.9 * k)
        return tones[k] * (1 + 0.09 * (wave + 0.2 * np.sin(19 * a + 17 * b + k)))

    def add(points, colours, axis, side):
        for t in ((0, 1, 2), (0, 2, 3)):
            normal = np.cross(points[t[1]] - points[t[0]], points[t[2]] - points[t[0]])
            if np.linalg.norm(normal) > 1e-7:
                t = t if normal[axis] * side > 0 else t[::-1]
                out.append([points[k] for k in t])
                shades.append([colours[k] for k in t])

    for axis, value, side, line, top in ((0, X0, -1, gy, height[:, 0]), (0, X1, 1, gy, height[:, -1]), (1, Y0, -1, gx, height[0]), (1, Y1, 1, gx, height[-1])):
        for n in range(len(line) - 1):
            for k in range(5):
                ring, points = [(n, k), (n + 1, k), (n + 1, k + 1), (n, k + 1)], []
                for m, d in ring:
                    p = np.array([value, value, max(top[m] - depths[d], BASE)])
                    p[1 - axis] = line[m]
                    points.append(p)
                add(points, [shade(p, d) for p, (_, d) in zip(points, ring)], axis, side)
    base = [np.array([x, y, BASE]) for x, y in ((X0, Y0), (X0, Y1), (X1, Y1), (X1, Y0))]
    add(base, [tones[2]] * 4, 2, -1)
    return np.array(out), np.array(shades)


def sheet(points, uv, keep=None):
    """Two triangles per cell of a grid of points."""
    a, b, c, d = (np.s_[:-1, :-1], np.s_[:-1, 1:], np.s_[1:, 1:], np.s_[1:, :-1])
    pick = np.ones((points.shape[0] - 1, points.shape[1] - 1), bool) if keep is None else keep
    stack = lambda v: np.concatenate([np.stack([v[i][pick] for i in t], 1) for t in ((a, d, c), (a, c, b))])
    return stack(points), stack(uv)


def model(patches, textures, land):
    gx, gy, height, colour = land
    textures = {**textures, "ground": colour}
    # Largest first, along a skyline.
    skyline, spots, bottom = [(0, 0, ATLAS)], {}, 0
    for name in sorted(textures, key=lambda n: -textures[n].shape[0]):
        h, w = (n + 2 * PAD for n in textures[name].shape[:2])
        best = None
        for start, (x, _, _) in enumerate(skyline):
            if x + w > ATLAS:
                break
            y, k = 0, start
            while k < len(skyline) and skyline[k][0] < x + w:
                y, k = max(y, skyline[k][1]), k + 1
            if best is None or y < best[1]:
                best = x, y
        x, y = best
        line = [(x, y + h, w)]
        for a, b, c in skyline:
            if a < x:
                line.append((a, b, min(c, x - a)))
            if a + c > x + w:
                line.append((max(a, x + w), b, a + c - max(a, x + w)))
        skyline, bottom, spots[name] = sorted(line), max(bottom, y + h), (x + PAD, y + PAD)
    size = -(-bottom // 4) * 4
    if size > ATLAS:
        sys.exit(f"atlas too small: {size}")
    atlas = np.zeros((size, ATLAS, 3), "f4")
    for name, (x, y) in spots.items():
        image = textures[name]
        h, w = image.shape[:2]
        atlas[y - PAD : y + h + PAD, x - PAD : x + w + PAD] = cv2.copyMakeBorder(image, *[PAD] * 4, cv2.BORDER_REPLICATE)
    # Photos of a shaded pond: lift the mid tones, keep the colours.
    tone = (atlas / 255).clip(0, 1) ** 0.86
    grey = (tone @ np.array([0.114, 0.587, 0.299], "f4"))[..., None]
    atlas = ((grey + (tone - grey) * 1.12).clip(0, 1) * 255).round().astype("u1")[..., ::-1]
    print(f"atlas: {ATLAS} x {size}")
    place = lambda name, u, v: (np.stack([u, v], -1) + spots[name]) / (ATLAS, size)
    tris, uvs = [], []
    lines = {"valves": 5, "far": 5, "bank": 5, "low": 5, "ring": 60}
    for name, (width, tall, ppm, at, _) in patches.items():
        s = np.linspace(0, width, lines.get(name, 1) + 1)
        band = [-POND["band"][1] - 0.012, -POND["band"][1], -POND["band"][0] - 0.012, -POND["band"][0] + 0.004]
        t = np.array([0, *(band if lines.get(name) == 5 else []), tall])
        if name == "lid":
            a = np.linspace(0, 2 * np.pi, 61)
            s, t = RADIUS * (1 + np.outer([0, 1], np.cos(a))), RADIUS * (1 + np.outer([0, 1], np.sin(a)))
        else:
            s, t = np.meshgrid(s, t)
        points = np.stack(np.broadcast_arrays(*at(s, t)), -1).astype(float)
        tri, uv = sheet(points, place(name, s * ppm, t * ppm))
        tris.append(tri)
        uvs.append(uv)
    x, y = np.meshgrid(gx, gy)
    middle = lambda v: (v[:-1, :-1] + v[1:, 1:]) / 2
    tri, uv = sheet(np.stack([x, y, height], -1), place("ground", (x - X0) * PPM, (Y1 - y) * PPM), ~footprint(middle(x), middle(y), -0.05))
    return np.concatenate([*tris, tri]), np.concatenate([*uvs, uv]), atlas


def glb(path, tri, uv, sides, shades, atlas, width, quality):
    data, views, accessors = bytearray(), [], []

    def view(raw, **extra):
        data.extend(b"\0" * (-len(data) % 4))
        views.append({"buffer": 0, "byteOffset": len(data), "byteLength": len(raw), **extra})
        data.extend(raw)
        return len(views) - 1

    def accessor(array, kind, code, target, bounds=False):
        extra = {"min": array.min(0).tolist(), "max": array.max(0).tolist()} if bounds else {}
        index = view(array.tobytes(), target=target)
        accessors.append({"bufferView": index, "componentType": code, "count": len(array), "type": kind, **extra})
        return len(accessors) - 1

    def primitive(material, points, **others):
        points = np.stack([points[:, :, 0] * METRE, COPING + points[:, :, 2] * METRE, -points[:, :, 1] * METRE], 2)
        layers = {"POSITION": points, **others}
        flat = np.concatenate([a.reshape(-1, a.shape[2]) for a in layers.values()], 1).round(5)
        _, first, index = np.unique(flat, axis=0, return_index=True, return_inverse=True)
        attributes = {
            name: accessor(a.reshape(-1, a.shape[2])[first].astype("<f4"), f"VEC{a.shape[2]}", 5126, 34962, name == "POSITION")
            for name, a in layers.items()
        }
        indices = accessor(index.reshape(-1).astype("<u4"), "SCALAR", 5125, 34963)
        return {"attributes": attributes, "indices": indices, "material": material}

    normal = np.cross(sides[:, 1] - sides[:, 0], sides[:, 2] - sides[:, 0])
    normal = normal[:, [0, 2, 1]] * (1, 1, -1) / np.linalg.norm(normal, axis=1)[:, None]
    primitives = [primitive(0, tri, TEXCOORD_0=uv), primitive(1, sides, NORMAL=np.repeat(normal[:, None], 3, 1), COLOR_0=shades)]
    image, picture = Image.fromarray(atlas), io.BytesIO()
    image.resize((width, image.height * width // image.width), Image.LANCZOS).save(picture, "WEBP", quality=quality, method=6)
    picture = view(picture.getvalue())
    data.extend(b"\0" * (-len(data) % 4))
    rough = {"metallicFactor": 0, "roughnessFactor": 1}
    photo = {"name": "scan", "doubleSided": True, "pbrMetallicRoughness": {"baseColorTexture": {"index": 0}, **rough}, "extensions": {"KHR_materials_unlit": {}}}
    scene = {
        "asset": {"version": "2.0"},
        "extensionsUsed": ["KHR_materials_unlit", "EXT_texture_webp"],
        "scenes": [{"nodes": [0]}],
        "nodes": [{"name": "scan", "mesh": 0}],
        "meshes": [{"primitives": primitives}],
        "materials": [photo, {"name": "soil", "pbrMetallicRoughness": rough}],
        "textures": [{"sampler": 0, "extensions": {"EXT_texture_webp": {"source": 0}}}],
        "samplers": [{"magFilter": 9729, "minFilter": 9987, "wrapS": 33071, "wrapT": 33071}],
        "images": [{"bufferView": picture, "mimeType": "image/webp"}],
        "accessors": accessors,
        "bufferViews": views,
        "buffers": [{"byteLength": len(data)}],
    }
    with TemporaryDirectory() as temp:
        raw = Path(temp) / "raw.glb"
        raw.write_bytes(pack(scene, data))
        subprocess.run(["gltfpack", "-i", raw, "-o", path, "-kn", "-km", "-cc", "-ce", "ext", "-vp", "15", "-vt", "14"], check=True)
    print(f"{path.name}: {path.stat().st_size / 1e6:.2f} MB")


# Concrete free of plants on the photos: metres along and down each outer face.
CLEAN = {
    "out valves": [(0.56, 1.72, 0, 0.72), (0.98, 1.6, 0.72, 0.84), (1.72, 3.4, 0, 0.12)],
    "out bank": [(0.84, 1.2, 0, 0.16), (1.42, 2.18, 0, 0.3), (0.3, 1.2, 0.37, 0.72), (0.74, 1.2, 0.72, 0.98), (1.62, 2.2, 0.6, 1.15)],
    "ring": [(0.48, 1.12, 0, 0.27)],
    "chamber bank": [(0.02, 0.27, 0.06, 0.33), (0.42, 0.68, 0.03, 0.31)],
}
# Real too, but not to be repeated: the broken opening of the manhole.
KEEP = {"ring": [(1.12, 1.72, 0, 0.3), (1.12, 1.75, 0.3, 0.5)]}


def rebuild(name, image, surface, spare, tone, block):
    """Keep the clean concrete of a face, extend it with blocks taken at about the same height."""
    width, height, ppm = surface[:3]
    rows, cols = round(height * ppm), round(width * ppm)
    boxes = [np.s_[int(c * ppm) : int(d * ppm), int(a * ppm) : int(b * ppm)] for a, b, c, d in CLEAN.get(name, ())]
    known = np.zeros((rows, cols), bool)
    for box in boxes:
        known[box] = True
    if tone is None:
        # Usual colour at each height: work on the ratio to it.
        level = np.flatnonzero(known.sum(1) > 0.1 * ppm)
        middle = np.stack([np.median(image[r][known[r]], 0) for r in level])
        tone = np.stack([np.interp(np.arange(rows), level, middle[:, k]) for k in range(3)], 1)
        tone = nd.gaussian_filter1d(tone, 0.06 * ppm, axis=0), ppm
    shade = tone[0][(np.arange(rows) * tone[1] / ppm).astype(int).clip(0, len(tone[0]) - 1)][:, None].astype("f4")
    ratio = np.ones((rows, cols, 3), "f4") if image is None else (image / shade).astype("f4")
    if known.any():
        # Even out the light between the clean areas, keep stains and streaks.
        ratio /= np.where(known[..., None], soft(ratio, known, 0.16 * ppm), 1).clip(0.3, 3) ** 0.75
    own = [(ratio[box].copy(), box[0].start / ppm, ppm) for box in boxes]
    own += [(piece[:, ::-1].copy(), top, scale) for piece, top, scale in own]
    for a, b, c, d in KEEP.get(name, ()):
        known[int(c * ppm) : int(d * ppm), int(a * ppm) : int(b * ppm)] = True
    print(f"{name}: {known.mean():.0%} real concrete")
    pieces = [(cv2.resize(piece, None, fx=ppm / scale, fy=ppm / scale, interpolation=cv2.INTER_AREA), int(top * ppm)) for piece, top, scale in [*own, *spare]]
    quilt(ratio, known, pieces, ppm, int(block * ppm))
    return ratio * shade, own, tone


def quilt(ratio, known, pieces, ppm, size):
    lap, used = int(0.3 * size), [np.ones(piece.shape[:2], "f4") for piece, _ in pieces]
    for top in range(0, known.shape[0], size - lap):
        for left in range(0, known.shape[1], size - lap):
            box = np.s_[top : top + size, left : left + size]
            done = known[box]
            if done.all():
                continue
            (h, w), choices = done.shape, []
            mask = np.repeat(done[..., None], 3, 2).astype("f4")
            for k, (piece, lift) in enumerate(pieces):
                room = piece.shape[0] - h
                if room < 0 or piece.shape[1] < w:
                    continue
                low, high = (int(np.clip(top - lift + d * 0.08 * ppm, 0, room)) for d in (-1, 1))
                cost = rng.random((high - low + 1, piece.shape[1] - w + 1)) * 0.01
                if done.any():
                    cost = np.nan_to_num(cv2.matchTemplate(piece[low : high + h], ratio[box], cv2.TM_SQDIFF, mask=mask), nan=1e6).clip(0) / mask.sum()
                away = abs(np.arange(low, high + 1) + lift - top) / ppm
                cost = (cost + 2e-3) * used[k][low : high + 1, : cost.shape[1]] * (1 + 4 * away)[:, None]
                r, c = np.unravel_index(cost.argmin(), cost.shape)
                choices.append((cost[r, c], k, low + r, c))
            _, k, r, c = min(choices)
            used[k][max(0, r - size // 3) : r + size // 3, max(0, c - size // 3) : c + size // 3] *= 1.8
            edge = cv2.distanceTransform(done.astype("u1"), cv2.DIST_L2, 5)
            share = np.where(done, (1 - edge / (0.5 * lap)).clip(0, 1), 1)[..., None]
            ratio[box] = ratio[box] * (1 - share) + pieces[k][0][r : r + h, c : c + w] * share
            known[box] = True


def paint(photos, patches):
    textures = {name: compose(name, patches[name], photos) for name in SOURCES}
    # One mortar band runs around the pond: bring the four walls closer to it.
    walls = ("valves", "far", "bank", "low")
    band = {}
    for name in walls:
        ppm, (low, high) = patches[name][2], POND["band"]
        band[name] = np.median(textures[name][int((0.02 - high) * ppm) : int((-low - 0.02) * ppm)].reshape(-1, 3), 0)
    middle = np.exp(np.mean([np.log(b) for b in band.values()], 0))
    # Neutral light: the shade of the pond is blue.
    middle = middle * 0.4 + middle.mean() * np.array([0.95, 1, 1.05]) * 0.6
    for name in walls:
        textures[name] = textures[name] * (middle / band[name]) ** np.array([0.75, 0.75, 0.75])
    grey = np.median(textures["bottom"].reshape(-1, 3), 0)
    textures["bottom"] = textures["bottom"] * (np.array([96, 118, 122]) / grey) ** 0.8
    # Outer faces: grass hid most of the concrete.
    build = lambda name, spare=(), tone=None, block=0.3: rebuild(name, textures.get(name), patches[name], spare, tone, block)
    textures["out valves"], valves, _ = build("out valves")
    textures["out bank"], bank, shade = build("out bank", valves)
    for name in ("out far", "out low"):
        textures[name], _, _ = build(name, bank + valves, shade)
    textures["ring"], _, _ = build("ring", valves, block=0.2)
    textures["chamber bank"], blocks, shade = build("chamber bank", block=0.22)
    for name in ("chamber front", "chamber low"):
        textures[name], _, _ = build(name, blocks, shade, 0.22)
    return textures


def obstacles():
    """What stands between the camera and the concrete, as (path, radius)."""
    cx, cy, brace = *FENCE["corner"], FENCE["brace"]
    posts = [(x, s * cy) for x in FENCE["long"] for s in (-1, 1)] + [(s * cx, y) for y in FENCE["short"] for s in (-1, 1)]
    corners = [(i * cx, j * cy) for i in (-1, 1) for j in (-1, 1)]
    things = [([(x, y, 0), (x, y, FENCE["post"])], 0.035) for x, y in posts + corners]
    for x, y in corners:
        for foot in ((x - np.sign(x) * brace, y), (x, y - np.sign(y) * brace)):
            things.append(([(*foot, 0), (x, y, 1.12)], 0.03))
    things += [(pipe["path"], pipe["diameter"] / 2 + 0.03) for pipe in POND["pipes"].values()]
    mouth, (x, y) = np.array(POND["pipes"]["inlet"]["path"][-1]), POND["pipes"]["inlet"]["falls"]
    things.append(([mouth + [(x - mouth[0]) * t, (y - mouth[1]) * t, -0.03 - 0.9 * t * t] for t in np.linspace(0, 1, 9)], 0.028))
    things += [([(0.32, 2.42, -0.5), (0.3, 2.42, 1.35)], 0.4), ([(2.92, 2.47, -1), (2.84, 2.31, 1.4)], 0.05)]
    return things


def main(scan, photos, out):
    photos, patches = shots(photos), surfaces()
    for shot in photos:
        shot.hide(obstacles())
    expose(photos, patches)
    textures = paint({shot.name: shot for shot in photos}, patches)
    coping = np.median(np.concatenate([textures[n].reshape(-1, 3) for n in textures if n.startswith("coping")]), 0)
    land, rise, tone = ground(load(scan), coping)
    gx, gy, height, _ = land
    read = lambda grid: lambda x, y: RegularGridInterpolator((gy, gx), grid, bounds_error=False, fill_value=None)(np.c_[y, x])

    def near(x, y):
        """Distance to the pipes lying on the ground."""
        out = np.full(len(x), 9.0)
        for name in ("supply", "feed", "drain"):
            path = np.array(POND["pipes"][name]["path"])[:, :2]
            for a, b in zip(path, path[1:]):
                t = (((x - a[0]) * (b - a)[0] + (y - a[1]) * (b - a)[1]) / ((b - a) ** 2).sum()).clip(0, 1)
                out = np.minimum(out, np.hypot(x - a[0] - t * (b - a)[0], y - a[1] - t * (b - a)[1]))
        return out

    def tint(x, y):
        rows, cols = ((Y1 - y) * PPM).astype(int), ((x - X0) * PPM).astype(int)
        return tone[rows.clip(0, tone.shape[0] - 1), cols.clip(0, tone.shape[1] - 1), ::-1]

    grow(out / "plants.glb", (X0, X1, Y0, Y1), (OX, OY), footprint, near, read(height), read(rise), tint)
    tri, uv, atlas = model(patches, textures, land)
    sides, shades = soil(*land[:3])
    print(f"triangles: {len(tri) + len(sides)}")
    glb(out / "scan.glb", tri, uv, sides, shades, atlas, 4096, 84)
    glb(out / "scan-2k.glb", tri, uv, sides, shades, atlas, 2048, 82)


if __name__ == "__main__":
    main(*map(Path, sys.argv[1:4]))
