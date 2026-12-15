import bpy
import os
import sys
import random
from pathlib import Path
from mathutils import Vector
from math import sin, cos, radians, pi

sys.path.insert(0, str(Path(__file__).resolve().parent))
from wiring import MIC_PINS, breadboard, carrier, mic_pad

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = "CYCLES"
scene.cycles.samples = 12
scene.cycles.max_bounces = 5
scene.cycles.use_denoising = True
scene.render.film_transparent = True
scene.render.image_settings.file_format = "PNG"
scene.render.image_settings.color_mode = "RGBA"
scene.view_settings.view_transform = "AgX"
scene.view_settings.look = "AgX - Medium High Contrast"
scene.world = bpy.data.worlds.new("world")
scene.world.use_nodes = True
scene.world.node_tree.nodes["Background"].inputs[0].default_value = (0.74, 0.8, 0.92, 1)
scene.world.node_tree.nodes["Background"].inputs[1].default_value = 0.55
font = (
    bpy.data.fonts.load(os.environ["MC_FONT"])
    if "MC_FONT" in os.environ
    else bpy.data.fonts[0]
)


def material(code, metal=0, rough=0.38):
    m = bpy.data.materials.new(code)
    m.use_nodes = True
    p = m.node_tree.nodes.get("Principled BSDF")
    p.inputs["Base Color"].default_value = tuple(
        (int(code[i : i + 2], 16) / 255) ** 2.2 for i in [0, 2, 4]
    ) + (1,)
    p.inputs["Metallic"].default_value = metal
    p.inputs["Roughness"].default_value = rough
    return m


black = material("131418")
pcb = material("15181c", 0.13)
dark = material("050507")
middle = material("303234", 0.18)
ic = material("212228")
silk = material("ffffff", 0, 0.4)
silver = material("edeff1", 0.9, 0.24)
steel = material("b0b2b8", 0.85, 0.29)
shield = material("cdcdce", 0.83, 0.38)
printink = material("393937", 0.4)
gold = material("ffbb45", 0.82, 0.26)
brass = material("f9b544", 0.72, 0.32)
bronze = material("b08750", 0.65)
white = material("f9efe6")
red = material("db160b", 0.1)
purple = material("6113a8", 0.17)
blue = material("064acc", 0.16)
navy = material("073489", 0.14)
green = material("008760", 0.17)
lightblue = material("7fbcfb", 0.2)
group = None


def obj(data, x=0, y=0, z=0, rot=0, m=None):
    o = bpy.data.objects.new("piece", data)
    scene.collection.objects.link(o)
    o.parent = group
    o.location = (x, y, z)
    o.rotation_euler.z = radians(rot)
    if m:
        o.data.materials.append(m)
    return o


def start(x=0, y=0, z=0, rot=0):
    global group
    group = None
    group = obj(None, x, y, z, rot)
    return group


def face(x, y, z, points, h, m, r=0, rot=0):
    n = len(points)
    vertices = [(a, b, c) for c in [-h / 2, h / 2] for a, b in points]
    faces = [tuple(reversed(range(n))), tuple(range(n, 2 * n))] + [
        (i, (i + 1) % n, (i + 1) % n + n, i + n) for i in range(n)
    ]
    mesh = bpy.data.meshes.new("piece")
    mesh.from_pydata(vertices, [], faces)
    o = obj(mesh, x, y, z, rot, m)
    if r:
        mod = o.modifiers.new("bevel", "BEVEL")
        mod.width = r
        mod.segments = 3
        mod.harden_normals = True
        o.modifiers.new("normals", "WEIGHTED_NORMAL")
    return o


def box(x, y, z, w, d, h, m, r=0, rot=0, c=0):
    if c:
        points = []
        for i, (a, b) in enumerate([(1, 1), (-1, 1), (-1, -1), (1, -1)]):
            for j in range(7):
                angle = (i + j / 6) * pi / 2
                points.append(
                    (a * (w / 2 - c) + cos(angle) * c, b * (d / 2 - c) + sin(angle) * c)
                )
    else:
        points = [(-w / 2, -d / 2), (w / 2, -d / 2), (w / 2, d / 2), (-w / 2, d / 2)]
    return face(x, y, z, points, h, m, r, rot)


def cyl(x, y, z, r, h, m, b=0, n=32):
    return face(
        x,
        y,
        z,
        [(r * cos(2 * i * pi / n), r * sin(2 * i * pi / n)) for i in range(n)],
        h,
        m,
        b,
    )


def text(x, y, z, s, size, m=silk, rot=0):
    c = bpy.data.curves.new("print", "FONT")
    c.body = s
    c.size = size
    c.font = font
    c.align_x = "CENTER"
    c.align_y = "CENTER"
    return obj(c, x, y, z, rot, m)


def line(points, r, m, bend=False):
    d = bpy.data.curves.new("line", "CURVE")
    d.dimensions = "3D"
    d.bevel_depth = r
    d.bevel_resolution = 4
    d.use_fill_caps = True
    d.resolution_u = 28
    if bend:
        s = d.splines.new("BEZIER")
        s.bezier_points.add(len(points) - 1)
        for p, v in zip(s.bezier_points, points):
            p.co = v
            p.handle_left_type = p.handle_right_type = "AUTO"
    else:
        s = d.splines.new("POLY")
        s.points.add(len(points) - 1)
        for p, v in zip(s.points, points):
            p.co = (*v, 1)
    return obj(d, 0, 0, 0, 0, m)


def hole(x, y, r=1, z=0):
    cyl(x, y, z + 0.035, r + 0.32, 0.08, gold, 0.035)
    cyl(x, y, z + 0.08, r, 0.035, dark)
    cyl(x, y - 0.1, z + 0.11, r * 0.76, 0.026, middle)


def smd(x, y, t=0, scale=1, m=ic, z=0):
    a, b = (1, 0) if t == 0 else (0, 1)
    box(x, y, z + 0.29 * scale, 1.65 * scale, 0.94 * scale, 0.56 * scale, m, 0.055, t)
    for i in [-1, 1]:
        box(
            x + i * 0.8 * a * scale,
            y + i * 0.8 * b * scale,
            z + 0.3 * scale,
            0.47 * scale,
            0.99 * scale,
            0.64 * scale,
            silver,
            0.06,
            t,
        )


def chip(x, y, s=4, pins=7):
    box(x, y, 0.65, s, s, 1.15, ic, 0.14)
    cyl(x - s * 0.34, y + s * 0.34, 1.23, 0.18, 0.025, dark)
    for j in [1, -1]:
        for i in range(pins):
            v = s * (i - (pins - 1) / 2) / (pins + 1)
            box(
                x + s * 0.52 * j,
                y + v,
                0.22,
                0.85,
                s / (pins + 1) * 0.56,
                0.38,
                steel,
                0.06,
            )
            box(
                x + v,
                y + s * 0.52 * j,
                0.22,
                s / (pins + 1) * 0.56,
                0.85,
                0.38,
                steel,
                0.06,
            )


def board(w, h, m):
    box(0, 0, -0.68, w, h, 1.35, m, 0.09, c=1.25)
    rng = random.Random(73)
    t = m.copy()
    p = t.node_tree.nodes.get("Principled BSDF").inputs["Base Color"]
    p.default_value = tuple(min(1, i * 1.28 + 0.007) for i in p.default_value[:3]) + (
        1,
    )
    for j in [1, -1]:
        for i in range(int(h / 1.55)):
            a = (i - h / 3.1) * 1.55
            b = rng.uniform(-1.9, 1.9)
            end = (w / 2 - rng.uniform(3, w * 0.47)) * j
            line(
                [
                    ((w / 2 - 1.2) * j, a, 0),
                    ((w / 2 - 3) * j, a, 0),
                    ((w / 2 - 3 - abs(b)) * j, a + b, 0),
                    (end, a + b, 0),
                ],
                0.067,
                t,
            )
            cyl(end, a + b, 0.012, 0.17, 0.025, bronze)
            cyl(end, a + b, 0.028, 0.095, 0.015, dark)


def header(labels, y):
    for i, v in enumerate(labels):
        x = (i - (len(labels) - 1) / 2) * 2.54
        hole(x, y, 0.67)
        text(x, y + 1.92, 0.055, v, 1.16)


def esp():
    board(29, 54, pcb)
    for x in [-12.4, 12.4]:
        for y in [-25.1, 25.1]:
            hole(x, y, 1.17)
    labels = [
        "3V3 EN VP VN 34 35 32 33 25 26 27 14 12 GND 13 D2 D3 CMD 5V",
        "GND 23 22 TX RX 21 GND 19 18 5 17 16 4 0 2 15 D1 D0 CLK",
    ]
    for j, side in enumerate([-1, 1]):
        x = 12.70 * side
        for i, v in enumerate(labels[j].split()):
            y = 2.54 * (9 - i)
            box(x, y, -2.46, 2.5, 2.54, 2.4, black, 0.28)
            box(x, y, -6.35, 0.62, 0.62, 6.2, gold, 0.07)
            cyl(x, y, 0.05, 0.99, 0.15, gold, 0.045)
            cyl(x, y, 0.26, 0.85, 0.42, silver, 0.17)
            box(x, y, 0.58, 0.66, 0.66, 0.84, silver, 0.09)
            text(10.47 * side, y, 0.05, v, 1.27, silk)
    box(0, 14.45, 0.44, 17.8, 26.3, 0.88, black, 0.09)
    for side in [-1, 1]:
        for i in range(14):
            box(8.9 * side, 2.4 + i * 1.28, 0.3, 0.84, 0.73, 0.59, silver, 0.137)
        for i in range(8):
            box((0.55 + i * 0.99) * side, 1.15, 0.29, 0.57, 0.94, 0.61, silver, 0.11)
    box(0, 23.95, 0.89, 17.6, 6.35, 0.18, middle, 0.06)
    points = [
        (-7.8, 21.1),
        (-7.8, 26.1),
        (-5.6, 26.1),
        (-5.6, 22),
        (-3.4, 22),
        (-3.4, 26.1),
        (-1.2, 26.1),
        (-1.2, 22),
        (1, 22),
        (1, 26.1),
        (3.2, 26.1),
        (3.2, 22),
        (5.4, 22),
        (5.4, 26.1),
        (7.65, 26.1),
        (7.65, 21.2),
    ]
    for (x, y), (a, b) in zip(points, points[1:]):
        box(
            (x + a) / 2,
            (y + b) / 2,
            1.01,
            abs(a - x) + 0.52,
            abs(b - y) + 0.52,
            0.09,
            brass,
            0.02,
        )
    box(0, 10.84, 1.97, 15.95, 18.15, 2.25, shield, 0.4)
    for j in [-1, 1]:
        for y in [5.3, 11.65, 16.5]:
            box(7.94 * j, y, 1.6, 0.12, 2.5, 1.03, steel, 0.04)
    text(0, 12.54, 3.107, "ESP32-WROOM-32", 2.04, printink)
    text(0, 10.64, 3.107, "Wi-Fi  +  Bluetooth   2.4 GHz", 0.97, printink)
    text(-3.3, 17.17, 3.107, "ESPRESSIF", 1.57, printink)
    text(-2.64, 7.78, 3.107, "FCC    CE", 2.5, printink)
    text(0, 5.47, 3.107, "FCC ID : 2AC7Z-ESPWROOM32", 0.92, printink)
    text(0, 4.15, 3.107, "IC : 21098-ESPWROOM32", 0.93, printink)
    rng = random.Random(10)
    for i in range(11):
        for j in range(11):
            if rng.random() > 0.48:
                box(
                    3.5 + 0.277 * i,
                    15.6 + 0.277 * j,
                    3.115,
                    0.27,
                    0.27,
                    0.018,
                    printink,
                )
    chip(0.4, -12.25, 5, 8)
    text(0.4, -11.91, 1.25, "CP2102", 1.1, steel)
    text(0.4, -13.12, 1.25, "SILABS", 0.67, steel)
    box(-5.68, -4.03, 0.95, 4.52, 4.87, 1.89, black, 0.19)
    box(-8.16, -4.03, 0.43, 1.37, 3.32, 0.69, steel, 0.11)
    for y in [-5.6, -4, -2.4]:
        box(-3.06, y, 0.38, 1.3, 0.68, 0.62, steel, 0.079)
    text(-5.67, -4.03, 1.91, "AMS1117", 0.87, steel, 90)
    for j in [-1, 1]:
        x = j * 7
        box(x, -22.9, 0.73, 4.55, 3.77, 1.46, dark, 0.18)
        box(x, -22.9, 1.57, 4.25, 3.55, 0.54, silver, 0.15)
        cyl(x, -22.9, 2.13, 1.34, 0.75, ic, 0.17)
        for a in [-1, 1]:
            for b in [-1, 1]:
                cyl(x + a * 1.69, -22.9 + b * 1.37, 1.9, 0.207, 0.16, dark)
                box(
                    x + a * 2.39, -22.9 + b * 1.21, 0.23, 0.72, 0.72, 0.44, silver, 0.06
                )
        text(x, -25.77, 0.056, "EN" if j == -1 else "BOOT", 1.49)
    for y in [-3, -7.7]:
        box(6, y, 0.6, 2.75, 2.75, 1.14, ic, 0.14)
        for j in [-1, 1]:
            box(4.4, y + j * 0.77, 0.27, 1, 0.62, 0.5, silver, 0.065)
        box(7.5, y, 0.27, 1, 0.62, 0.5, silver, 0.065)
    for i, (x, y, t) in enumerate(
        [
            (-7.7, -9.5, 90),
            (-5.6, -9.5, 90),
            (-4.3, -9.5, 90),
            (-7.7, -12.8, 90),
            (-5.6, -12.8, 90),
            (-4.3, -12.8, 90),
            (-6.7, -15.3, 0),
            (-6.7, -17, 0),
            (-6.7, -18.7, 0),
            (0.1, -2, 90),
            (1.9, -2, 90),
            (1, -4.25, 0),
            (1, -5.64, 0),
            (6, -11.66, 0),
            (6, -13.1, 0),
            (6, -14.59, 0),
            (5.27, -18, 90),
            (7, -18, 90),
            (-2.15, -17.46, 90),
            (-0.55, -17.46, 90),
            (1.15, -17.46, 90),
            (2.75, -17.46, 90),
        ]
    ):
        smd(x, y, t, 1, red if i == 8 else [bronze, middle, ic][i % 3])
    text(0.42, -7.66, 0.055, "ESP32", 2.03)
    box(0, -24.13, 1.89, 8.96, 7.66, 3.74, silver, 0.92)
    box(0, -27.867, 1.89, 8.22, 0.257, 2.85, dark, 0.119, c=0.1)
    box(0, -28, 1.89, 6.5, 0.059, 0.58, middle, 0.024)
    for i in range(12):
        box(-2.78 + i * 0.5, -28.04, 2.05, 0.25, 0.04, 0.155, gold)
    for j in [-1, 1]:
        box(j * 2.61, -22.9, 3.755, 0.52, 1.11, 0.052, printink, 0.02)
        box(j * 2.61, -24.75, 3.755, 0.52, 0.74, 0.052, printink, 0.02)


def bme():
    board(14, 12, purple)
    header(["VIN", "GND", "SCL", "SDA"], -4.57)
    hole(-5.12, 4.22, 1.08)
    hole(5.12, 4.22, 1.08)
    text(0, 4.65, 0.055, "BME280", 1.7)
    for x in [-4.92, -3.26, 3.26, 4.92]:
        smd(x, 0.77, 90, 1.2, ic)
    box(0, 0.9, 0.61, 3.37, 3.41, 1.21, dark, 0.23)
    box(0, 0.9, 1.27, 3.25, 3.28, 0.64, shield, 0.2)
    cyl(0.84, 1.63, 1.59, 0.33, 0.03, dark)
    text(0, 0.38, 1.61, "BME", 0.77, printink)


def bh():
    board(16.2, 18, blue)
    header(["VCC", "GND", "SCL", "SDA", "AD"], -7.6)
    hole(0, 6.2, 1.87)
    text(0, -3.78, 0.05, "GY-302", 2)
    for x in [-5.5, -3.77, 3.77, 5.5]:
        smd(x, -0.88, 90, 1.04, ic if x > 0 else bronze)
    for x in [-4.9, 4.9]:
        smd(x, 1.57)
        smd(x, 3.07)
    box(0, -0.45, 0.63, 3.53, 3.72, 1.17, white, 0.15)
    box(0, -0.45, 1.24, 2.37, 2.56, 0.22, steel, 0.08)
    box(0, -0.45, 1.39, 1.78, 1.93, 0.12, navy, 0.05)
    box(-5.19, 6.28, 0.76, 3, 1.77, 1.54, ic, 0.12)
    text(5, 6, 0.05, "BH1750", 1.46, silk, 90)


def scd(power="VCC"):
    board(22, 19.4, green)
    header([power, "GND", "SCL", "SDA"], -8.25)
    for j in [-1, 1]:
        for k in [-1, 1]:
            hole(j * 8.91, k * 7.57, 1.23)
        for y in [-3.84, -2.08, -0.32, 1.44, 3.2]:
            smd(j * 8.55, y, 0, 1.06, ic if y > 0 else bronze)
    text(0, 8.53, 0.024, "SCD41", 1.99)
    box(0, 1.15, 0.78, 12.4, 12.4, 1.55, black, 0.23, c=0.76)
    box(0, 1.15, 1.62, 11.7, 11.7, 0.87, brass, 0.19, c=1.99)
    cyl(0, 1.15, 2.11, 5.68, 0.77, gold, 0.28, 56)
    cyl(0, 1.15, 3.87, 5.36, 4.2, brass, 0.64, 64)
    cyl(0, 1.15, 5.9, 4.29, 0.45, gold, 0.22, 64)
    cyl(0, 1.15, 6.13, 3.65, 0.19, bronze, 0.07, 64)
    cyl(0, 1.15, 6.22, 3.44, 0.14, white, 0.06, 64)
    for y in range(-6, 7):
        for x in range(-6, 7):
            if x * x + y * y < 43:
                cyl(x * 0.49, 1.15 + y * 0.49, 6.293, 0.12, 0.013, steel, 0, 8)


def radar():
    board(22, 16, navy)
    for i, v in enumerate(["TX", "RX", "OUT", "GND", "VCC"]):
        x = (i - 2) * 2.54
        hole(x, 6.47, 0.45)
        text(x, 4.97, 0.06, v, 1.14)
    chip(0, -3.18, 3.36, 6)
    for j in [-1, 1]:
        box(j * 5.87, 2.06, 0.039, 4, 3.14, 0.075, brass, 0.04)
        line(
            [
                (j * 5.87, 1, 0.046),
                (j * 5.87, -0.91, 0.046),
                (j * 1.91, -0.91, 0.046),
                (j * 0.6, -2.22, 0.046),
            ],
            0.128,
            brass,
        )
        for y in [-2.19, -3.9, -5.6]:
            smd(7.2 * j, y, 0, 0.85, ic)
        for y in [-2.66, -4.45, -6.23]:
            smd(9 * j, y, 90, 0.81, bronze)
        for x in [2.8, 4.16]:
            smd(x * j, -5.51, 90, 0.89, black)
    text(0, -6.76, 0.05, "HLK-LD2410C", 1.17)


def pms():
    box(0, 0, 0, 45, 48, 21, blue, 0.76)
    box(0, -1, 10.57, 39, 33, 0.21, silk, 0.1)
    for i in range(17):
        box((i % 8) * 4.8 - 17, 13 - 1.27 * i, 10.72, 3, 0.61, 0.15, black)
    text(0, -10, 10.72, "PMS5003", 6, black)
    box(-10, -24.1, -1, 18, 0.52, 16, dark, 0.18)
    for i in range(6):
        box(-17 + i * 2.9, -24.55, -1, 1, 0.58, 16, blue)
    box(11, -24, 1, 13, 1, 6, white, 0.37)
    for i in range(8):
        box(6 + i * 1.4, -24.56, 1, 0.72, 0.19, 2.5, gold)


def light(loc, power, size, color):
    d = bpy.data.lights.new("source", "AREA")
    d.energy = power
    d.shape = "DISK"
    d.size = size
    d.color = color
    o = obj(d, *loc)
    o.rotation_euler = (-o.location).to_track_quat("-Z", "Y").to_euler()


def setup():
    global group
    group = None
    light((-48, -34, 112), 165000, 78, (1, 0.95, 0.86))
    light((50, 89, 80), 128000, 70, (1, 1, 1))
    light((42, -74, 60), 52300, 46, (0.88, 0.92, 1))
    o = box(0, 0, -0.6, 600, 600, 1, white)
    o.is_shadow_catcher = True
    scene.camera = obj(bpy.data.cameras.new("cam"))
    scene.camera.data.type = "ORTHO"
    scene.camera.data.clip_end = 1200


root = str(Path(sys.argv[-2]).resolve()) + "/"
mode = sys.argv[-1]
scene.view_settings.exposure = -0.38
groups = {}
anchors = {}


def cluster(name, x=0, y=0, z=0, r=0, s=1):
    g = start(x, y, z, r)
    g.scale = (s,) * 3
    groups[name] = g
    return g


def part(name, fn, x, y, z, r, s, offset):
    g = cluster(name, x, y, z, r, s)
    fn()
    anchors[name + "Label"] = Vector((x, y + offset, z + 2.5))
    return g


red3 = material("ed3329", 0.04, 0.34)
ground = material("242531", 0.06, 0.38)
orange = material("ff8808", 0.02)
cyan = material("048adb", 0.03, 0.34)
jade = material("00a961", 0.03, 0.36)
violet = material("9951eb", 0.04)
smoke = material("212932", 0.06, 0.58)
trim = material("121920", 0.05, 0.45)
ice = material("e8e7e1", 0, 0.53)
ceramic = material("f7f6f2", 0, 0.53)
paper = material("e5e4de", 0, 0.48)
signal = material("ff571e", 0.12, 0.37)
graphite = material("3c464c", 0.12, 0.48)
tin = material("e6e7eb", 0.78, 0.24)
finish = material("b1bcc0", 0.85, 0.26)
z0 = 8.6


def cut(o, tool):
    if o.data.materials[0] != ceramic:
        tool.data.materials[0] = o.data.materials[0]
    else:
        tool.data.materials[0] = paper
    mod = o.modifiers.new("cut", "BOOLEAN")
    mod.operation = "DIFFERENCE"
    mod.solver = "EXACT"
    mod.object = tool
    bpy.context.view_layer.objects.active = o
    bpy.ops.object.modifier_apply(modifier=mod.name)
    bpy.data.objects.remove(tool, do_unlink=True)


def bevel(o, r, n=3):
    mod = o.modifiers.new("edge", "BEVEL")
    mod.width = r
    mod.segments = n
    mod.harden_normals = True
    o.modifiers.new("normal", "WEIGHTED_NORMAL")


def slot(x, y, z, w, d, h, c):
    return box(x, y, z, w, d, h, ice, c=c)


def sidehole(x, y, z, w, h, depth, r):
    o = slot(x, y, z, w, h, depth, r)
    o.rotation_euler.x = pi / 2
    return o


def badge(x, y, z, m, s=1):
    for i, h in enumerate([4, 8, 5.5]):
        box(x + (i - 1) * 3 * s, y, z, 1.65 * s, h * s, 0.22, m, 0.085, c=0.8 * s)


def ball(x, y, z, r, h, m):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=12, ring_count=7, radius=1)
    o = bpy.context.object
    o.parent = group
    o.location = (x, y, z)
    o.scale = (r, r, h)
    o.data.materials.append(m)
    for p in o.data.polygons:
        p.use_smooth = True


def pad(x, y, top=True):
    z = z0 if top else z0 - 1.6
    s = 1 if top else -1
    cyl(x, y, z + 0.04 * s, 1.03, 0.12, brass, 0.03, 16)
    ball(x, y, z + 0.095 * s, 0.85, 0.59, tin)
    box(x, y, z + 0.53 * s, 0.61, 0.61, 0.88, finish, 0.065)


def solder(x, y, z):
    cyl(x, y, z + 0.045, 0.84, 0.09, gold, 0, 18)
    ball(x, y, z + 0.14, 0.735, 0.55, tin)
    box(x, y, z + 0.52, 0.57, 0.57, 0.68, finish, 0.08)


def fastener(x, y, z):
    cyl(x, y, z + 0.11, 3.19, 0.18, gold, 0.08)
    cyl(x, y, z + 0.46, 2.63, 0.85, steel, 0.33)
    cyl(x, y, z + 0.88, 1.04, 0.09, dark, 0.02, 6)
    cyl(x, y, z + 0.93, 0.82, 0.045, middle, 0, 6)


def particles():
    g = part("pms5003", pms, -73, -8, 13.5, 0, 1, 31)
    g.scale = (38 / 45, 50 / 48, 1)
    for o in g.children:
        if o.type == "MESH" and abs(o.location.z - 10.72) < 0.01:
            o.hide_render = True
    box(0, -1, 10.69, 39, 33, 0.14, ceramic, 0.055, c=1.47)
    text(0, 11.1, 10.81, "PLANTOWER", 3.45, black)
    text(0, -0.1, 10.81, "PM 2.5     |     5V  DC", 2.88, printink)
    text(0, -8, 10.81, "PMS5003", 5.36, black)
    text(0, -13.1, 10.81, "LASER  PARTICLE  SENSOR", 1.68, printink)
    for i in range(40):
        box(
            -15.6 + i * 0.8,
            5.5,
            10.81,
            [0.41, 0.29, 0.685, 0.43, 0.52][i % 5],
            5.2,
            0.09,
            black,
        )
    box(11, -25.33, 1, 13.2, 3.04, 5.89, ice, 0.35)


def port(x, y, n):
    cx = x + 1.25 * (n - 1)
    w = 2.5 * n + 2.4
    box(cx, y, 9.76, w, 5.75, 2.24, ice, 0.17)
    for s in [-1, 1]:
        box(cx + s * (w / 2 - 0.44), y, 13.16, 0.88, 5.75, 5.9, ice, 0.14)
        box(cx, y + 2.49 * s, 13.16, w - 0.5, 0.74, 5.89, ice, 0.2)
        box(cx + s * (w / 2 - 0.7), y + 2.77, 12.94, 1.22, 1.1, 6.2, ice, 0.12)
    for j in range(n):
        xx = x + j * 2.5
        box(xx, y, 10.89, 0.64, 0.64, 8.95, silver, 0.09)
        pad(xx, y, False)


def plug(x, y, n):
    cx = x + 1.25 * (n - 1)
    box(cx, y, 15.88, n * 2.5 + 0.22, 4.07, 7.25, paper, 0.26)
    box(cx, y + 2.25, 17.51, n * 2.5 - 0.6, 0.67, 3.53, ice, 0.15)
    for i in range(n):
        box(x + i * 2.5, y, 19.51, 1.64, 2.26, 0.11, smoke, 0.1)
        box(x + i * 2.5, y - 2.07, 17.59, 1.3, 0.14, 1.78, steel, 0.02)


def microphone():
    cyl(0, 0, -0.66, 7.59, 1.31, navy, 0.09, 60)
    for label, angle in MIC_PINS.items():
        u, v = mic_pad(label)
        hole(u, v, 0.74)
        text(0.74 * u, 0.74 * v, 0.05, label, 1.1, silk, angle - 90)
    box(0, 0, 0.57, 4.17, 3.26, 1.15, shield, 0.18)
    cyl(1, 0.4, 1.157, 0.41, 0.027, dark)
    smd(0.14, -2.88, 0, 0.72, bronze)
    text(0, 2.84, 0.06, "INMP441", 1.15)


def prototype():
    part("esp32", esp, -29, 3, 15, -3, 1.18, -39)
    part("bh1750", bh, 88, 43, 10, -71, 1.46, 20)
    part("bme280", bme, 94, 5, 10, -90, 1.74, -16)
    part("scd41", lambda: scd("VIN"), 86, -34, 10, -109, 1.34, -21.5)
    part("inmp441", microphone, -88, 31, 11, -165, 1.83, 21)
    part("ld2410c", radar, 23, -54, 9, -4, 1.22, -18)
    g = part("pms5003", pms, -87, -26, 10.2, 88, 0.85, -26.5)
    box(10.9, -26.1, 1, 13.75, 4.86, 5.49, white, 0.45)
    for o in g.children:
        if o.type == "MESH" and abs(o.location.z - 10.72) < 0.01:
            o.hide_render = True
    for i in range(36):
        box(-13 + i * 0.77, 5, 10.75, [0.43, 0.83, 0.36, 0.35, 0.74][i % 5], 6.2, 0.071, ic)
    text(0, -0.1, 10.76, "PM 2.5   |   5V DC", 2.97, ic)
    text(0, 12, 10.76, "PLANTOWER", 3.17, ic)

    cluster("breadboard")
    mark = material("b2afa8")
    box(22, 4, 3, 54, 76, 6, material("f8f6ed"), 0.69, c=1.35)
    box(22, 4, 6, 4.61, 75, 0.06, mark)
    box(22, 4, 6.06, 3.99, 74.2, 0.066, material("ddd9ce"))
    for side in [-1, 1]:
        box(22 + side * 16.83, 4, 6.03, 0.32, 75, 0.12, mark)
    rails = [(-1.6, ground, "GND"), (2, orange, "5V"), (42, ground, "GND"), (45.6, red3, "3V3")]
    for j in range(25):
        y = 4 + (12 - j) * 2.64
        if j in (9, 15):
            box(31.25, y, 6.05, 13.6, 2.45, 0.11, jade if j == 9 else cyan, 0.05, c=0.8)
        for i in range(1, 6):
            for side in [-1, 1]:
                x = 22 + side * (i + 0.5) * 2.64
                box(x, y, 6.13, 1.42, 1.42, 0.08, mark, 0.035)
                box(x, y, 6.18, 1, 1, 0.04, ic)
        for x, _, _ in rails:
            box(x, y, 6.085, 1.65, 1.65, 0.14, mark)
            box(x, y, 6.16, 1.15, 1.15, 0.09, dark)
        if not j % 4:
            text(22, y, 6.154, str(j + 1), 1.74, printink)
    for i, (x, mat, label) in enumerate(rails):
        box(x + (1.61 if i % 2 else -1.61), 4, 6.055, 0.51, 66, 0.11, mat)
        for y in [39.5, -31.5]:
            text(x, y, 6.08, "+" if i % 2 else "-", 4, mat)
        text([9, 16, 28, 35][i], 39.44, 6.14, label, 2.26, mat)
    text(31.36, -31.53, 6.16, "SCL", 2.21, jade)
    text(31.36, -29.48, 6.16, "SDA", 2.21, cyan)
    anchors["boardLabel"] = Vector((22, 54, 11))

    cluster("capacitor")
    x, y = 43.8, 30.4
    for pin_x in [42, 45.6]:
        cyl(pin_x, y, 7.5, 0.38, 3.45, steel, 0.04)
    cyl(x, y, 14, 3.92, 12.5, material("142c49", 0.04), 0.36, 44)
    cyl(x, y, 20.2, 3.37, 0.28, steel, 0.1)
    for a in [0, 60, -60]:
        box(x, y, 20.36, 5.76, 0.2, 0.065, printink, 0, a)
    for h in [9.5, 18.6]:
        cyl(x, y, h, 4.03, 0.38, black, 0.11)
    for a in range(-25, 26, 5):
        box(x - 3.93 * cos(radians(a)), y - 3.93 * sin(radians(a)), 14, 0.07, 0.4, 11.6, silver, 0, a)
    for h in [10.7, 14, 17.3]:
        box(x - 3.97, y, h, 0.125, 1.96, 0.48, dark)
    text(x, y - 4.01, 14.1, "220", 2.7, silk).rotation_euler.x = pi / 2
    text(x, y - 4.01, 11.8, "µF", 2, silk).rotation_euler.x = pi / 2

    for name, (color, radius, a, b, sockets, path) in breadboard().items():
        cluster(name)
        for (x, y, z), height in sockets:
            box(x, y, z + height / 2, 2.14, 2.14, abs(height), black)
            box(x, y, z + height - (0.39 if height > 0 else -0.39), 2.21, 2.21, 0.66, middle)
        line(path, radius, palette[color])
        anchors[name + "Start"] = Vector(a)
        anchors[name + "End"] = Vector(b)


palette = dict(R=red3, G=ground, O=orange, C=cyan, B=jade, V=violet, jacket=trim)
ports = {
    "audioCable": (-38, 8, 6),
    "radarCable": (24, -18, 5),
    "bh1750Cable": (28, 17, 4),
    "bme280Cable": (28, 5.5, 4),
    "scd41Cable": (28, -6, 4),
    "harness": (-38, -9, 5),
    "power": (-37, -26, 2),
}


def pcbA():
    g = cluster("carrier")
    bpy.ops.import_scene.gltf(filepath=root + "rigid.glb")
    o = next(o for o in bpy.context.selected_objects if o.type == "MESH")
    assert all(abs(v * 1000 - mm) < 0.03 for v, mm in zip(o.dimensions, (96, 60, 1.66)))
    o.parent = g
    o.location = (0, -4, 7)
    o.scale = (1000,) * 3
    for i, m in enumerate(
        [
            material("d6ac53", 0.69, 0.42),
            silk,
            material("066558", 0.22, 0.35),
            material("626236"),
        ]
    ):
        o.data.materials[i] = m
    cluster("components")
    for x in [-14, 11.4]:
        for i in range(19):
            y = 18 - i * 2.54
            box(x, y, 12.85, 2.53, 2.54, 8.5, black, 0.095)
            box(x, y, 17.12, 1.45, 1.45, 0.1, steel, 0.02)
            box(x, y, 17.2, 0.78, 0.78, 0.14, dark)
            pad(x, y, False)
    for x, y, n in ports.values():
        port(x, y, n)
    for x in [-29, -26.46, -23.92]:
        pad(x, -19, False)
        box(x, -19, 11, 0.8, 0.47, 7.1, steel, 0.08)
    box(-26.46, -18.38, 18.72, 10.13, 4.42, 9.56, black, 0.32)
    tab = sidehole(-26.46, -16.8, 23.41, 10.13, 8.2, 1.23, 0.65)
    tab.data.materials[0] = steel
    cut(tab, sidehole(-26.46, -16.8, 24.75, 3.45, 3.45, 4, 1.72))
    for j, v in enumerate(["MCP1826S", "3302E / AB"]):
        text(-26.46, -20.62, 19.7 - j * 2, v, 1.55, ice).rotation_euler.x = pi / 2
    for i, (x, y) in enumerate([(-30.2, -23), (-22.4, -23), (-40, 2), (24, 0)]):
        for a in [x, x + 5]:
            pad(a, y, False)
            cyl(a, y, 10, 0.26, 3.5, tin, 0.05)
        box(
            x + 2.5,
            y,
            13.25,
            5.65,
            2.3,
            5.28,
            material("b57132") if i < 2 else material("ec8d28"),
            0.77,
        )
        text(
            x + 2.5, y - 1.16, 13, "475" if i < 2 else "104", 1.61, black
        ).rotation_euler.x = pi / 2
    for x in [-31, -23.38]:
        pad(x, 2, False)
        cyl(x, 2, 9.6, 0.28, 2.54, tin)
    for x, r, m in [
        (-27.19, 6.2, lightblue),
        (-29.2, 0.48, bronze),
        (-28.22, 0.48, black),
        (-27.1, 0.48, black),
        (-25.9, 0.48, orange),
        (-25, 0.48, bronze),
    ]:
        cyl(x, 2, 10.55, 1.15 if r > 1 else 1.18, r, m, 0.11).rotation_euler.y = pi / 2
    for x in [18, 21.5]:
        pad(x, -6, False)
        cyl(x, -6, 9, 0.27, 1.8, tin)
    cyl(19.75, -6, 14.84, 3.94, 11.78, trim, 0.21)
    cyl(19.75, -6, 20.76, 3.25, 0.13, steel, 0.07)
    for a in [0, 60, -60]:
        box(19.75, -6, 20.84, 5.4, 0.21, 0.06, printink, 0, a)
    for a in range(-29, 30, 5):
        box(
            19.75 + 3.94 * cos(radians(a)),
            -6 + 3.94 * sin(radians(a)),
            14.8,
            0.08,
            0.39,
            11,
            silver,
            0,
            a,
        )
    for z in [12, 15.3, 18.6]:
        box(23.75, -6, z, 0.1, 2, 0.49, ic)
    for y in [-27.72, -30.26]:
        pad(-19, y, False)
        box(-19, y, 9.87, 2.52, 2.52, 2.54, black, 0.18)
        box(-19, y, 12.72, 0.64, 0.64, 8, gold)
    box(-19, -28.99, 14.3, 2.5, 5.01, 6.17, signal, 0.25)
    part("esp32", esp, -1.3, -4.86, 20.89, 0, 1, -33)


def modules():
    particles()
    for name, leads in carrier().items():
        cluster(name)
        plug(*ports[name])
        for color, radius, points in leads:
            line(points, radius, palette[color])
    cyl(-37, -60.3, 14, 3.82, 2.65, black, 0.26).rotation_euler.x = pi / 2
    for i in range(3):
        cyl(-37, -63.5 - i * 1.4, 14, 2.88, 0.86, smoke, 0.3).rotation_euler.x = pi / 2
    for name, fn, x, y, z, pitch, r, adj in [
        ("bh1750", bh, 38, 42, 32.35, -7.6, 0, 2),
        ("bme280", bme, 78, 21, 23.35, -4.57, -90, 1.5),
        ("scd41", scd, 78, -13, 21.35, -8.25, -90, 1.5),
    ]:
        part(name, fn, x, y, z, r, 1, 13 if y > 0 else -14)
        for i in range(4):
            solder((i - adj) * 2.54, pitch, 0)
    cluster("inmp441", -42, 42, 32)
    cyl(0, 0, 0.66, 7.59, 1.31, navy, 0.09, 60)
    cyl(0, 0, 1.34, 0.87, 0.12, brass, 0.04)
    cyl(0, 0, 1.42, 0.48, 0.11, dark, 0.02)
    box(0, 0, -0.58, 4.5, 3.55, 1.19, steel, 0.23)
    text(0, 3, 1.34, "INMP441", 1.58)
    for label, angle in MIC_PINS.items():
        u, vv = mic_pad(label, True)
        solder(u, vv, 1.34)
        text(0.69 * u, 0.69 * vv, 1.36, label, 1.05, silk, 30 - angle)
    anchors["inmp441Label"] = Vector((-42, 54, 32))
    cluster("ld2410c", 30, -45, 29.35)
    radar()
    for i in [4, 3, 0, 1]:
        solder((i - 2) * 2.54, 6.47, 0)
    anchors["ld2410cLabel"] = Vector((47, -46, 30))


def casing():
    for name, z, m in [("base", 0, smoke), ("lid", 38, ceramic)]:
        g = cluster(name)
        bpy.ops.wm.stl_import(filepath=root + name + ".stl")
        o = bpy.context.object
        o.parent = g
        o.location.z = z
        o.data.materials.append(m)
        bevel(o, 0.21)
        if name == "base":
            for x in [-44, 44]:
                for y in [22, -30]:
                    fastener(x, y, 8.6)
        else:
            for x in [-91, 91]:
                for y in [-51, 51]:
                    fastener(x, y, 40.2)
            badge(-23, -34.55, 40.29, signal, 1.07)
            text(5, -34.55, 40.28, "MULTICAPTEUR", 5.46, graphite)
            text(0, -41, 40.28, "M C - A     /     E S P 3 2", 2.12, graphite)


if mode == "breadboard":
    prototype()
else:
    pcbA()
    modules()
    casing()
if mode in ("glb", "breadboard"):
    for o in list(scene.objects):
        if o.hide_render:
            bpy.data.objects.remove(o, do_unlink=True)
        elif o.type == "CURVE":
            o.data.bevel_resolution = 1
            o.data.resolution_u = 9
        elif o.type == "FONT":
            o.data.resolution_u = 3
        elif o.type == "MESH":
            for mod in o.modifiers:
                if mod.type == "BEVEL":
                    mod.segments = 1
    bpy.ops.object.select_all(action="SELECT")
    bpy.context.view_layer.objects.active = next(
        o for o in scene.objects if o.type == "MESH"
    )
    bpy.ops.object.convert(target="MESH")
    for name, g in groups.items():
        objs = list(g.children)
        bpy.ops.object.select_all(action="DESELECT")
        for o in objs:
            o.select_set(True)
        bpy.context.view_layer.objects.active = objs[0]
        bpy.ops.object.join()
        single = bpy.context.active_object
        single.matrix_world = single.matrix_world.copy()
        bpy.ops.object.parent_clear(type="CLEAR_KEEP_TRANSFORM")
        bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
        single.name = name
        bpy.data.objects.remove(g, do_unlink=True)
    group = None
    for name, p in anchors.items():
        obj(None, *p).name = name
    bpy.ops.export_scene.gltf(
        filepath=root + ("cablage.glb" if mode == "breadboard" else "mca.glb"),
        export_format="GLB",
        export_texcoords=False,
        export_yup=True,
    )
else:
    scene.view_settings.exposure = -0.46
    setup()
    for o in scene.objects:
        if o.type == "LIGHT":
            o.location *= 1.48
            o.data.energy *= 1.99
            o.data.size *= 1.54
    quick = mode.startswith("test")
    mode = mode.replace("test", "")
    scene.cycles.samples = 3 if quick else 10
    scene.cycles.max_bounces = 4
    for name, g in groups.items():
        if (
            (name == "lid" and mode in ["soude", "ouvert"])
            or (name == "base" and mode == "soude")
            or (
                mode == "pcb"
                and name != "carrier"
                or mode == "equipe"
                and name not in ["carrier", "components", "esp32"]
            )
        ):
            for child in g.children:
                child.hide_render = True
    if mode == "eclate":
        for name, g in groups.items():
            if name == "lid":
                g.location += Vector((8, 52, 110))
            elif name != "base":
                g.location += Vector((4, 25, 52))
    cam = scene.camera
    exploded = mode == "eclate"
    framing = {
        "pcb": ((0, -4, 8.6), (0, 0, 240), 101),
        "equipe": ((0, -4, 14), (55, -170, 360), 145),
        "soude": ((0, 0, 17), (66, -244, 382), 273),
        "ouvert": ((0, 0, 17), (66, -244, 382), 273),
        "ferme": ((0, 0, 17), (66, -244, 209), 264),
        "eclate": ((4, 26, 76), (110, -244, 140), 410),
    }
    center, angle, scale = framing[mode]
    target = Vector(center)
    cam.location = target + Vector(angle)
    cam.rotation_euler = (target - cam.location).to_track_quat("-Z", "Y").to_euler()
    cam.data.ortho_scale = scale
    scene.render.resolution_x = 900 if quick else 2100
    scene.render.resolution_y = 621 if quick else 1449
    scene.render.filepath = root + "a-" + ("test" if quick else "") + mode + ".png"
    bpy.ops.render.render(write_still=True)
