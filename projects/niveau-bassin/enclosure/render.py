import json
import os
import random
import sys
from math import cos, pi, radians, sin
from pathlib import Path

import bpy
from mathutils import Matrix, Vector

sys.path.insert(0, str(Path(__file__).resolve().parent))
from wiring import (
    ARM,
    CASE,
    CASE_B,
    COPING,
    DETAIL,
    MAST,
    METRE,
    PROBE,
    SOUTH,
    kit,
    pond,
    station,
)

survey = json.loads(
    (Path(__file__).resolve().parents[1] / "assets/bassin.json").read_text()
)

work = Path(sys.argv[-2])
mode = sys.argv[-1]
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = "CYCLES"
scene.render.film_transparent = True
scene.view_settings.view_transform = "AgX"
scene.view_settings.look = "AgX - Medium High Contrast"
scene.world = bpy.data.worlds.new("sky")
scene.world.color = (0.45, 0.51, 0.57)
font = (
    bpy.data.fonts.load(os.environ["NB_FONT"])
    if "NB_FONT" in os.environ
    else bpy.data.fonts[0]
)
groups = {}
lights = []


def material(code, metal=0, roughness=0.36):
    m = bpy.data.materials.new(code)
    m.use_nodes = True
    surface = m.node_tree.nodes.get("Principled BSDF").inputs
    surface["Base Color"].default_value = tuple(
        (int(code[i : i + 2], 16) / 255) ** 2.2 for i in (0, 2, 4)
    ) + (1,)
    surface["Metallic"].default_value = metal
    surface["Roughness"].default_value = roughness
    return m


black = material("16191d")
ink = material("343a40")
abs_black = material("30343b", 0.04, 0.47)
petg = material("92a6b3", 0.08, 0.55)
rubber = material("262a31", 0, 0.61)
white = material("faf8ef")
shell = material("deded7", 0.05, 0.49)
rim = material("adb4b6")
teal = material("036958", 0.15)
terminal = material("019679")
gold = material("f6bc51", 0.68)
steel = material("d0d4da", 0.72)
tin = material("f1efeb", 0.78)
red = material("e33328")
blue = material("2081d6")
yellow = material("ffbc22")
orange = material("fc571c")
cell = material("125290")
water = material("7f8f7c", 0, 0.06)
water.node_tree.nodes.get("Principled BSDF").inputs["Alpha"].default_value = 0.34
concrete = material("a39a88", 0, 0.9)
coping = material("c4b8a2", 0, 0.9)
render_wall = material("7f786b", 0, 0.9)
mortar = material("c3c1b8", 0, 0.8)
stained = material("55524c", 0, 0.9)
tide = material("7d6e5c", 0, 0.9)
sand = material("a89f7c", 0, 0.9)
leaf = material("3d332b", 0, 0.9)
block = material("99968b", 0, 0.95)
rust = material("6f5148", 0.1, 0.8)
rust_dark = material("5f372d", 0.2, 0.75)
pvc = material("c3cad3", 0, 0.38)
pipe = material("7d8b9b", 0, 0.42)
crusted = material("85807b", 0, 0.95)
copper = material("6b4a3f", 0.25, 0.7)
bore = material("15120f", 0, 1)
stream = material("e6eef2", 0, 0.08)
stream.node_tree.nodes.get("Principled BSDF").inputs["Alpha"].default_value = 0.5
lake = material("4f8f95", 0, 0.05)
lake.node_tree.nodes.get("Principled BSDF").inputs["Alpha"].default_value = 0.4
silver = material("c9ced2", 0.8, 0.3)
module = material("2c4f86", 0.1, 0.5)
galvanised = material("b4bbc0", 0.55, 0.45)
wire = material("8d9598", 0.2, 0.75)
earth = material("776349", 0, 1)
heath = material("a39670", 0, 1)
tint = heath.node_tree.nodes.new("ShaderNodeVertexColor")
tint.layer_name = "tint"
heath.node_tree.links.new(
    tint.outputs["Color"], heath.node_tree.nodes["Principled BSDF"].inputs["Base Color"]
)
grass = material("cbbb8b", 0, 1)
broom = [material(code, 0, 1) for code in ("a3b05c", "b9bd6e", "8c9a58")]
oak = material("b5733f", 0, 1)


def group(name):
    global parent
    parent = bpy.data.objects.new(name, None)
    scene.collection.objects.link(parent)
    groups[name] = parent
    return parent


def finish(o, p, m, bevel=0):
    o.parent = parent
    o.location = p
    o.data.materials.append(m)
    if bevel:
        mod = o.modifiers.new("edge", "BEVEL")
        mod.width = bevel
        mod.segments = 3 if mode != "glb" else 2
        mod.harden_normals = True
        o.modifiers.new("normals", "WEIGHTED_NORMAL")
    return o


def box(x, y, z, w, d, h, m, b=0):
    bpy.ops.mesh.primitive_cube_add(size=1)
    o = bpy.context.object
    for v in o.data.vertices:
        v.co.x *= w
        v.co.y *= d
        v.co.z *= h
    return finish(o, (x, y, z), m, b)


def cyl(x, y, z, r, h, m, b=0, n=28, axis=False):
    bpy.ops.mesh.primitive_cylinder_add(vertices=n, radius=r, depth=h)
    o = finish(bpy.context.object, (x, y, z), m, b)
    if axis:
        o.rotation_euler.x = pi / 2
    return o


def cut(o, tool):
    mod = o.modifiers.new("hole", "BOOLEAN")
    mod.operation = "DIFFERENCE"
    mod.object = tool
    bpy.context.view_layer.objects.active = o
    bpy.ops.object.modifier_move_to_index(modifier=mod.name, index=0)
    bpy.ops.object.modifier_apply(modifier=mod.name)
    bpy.data.objects.remove(tool, do_unlink=True)


def label(x, y, z, text, size, m=white, rot=0):
    d = bpy.data.curves.new("label", "FONT")
    d.body = text
    d.font = font
    d.size = size
    d.align_x = d.align_y = "CENTER"
    d.resolution_u = 4
    o = bpy.data.objects.new("label", d)
    scene.collection.objects.link(o)
    o.rotation_euler.z = rot
    finish(o, (x, y, z), m)
    return o


def cable(pts, r, m):
    d = bpy.data.curves.new("wire", "CURVE")
    d.dimensions = "3D"
    d.bevel_depth = r
    d.bevel_resolution = 2
    d.use_fill_caps = True
    s = d.splines.new("POLY")
    s.points.add(len(pts) - 1)
    for v, p in zip(s.points, pts):
        v.co = (*p, 1)
    o = bpy.data.objects.new("cable", d)
    scene.collection.objects.link(o)
    finish(o, (0, 0, 0), m)


def screw(x, y, z, r=2.9):
    cyl(x, y, z, r, 1.35, steel, 0.35)
    for a in [0, pi / 2]:
        box(x, y, z + 0.69, r * 1.4, 0.53, 0.08, ink).rotation_euler.z = a


def point_at(path, t):
    """Point at a fraction of the length of a path."""
    points = [Vector(p) for p in path]
    lengths = [(b - a).length for a, b in zip(points, points[1:])]
    rest = t * sum(lengths)
    for a, b, length in zip(points, points[1:], lengths):
        if rest <= length:
            return tuple(a.lerp(b, rest / length))
        rest -= length
    return tuple(points[-1])


def tube(path, diameter, m):
    """Open pipe along surveyed points: outer skin, rim and dark bore."""
    points = [Vector(pond(*p)) for p in path]
    r = diameter / 2 * METRE
    n, vertices, faces, tones = 20, [], [], []
    ahead = [(points[min(i + 1, len(points) - 1)] - points[max(i - 1, 0)]).normalized() for i in range(len(points))]
    side = ahead[0].orthogonal().normalized()
    rings = []
    for p, d in zip(points, ahead):
        side = (side - d * side.dot(d)).normalized()
        rings.append((p, d, side, d.cross(side)))
    p, d, u, v = rings[-1]
    layers = [(*ring, r) for ring in rings] + [(p, d, u, v, r * 0.9), (p - d * r * 2.4, d, u, v, r * 0.9)]
    for p, d, u, v, w in layers:
        vertices += [p + w * (cos(2 * pi * k / n) * u + sin(2 * pi * k / n) * v) for k in range(n)]
    for i in range(len(layers) - 1):
        for k in range(n):
            a, b = i * n + k, i * n + (k + 1) % n
            faces.append((a, b, b + n, a + n))
            tones.append(1 if i == len(layers) - 2 else 0)
    faces.append(tuple((len(layers) - 1) * n + k for k in range(n)))
    tones.append(1)
    o = mesh(vertices, faces, [m, bore], tones)
    for face in o.data.polygons:
        face.use_smooth = len(face.vertices) == 4


def heltec():
    box(0, 0, -0.72, 22.6, 58.08, 1.44, black, 0.56)
    for side in [-1, 1]:
        x = 10.16 * side
        for i in range(20):
            y = 22.12 - 2.54 * i
            cyl(x, y, 0.02, 0.84, 0.1, gold)
            cyl(x, y, 0.1, 0.59, 0.12, steel)
            box(x, y, 0.19, 0.58, 0.58, 0.46, tin, 0.07)
            box(x, y, -2.66, 2.47, 2.47, 2.48, ink, 0.11)
            box(x, y, -6, 0.62, 0.62, 7.5, gold)
        box(side * 9.21, 26, 0.61, 3.64, 4.05, 1.21, steel, 0.23)
        box(side * 11, 26, 0.62, 1.7, 2.46, 1.11, rubber, 0.2)
    box(0, 26.62, 1.57, 9.18, 7.6, 3.16, steel, 0.68)
    box(0, 30.42, 1.57, 7.82, 0.15, 2.34, black, 0.08)
    box(0, 30.56, 1.57, 6, 0.18, 0.5, rim)
    box(0, 26.4, -3, 6.1, 5.1, 3.15, white, 0.25)
    for x in [-0.625, 0.625]:
        box(x, 29, -3, 0.78, 0.15, 1.28, ink)
    box(0, -3, 1.21, 14.6, 35, 2.48, steel, 0.36)
    box(0, -3, 2.47, 13.8, 34.1, 0.07, white)
    label(0, -2.8, 2.54, "ESP32-S3 + SX1262", 2.76, black, -pi / 2)
    label(4.7, -14, 2.54, "HELTEC", 2.11, black, -pi / 2)
    label(-5, 6, 2.54, "LoRa + WiFi + BLE", 1.43, ink, -pi / 2)
    for y, s in [(11, "V3"), (-15, "EU868")]:
        box(4.6 if y > 0 else -5, y, 2.53, 3, 7.1, 0.08, ink)
        label(4.6 if y > 0 else -5, y, 2.6, s, 1.6, white, -pi / 2)
    for x, y in [(6.4, 17.5), (-6.4, -19)]:
        box(x, y, 0.35, 3, 3, 0.7, shell, 0.1)
        cyl(x, y, 0.96, 1.2, 0.92, gold, 0.13)
        cyl(x, y, 1.44, 0.79, 0.1, black)
        cyl(x, y, 1.5, 0.22, 0.15, gold)
    for x in [-5.8, -3.7, -1.6, 0.5, 2.6]:
        box(x, 18.36, 0.39, 1.6, 0.77, 0.81, ink, 0.1)
        box(x, 20, 0.39, 1.6, 0.8, 0.8, steel, 0.1)
    box(0, -25.1, 0.91, 15.4, 6.12, 1.76, steel, 0.31)
    box(1.8, -24.72, 1.84, 9.23, 4.36, 0.12, black)
    box(1.5, -24, 1.95, 6.15, 2.9, 0.12, steel)


def antenna(x, y, z, length):
    for shift, r, h, m, n in [
        (-8, 1.95, 9, rubber, 32),
        (-5.8, 5, 2.2, gold, 6),
        (0, 3.14, 13, gold, 32),
        (0.45, 5.0, 0.85, steel, 36),
        (2.1, 5.2, 2.4, gold, 6),
        (8.6, 4.7, 7, gold, 6),
        (17, 5.5, 10, rubber, 32),
        (24, 4.3, 7, black, 32),
        (29 + length / 2, 3.88, length, rubber, 36),
    ]:
        cyl(x, y + shift, z, r, h, m, 0.46, n, True)
    for i in range(4):
        cyl(x, y + 14 + i * 2, z, 5.78, 0.72, black, 0.25, 32, True)
    cyl(x, y + 27, z, 4.4, 2, orange, 0.21, 32, True)


def gland(x, y, z):
    for shift, r, h, n in [
        (5, 9.3, 4, 6),
        (-0.7, 8.9, 1.4, 36),
        (-6, 7, 11, 32),
        (-13, 9, 9, 6),
        (-18, 6, 3, 32),
    ]:
        cyl(x, y + shift, z, r, h, rubber, 0.4, n, True)


def bare(name):
    g = group(name)
    bpy.ops.import_scene.gltf(filepath=str(work / f"{name}.glb"))
    o = next(o for o in bpy.context.selected_objects if o.type == "MESH")
    assert all(abs(a * 1000 - b) < 0.03 for a, b in zip(o.dimensions, (70, 64, 1.66)))
    o.parent = g
    o.location = (22, 3, 17)
    o.scale = (1000,) * 3
    for i, m in enumerate([gold, white, teal, material("68623c")]):
        o.data.materials[i] = m


def headers():
    for x in [20.84, 41.16]:
        for i in range(20):
            y = 28.5 - i * 2.54
            box(x, y, 22.86, 2.53, 2.53, 8.5, black, 0.1)
            box(x, y, 27.14, 1.43, 1.43, 0.1, steel)
            box(x, y, 27.21, 0.78, 0.78, 0.1, black)
            cyl(x, y, 16.7, 0.82, 0.7, tin, 0.28)
            box(x, y, 16, 0.6, 0.6, 1.42, steel, 0.1)


def terminal_block(x, y, turn=0):
    """One 5.08 mm pole. The wire enters from -y, or from -x with a quarter turn."""
    before = set(scene.objects)
    box(0, 0, 24.8, 5.06, 9.8, 12.4, terminal, 0.3)
    cyl(0, 0.5, 31, 2.02, 0.14, teal)
    screw(0, 0.5, 30.86, 1.7)
    box(0, -4.91, 23.3, 3.41, 0.2, 4.8, black, 0.1)
    cyl(0, 0, 16.56, 1.17, 1, steel, 0.44)
    place = Matrix.Translation((x, y, 0)) @ Matrix.Rotation(turn, 4, "Z")
    for o in set(scene.objects) - before:
        o.matrix_basis = place @ o.matrix_basis


def leads(*pads, h=2.6):
    for x, y in pads:
        cyl(x, y, 18.6 + h / 2 - 1.2, 0.31, h + 2.4, tin)
        cyl(x, y, 16.6, 0.8, 0.76, steel, 0.21)


def resistor(x, y, bands, along=True):
    """Axial part, 7.62 mm between leads, starting at x, y."""
    turn = 0 if along else -pi / 2
    end = (x + 7.62, y) if along else (x, y - 7.62)
    leads((x, y), end, h=1.4)
    place = Matrix.Translation((x, y, 20)) @ Matrix.Rotation(turn, 4, "Z")
    before = set(scene.objects)
    cyl(3.81, 0, 0, 0.3, 7.9, tin).rotation_euler.y = pi / 2
    cyl(3.81, 0, 0, 1.25, 6.3, blue, 0.12).rotation_euler.y = pi / 2
    for i, m in enumerate(bands):
        cyl(1.6 + i * 1.1, 0, 0, 1.29, 0.42, m, 0.1).rotation_euler.y = pi / 2
    for o in set(scene.objects) - before:
        o.matrix_basis = place @ o.matrix_basis


def disc(x, y, dx, dy, m=orange):
    """Ceramic capacitor, 5 mm between leads."""
    leads((x, y), (x + dx, y + dy), h=2)
    w, d = (5.4, 2.3) if dx else (2.3, 5.4)
    box(x + dx / 2, y + dy / 2, 22.6, w, d, 5, m, 0.8)


def diode(x, y, flip=False):
    """DO-41 body, 10.16 mm between leads. The band marks the cathode."""
    leads((x, y), (x + 10.16, y), h=1.6)
    cyl(x + 5.08, y, 20.2, 0.36, 10.4, tin).rotation_euler.y = pi / 2
    cyl(x + 5.08, y, 20.2, 1.35, 5.2, black, 0.15).rotation_euler.y = pi / 2
    cyl(x + (6.76 if flip else 3.4), y, 20.2, 1.38, 0.9, rim).rotation_euler.y = pi / 2


def pcb():
    bare("board")
    group("sockets")
    headers()
    for x, y in [(-2.6, -6), (2.4, -6), (9, 3), (16.62, 3)]:
        cyl(x, y, 18.6, 0.31, 6.5, tin)
        cyl(x, y, 16.6, 0.8, 0.76, steel, 0.21)
    box(-0.1, -6, 22.2, 6, 2.4, 5.8, orange, 0.83)
    for x, r, h, m in [
        (12.81, 1.25, 6.3, blue),
        (10.7, 1.29, 0.42, material("784924")),
        (11.8, 1.29, 0.42, black),
        (13, 1.29, 0.42, red),
        (15, 1.29, 0.42, gold),
    ]:
        cyl(x, 3, 20.95, r, h, m, 0.12).rotation_euler.y = pi / 2
    for i in range(4):
        terminal_block(-1.6 + i * 5.08, -22.5)
    # NB-B: 4-20 mA loop for the submerged probe.
    bare("boardB")
    group("socketsB")
    headers()
    for i in range(3):
        terminal_block(-1 + i * 5.08, -23.4)
    for i in range(4):
        terminal_block(-7.4, 23 - i * 5.08, -pi / 2)
    brown = material("784924")
    resistor(3.5, -7, [brown, black, black, black, black])
    resistor(3.5, -3.6, [brown, black, red, gold])
    resistor(44.1, 26, [orange, orange, brown, gold])
    resistor(46.2, 0, [teal, blue, brown, gold])
    resistor(17.3, -11.6, [brown, black, teal, gold], False)
    leads((16.79, -22.2), (14.25, -22.2), h=1)
    cyl(16.79, -22.2, 22.4, 1.25, 6.3, blue, 0.12)
    disc(51.9, 16.3, -5, 0)
    disc(15.3, -2.4, 0, -5)
    disc(14.25, -19, 0, 5)
    disc(54.7, 7, 0, 5)
    disc(46, -11.6, 5, 0)
    disc(53.2, -16.7, -5, 0)
    diode(1.2, -14.4)
    diode(3, -10.7)
    diode(-11, 1, True)
    diode(-11, -3, True)
    leads((45.6, 22.9), (45.6, 20.36), (53.22, 20.36), (53.22, 22.9), h=1.5)
    box(49.41, 21.63, 21.1, 6.4, 4.58, 3.65, black, 0.25)
    cyl(47, 23.1, 22.95, 0.45, 0.08, rim)
    leads(*((47.2, 11.3 - i * 2.54) for i in range(4)), h=1)
    box(49.06, 7.5, 24, 6, 11.6, 10.16, black, 0.3)
    label(49.06, 7.5, 29.13, "24 V", 2.2, white, pi / 2)
    leads(*((46 + i * 2.54, -4.4) for i in range(3)), h=4)
    cyl(48.54, -4.4, 24.6, 2.35, 4.6, black, 0.2)
    leads(*((16, 25 - i * 2.54) for i in range(10)), h=5)
    box(16, 13.57, 19.85, 2.5, 25.4, 2.5, black, 0.1)
    box(8.8, 13.57, 21.9, 17.2, 28, 1.6, module, 0.2)
    box(8.4, 13.57, 23.2, 3, 3, 1, black, 0.1)
    label(4.2, 13.57, 22.75, "ADS1115", 2.3, white, pi / 2)
    for i in range(10):
        cyl(16, 25 - i * 2.54, 22.75, 0.85, 0.12, gold)
    g = group("stick")
    g.location = (31, 6.38, 31.02)
    heltec()


def enclosure(name, w, d, h, wall, color):
    group(name)
    depth = h - 12
    body = box(0, 0, depth / 2, w, d, depth, color, 4.8)
    cut(body, box(0, 0, depth / 2 + 5, w - 2 * wall, d - 2 * wall, depth - 4, color, 2))
    for x, side, z, r in [(6, -1, 24, 6.3), (50, 1, 36, 3.25)]:
        cut(body, cyl(x, side * d / 2, z, r, 16, black, axis=True))
    if name != "backup":
        cut(body, cyl(-39, -d / 2, 37, 6.3, 16, black, axis=True))
    corners = [(i * (w / 2 - 7), j * (d / 2 - 7)) for i in [-1, 1] for j in [-1, 1]]
    for x, y in corners:
        cyl(x, y, depth / 2, 5.2, depth, color, 0.46)
        cyl(x, y, depth, 2.17, 0.21, black)
    for x in [-54, 54]:
        for y in [-39, 39]:
            cyl(x, y, 5, 3.7, 4, rim, 0.32)
    if name == "backup":
        return
    group(name + "Lid")
    seal = box(0, 0, depth + 0.75, w - 1, d - 1, 1.5, black, 0.7)
    cut(seal, box(0, 0, depth, w - 9, d - 9, 6, black))
    box(0, 0, h - 5.3, w, d, 10.6, color, 4.7)
    for x, y in corners:
        cyl(x, y, h, 4.17, 0.2, rubber)
        screw(x, y, h, 3.2)
    box(0, 0, h + 0.12, 88, 41, 0.26, black, 0.12)
    box(-36, 0, h + 0.31, 2.8, 27, 0.15, orange)
    label(1, 8, h + 0.31, "BASSIN     /     01", 7.8)
    label(1, -1, h + 0.31, "NB-A    •    868.1 MHz", 4.18)
    label(1, -10, h + 0.31, "NB-A       |       M8      /      5 V", 3.5, rim)


def outdoor():
    enclosure("base", 150, 110, 70, 3.5, abs_black)
    enclosure("ivory", 180, 125, 66, 5, shell)
    enclosure("backup", 150, 110, 70, 3.5, abs_black)
    group("plate")
    bpy.ops.wm.stl_import(filepath=str(work / "platine.stl"))
    finish(bpy.context.object, (0, 0, 7), petg, 0.18)
    group("bolts")
    for x in [-9, 53]:
        for y in [-25, 31]:
            screw(x, y, 19.1)
    group("plateBolts")
    for x in [-54, 54]:
        for y in [-39, 39]:
            screw(x, y, 10.7)
    group("pack")
    box(-39, 0, 21.7, 38, 72, 20, cell, 6.6)
    for x in [-48, -30]:
        cyl(x, 0, 21.7, 9.42, 69, cell, 1, 40, True)
    for y in [-17, 17]:
        box(-39, y, 32.4, 39.3, 9.8, 1.4, rubber, 0.66)
        for x in [-60.6, -17.4]:
            box(x, y, 19.7, 1.4, 9.8, 25, rubber, 0.61)
            box(
                x + (-1 if x > -39 else 1) * 1.63,
                y,
                31.55,
                4.17,
                9.8,
                1.4,
                rubber,
                0.44,
            )
    box(-39, 0, 31.84, 30, 20, 0.27, white, 0.13)
    label(-39, 4.8, 32.02, "Li-ion    1S2P", 3.7, black)
    label(-39, -0.7, 32.02, "3.7 V   /   6 800 mAh", 2.54, ink)
    label(-39, -5.47, 32.02, "P R O T E C T E D", 1.9, ink)
    box(31, 37.2, 28, 5.92, 4.62, 3.35, white, 0.26)
    for suffix, y in [("", 55), ("Ivory", 62.5)]:
        group("radio" + suffix)
        antenna(50, y, 36, 49)
        bpy.ops.mesh.primitive_torus_add(major_radius=4.2, minor_radius=0.8)
        finish(bpy.context.object, (50, y - 4.1, 36), orange).rotation_euler.x = pi / 2
        group("sensorPort" + suffix)
        gland(6, -y, 24)
        group("solarPort" + suffix)
        gland(-39, -y, 37)
    group("coax")
    cyl(37.4, 23.88, 33, 1.4, 1.68, gold, 0.27)
    group("breather")
    cyl(37, -57.4, 24, 8, 4.4, rubber, 0.5, 6, True)
    cyl(37, -60.4, 24, 6.6, 2, black, 0.4, 32, True)
    cyl(37, -49.6, 24, 8, 3.4, rubber, 0.4, 6, True)
    box(-38, -41, 15, 46, 16, 9, white, 3)
    label(-38, -41, 19.6, "SILICA GEL", 4, ink)
    group("cells")
    box(-39, 0, 23.5, 31, 57, 3, black, 0.6)
    for y in (-27.5, 27.5):
        box(-39, y, 23.5, 31, 2, 27, black, 0.6)
    for x in (-46.4, -31.6):
        for z in (16.9, 30.1):
            flip = 1 if (x < -39) == (z < 23) else -1
            cyl(x, -flip * 2, z, 7, 44, cell, 0.5, 32, True)
            cyl(x, flip * 22, z, 7, 4, gold, 0.5, 32, True)
            cyl(x, flip * 25, z, 2.6, 2.4, steel, 0.2, 20, True)
    for y in (-15, 15):
        box(-39, y, 37.9, 33.5, 9.8, 1.4, rubber, 0.5)
        for x in (-55.6, -22.4):
            box(x, y, 23.6, 1.4, 9.8, 27.2, rubber, 0.5)
    group("loop")
    cyl(125, 58.5, 22, 6.5, 9, rubber, 0.8, 32, True)
    cyl(125, 5, 22, 13, 98, silver, 0.8, 48, True)
    for y in (46, -24):
        cyl(125, y, 22, 13.15, 1, rim, 0.2, 48, True)
    cyl(125, -52, 22, 12.4, 16, black, 1.6, 40, True)
    for i in range(6):
        a = pi / 3 * i
        cyl(125 + 12 * sin(a), -52, 22 + 12 * cos(a), 1.7, 1.4, ink).rotation_euler.y = a
    label(125, 12, 35.1, "0-2 m   4-20 mA", 4.4, ink, pi / 2)
    group("probe")
    cyl(9, -35, 23, 1.19, 5, rubber, 0.3, 24, True)
    box(141, -34, 22, 65, 30, 16, rubber, 3.5)
    for x in [104.5, 177.5]:
        ear = box(x, -34, 18, 12, 11, 3.21, rubber, 1.54)
        cut(ear, cyl(x, -34, 18, 1.76, 7, rubber))
    for x in [123.5, 158.5]:
        cyl(x, -34, 31, 9.4, 3, black, 0.66)
        cyl(x, -34, 34, 7.2, 4.2, ink, 0.66)
        cyl(x, -34, 36.15, 6.05, 0.35, rubber, 0.16)
    cyl(141, -53, 22, 3.65, 14, rubber, 0.65, 26, True)
    for i in range(4):
        cyl(141, -51 - i * 2, 22, 4, 0.88, black, 0.2, 26, True)


def indoor():
    group("house")
    box(0, 0, 1.5, 54, 86, 3, ink, 1.3)
    for i in [-1, 1]:
        box(25.5 * i, 0, 12, 3, 86, 24, ink, 1.3)
        box(i * 16.5, 41.5, 12, 18, 3, 24, ink, 1.25)
        box(0, -41.5, 12, 50, 3, 24, ink, 1.25)
        box(i * 11.8, 0, 6.7, 3.4, 50, 8, ink, 1)
        for j in [-1, 1]:
            cyl(i * 20, j * 36, 13, 3.1, 21, ink, 0.56)
            cyl(i * 20, j * 36, 23.6, 1.16, 0.1, rim)
    antenna(13, 42, 16, 52)
    cyl(6.4, 17.5, 15.65, 1.4, 1.68, gold, 0.27)
    box(0, 38, 15.1, 12, 17, 6, white, 1.4)
    group("receiver")
    heltec()
    parent.location.z = 13.6
    for o in parent.children:
        if o.location.z < -2 and abs(o.location.x) > 9:
            o.hide_render = True


def mesh(vertices, faces, materials, tones=None):
    d = bpy.data.meshes.new("mesh")
    d.from_pydata(vertices, [], faces)
    for m in materials:
        d.materials.append(m)
    for i, face in enumerate(d.polygons):
        face.material_index = tones[i] if tones else 0
    o = bpy.data.objects.new("mesh", d)
    scene.collection.objects.link(o)
    o.parent = parent
    return o


def paint(o, colors=None):
    # White where a material does not use the tint: glTF multiplies by it.
    layer = o.data.color_attributes.new("tint", "FLOAT_COLOR", "POINT")
    layer.data.foreach_set("color", colors or [1] * 4 * len(o.data.vertices))


def upright(o):
    """Light thin leaves like the ground below them."""
    o.data.normals_split_custom_set([(0, 0, 1)] * len(o.data.loops))
    o.visible_shadow = o.visible_diffuse = False


def rods(lines, r, m, n=4):
    vertices, faces = [], []
    for a, b in lines:
        a, b = Vector(a), Vector(b)
        turn = (b - a).to_track_quat("Z", "Y")
        k = len(vertices)
        for p in (a, b):
            for i in range(n):
                t = 2 * pi * (i + 0.5) / n
                vertices.append(p + turn @ Vector((r * cos(t), r * sin(t), 0)))
        faces += [
            (k + i, k + (i + 1) % n, k + n + (i + 1) % n, k + n + i) for i in range(n)
        ]
    return mesh(vertices, faces, [m])


def slab(x0, x1, y0, y1, z0, z1, m, b=0):
    a, c = pond(x0, y0, z0), pond(x1, y1, z1)
    return box(
        *((i + j) / 2 for i, j in zip(a, c)), *(abs(j - i) for i, j in zip(a, c)), m, b
    )


def reduced(build, origin, turn):
    before = set(scene.objects)
    build()
    place = (
        Matrix.Translation(origin)
        @ Matrix.Rotation(turn, 4, "Z")
        @ Matrix.Scale(DETAIL, 4)
    )
    for o in set(scene.objects) - before:
        o.matrix_basis = place @ o.matrix_basis


def blades(rng, x, y, z, height, spread, count, width):
    vertices, faces = [], []
    for _ in range(count):
        t, lean = rng.uniform(0, 2 * pi), spread * rng.random() ** 0.6
        h, w = height * rng.uniform(0.6, 1), rng.uniform(0, pi)
        k = len(vertices)
        dx, dy = width * cos(w), width * sin(w)
        fx, fy = x + 0.25 * lean * cos(t), y + 0.25 * lean * sin(t)
        vertices += [
            pond(fx - dx, fy - dy, z),
            pond(fx + dx, fy + dy, z),
            pond(x + lean * cos(t), y + lean * sin(t), z + h),
        ]
        faces.append((k, k + 1, k + 2))
    return vertices, faces


def height(x, y):
    """Catmull-Rom interpolation of the surveyed ground."""
    g = survey["ground"]

    def spline(axis, value, at):
        n = len(axis)
        i = max(0, min(n - 2, sum(v <= value for v in axis) - 1))
        t = (value - axis[i]) / (axis[i + 1] - axis[i])
        a, b, c, d = (at(max(0, min(n - 1, i + k))) for k in (-1, 0, 1, 2))
        return b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)))

    return spline(g["y"], y, lambda j: spline(g["x"], x, lambda i: g["z"][j][i]))


def on_ground(path, lift):
    """Lay a pipe on the surveyed ground and across the manhole lid."""
    (mx, my, top), r = survey["manhole"]["at"], survey["manhole"]["radius"]
    points = []
    for (x0, y0), (x1, y1) in zip(path, path[1:]):
        for i in range(8):
            x, y = x0 + (x1 - x0) * i / 8, y0 + (y1 - y0) * i / 8
            lid = (x - mx) ** 2 + (y - my) ** 2 < r**2
            points.append((x, y, (top if lid else height(x, y)) + lift))
    return points


def land():
    rng = random.Random(4)
    group("land")
    g = survey["ground"]
    lx, ly = (n / 2 + survey["wall"] for n in survey["inside"])
    split = lambda v: sorted(
        {round(a + (b - a) * k / 3, 4) for a, b in zip(v, v[1:]) for k in range(4)}
    )
    xs, ys = split(g["x"]), split(g["y"])
    near = lambda x, y: abs(x) < lx + 0.1 and abs(y) < ly + 0.1
    vertices = [
        pond(x, y, height(x, y) + (0 if near(x, y) else rng.uniform(-0.025, 0.025)))
        for y in ys
        for x in xs
    ]
    faces, n = [], len(xs)
    for j in range(len(ys) - 1):
        for i in range(n - 1):
            x, y = (xs[i] + xs[i + 1]) / 2, (ys[j] + ys[j + 1]) / 2
            if abs(x) > lx or abs(y) > ly:
                k = j * n + i
                faces.append((k, k + 1, k + n + 1, k + n))
    ground = mesh(vertices, faces, [heath])
    colors = []
    dry, green, bare = ((0.42, 0.35, 0.18), (0.24, 0.24, 0.1), (0.5, 0.43, 0.27))
    for x, y, _ in vertices:
        x, y = x / METRE, y / METRE
        wave = sin(1.7 * x + 0.9 * y) + sin(1.9 * y - 1.1 * x) + rng.uniform(-0.8, 0.8)
        other = green if wave < 0 else bare
        t = min(0.85, abs(wave) / 2.4)
        colors += [(1 - t) * a + t * b for a, b in zip(dry, other)] + [1]
    paint(ground, colors)
    for face in ground.data.polygons:
        face.use_smooth = True
    # Cut edges of the block of ground.
    rows = len(ys)
    rim = [*range(n), *range(2 * n - 1, rows * n, n)]
    rim += [*range(rows * n - 2, (rows - 1) * n - 1, -1), *range((rows - 2) * n, 0, -n)]
    edge = [vertices[k] for k in rim]
    m = len(edge)
    side = mesh(
        edge + [(x, y, 14) for x, y, _ in edge],
        [((i + 1) % m, i, m + i, m + (i + 1) % m) for i in range(m)],
        [earth],
    )
    paint(side)
    plants = [([], []) for _ in range(4)]

    def grow(kind, *args):
        v, f = blades(rng, *args)
        k = len(plants[kind][0])
        plants[kind][0].extend(v)
        plants[kind][1].extend(tuple(i + k for i in face) for face in f)

    x0, x1, y0, y1 = g["x"][0], g["x"][-1], g["y"][0], g["y"][-1]
    (a, b), (c, d) = survey["chamber"]["x"], survey["chamber"]["y"]
    (mx, my, _), mr = survey["manhole"]["at"], survey["manhole"]["radius"]

    def built(x, y):
        chamber = a - 0.15 < x < b + 0.1 and c - 0.15 < y < d + 0.15
        drain = -4.4 < x < -3.1 and abs(y - 0.33 - 0.27 * (-3.24 - x)) < 0.12
        return chamber or drain or (x - mx) ** 2 + (y - my) ** 2 < (mr + 0.15) ** 2

    # Dry grass everywhere, broom on the lower bank as on site.
    for _ in range(420):
        x, y = rng.uniform(x0 + 0.2, x1 - 0.2), rng.uniform(y0 + 0.2, y1 - 0.2)
        if (abs(x) > lx + 0.15 or abs(y) > ly + 0.15) and not built(x, y):
            grow(3, x, y, height(x, y) - 0.03, rng.uniform(0.12, 0.34), 0.2, 8, 0.013)
    # Tall dry grass around the valve chamber.
    for _ in range(90):
        x, y = rng.uniform(x0 + 0.15, -lx - 0.15), rng.uniform(-2.6, 2.4)
        if not built(x, y):
            grow(3, x, y, height(x, y) - 0.03, rng.uniform(0.35, 0.6), 0.26, 16, 0.011)
    for i in range(15):
        x = -2.6 + i * 0.47 + rng.uniform(-0.15, 0.15)
        y = -2.85 - 0.42 * (i % 2) + rng.uniform(-0.1, 0.1)
        if x0 < x < x1:
            grow(i % 3, x, y, height(x, y) - 0.05, rng.uniform(0.8, 1.25), 0.5, 230, 0.011)
    for (v, f), m in zip(plants, [*broom, grass]):
        plant = mesh(v, f, [m])
        upright(plant)
        paint(plant)
    group("oak")
    x, y = 0.32, 2.42
    z = height(x, y)
    rods([(pond(x, y, z - 0.1), pond(x - 0.04, y, 1.35))], 0.7, earth, 5)
    twigs, leaves, faces = [], [], []
    for i in range(16):
        a, h = i * 2.4, z + 0.55 + i * 0.09
        reach = 0.42 - 0.02 * i
        end = (x + reach * cos(a), y + 0.75 * reach * sin(a), h + 0.16)
        twigs.append((pond(x - 0.02, y, h), pond(*end)))
        for _ in range(15):
            t = rng.uniform(0.25, 1.1)
            p = Vector(
                pond(*(s + t * (e - s) for s, e in zip((x, y, h), end)))
            ) + Vector([rng.uniform(-3, 3) for _ in range(3)])
            u, v = (Vector([rng.uniform(-1, 1) for _ in range(3)]).normalized() for _ in "ab")
            k = len(leaves)
            leaves += [p, p + 2 * u + 1.4 * v, p + 4.4 * u, p + 2 * u - 1.4 * v]
            faces.append((k, k + 1, k + 2, k + 3))
    rods(twigs, 0.22, earth, 3)
    upright(mesh(leaves, faces, [oak]))


def tank():
    rng = random.Random(7)
    group("pond")
    (length, width), t = survey["inside"], survey["wall"]
    x, y = length / 2, width / 2
    low, high = survey["floor"]
    # One structural shell, then the coatings seen in the photos.
    for s in (-1, 1):
        slab(s * (x + 0.02), s * (x + t), -y - t, y + t, -1.7, -0.03, concrete)
        slab(-x - 0.02, x + 0.02, s * (y + 0.02), s * (y + t), -1.7, -0.03, concrete)
        slab(s * x, s * (x + t), -y - t, y + t, -0.03, 0, coping, 0.4)
        slab(-x, x, s * y, s * (y + t), -0.03, 0, coping, 0.4)
        for z0, z1, m, out in [
            (-1.6, survey["tide"], tide, 0),
            (survey["tide"], survey["band"][0], stained, 0),
            (*survey["band"], mortar, 0.012),
            (survey["band"][1], -0.03, render_wall, 0),
        ]:
            slab(s * (x - out), s * (x + 0.02), -y, y, z0, z1, m)
            slab(-x, x, s * (y - out), s * (y + 0.02), z0, z1, m)

    def bottom(a, b):
        # Slight unevenness, always under the film of water.
        wave = sin(2.3 * a + 1.1 * b) + sin(1.7 * b - 3.1 * a) + sin(4.3 * b + 0.8 * a)
        return low + (a + x) / length * (high - low) + 0.003 * wave

    n, m = 60, 38
    grid = [
        (-x + length * i / n, -y + width * j / m) for j in range(m + 1) for i in range(n + 1)
    ]
    mesh(
        [pond(a, b, bottom(a, b)) for a, b in grid],
        [
            (k, k + 1, k + n + 2, k + n + 1)
            for k in (j * (n + 1) + i for j in range(m) for i in range(n))
        ],
        [sand],
    )
    leaves, faces = [], []
    for _ in range(420):
        a, b, r = rng.uniform(-x + 0.1, x - 0.1), rng.uniform(-y + 0.1, y - 0.1), rng.random() * pi
        z = bottom(a, b) + 0.008
        k = len(leaves)
        leaves += [
            pond(a + s * cos(r + d), b + s * sin(r + d), z)
            for d, s in ((0, 0.042), (pi / 2, 0.018), (pi, 0.042), (3 * pi / 2, 0.018))
        ]
        faces.append((k, k + 1, k + 2, k + 3))
    mesh(leaves, faces, [leaf])
    level = survey["water"]
    mesh(
        [pond(a, b, level) for a, b in ((-x, -y), (x, -y), (x, y), (-x, y))],
        [(0, 1, 2, 3)],
        [water],
    )
    chamber = survey["chamber"]
    (a, b), (c, d), (z0, z1) = chamber["x"], chamber["y"], chamber["z"]
    slab(a + 0.05, b, c + 0.05, d - 0.05, -1.3, z0 - 0.01, block)
    sheet = [(a, c, z0), (b, c, z1), (b, d, z1), (a, d, z0)]
    mesh(
        [pond(px, py, z + e) for e in (-0.02, 0) for px, py, z in sheet],
        [(3, 2, 1, 0), (4, 5, 6, 7), *((i, (i + 1) % 4, 4 + (i + 1) % 4, 4 + i) for i in range(4))],
        [rust],
    )
    for u, v in ((0.12, 0.9), (0.52, 0.95)):
        px = a + u * (b - a)
        z = z0 + u * (z1 - z0) + 0.012
        rods([(pond(px, c + 0.08, z), pond(px, c + v * (d - c), z))], 0.9, rust_dark)
    (a, b, c), r = survey["manhole"]["at"], survey["manhole"]["radius"] * METRE
    px, py, pz = pond(a, b, c)
    cyl(px, py, pz / 2, r, pz, block, 0.6, 40)
    bpy.ops.mesh.primitive_torus_add(major_radius=r * 0.52, minor_radius=0.35, major_segments=40, minor_segments=4)
    finish(bpy.context.object, (px, py, pz), stained)
    group("pipes")
    pipes = survey["pipes"]
    for name, m in (("overflow", pvc), ("inlet", pvc), ("intake", crusted), ("supply", pipe), ("feed", pvc), ("drain", pvc)):
        tube(pipes[name]["path"], pipes[name]["diameter"], m)
    # Union and sleeve near the end of the intake.
    path, wide = pipes["intake"]["path"], pipes["intake"]["diameter"]
    for start, end, extra, m in ((0.555, 0.625, 0.004, copper), (0.63, 0.74, 0.003, pvc)):
        tube([point_at(path, start + (end - start) * k / 4) for k in range(5)], wide + extra, m)
    # Water running from the inlet, slightly pushed away from the wall.
    (x1, y1, z1), (x2, y2) = pipes["inlet"]["path"][-1], pipes["inlet"]["falls"]
    level, drop = survey["water"], z1 - 0.02 - survey["water"]
    reach = [(x1 + (x2 - x1) * t, y1 + (y2 - y1) * t, z1 - 0.02 - drop * t * t) for t in (k / 10 for k in range(11))]
    for k, r in ((-1, 0.12), (0, 0.24), (1, 0.14)):
        cable([pond(a + 0.008 * k, b, c) for a, b, c in reach], r, stream)
    a, b, _ = reach[-1]
    for r, w in ((1.8, 0.12), (3.6, 0.07)):
        bpy.ops.mesh.primitive_torus_add(major_radius=r, minor_radius=w, major_segments=40, minor_segments=4)
        finish(bpy.context.object, pond(a, b, level + 0.002), stream)
    group("posts")
    fence = survey["fence"]
    cx, cy = fence["corner"]
    posts = [(px, s * cy) for px in fence["long"] for s in (-1, 1)]
    posts += [(s * (cx + 0.02), py) for py in fence["short"] for s in (-1, 1)]
    posts += [(i * cx, j * cy) for i in (-1, 1) for j in (-1, 1)]
    for px, py in posts:
        sx, sy = (1 if px > 0 else -1), (1 if py > 0 else -1)
        if abs(py) == cy:
            slab(px - 0.02, px + 0.02, py + sy * 0.016, py + sy * 0.02, -0.02, fence["post"], galvanised)
            slab(px - 0.02, px - 0.016, py - 0.02, py + 0.02, -0.02, fence["post"], galvanised)
        else:
            slab(px + sx * 0.016, px + sx * 0.02, py - 0.02, py + 0.02, -0.02, fence["post"], galvanised)
            slab(px - 0.02, px + 0.02, py - 0.02, py - 0.016, -0.02, fence["post"], galvanised)
    d, top = fence["brace"], fence["height"]
    rods(
        [
            (pond(*foot, 0), pond(i * cx, j * cy, 1.12))
            for i in (-1, 1)
            for j in (-1, 1)
            for foot in ((i * (cx - d), j * cy), (i * cx, j * (cy - d)))
        ],
        0.75,
        galvanised,
    )
    # 55 mm chain link. One opening is centred on the arm and its probe.
    group("fence")
    pitch, lines = fence["mesh"] * 2**0.5, []
    ax, az = ARM[0] / METRE, (ARM[1] - 0.47 - COPING) / METRE
    for along, half in ((0, cx), (1, cy)):
        for s in (-1, 1):
            off = s * ((cy if along == 0 else cx) - 0.026)
            for slope in (-1, 1):
                k = ax - slope * az + pitch / 2 if along == 0 else 0
                k -= pitch * int((k + half + top) / pitch)
                while k < half + top:
                    # u = k + slope * z, clipped to the panel
                    ends = sorted((e - k) * slope for e in (-half, half))
                    z0, z1 = max(0.01, ends[0]), min(top, ends[1])
                    if z1 - z0 > 0.01:
                        pair = [(k + slope * z, off, z) for z in (z0, z1)]
                        if along:
                            pair = [(v, u, z) for u, v, z in pair]
                        lines.append([pond(*p) for p in pair])
                    k += pitch
            for z in (0.02, 0.6, top):
                pair = [(-half, off, z), (half, off, z)]
                if along:
                    pair = [(v, u, z) for u, v, z in pair]
                lines.append([pond(*p) for p in pair])
    rods(lines, 0.07, wire, 3)


def case_parts(name="NB-A"):
    box(0, 0, 0, 38, 18, 28, abs_black, 2.1)
    box(0, -10, 0, 37, 2, 27, ink, 1)
    box(0, -11.2, 0, 24, 1, 11, black, 0.4)
    box(-10, -11.83, 0, 1.22, 0.3, 8, orange)
    label(1, -11.9, 0, name, 5).rotation_euler.x = pi / 2
    for x in [-16, 16]:
        for z in [-11, 11]:
            cyl(x, -11, z, 0.82, 0.5, steel, 0.1, 16, True)
    cyl(12, 0, 15, 1.65, 3, gold, 0.12)
    cyl(12, 0, 25, 1.23, 18, rubber, 0.34)
    cyl(8, 0, -15, 2, 5, ink, 0.35, 6)


def site():
    land()
    tank()
    x, y = (n * METRE for n in survey["sensor"]["post"])
    arm, z = ARM
    group("site")
    reduced(case_parts, CASE, -pi / 2)
    for h in (-1.9, 1.9):
        box(x - 1.25, CASE[1] - 0.4, CASE[2] + h, 0.5, 7.6, 0.8, steel)
    tip = survey["sensor"]["at"][1] * METRE
    box(arm, (y + tip - 1) / 2, z, 1, y - tip + 3.4, 1, steel, 0.08)
    box((arm + x) / 2, y + 0.2, z, 3.6, 0.4, 2.4, steel)
    box((arm + x) / 2, y - 0.4, z + 28.6, 3.4, 0.4, 1.4, steel)
    rods([((arm, y - 0.4, z + 28.6), (arm, y - 30, z + 0.5))], 0.35, steel)
    # 84.6 x 29.6 x 18.5 mm probe screwed under the arm, along it: both pass
    # together through one opening of the fence.
    box(arm, tip, z - 0.6, 0.6, 4.23, 0.2, rubber, 0.05)
    box(arm, tip, z - 0.81, 1.48, 3.18, 0.62, rubber, 0.15)
    for s in (-0.85, 0.85):
        cyl(arm, tip + s, z - 1.22, 0.45, 0.2, black, 0.04, 20)
        cyl(arm, tip + s, z - 1.37, 0.31, 0.1, ink, 0, 20)
    group("echo")
    level = COPING + survey["water"] * METRE
    for i in range(12):
        cyl(arm, tip, level + 5 + i * 6, 0.32, 3.4, orange, 0, 8)
    # Outer ring: nominal 60 degree beam at this level.
    for r, w, m in [(4, 0.3, white), (10, 0.3, white), (18, 0.3, white), ((105 - level) * 0.577, 0.45, orange)]:
        bpy.ops.mesh.primitive_torus_add(major_radius=r, minor_radius=w, major_segments=56, minor_segments=4)
        finish(bpy.context.object, (arm, tip, level + 0.3), m)


def site_b():
    """Station on the post by the valve chamber, probe hung from outside the fence."""
    group("siteB")
    x, y = -3.15 * METRE, survey["fence"]["short"][1] * METRE
    reduced(lambda: case_parts("NB-B"), CASE_B, -pi / 2)
    for h in (-1.9, 1.9):
        box(x - 1.2, y, CASE_B[2] + h, 0.5, 7.6, 0.8, steel)
    # Stainless grip on the post, split sleeve over the edge of the wall.
    cyl(-160.7, 31.42, 116, 0.42, 3, steel, 0.1, 16)
    box(-159.4, 32, 116, 2.4, 0.5, 0.8, steel, 0.1)
    px, py, z = PROBE
    cyl(px, py, z + 5.3, 0.36, 0.8, rubber, 0.08, 20)
    cyl(px, py, z + 2.6, 0.65, 4.8, silver, 0.06, 28)
    cyl(px, py, z - 0.15, 0.62, 0.8, black, 0.1, 24)
    group("summer")
    (length, width), level = survey["inside"], survey["overflow"]["invert"]
    a, b = length / 2 - 0.013, width / 2 - 0.013
    mesh(
        [pond(i, j, level) for i, j in ((-a, -b), (a, -b), (a, b), (-a, b))],
        [(0, 1, 2, 3)],
        [lake],
    )
    group("column")
    top = COPING + level * METRE
    for i in range(7):
        cyl(px, py - 4, z + 2.4 + i * 5, 0.32, 3, orange, 0, 8)
    rods([((px, py - 6, h), (px, py - 1.4, h)) for h in (z, top)], 0.32, orange, 8)


def bracket():
    box(0, -5, 32.4, 22, 1, 30, steel, 0.4)
    for z in (24.4, 40.4):
        cyl(0, 0, z, 5.6, 2.8, tin, 0.2)
        box(0, -5.9, z, 21, 1.3, 2.8, tin, 0.2)
        box(5, -6.7, z, 5, 1.8, 3.5, steel, 0.3)


def solar_cells():
    box(0, 0, -1, 35, 55, 0.65, steel, 0.2)
    box(0, 0, 0, 34.25, 55.5, 1, rubber, 0.45)
    glass = material("122945", 0.34, 0.25)
    bar = material("456484", 0.3, 0.32)
    for i in range(2):
        for j in range(6):
            x, y = (i - 0.5) * 15.6, (j - 2.5) * 8.33
            box(x, y, 0.54, 15.32, 8.09, 0.13, glass, 0.06)
            for d in (-5, 0, 5):
                box(x + d, y, 0.62, 0.12, 8, 0.04, bar)
    for x in (-15, 15):
        for y in (-26, 26):
            screw(x, y, 0.69, 1.1)
    box(0, 2, -6.1, 23.75, 32.75, 9.25, rim, 1.6)
    box(0, 2, -10.7, 23, 32, 1.2, ink, 0.58)


def solar():
    group("support")
    x, y, z = MAST
    foot, top = COPING + 4, z + 10.5
    cyl(x, y, (foot + top) / 2, 1, top - foot, steel, 0.15)
    for h in (COPING + 13, COPING + 63):
        for side in (-1.25, 1.25):
            box(x - 1.25, y + side, h, 4.4, 0.35, 1.5, tin, 0.1)
    reduced(lambda: cyl(-10, 0, -15, 2, 5, ink, 0.35, 6), CASE, -pi / 2)
    reduced(bracket, MAST, SOUTH)
    frame = group("panel")
    frame.location = kit(0, -27.3, 0)
    frame.rotation_euler = (radians(40), 0, SOUTH)
    frame.scale = (DETAIL,) * 3
    solar_cells()
    group("feed")
    for x in [-49, -32]:
        box(x, -3, 19, 13, 19, 9, rim, 1.25)
        for dx in [-3, 3]:
            box(x + dx, -5, 24, 4, 13, 2, orange, 0.8)
    for x in [-51, -28]:
        cyl(x, -32, 22, 1.25, 5, rubber, 0.3, 24, True)
    group("m8")
    for x, r, length, m in [(-79, 5, 20, rubber), (-92, 6, 9, steel), (-99, 4, 6, ink)]:
        cyl(x, -101, 37, r, length, m, 0.56).rotation_euler.y = pi / 2
    for x in range(-95, -87, 2):
        cyl(x, -101, 37, 6.3, 0.78, tin, 0.14).rotation_euler.y = pi / 2
    for y in [-102.5, -99.5]:
        for z in [35.5, 38.5]:
            cyl(-103, y, z, 0.45, 2.6, gold).rotation_euler.y = pi / 2


def export():
    bpy.ops.object.select_all(action="SELECT")
    bpy.context.view_layer.objects.active = next(
        o for o in scene.objects if o.type == "MESH"
    )
    bpy.ops.object.convert(target="MESH")
    for name, g in groups.items():
        bpy.ops.object.select_all(action="DESELECT")
        objects = list(g.children)
        for o in objects:
            o.select_set(True)
        bpy.context.view_layer.objects.active = objects[0]
        bpy.ops.object.join()
        bpy.ops.object.parent_clear(type="CLEAR_KEEP_TRANSFORM")
        bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
        bpy.data.objects.remove(g, do_unlink=True)
        bpy.context.object.name = name
    bpy.ops.export_scene.gltf(
        filepath=str(work / "station.glb"), export_texcoords=False
    )


def render(name):
    kit = "board sockets stick plate bolts plateBolts"
    ports = "base sensorPort solarPort radio"
    local = "ivory sensorPortIvory solarPortIvory radioIvory"
    wired = f"{kit} coax probe feed m8"
    views = {
        "pcb": ("board", (22, 3, 18), (0, -0.1, 410), 108),
        "carte": ("board sockets stick", (22, 3, 24), (65, -170, 400), 126),
        "ouvert": (
            f"{kit} backup pack radio sensorPort coax probe",
            (36, 12, 24),
            (49, -175, 460),
            401,
        ),
        "ferme": (f"{ports} baseLid m8 probe", (36, 4, 34), (99, -207, 385), 414),
        "ferme-ivoire": (
            f"{local} ivoryLid m8 probe",
            (36, 4, 34),
            (99, -207, 385),
            414,
        ),
        "platine": ("base plate plateBolts", (0, 0, 22), (23, -94, 460), 276),
        "platine-ivoire": ("ivory plate plateBolts", (0, 0, 22), (23, -94, 460), 276),
        "antenne": ("radio coax stick", (43, 64, 32), (31, -72, 450), 263),
        "sonde": ("board sockets stick probe", (82, -33, 22), (0, -105, 460), 248),
        "eclate": (
            f"{kit} {ports} baseLid",
            (0, 7, 127),
            (213, -505, 222),
            462,
        ),
        "eclate-ivoire": (
            f"{kit} {local} ivoryLid",
            (0, 7, 127),
            (213, -505, 222),
            462,
        ),
        "maison": ("house receiver", (4, 40, 13), (75, -194, 430), 275),
        "bassin": ("land pond pipes posts fence oak", (-2, -9, 62), (378, -252, 300), 640),
        "pose": ("land pond pipes posts fence site echo", (6, 68, 78), (-270, -258, 420), 284),
        "solaire": (
            "land pond pipes posts fence site support panel",
            (-5, 87, 145),
            (-340, -300, 195),
            174,
        ),
        "coffret-b": (
            "boardB socketsB stick plate bolts plateBolts coax loop breather cells backup radio sensorPort",
            (30, -4, 29),
            (19, -86, 460),
            400,
        ),
        "carte-b": ("boardB socketsB stick", (22, 3, 24), (65, -170, 400), 126),
        "immergee": (
            "land pond pipes posts fence siteB summer column",
            (-134, 28, 104),
            (330, -190, 215),
            216,
        ),
        "hivernage": ("land pond pipes posts fence siteB", (-140, 26, 62), (330, -150, 235), 128),
        "station-b": ("land pond pipes posts fence siteB", (-160, 26, 130), (-360, -240, 170), 134),
        "alimentation": (f"{wired} {ports}", (32, 9, 29), (19, -86, 460), 400),
        "alimentation-ivoire": (f"{wired} {local}", (32, 9, 29), (19, -86, 460), 400),
    }
    if name.startswith("eclate"):
        lift = dict(
            plate=70,
            plateBolts=70,
            board=111,
            sockets=111,
            bolts=111,
            stick=152,
            baseLid=185,
            ivoryLid=185,
        )
    else:
        lift = {}
    names, target, direction, width = views[name]
    for key, g in groups.items():
        for o in g.children:
            o.hide_render = key not in names.split()
        g.location.z += lift.get(key, 0)
    if not scene.camera:
        setup()
    outdoors = "land" in names.split()
    for light in lights:
        light.hide_render = (light.data.type == "SUN") != outdoors
    scene.world = bpy.data.worlds["daylight" if outdoors else "sky"]
    scene.cycles.debug_use_spatial_splits = outdoors
    scene.camera.data.ortho_scale = width
    scene.camera.location = Vector(target) + Vector(direction)
    scene.camera.rotation_euler = (
        (-Vector(direction)).to_track_quat("-Z", "Y").to_euler()
    )
    scene.view_settings.exposure = -0.4 if outdoors else -0.52
    scene.cycles.samples = 3 if mode.startswith("test") else 9
    scene.cycles.max_bounces = 5
    scene.render.resolution_x = 900 if mode.startswith("test") else 1950
    scene.render.resolution_y = scene.render.resolution_x * 2 // 3
    scene.render.filepath = str(
        work / (("test" if mode.startswith("test") else "") + name + ".png")
    )
    bpy.ops.render.render(write_still=True)
    for key, amount in lift.items():
        groups[key].location.z -= amount


def setup():
    for p, e, size in [
        ((-120, -140, 295), 980000, 180),
        ((160, 190, 279), 1040000, 200),
        ((154, -30, 204), 345000, 143),
    ]:
        d = bpy.data.lights.new("softbox", "AREA")
        d.energy = e
        d.shape = "DISK"
        d.size = size
        o = bpy.data.objects.new("softbox", d)
        scene.collection.objects.link(o)
        o.location = p
        o.rotation_euler = (-o.location).to_track_quat("-Z", "Y").to_euler()
        lights.append(o)
    # Sky light, and midday sun from the true south of the pond scene.
    sky = bpy.data.worlds.new("daylight")
    sky.use_nodes = True
    background = sky.node_tree.nodes["Background"].inputs
    background["Color"].default_value = (0.72, 0.8, 0.92, 1)
    background["Strength"].default_value = 0.75
    d = bpy.data.lights.new("sun", "SUN")
    d.energy, d.angle = 4.2, radians(3)
    o = bpy.data.objects.new("sun", d)
    scene.collection.objects.link(o)
    sun = Vector((*survey["south"], 0.95))
    o.rotation_euler = (-sun).to_track_quat("-Z", "Y").to_euler()
    lights.append(o)
    scene.camera = bpy.data.objects.new("camera", bpy.data.cameras.new("camera"))
    scene.collection.objects.link(scene.camera)
    scene.camera.data.type = "ORTHO"


pcb()
outdoor()
indoor()
site()
site_b()
solar()
palette = dict(red=red, black=black, blue=blue, yellow=yellow, white=white, shell=shell)
for name, cables in station().items():
    parent = groups[name]
    for color, radius, points in cables:
        cable(points, radius, palette[color])
for obj in list(scene.objects):
    if obj.hide_render:
        bpy.data.objects.remove(obj, do_unlink=True)
if mode == "glb":
    export()
elif mode in ("all", "testall"):
    for view in (
        "ouvert",
        "carte",
        "pcb",
        "maison",
        "coffret-b",
        "carte-b",
        "immergee",
        "hivernage",
        "station-b",
        "bassin",
        "pose",
        "solaire",
        "alimentation",
        "antenne",
        "sonde",
        "platine",
        "platine-ivoire",
        "alimentation-ivoire",
        "ferme-ivoire",
        "eclate-ivoire",
        "ferme",
        "eclate",
    ):
        render(view)
else:
    for view in mode.removeprefix("test").split(","):
        render(view)
