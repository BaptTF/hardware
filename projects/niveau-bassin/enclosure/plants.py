"""Grass, dry tufts and broom around the pond, as instanced ribbons.

Shapes, colours and places follow the site photos. The 3D scan gives the height
and tint of each tuft. Broom is kept lower than on site: it would hide the pond.
"""

import json
import struct

import numpy as np

METRE, COPING = 50, 100
# Tip colours matched to the photos (sRGB), and share of the scan in the final tint.
KINDS = {
    "long": {"colour": (226, 200, 152), "scan": 0.3, "shape": dict(count=30, length=0.62, width=0.011, spread=0.09, lean=(0.1, 0.55), bend=(0.7, 1.9), steps=4)},
    "tuft": {"colour": (216, 205, 186), "scan": 0.4, "shape": dict(count=42, length=0.38, width=0.0105, spread=0.13, lean=(0.1, 1.0), bend=(0.1, 0.9), steps=2)},
    "short": {"colour": (200, 183, 150), "scan": 0.5, "shape": dict(count=16, length=0.16, width=0.011, spread=0.12, lean=(0.2, 1.1), bend=(0.2, 0.9), steps=2)},
    "broom": {"colour": (168, 180, 108), "scan": 0.0, "shape": dict(count=210, length=0.85, width=0.012, spread=0.17, lean=(0.0, 0.5), bend=(-0.25, 0.2), steps=2)},
}
# Tufts per square metre and mix on each side of the pond.
SIDES = {
    "valves": (46, {"long": 0.72, "tuft": 0.28}),
    "bank": (58, {"tuft": 0.82, "long": 0.18}),
    "far": (50, {"tuft": 0.5, "long": 0.5}),
    "low": (50, {"tuft": 0.6, "long": 0.4}),
}
BROOM = [(-2.9, -2.95, 0.8), (-2.2, -3.08, 0.75), (-1.0, -3.02, 0.85), (0.3, -3.08, 0.7), (1.6, -3.02, 0.8), (2.6, -2.95, 0.85), (3.85, -1.3, 0.95), (3.9, -2.6, 1)]
VARIANTS = 4


def pack(scene, data):
    """Binary glTF."""
    text = json.dumps(scene, separators=(",", ":")).encode()
    text += b" " * (-len(text) % 4)
    data = bytes(data) + b"\0" * (-len(data) % 4)
    chunks = b"".join(struct.pack("<I4s", len(c), kind) + c for c, kind in ((text, b"JSON"), (data, b"BIN\0")))
    return struct.pack("<4sII", b"glTF", 2, 12 + len(chunks)) + chunks


def linear(colour):
    c = np.asarray(colour, float).clip(0, 255) / 255
    return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)


def tuft(rng, count, length, width, spread, lean, bend, steps):
    """Tapered blades, dark at the foot: positions in scene units, colours, triangles."""
    points, tones, faces = [], [], []
    t = np.linspace(0, 1, steps + 1)
    for _ in range(count):
        turn, foot = rng.uniform(0, 2 * np.pi), spread * rng.random() ** 0.5
        away, face = turn + rng.normal(0, 0.6), rng.uniform(0, np.pi)
        angle = rng.uniform(*lean) + rng.uniform(*bend) * t**1.4
        step = length * rng.uniform(0.5, 1) / steps
        out = np.r_[0, np.cumsum(np.sin(angle[:-1]))] * step
        up = np.r_[0, np.cumsum(np.cos(angle[:-1]))] * step - 0.03
        x = foot * np.cos(turn) + out * np.cos(away)
        y = foot * np.sin(turn) + out * np.sin(away)
        half = width / 2 * (1 - t) ** 0.5
        first = len(points)
        hue = np.array([1, 0.97, 0.9]) if rng.random() < 0.8 else np.array([0.92, 0.97, 0.82])
        light = rng.uniform(0.72, 1.06) * hue
        for i in range(steps + 1):
            for side in (-1, 1) if i < steps else (0,):
                px, py = x[i] + side * half[i] * np.cos(face), y[i] + side * half[i] * np.sin(face)
                points.append((px * METRE, up[i] * METRE, -py * METRE))
                tones.append(linear(255 * (0.42 + 0.58 * t[i] ** 0.75) * light))
        for i in range(steps - 1):
            a = first + 2 * i
            faces += [(a, a + 1, a + 3), (a, a + 3, a + 2)]
        a = first + 2 * (steps - 1)
        faces.append((a, a + 1, a + 2))
    return np.array(points, "<f4"), np.array(tones, "<f4"), np.array(faces, "<u2")


def scatter(rng, box, density):
    (x0, x1, y0, y1), pitch = box, density**-0.5
    x, y = (a.ravel() for a in np.meshgrid(np.arange(x0, x1, pitch), np.arange(y0, y1, pitch)))
    return x + rng.uniform(0, pitch, len(x)), y + rng.uniform(0, pitch, len(y))


def grow(path, box, outer, blocked, near, height, rise, tint):
    """`height`, `rise` and `tint` read the ground at any point; `near` is the distance to a pipe."""
    rng = np.random.default_rng(11)
    (x0, x1, y0, y1), (ox, oy) = box, outer
    spots = {kind: [] for kind in KINDS}

    def plant(kind, x, y, size):
        # The scanner measured the top of the plants: taller where it saw them taller.
        tall = size * np.interp(rise(x, y), [-0.05, 0.12, 0.4], [0.75, 1, 1.4]) * rng.uniform(0.75, 1.25, len(x))
        # Uneven patches, as on site.
        patch = (np.sin(1.9 * x + 0.7 * y) + np.sin(2.3 * y - 1.3 * x + 1.7) + np.sin(3.7 * x + 2.9 * y)) / 3
        tall = tall * (1 + 0.3 * patch)
        tall = np.where(near(x, y) < 0.16, tall * 0.45, tall)
        own, share = np.array(KINDS[kind]["colour"], float), KINDS[kind]["scan"]
        seen = tint(x, y)
        seen = seen * (own.mean() / np.maximum(seen.mean(1), 30))[:, None]
        spots[kind].append(np.c_[x, y, height(x, y), tall, (own * (1 - share) + seen * share) * (rng.uniform(0.86, 1.14, len(x)) * (1 + 0.14 * patch))[:, None]])

    sides = {"valves": (x0, -ox, y0, y1), "far": (ox, x1, y0, y1), "bank": (-ox, ox, oy, y1), "low": (-ox, ox, y0, -oy)}
    inside = lambda x, y, m: (x > x0 + m) & (x < x1 - m) & (y > y0 + m) & (y < y1 - m)
    for name, area in sides.items():
        density, mix = SIDES[name]
        x, y = scatter(rng, area, density)
        ok = inside(x, y, 0.05) & ~blocked(x, y, 0.1)
        x, y = x[ok], y[ok]
        kind = rng.choice(list(mix), len(x), p=list(mix.values()))
        for k in mix:
            plant(k, x[kind == k], y[kind == k], 0.8 if name != "valves" and k == "long" else 1)
    x, y = scatter(rng, box, 90)
    ok = inside(x, y, 0.02) & ~blocked(x, y, 0.03)
    plant("short", x[ok], y[ok], 1)
    x, y, size = np.array(BROOM).T
    plant("broom", x, y, size)

    data, views, accessors, meshes, nodes = bytearray(), [], [], [], [{"name": "plants", "children": []}]

    def add(array, kind, code, target=None, bounds=False):
        data.extend(b"\0" * (-len(data) % 4))
        views.append({"buffer": 0, "byteOffset": len(data), "byteLength": array.nbytes, **({"target": target} if target else {})})
        data.extend(array.tobytes())
        extra = {"min": array.min(0).tolist(), "max": array.max(0).tolist()} if bounds else {}
        accessors.append({"bufferView": len(views) - 1, "componentType": code, "count": len(array), "type": kind, **extra})
        return len(accessors) - 1

    total = blades = 0
    for kind, rows in spots.items():
        rows = rng.permutation(np.concatenate(rows))
        for k in range(VARIANTS):
            points, tones, faces = tuft(rng, **KINDS[kind]["shape"])
            part = rows[k::VARIANTS]
            if not len(part):
                continue
            attributes = {"POSITION": add(points, "VEC3", 5126, 34962, True), "COLOR_0": add(tones, "VEC3", 5126, 34962)}
            meshes.append({"primitives": [{"attributes": attributes, "indices": add(faces.reshape(-1), "SCALAR", 5123, 34963), "material": 0}]})
            turn = rng.uniform(0, np.pi, len(part))
            place = np.c_[part[:, 0] * METRE, COPING + part[:, 2] * METRE, -part[:, 1] * METRE].astype("<f4")
            spin = np.c_[0 * turn, np.sin(turn), 0 * turn, np.cos(turn)].astype("<f4")
            size = np.repeat(part[:, 3:4], 3, 1).astype("<f4")
            instances = {"TRANSLATION": add(place, "VEC3", 5126), "ROTATION": add(spin, "VEC4", 5126), "SCALE": add(size, "VEC3", 5126), "_COLOR_0": add(linear(part[:, 4:]).astype("<f4"), "VEC3", 5126)}
            nodes.append({"mesh": len(meshes) - 1, "extensions": {"EXT_mesh_gpu_instancing": {"attributes": instances}}})
            nodes[0]["children"].append(len(nodes) - 1)
            total += len(part) * len(faces)
            blades += len(part) * KINDS[kind]["shape"]["count"]
    path.write_bytes(pack({
        "asset": {"version": "2.0"},
        "extensionsUsed": ["KHR_materials_unlit", "EXT_mesh_gpu_instancing"],
        "scene": 0,
        "scenes": [{"nodes": [0]}],
        "nodes": nodes,
        "meshes": meshes,
        "materials": [{"name": "plants", "doubleSided": True, "pbrMetallicRoughness": {"metallicFactor": 0}, "extensions": {"KHR_materials_unlit": {}}}],
        "accessors": accessors,
        "bufferViews": views,
        "buffers": [{"byteLength": len(data)}],
    }, data))
    print(f"{path.name}: {blades} blades, {total} triangles, {path.stat().st_size / 1e6:.2f} MB")
