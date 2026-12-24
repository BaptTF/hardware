"""NB-A and NB-B harnesses in the enclosure coordinate system (mm, +Z up).

The pond scene uses its own 1:20 scale: 50 units per metre, coping at z = 100.
"""

from math import cos, dist, radians, sin

METRE, COPING = 50, 100
# The enclosure and the solar kit are drawn at 1:4, then reduced for the pond.
DETAIL = 150 / 38 / 20
SOUTH = radians(-41.55)
CASE = (-6.28, 104.9, 147.5)
MAST = (-0.75, 102, 186)
ARM = (-5.3, 106.45)
# Version B: post next to the valve chamber, probe hung inside that wall.
CASE_B = (-160.7, 33, 147.5)
MAST_B = (-157.5, 35.25, 186)
PROBE = (-147.3, 31.11, 35)


def pond(x, y, z):
    return x * METRE, y * METRE, COPING + z * METRE


def case(x, y, z, at=CASE):
    # Lid facing the valve chamber.
    return at[0] + DETAIL * y, at[1] - DETAIL * x, at[2] + DETAIL * z


def kit(x, y, z, mast=MAST):
    a, b = cos(SOUTH), sin(SOUTH)
    return (mast[0] + DETAIL * (a * x - b * y), mast[1] + DETAIL * (b * x + a * y),
            mast[2] + DETAIL * z)


def panel(x, y, z, mast=MAST):
    a, b = cos(radians(40)), sin(radians(40))
    return kit(x, a * y - b * z - 27.3, b * y + a * z, mast)


def rounded(points):
    # Keep the straight portions coaxial through the two sizes of gland.
    yield points[0]
    for a, b, c in zip(points, points[1:], points[2:]):
        radius = min(16, 0.45 * dist(a, b), 0.45 * dist(b, c))
        for j in range(13):
            t = j / 12
            u = radius * (1 - t) ** 2 / dist(a, b)
            v = radius * t**2 / dist(b, c)
            yield tuple(y + u * (x - y) + v * (z - y) for x, y, z in zip(a, b, c))
    yield points[-1]


def station():
    wires = {}

    def lead(group, color, radius, *points):
        wires.setdefault(group, []).append((color, radius, list(rounded(points))))

    # E2 on the Stick, not the Wi-Fi socket. The end overlaps the SMA tail
    # in both boxes (outer wall at 55 or 62.5 mm).
    lead("coax", "black", .72, (37.4, 23.88, 33), (46, 23.88, 34),
         (59, 27, 35), (61, 35, 36), (50, 40, 36), (50, 51, 36))
    for i, color in enumerate(["red", "black"]):
        # Leave room between the conductors even at the 1.25 mm JP1 plug.
        x = 30.375 + i * 1.25
        y = 42 + i * 2
        lead("pack", color, .52, (-30 - i * 3, 35, 21), (-29 - i * 3, y, 24),
             (-12, y, 26), (19, y, 27), (x, y, 28), (x, 39.3, 28))

    lead("probe", "black", 2.38, (6, -42, 24), (6, -101, 24),
         (36, -105, 18), (130, -98, 19), (141, -80, 22), (141, -58, 22))
    # Two pairs fan out from inside the jacket. J3.3 remains empty.
    for x, color, dx, dz in [
        (-1.6, "red", -1, -.8), (3.48, "black", -1, .8),
        (13.64, "yellow", 1, -.8), (9, "blue", 1, .8),
    ]:
        start = (6 + dx, -43, 24 + dz)
        exit_point = (6 + dx, -41, 24 + dz)
        if color == "blue":
            lead("probe", color, .64, start, exit_point,
                 (7.4, -39.5, 24.8), (x, -38, 23), (x, -35, 23))
        else:
            lead("probe", color, .64, start, exit_point,
                 (x, -38 if color == "yellow" else -36, 23.3), (x, -27.2, 23.3))

    lead("feed", "black", 2.6, (-39, -54, 37), (-39, -42, 37),
         (-39, -30, 29), (-39, -25, 29))
    lead("m8", "black", 2.6, (-39, -54, 37), (-39, -93, 37),
         (-49, -101, 37), (-70, -101, 37))
    for i, color in enumerate(["red", "black"]):
        x = -49 + 17 * i
        lead("feed", color, .76, (-40 + 2 * i, -25.4, 30),
             (-40 + 2 * i, -21, 30),
             (x - 3, -20, 22), (x - 3, -12, 19))
        # Loop around the outside of each lever connector, descend behind
        # the PCB edge, then approach J2.1 / J2.3 from below the solder tails.
        lead("feed", color, .76, (x + 3, -12, 19), (x + 3, -18, 19),
             (x + 9, -18, 20), (x + 9, 24 - i * 5, 20),
             (-15, 45 - i * 5, 20), (20, 45 - i * 5, 13),
             (41.16 - i * 6, 40 - i * 4, 13), (41.16 - i * 6, 28.5 - i * 5.08, 13),
             *([(41.16, 23.42, 13)] if i else []), (41.16, 28.5 - i * 5.08, 15.85))
    for i, color in enumerate(["white", "yellow"]):
        x = -51 + 23 * i
        lead("feed", color, .6, (-40 + i * 2, -25.4, 28),
             (-40 + i * 2, -22, 25),
             (x, -26, 22), (x, -31, 22))
    lead("house", "black", .7, (6.4, 17.5, 15.65), (11, 19, 16.8),
         (13, 24, 16.8), (13, 32, 16))
    lead("house", "shell", 1.9, (0, 46, 15.1), (0, 61, 15.1),
         (-14, 71, 10), (-42, 70, 4))
    lead("site", "black", .13, case(8, 0, -14), (-6.28, 103.32, 110),
         (-6.15, 101.6, ARM[1]), (-6.15, 49, ARM[1]), (-6.7, 47, 105.8),
         (-6.04, 46, 105.6))
    lead("support", "black", .13, kit(1, -18.48, -6.92), kit(1, -11, -13.6),
         kit(3, -8, -20.6), (1, 100.9, 176), (1.2, 102.6, 168), (1.2, 102.6, 143),
         (.4, 105.4, 139.5), (-6.28, 106.87, 139.5), case(-10, 0, -14))
    lead("support", "red", .12, panel(0, -20, -1), panel(0, -22, -7), panel(0, -14, -8))

    # Version B. W265 straight to J4, white insulated.
    lead("feedB", "black", 2.6, (-39, -54, 37), (-39, -42, 37),
         (-39, -30, 29), (-39, -25, 29))
    lead("feedB", "red", .76, (-40, -25.4, 30), (-40, -21, 30),
         (-41, 19, 27), (-31, 23, 24), (-12.1, 23, 23.3))
    lead("feedB", "black", .76, (-38, -25.4, 30), (-38, -21, 30),
         (-37, 13, 27), (-29, 17.92, 24), (-12.1, 17.92, 23.3))
    lead("feedB", "yellow", .6, (-38, -25.4, 28), (-38, -21, 28),
         (-33, 8, 25.5), (-26, 12.84, 23.6), (-12.1, 12.84, 23.3))
    lead("feedB", "white", .6, (-40, -25.4, 28), (-40, -22, 25),
         (-51, -26, 22), (-51, -31, 22))
    # Loop on J3.1 and J3.2. The probe's air tube ends next to the desiccant.
    lead("loop", "black", 3.6, (6, -42, 24), (6, -101, 24), (40, -109, 20),
         (86, -92, 19), (93, 40, 19), (103, 82, 20), (125, 82, 22), (125, 62, 22))
    for x, color, dx in [(-1, "red", -1.5), (4.08, "black", 1.5)]:
        lead("loop", color, .7, (6 + dx, -43, 25), (6 + dx, -41, 25),
             (x, -35, 24), (x, -28.1, 23.3))
    lead("loop", "white", 1, (6, -43, 22), (6, -41, 22), (0, -36.5, 18),
         (-28, -36.5, 16), (-48, -35, 16), (-57, -29, 16), (-57, -21, 15))
    lead("siteB", "black", .2, case(8, 0, -14, CASE_B), (-160.7, 31.42, 112),
         (-159.4, 31.11, 103), (-155.2, 31.11, 101.94), (-147.9, 31.11, 101.2),
         (-147.3, 31.11, 99.6), (-147.3, 31.11, 40.6))
    lead("supportB", "black", .13, *(kit(*p, MAST_B) for p in
         [(1, -18.48, -6.92), (1, -11, -13.6), (3, -8, -20.6)]),
         (-159.7, 34.6, 179), (-159.3, 36.5, 176), (-157.9, 36.8, 170),
         (-157.9, 36.8, 143), (-158.7, 36.4, 139.5), (-160.7, 34.97, 139),
         case(-10, 0, -14, CASE_B))
    lead("supportB", "red", .12, *(panel(*p, MAST_B) for p in
         [(0, -20, -1), (0, -22, -7), (0, -14, -8)]))
    return wires
