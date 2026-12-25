"""Turn the private 3D scan of the pond into the block shown on the site.

Input: the raw OBJ archive kept in infra-private. Output: scan.glb and scan-2k.glb.
Everything outside the block is dropped, texture included: the fence carries
pictures of the landscape behind it, so its faces are removed and the site
draws the modelled fence instead.

Frame: metres, x along the pond (valves at -x), y towards the bank, z = 0 on the
coping. The GLB uses the units of wiring.py: 50 per metre, coping at 100.
"""

import io
import json
import struct
import subprocess
import sys
from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZipFile

import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
from scipy.sparse.linalg import spsolve

Image.MAX_IMAGE_PIXELS = None
METRE, COPING = 50, 100
# Scanner axes to pond axes, fitted on the four walls and the coping.
ALIGN = np.array([[-0.274587, -0.0, -0.961562, -1.709761], [-0.961562, 0.0, 0.274587, 0.983377], [-0.0, 1.0, -0.0, -1.73]])
X0, X1, Y0, Y1, BASE = -4.42, 4.2, -3.22, 3.22, -1.95
WATER = -1.445
CELL, PPM = 0.025, 220
ATLAS, PAD = 4096, 3
rng = np.random.default_rng(3)


def load(path):
    with ZipFile(path) as archive:
        names = archive.namelist()
        obj = archive.read(next(n for n in names if n.endswith(".obj"))).decode()
        photo = Image.open(io.BytesIO(archive.read(next(n for n in names if n.endswith(".jpg")))))
        photo = np.asarray(photo.convert("RGB"))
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
    pixels = np.c_[uvs[:, 0] * width, (1 - uvs[:, 1]) * height]
    return points[faces[:, :, 0]], pixels[faces[:, :, 1]], photo


def pieces(corners, digits):
    """Connected component of each triangle, welding equal corners."""
    _, weld = np.unique(corners.reshape(-1, corners.shape[-1]).round(digits), axis=0, return_inverse=True)
    k = weld.reshape(-1, 3)
    links = np.r_[k[:, 0], k[:, 1]], np.r_[k[:, 1], k[:, 2]]
    graph = coo_matrix((np.ones(2 * len(k)), links), shape=(weld.max() + 1,) * 2)
    return connected_components(graph, directed=False)[1][k[:, 0]]


def clean(tri, tex):
    """Keep the pond and its ground: no fence, no floating vegetation."""
    x, y, z = tri.mean(1).T
    keep = (abs(x) < 4.62) & (abs(y) < 3.53) & (z < 1.7) & (z > -2.2)
    tri, tex = tri[keep], tex[keep]
    label = pieces(tri, 4)
    keep = label == np.bincount(label).argmax()
    tri, tex = tri[keep], tex[keep]
    x, y, z = tri.mean(1).T
    top = tri[:, :, 2].max(1)
    normal = np.cross(tri[:, 1] - tri[:, 0], tri[:, 2] - tri[:, 0])
    area = np.linalg.norm(normal, axis=1)
    flat = abs(normal[:, 2]) / np.maximum(area, 1e-12)
    keep = ~((abs(x) < 3.8) & (abs(y) < 2.7) & (top > 0.06))
    keep &= ~((abs(x) < 2.9) & (abs(y) < 1.8) & (z < -1.6))
    # Ground is the lowest sheet of each 30 cm cell.
    outside = keep & ((abs(x) > 3.24) | (abs(y) > 2.15))
    cell = np.floor(np.c_[x, y] / 0.3).astype(int)
    keys, inverse = np.unique(cell, axis=0, return_inverse=True)
    inverse = inverse.reshape(-1)
    ground = np.full(len(keys), -9.0)
    for k in np.unique(inverse[outside]):
        ground[k] = np.percentile(z[outside & (inverse == k)], 15)
    lift = z - ground[inverse]
    chamber = (x < -3.2) & (x > -4.35) & (y > -1.5) & (y < 0.45)
    manhole = (x < -3.2) & (y > 1.9)
    wall = (abs(x) < 3.4) & (abs(y) < 2.31) & (z < 0.02)
    floating = (lift > 0.38) | ((lift > 0.2) & (flat < 0.3))
    keep &= ~(((abs(x) > 3.24) | (abs(y) > 2.15)) & ~chamber & ~manhole & ~wall & floating)
    tri, tex, area = tri[keep], tex[keep], area[keep]
    label = pieces(tri, 4)
    size = np.bincount(label, area)
    keep = size[label] > 0.7
    return tri[keep], tex[keep]


def raster(tri, tex, photo):
    """Top view: colour at PPM, height of the upper surface on the same grid."""
    height, width = int(7.2 * PPM), int(9.4 * PPM)
    depth, colour = np.full((height, width), -np.inf), np.zeros((height, width, 3), "uint8")
    q = np.stack([(tri[:, :, 0] + 4.7) * PPM, (3.6 - tri[:, :, 1]) * PPM], 2) - 0.5
    for p, z, t in zip(q, tri[:, :, 2], tex):
        low, high = np.ceil(p.min(0)).astype(int), np.floor(p.max(0)).astype(int)
        low, high = np.maximum(low, 0), np.minimum(high, (width - 1, height - 1))
        if (low > high).any():
            continue
        px, py = np.meshgrid(np.arange(low[0], high[0] + 1), np.arange(low[1], high[1] + 1))
        (a, b), (c, d) = p[1] - p[0], p[2] - p[0]
        det = a * d - b * c
        if abs(det) < 1e-9:
            continue
        u, v = px - p[0, 0], py - p[0, 1]
        w1, w2 = (u * d - v * c) / det, (v * a - u * b) / det
        inside = (w1 >= -1e-6) & (w2 >= -1e-6) & (w1 + w2 <= 1 + 1e-6)
        px, py, w1, w2 = px[inside], py[inside], w1[inside], w2[inside]
        level = z[0] + w1 * (z[1] - z[0]) + w2 * (z[2] - z[0])
        above = level > depth[py, px]
        px, py, w1, w2 = px[above], py[above], w1[above, None], w2[above, None]
        depth[py, px] = level[above]
        s = (t[0] + w1 * (t[1] - t[0]) + w2 * (t[2] - t[0])).astype(int)
        colour[py, px] = photo[s[:, 1].clip(0, photo.shape[0] - 1), s[:, 0].clip(0, photo.shape[1] - 1)]
    return depth, colour


def nearest(values, missing):
    index = nd.distance_transform_edt(missing, return_distances=False, return_indices=True)
    return values[tuple(index)]


def settle(tri, X, Y, H):
    """Flatten the water, stretch the foot of the walls to it, trim the coping."""
    floor = H.copy()
    gx, gy = np.meshgrid(X, Y)
    floor[(abs(gx) > 2.93) | (abs(gy) > 1.82) | (floor > -1.2)] = np.nan
    local = nd.percentile_filter(np.where(np.isnan(floor), -9, floor), 88, size=17)
    local = nd.gaussian_filter(nearest(local, local < -2), 4)
    x, y, z = np.moveaxis(tri, 2, 0)
    j = ((y - Y[0]) / CELL).astype(int).clip(0, len(Y) - 1)
    i = ((x - X[0]) / CELL).astype(int).clip(0, len(X) - 1)
    foot = local[j, i]
    t = (z + 1) / (foot + 1)
    low = -1 + t.clip(0, 1) * (WATER + 1) + np.where(t > 1, 0.08 * (z - foot), 0)
    intake = (x > -2.9) & (x < -2.05) & (y > 0.95) & (y < 1.5) & (z < -0.9)
    low = np.where(z < -1, low, z)
    low = np.where(intake, WATER, low).clip(WATER - 0.02)
    z = np.where((abs(x) < 3.02) & (abs(y) < 1.92), low, z)
    coping = ((abs(x) > 2.99) | (abs(y) > 1.89)) & (abs(x) < 3.27) & (abs(y) < 2.18)
    return np.stack([x, y, np.where(coping, np.minimum(z, 0.012), z)], 2)


def cut(tri, tex, axis, value, side):
    """Straight cut: split the triangles that cross the plane."""
    data = np.concatenate([tri, tex], 2)
    gap = side * (data[:, :, axis] - value)
    inside = (gap >= 0).sum(1)
    out = [data[inside == 3]]
    for count in (1, 2):
        rows = np.flatnonzero(inside == count)
        lone = np.argmax((gap[rows] >= 0) == (count == 1), 1)
        order = (lone[:, None] + np.arange(3)) % 3
        p, g = data[rows[:, None], order], gap[rows[:, None], order]
        ab, ac = (p[:, 0] + (g[:, 0] / (g[:, 0] - g[:, k]))[:, None] * (p[:, k] - p[:, 0]) for k in (1, 2))
        if count == 1:
            out.append(np.stack([p[:, 0], ab, ac], 1))
        else:
            out += [np.stack([ab, p[:, 1], p[:, 2]], 1), np.stack([ab, p[:, 2], ac], 1)]
    data = np.concatenate(out)
    return data[:, :, :3], data[:, :, 3:]


def laplace(mask, known, values, detail=None):
    """Fill the mask from its border, following the gradients of `detail`."""
    index = -np.ones(mask.shape, int)
    cells = np.argwhere(mask)
    index[mask] = np.arange(len(cells))
    right, degree = np.zeros((len(cells), values.shape[2])), np.zeros(len(cells))
    links = []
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


def sheet(X, Y, height, mask, step, scale):
    """Two triangles per cell whose four corners are in the mask."""
    tri, tex = [], []
    for j in range(0, len(Y) - step, step):
        for i in range(0, len(X) - step, step):
            ring = [(j, i), (j, i + step), (j + step, i + step), (j + step, i)]
            if all(mask[c] for c in ring):
                p = np.array([[X[b], Y[a], height[a, b]] for a, b in ring])
                t = np.c_[(p[:, 0] + 4.7) * PPM, (3.6 - p[:, 1]) * PPM] * scale
                tri += [p[[0, 1, 2]], p[[0, 2, 3]]]
                tex += [t[[0, 1, 2]], t[[0, 2, 3]]]
    return np.array(tri), np.array(tex)


def tiled(strip, rows, cols):
    """Seamless pattern: the strip and its mirror images."""
    strip = np.concatenate([strip, strip[::-1]])
    strip = np.concatenate([strip, strip[:, ::-1]], 1)
    return np.tile(strip, (rows // len(strip) + 1, cols // strip.shape[1] + 1, 1))[:rows, :cols]


def fill(X, Y, H, seen, colour):
    """Rebuild the ground the scanner missed, and a backing sheet below the rest."""
    gx, gy = np.meshgrid(X, Y)
    outside = (abs(gx) > 3.2) | (abs(gy) > 2.1)
    frame = (gx > X0 - 0.03) & (gx < X1 + 0.03) & (gy > Y0 - 0.03) & (gy < Y1 + 0.03)
    hole = nd.binary_dilation(np.isnan(H) & outside & frame, iterations=2) & outside & frame
    known = ~np.isnan(H) & outside & (np.nan_to_num(H) <= 0.45)
    height = np.where(known, H, np.nan)
    height[hole] = laplace(hole, known & ~hole, np.nan_to_num(H)[:, :, None])[:, 0]
    rough = nd.gaussian_filter(rng.normal(size=H.shape), 2)
    height[hole] += (rough * 0.022 / rough.std() * (nd.distance_transform_edt(hole) / 6).clip(0, 1))[hole] - 0.006
    # Grass copied from a well scanned strip, blended into the surroundings.
    colour = colour.astype(float)
    rows, cols = colour.shape[:2]
    big = np.asarray(Image.fromarray(hole[::-1]).resize((cols, rows), Image.NEAREST))
    strip = colour[int(6.05 * PPM) : int(6.75 * PPM), int(2.5 * PPM) : int(6.3 * PPM)]
    colour[big] = laplace(big, seen & ~big, colour, tiled(strip, rows, cols)).clip(0, 255)
    # Same for the gaps in the bottom of the pond, with its own leaves.
    px, py = np.meshgrid((np.arange(cols) + 0.5) / PPM - 4.7, 3.6 - (np.arange(rows) + 0.5) / PPM)
    gap = nd.binary_dilation(~seen, iterations=3) & (abs(px) < 2.93) & (abs(py) < 1.83)
    strip = colour[int(2.8 * PPM) : int(4.4 * PPM), int(3.2 * PPM) : int(6.2 * PPM)]
    colour[gap] = laplace(gap, seen & ~gap, colour, tiled(strip, rows, cols)).clip(0, 255)
    seen = seen | gap
    colour = nearest(colour, ~(seen | big)).round().astype("uint8")
    patch = sheet(X, Y, height, hole & (gx >= X0) & (gx <= X1) & (gy >= Y0) & (gy <= Y1), 1, 1)
    solid = nearest(height, np.isnan(height))
    backing = nd.gaussian_filter(nd.minimum_filter(solid, 7), 1.5) - 0.02
    pond = (abs(gx) < 2.97) & (abs(gy) < 1.87)
    backing[pond] = WATER - 0.03
    around = (gx >= X0) & (gx <= X1) & (gy >= Y0) & (gy <= Y1) & (pond | (abs(gx) > 3.05) | (abs(gy) > 1.96))
    half = np.asarray(Image.fromarray(colour).resize((cols // 2, rows // 2), Image.LANCZOS))
    print(f"ground rebuilt: {hole.sum() * CELL**2:.1f} m2")
    return (*patch, colour), (*sheet(X, Y, backing, around, 2, 0.5), half)


def pack(layers):
    """Copy each texture island to the atlas, pixel for pixel, and nothing else."""
    jobs = []
    for n, (tri, tex, source) in enumerate(layers):
        label = pieces(tex, 3)
        order = np.argsort(label, kind="stable")
        for faces in np.split(order, np.flatnonzero(np.diff(label[order])) + 1):
            p = tex[faces].reshape(-1, 2)
            low, high = np.floor(p.min(0)).astype(int) - 1, np.ceil(p.max(0)).astype(int) + 1
            jobs.append((*(high - low + 2 * PAD)[::-1], n, faces, low))
    jobs.sort(key=lambda job: (-job[0], -job[1]))
    atlas, used = np.zeros((ATLAS, ATLAS, 3), "uint8"), np.zeros((ATLAS, ATLAS), bool)
    placed, skyline, bottom = [np.zeros_like(tex) for _, tex, _ in layers], [(0, 0, ATLAS)], 0
    for height, width, n, faces, low in jobs:
        best = None
        for start, (x, _, _) in enumerate(skyline):
            if x + width > ATLAS:
                break
            y, k = 0, start
            while k < len(skyline) and skyline[k][0] < x + width:
                y, k = max(y, skyline[k][1]), k + 1
            if best is None or y < best[1]:
                best = x, y
        x, y = best
        if y + height > ATLAS:
            sys.exit("atlas too small")
        line = [(x, y + height, width)]
        for a, b, w in skyline:
            if a < x:
                line.append((a, b, min(w, x - a)))
            if a + w > x + width:
                line.append((max(a, x + width), b, a + w - max(a, x + width)))
        skyline, bottom = sorted(line), max(bottom, y + height)
        _, tex, source = layers[n]
        mask = Image.new("L", (int(width) - 2 * PAD, int(height) - 2 * PAD))
        draw = ImageDraw.Draw(mask)
        for corner in (tex[faces] - low - 0.5).tolist():
            draw.polygon([tuple(c) for c in corner], fill=1, outline=1)
        v, u = np.nonzero(nd.binary_dilation(np.asarray(mask) > 0, np.ones((3, 3))))
        rows, cols = (v + low[1]).clip(0, source.shape[0] - 1), (u + low[0]).clip(0, source.shape[1] - 1)
        atlas[y + PAD + v, x + PAD + u], used[y + PAD + v, x + PAD + u] = source[rows, cols], True
        placed[n][faces] = tex[faces] - low + (x + PAD, y + PAD)
    size = min(ATLAS, bottom // 4 * 4 + 4)
    atlas = nearest(atlas, ~used)[:size]
    # A little contrast and colour: the scanner exposes for the sky.
    tone = ((atlas / 255 - 0.018) / 0.93).clip(0, 1) ** 0.93
    grey = (tone @ [0.299, 0.587, 0.114])[:, :, None]
    atlas = ((grey + (tone - grey) * 1.14).clip(0, 1) * 255).round().astype("uint8")
    print(f"atlas: {len(jobs)} islands, {ATLAS} x {size}")
    return atlas, np.concatenate(placed) / (ATLAS, size)


def soil(tri):
    """Sides of the block, from the cut edges down to a flat base."""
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

    for axis, value, side in ((0, X0, -1), (0, X1, 1), (1, Y0, -1), (1, Y1, 1)):
        along = 1 - axis
        low, high = (Y0, Y1) if axis == 0 else (X0, X1)
        line = np.linspace(low, high, int((high - low) / 0.03) + 1)
        top = np.full(len(line), -9.0)
        for i, j in ((0, 1), (1, 2), (2, 0)):
            on = (abs(tri[:, i, axis] - value) < 1e-4) & (abs(tri[:, j, axis] - value) < 1e-4)
            for p, q in zip(tri[on][:, i], tri[on][:, j]):
                a, b = sorted((p, q), key=lambda e: e[along])
                m = (line >= a[along] - 1e-6) & (line <= b[along] + 1e-6)
                slope = (b[2] - a[2]) / max(b[along] - a[along], 1e-6)
                top[m] = np.maximum(top[m], a[2] + slope * (line[m] - a[along]))
        top = np.interp(line, line[top > -5], top[top > -5])
        for n in range(len(line) - 1):
            for k in range(5):
                ring = [(n, k), (n + 1, k), (n + 1, k + 1), (n, k + 1)]
                points = []
                for m, d in ring:
                    p = np.array([value, value, max(top[m] - depths[d], BASE)])
                    p[along] = line[m]
                    points.append(p)
                add(points, [shade(p, d) for p, (_, d) in zip(points, ring)], axis, side)
    base = [np.array([x, y, BASE]) for x, y in ((X0, Y0), (X0, Y1), (X1, Y1), (X1, Y0))]
    add(base, [tones[2]] * 4, 2, -1)
    return np.array(out), np.array(shades)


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
    primitives = [
        primitive(0, tri, TEXCOORD_0=uv),
        primitive(1, sides, NORMAL=np.repeat(normal[:, None], 3, 1), COLOR_0=shades),
    ]
    image = Image.fromarray(atlas)
    picture = io.BytesIO()
    image.resize((width, image.height * width // image.width), Image.LANCZOS).save(picture, "WEBP", quality=quality, method=6)
    picture = view(picture.getvalue())
    data.extend(b"\0" * (-len(data) % 4))
    rough = {"metallicFactor": 0, "roughnessFactor": 1}
    scene = {
        "asset": {"version": "2.0"},
        "extensionsUsed": ["KHR_materials_unlit", "EXT_texture_webp"],
        "scenes": [{"nodes": [0]}],
        "nodes": [{"name": "scan", "mesh": 0}],
        "meshes": [{"primitives": primitives}],
        "materials": [
            {
                "name": "scan",
                "doubleSided": True,
                "pbrMetallicRoughness": {"baseColorTexture": {"index": 0}, **rough},
                "extensions": {"KHR_materials_unlit": {}},
            },
            {"name": "soil", "pbrMetallicRoughness": rough},
        ],
        "textures": [{"sampler": 0, "extensions": {"EXT_texture_webp": {"source": 0}}}],
        "samplers": [{"magFilter": 9729, "minFilter": 9987, "wrapS": 33071, "wrapT": 33071}],
        "images": [{"bufferView": picture, "mimeType": "image/webp"}],
        "accessors": accessors,
        "bufferViews": views,
        "buffers": [{"byteLength": len(data)}],
    }
    text = json.dumps(scene).encode()
    text += b" " * (-len(text) % 4)
    with TemporaryDirectory() as temp:
        raw = Path(temp) / "raw.glb"
        header = struct.pack("<4sII", b"glTF", 2, 28 + len(text) + len(data))
        chunks = (struct.pack("<I4s", len(c), kind) + c for c, kind in ((text, b"JSON"), (bytes(data), b"BIN\0")))
        raw.write_bytes(header + b"".join(chunks))
        options = ["-kn", "-km", "-cc", "-ce", "ext", "-vp", "15", "-vt", "14"]
        subprocess.run(["gltfpack", "-i", raw, "-o", path, *options], check=True)
    print(f"{path.name}: {path.stat().st_size / 1e6:.2f} MB")


def main(source, out):
    tri, tex, photo = load(source)
    tri, tex = clean(tri, tex)
    depth, colour = raster(tri, tex, photo)
    X, Y = (np.arange(-a, a, CELL) + CELL / 2 for a in (4.7, 3.6))
    rows, cols = ((3.6 - Y) * PPM).astype(int), ((X + 4.7) * PPM).astype(int)
    H = depth[rows][:, cols]
    H[np.isinf(H)] = np.nan
    tri = settle(tri, X, Y, H)
    for axis, value, side in ((0, X0, 1), (0, X1, -1), (1, Y0, 1), (1, Y1, -1)):
        tri, tex = cut(tri, tex, axis, value, side)
    layers = [(tri, tex, photo), *fill(X, Y, H, np.isfinite(depth), colour)]
    atlas, uv = pack(layers)
    tri = np.concatenate([layer[0] for layer in layers])
    # The rebuilt ground stops at a cell: stretch it to the cut.
    for axis, value in ((0, X0), (0, X1), (1, Y0), (1, Y1)):
        tri[:, :, axis] = np.where(abs(tri[:, :, axis] - value) < 0.03, value, tri[:, :, axis])
    sides, shades = soil(tri)
    print(f"triangles: {len(tri) + len(sides)}")
    glb(out / "scan.glb", tri, uv, sides, shades, atlas, 4096, 86)
    glb(out / "scan-2k.glb", tri, uv, sides, shades, atlas, 2048, 84)


main(Path(sys.argv[1]), Path(sys.argv[2]))
