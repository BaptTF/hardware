"""Cable centrelines in Blender coordinates (mm); +Z is up."""

from math import cos, dist, radians, sin

# The MC-A mounts the same breakout acoustic port up, flipped across the
# 60-degree axis. Keep the harness in J3 order on both faces.
MIC_PINS = {"VDD": 270, "GND": 330, "SCK": 150, "SD": 210, "WS": 90, "L/R": 30}


def mic_pad(label, acoustic=False):
    angle = MIC_PINS[label]
    a = radians(120 - angle if acoustic else angle)
    return 6.13 * cos(a), 6.13 * sin(a)


def rounded(points):
    # Round each corner inside the adjacent segments; don't overshoot a socket.
    yield points[0]
    for a, b, c in zip(points, points[1:], points[2:]):
        radius = min(8, 0.45 * dist(a, b), 0.45 * dist(b, c))
        for j in range(9):
            t = j / 8
            u = radius * (1 - t) ** 2 / dist(a, b)
            v = radius * t**2 / dist(b, c)
            yield tuple(y + u * (x - y) + v * (z - y) for x, y, z in zip(a, b, c))
    yield points[-1]


def carrier():
    """Connector order is J3..J9, contact 1 on the left. NCs have no wire."""
    wires = {}

    def bundle(name, x, y, colors, ends, lanes, radius=0.55):
        wires[name] = []
        for i, (color, end, bends) in enumerate(zip(colors, ends, lanes, strict=True)):
            a = x + 2.5 * i
            exit_z = bends[0][2]
            points = [(a, y, 19.5), (a, y, exit_z), *bends, end]
            wires[name].append((color, radius, list(rounded(points))))

    # The microphone is viewed from its acoustic side. Go around the capsule.
    mic = [(-42 + x, 42 + y, 32) for x, y in (mic_pad(pin, True) for pin in MIC_PINS)]
    bundle("audioCable", -38, 8, "RGCBVG", mic, [
        [(-45, 23, 25), (-47.31, 33, 26), (-47.31, 38.935, 28)],
        [(-44, 22, 27), (-45.6, 34, 27), (-45.6, 44.6, 28), (-47.31, 45.065, 29)],
        [(-37, 26, 23), (-36.69, 38.935, 25)],
        [(-41, 24, 26), (-42, 35.87, 27)],
        [(-33, 23, 22), (-38.4, 36, 22), (-38.4, 44.6, 24), (-36.69, 45.065, 27)],
        [(-31, 24, 22), (-40, 40, 28), (-42, 48.13, 30)],
    ])
    # LD2410C: VCC/GND on the right, TX/RX on the left, OUT unused.
    bundle("radarCable", 24, -18, "OGCB",
           [(30 + i * 2.54, -38.53, 28) for i in (2, 1, -2, -1)], [
        [(24, -24, 22), (35.08, -33, 21), (35.08, -38.53, 23)],
        [(26.5, -24, 24), (32.54, -33, 23), (32.54, -38.53, 24)],
        [(29, -24, 27), (24.92, -32, 26), (24.92, -38.53, 25)],
        [(31.5, -24, 29), (27.46, -33, 26), (27.46, -38.53, 24)],
    ])
    bundle("bh1750Cable", 28, 17, "RGBC",
           [(32.92 + i * 2.54, 34.4, 31) for i in range(4)], [
        [(29 + i * 2.5, 26, 25), (32.92 + i * 2.54, 34.4, 26)]
        for i in range(4)
    ])
    for name, y, x2, y2, z2 in [
        ("bme280Cable", 5.5, 73.43, 24.81, 22),
        ("scd41Cable", -6, 69.75, -9.19, 20),
    ]:
        # Rotate the four-way fan with the board: pin 1 ends at the top.
        bundle(name, 28, y, "RGBC", [(x2, y2 - i * 2.54, z2) for i in range(4)], [
            [(31 + i * 2.5, y + 5 - 1.6 * i, 29 - i * 2),
             (52, (y + y2) / 2 + 3 - i * 2.5, 24 - i * 1.6),
             (x2 - 6, y2 - i * 2.54, z2 - 4), (x2, y2 - i * 2.54, z2 - 3)]
            for i in range(4)
        ])
    # Cross above the 27.5 mm partition, then down to contacts 1, 2, 5, 4.
    pms = [(-73 + (6 + i * 1.4) * 38 / 45, -35.8, 14.5) for i in (0, 1, 4, 3)]
    bundle("harness", -38, -9, "OGBC", pms, [
        [(-41 - i * 1.8, -13 + i * 1.65, 25 + i * 2),
         (-48, -22 + i * 2, 30 + i * 1.5), (-56, -29 + i * 2, 30 + i * 1.5),
         (-58 - i * 1.8, -41 - i * 1.9, 26), (end[0], -44 - i * 2, 19 + i),
         (end[0], -40, 14.5)]
        for i, end in enumerate(pms)
    ], 0.47)
    bundle("power", -37, -26, "OG", [
        (-37.88, -50, 14), (-36.12, -50, 14)
    ], [[(-37 + 2.5 * i, -34, 24), (-37.88 + 1.76 * i, -45, 14)] for i in range(2)], 0.76)
    wires["power"].append(("jacket", 2.15, [(-37, -49, 14), (-37, -68, 14)]))
    return wires


def breadboard():
    wires = {}

    def contact(x, y, z, angle, scale, u, v):
        a = radians(angle)
        return (x + scale * (u * cos(a) - v * sin(a)),
                y + scale * (u * sin(a) + v * cos(a)), z)

    def esp(side, i):
        return contact(-29, 3, 10.68, -3, 1.18, side * 12.7, (9 - i) * 2.54)

    def rail(i, j):
        return ([-1.6, 2, 42, 45.6][i], 4 + (12 - j) * 2.64, 6.2)

    def bus(i, j):
        return (25.96 + 2.64 * i, 4 + (12 - j) * 2.64, 6.2)

    def wire(name, color, start, bends, end, radius=0.67):
        # Headers point down; breadboard jumpers point up. PMS has its own plug.
        sockets = []
        path = []
        for p in [start, end]:
            x, y, z = p
            if p is start and name.startswith("pms5003_"):
                path.append([p])
                continue
            height = 6 if z == 6.2 else (-6.9 if z == 10.68 else -3.3)
            exit_z = z + height
            sockets.append((p, height))
            path.append([(x, y, exit_z), (x, y, 16 if height > 0 else 1.45)])
        points = list(rounded([*path[0], *bends, *reversed(path[1])]))
        wires[name] = (color, radius, start, end, sockets, points)

    wire("rail_3V3", "R", esp(-1, 0), [(-55, 31, 1.5), (-52, 48, 15),
         (-15, 52, 21), (32, 49, 21), (45.6, 42, 18)], rail(3, 0))
    wire("rail_5V", "O", esp(-1, 18), [(-50, -25, 1.5), (-40, -37, 5),
         (-25, -41, 8), (2, -36, 18)], rail(1, 24))
    wire("rail_GND", "G", esp(1, 0), [(-7, 31, 1.45), (-6.6, 33, 15)], rail(0, 2))
    wire("rail_bridge", "G", rail(0, 0), [(2, 41, 17), (19, 43, 18), (39, 41, 17)], rail(2, 0))
    for i, (index, label, color) in enumerate([(2, "22", "B"), (5, "21", "C")]):
        wire("bus_GPIO" + label, color, esp(1, index),
             [(-7.5, 23 - 9 * i, 1.45), (-7.5, 23 - 9 * i, 17),
              (8, 24 - 14 * i, 23), (23, 19 - 18 * i, 21)], bus(0, 9 + 6 * i))

    for n, (module, x, y, angle, scale, v, j) in enumerate([
        ("bh1750", 88, 43, -71, 1.46, -7.6, 6),
        ("bme280", 94, 5, -90, 1.74, -4.57, 12),
        ("scd41", 86, -34, -109, 1.34, -8.25, 21),
    ]):
        for k, label in enumerate(["VCC" if not n else "VIN", "GND", "SCL", "SDA"]):
            u = (k - (1.5 if n else 2)) * 2.54
            p = contact(x, y, 10 - 1.355 * scale, angle, scale, u, v)
            end = rail(3 - k, j + k) if k < 2 else bus(3 - n, 9 + (k - 2) * 6)
            h = [16, 19, 24, 32][k] + n * 2.6
            wire(module + "_" + label, "RGBC"[k], p, [
                contact(x, y, 1.45, angle, scale, u, v - 5),
                (60 + n * 2 + k, p[1], h - 4),
                (53, (end[1] + p[1]) / 2, h),
                (end[0] + 5, end[1], h),
            ], end)

    def mic(label):
        return contact(-88, 31, 8.595, -165, 1.83, *mic_pad(label))

    for i, name in enumerate(["SCK", "SD", "WS"]):
        p = mic(name)
        wire("inmp441_" + name, "CBV"[i], p,
             [(p[0] + (5 if not i else 10), p[1], 1.5), (-60, 18 - i * 5, [17, 6, 9][i]),
              (-51, 13 - i * 3, 1.5)], esp(-1, 6 + i))
    for i, name in enumerate(["VDD", "GND"]):
        wire("inmp441_" + name, "RG"[i], mic(name),
             [(-99 - i * 9, 44 - i * 9, 2), (-99 - i * 6, 56 + i * 4, 11),
              (-51, 59 + i * 4, 18), (35 - i * 3, 56 + i * 5, 29 + i * 4),
              (45.6 - i * 3.6, 36, 30 + i * 3), (45.6 - i * 3.6, 22.48, 26 + i * 3)],
             rail(3 - i, 5))
    # A soldered link on the upper face shares GND, not a second socket.
    a, b = [(*mic(label)[:2], 11.1) for label in ("L/R", "GND")]
    wires["inmp441_LR"] = ("G", 0.54, a, b, [], list(rounded(
        [a, (*a[:2], 14), (-102, 26, 16), (*b[:2], 14), b])))

    for i, name in enumerate(["1VCC", "2GND", "4RX", "5TX"]):
        u = 6 + [0, 1, 3, 4][i] * 1.4
        p = contact(-87, -26, 11.05, 88, .85, u, -28.5)
        bends = [contact(-87, -26, 11.05, 88, .85, u, -33 if i != 2 else -37)]
        if i < 2:
            bends += [(-56 + i * 3, -27, 9 + i * 3), (-47, -53 + i * 4, 13 + i * 3),
                      (-14, -55 + i * 4, 16 + i * 3), (-2 - i * 4, -34 + i * 5, 23 + i * 3)]
            end = rail(1 - i, 21 + i)
        else:
            bends += [(-53 - 3 * (i - 2), -8 + 5 * (i - 2), 11 + (i - 2) * 4), (-50, -2 + 3 * (i - 2), 1.45)]
            end = esp(-1, 13 - i)
        wire("pms5003_" + name, "OGCB"[i], p, bends, end, .49)
    for i, label in enumerate(["TX", "RX", "GND", "VCC"]):
        u = [-2, -1, 1, 2][i] * 2.54
        p = contact(23, -54, 7.35, -4, 1.22, u, 6.47)
        bends = [contact(23, -54, 1.45, -4, 1.22, u, 11)]
        if i < 2:
            bends += [(14 + 5 * i, -33, 23 + i * 4), (-7, -14, 21 + i * 4),
                      (-7.5, -4 + i * 3, 1.45)]
            end = esp(1, 11 - i)
        else:
            bends += [(19, -35 + 3 * (i - 2), 13), (9, -20, 19 - 3 * (i - 2))]
            end = rail(i - 2, 17 if i == 2 else 19)
        wire("ld2410c_" + label, "CBGO"[i], p, bends, end)
    return wires
