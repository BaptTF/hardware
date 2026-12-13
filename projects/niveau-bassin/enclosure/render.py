import os
import sys
from math import pi, radians
from pathlib import Path

import bpy
from mathutils import Vector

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
water = material("269fb5", 0.27, 0.2)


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
    d.resolution_u = 12
    s = d.splines.new("BEZIER")
    s.bezier_points.add(len(pts) - 1)
    for v, p in zip(s.bezier_points, pts):
        v.co = p
        v.handle_left_type = v.handle_right_type = "AUTO"
    o = bpy.data.objects.new("cable", d)
    scene.collection.objects.link(o)
    finish(o, (0, 0, 0), m)


def screw(x, y, z, r=2.9):
    cyl(x, y, z, r, 1.35, steel, 0.35)
    for a in [0, pi / 2]:
        box(x, y, z + 0.69, r * 1.4, 0.53, 0.08, ink).rotation_euler.z = a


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


def pcb():
    g = group("board")
    bpy.ops.import_scene.gltf(filepath=str(work / "board.glb"))
    o = next(o for o in bpy.context.selected_objects if o.type == "MESH")
    assert all(abs(a * 1000 - b) < 0.03 for a, b in zip(o.dimensions, (70, 64, 1.66)))
    o.parent = g
    o.location = (22, 3, 17)
    o.scale = (1000,) * 3
    for i, m in enumerate([gold, white, teal, material("68623c")]):
        o.data.materials[i] = m
    group("sockets")
    for x in [20.84, 41.16]:
        for i in range(20):
            y = 28.5 - i * 2.54
            box(x, y, 22.86, 2.53, 2.53, 8.5, black, 0.1)
            box(x, y, 27.14, 1.43, 1.43, 0.1, steel)
            box(x, y, 27.21, 0.78, 0.78, 0.1, black)
            cyl(x, y, 16.7, 0.82, 0.7, tin, 0.28)
            box(x, y, 16, 0.6, 0.6, 1.42, steel, 0.1)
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
        x = -1.6 + i * 5.08
        box(x, -22.5, 24.8, 5.06, 9.8, 12.4, terminal, 0.3)
        cyl(x, -22, 31, 2.02, 0.14, teal)
        screw(x, -22, 30.86, 1.7)
        box(x, -27.41, 23.3, 3.41, 0.2, 4.8, black, 0.1)
        cyl(x, -22.5, 16.56, 1.17, 1, steel, 0.44)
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
    for i, m in enumerate([red, black]):
        cable(
            [
                (-32 + i * 3, 34, 21),
                (-30 + i * 2, 38, 24),
                (-18, 41 - i * 1.9, 25),
                (9, 41 - i * 1.6, 25),
                (28 + i * 1.3, 42, 27),
                (30.375 + i * 1.25, 39, 28),
            ],
            0.76,
            m,
        )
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
    cable(
        [(37.4, 23.88, 33), (50, 22, 34), (61, 30, 35), (51, 39, 36), (50, 51, 36)],
        0.72,
        black,
    )
    cyl(37.4, 23.88, 33, 1.4, 1.68, gold, 0.27)
    group("probe")
    cable(
        [(6, -54, 24), (6, -92, 20), (43, -102, 18), (135, -92, 20), (141, -52, 22)],
        2.38,
        black,
    )
    cable([(6, -57, 24), (6, -43, 24)], 2.38, black)
    for i, m in [(0, red), (1, black), (3, yellow)]:
        x = -1.6 + i * 5.08
        cable([(6 + (i - 1.5) * 0.77, -44, 24), (x, -35, 23), (x, -27, 23)], 0.77, m)
    cable([(6, -44, 24), (9, -39, 23), (9, -35, 23)], 0.66, blue)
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
    cable([(6.4, 17.5, 16), (12, 21, 17), (13, 30, 16), (13, 40, 16)], 0.7, black)
    box(0, 38, 15.1, 12, 17, 6, white, 1.4)
    cable([(0, 46, 15), (0, 59, 15), (-14, 71, 10), (-42, 70, 4)], 1.9, shell)
    group("receiver")
    heltec()
    parent.location.z = 13.6
    for o in parent.children:
        if o.location.z < -2 and abs(o.location.x) > 9:
            o.hide_render = True


def site():
    group("site")
    box(0, 0, 6, 260, 156, 12, water, 4)
    for y in [-78, 78]:
        box(0, y, 14, 276, 9, 28, rim, 1.2)
    for x in [-134, 134]:
        box(x, 0, 14, 9, 162, 28, rim, 1.2)
    box(-131, 0, 85, 7, 8, 145, steel, 1)
    box(-81, 0, 76, 103, 7, 5, steel, 0.6)
    box(-131, -12, 109, 38, 18, 28, abs_black, 2.1)
    box(-131, -22, 109, 37, 2, 27, ink, 1)
    box(-131, -23.2, 109, 24, 1, 11, black, 0.4)
    box(-141, -23.83, 109, 1.22, 0.3, 8, orange)
    label(-130, -23.9, 109, "NB-A", 5).rotation_euler.x = pi / 2
    for x in [-147, -115]:
        for z in [98, 120]:
            cyl(x, -23, z, 0.82, 0.5, steel, 0.1, 16, True)
    cyl(-119, -12, 124, 1.65, 3, gold, 0.12)
    cyl(-119, -12, 134, 1.23, 18, rubber, 0.34)
    cyl(-132, -12, 94, 2, 5, ink, 0.35, 6)
    cable(
        [
            (-132, -12, 97),
            (-133, -12, 71),
            (-111, -4, 75),
            (-39, -4, 75),
            (-32, -3, 70),
        ],
        0.84,
        black,
    )
    box(-32, 0, 70, 17, 8, 5, black, 0.77)
    for x in [-36, -28]:
        cyl(x, 0, 66.8, 2.5, 2, rubber, 0.36)
    for i in range(8):
        cyl(-32, 0, 15 + i * 6.5, 0.65, 3.9, orange)
    for r in (5, 13, 23, 33):
        bpy.ops.mesh.primitive_torus_add(major_radius=r, minor_radius=0.34)
        finish(bpy.context.object, (-32, 0, 12.13), white)
    for x in [68, 86, 104]:
        for i in range(3):
            cyl(x, 65 - i * 6, 23 + i * 2, 0.63, 22 + i * 4, teal)
            cyl(x, 65 - i * 6, 35 + i * 4, 1.68, 8, material("bd7138"), 0.8)


def solar():
    group("support")
    cyl(-141, -12, 94, 2, 5, ink, 0.35, 6)
    cyl(-191, 0, 97, 4.6, 194, steel, 0.45)
    box(-191, -5, 167, 22, 1, 30, steel, 0.4)
    for z in (159, 175):
        cyl(-191, 0, z, 5.4, 2.8, tin, 0.2)
        box(-191, -5.7, z, 21, 1.3, 2.8, tin, 0.2)
        box(-186, -6.5, z, 5, 1.8, 3.5, steel, 0.3)
    cable(
        [
            (-190, -15, 132),
            (-188, -7, 117),
            (-187, -6, 89),
            (-156, -14, 80),
            (-141, -12, 96),
        ],
        0.85,
        black,
    )
    for z in (91, 113):
        cyl(-191, 0, z, 6.3, 1.2, rubber)
    panel = group("panel")
    panel.location = (-191, -27.3, 134.6)
    panel.rotation_euler.x = radians(40)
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
    cable([(0, -20, -0.9), (0, -22, -7), (0, -14, -8)], 0.6, red)
    group("feed")
    cable([(-39, -61, 37), (-39, -44, 37), (-40, -25, 29)], 2.6, black)
    for i, m in enumerate([red, black]):
        x = -49 + i * 17
        box(x, -3, 19, 13, 19, 9, rim, 1.25)
        for dx in [-3, 3]:
            box(x + dx, -5, 24, 4, 13, 2, orange, 0.8)
        cable([(-40 + i * 2, -25, 29), (x - 3, -20, 20), (x - 3, -12, 19)], 0.85, m)
        cable(
            [
                (x + 3, -12, 19),
                (x + 8, -16, 20),
                (x + 9, 23, 22),
                (5, 43 - 3 * i, 19),
                (35 - i * 4, 41 - 5 * i, 13),
                (41.16, 28.5 - i * 5.08, 15),
            ],
            0.85,
            m,
        )
    for x, m in [(-51, white), (-28, yellow)]:
        cable([(-40, -25, 29), (x, -28, 22), (x, -31, 22)], 0.61, m)
        cyl(x, -32, 22, 1.25, 5, rubber, 0.3, 24, True)
    group("m8")
    cable([(-39, -54, 37), (-39, -85, 37), (-48, -99, 37), (-71, -101, 37)], 2.6, black)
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
        "pose": ("site", (-13, 0, 56), (178, -391, 228), 359),
        "solaire": ("site panel support", (-45, -5, 88), (165, -460, 237), 403),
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
    scene.camera.data.ortho_scale = width
    scene.camera.location = Vector(target) + Vector(direction)
    scene.camera.rotation_euler = (
        (-Vector(direction)).to_track_quat("-Z", "Y").to_euler()
    )
    scene.view_settings.exposure = -0.52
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
    scene.camera = bpy.data.objects.new("camera", bpy.data.cameras.new("camera"))
    scene.collection.objects.link(scene.camera)
    scene.camera.data.type = "ORTHO"


pcb()
outdoor()
indoor()
site()
solar()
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
    render(mode.removeprefix("test"))
