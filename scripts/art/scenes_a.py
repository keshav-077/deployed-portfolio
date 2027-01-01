"""Projects 1 to 21. Each function builds one still life; `t` (0..1) drives the loops."""
import hand
from kit import *

C, S = math.cos, math.sin


def ledgeriq(t=0.0):
    """Two copper combs interlock like matched ledger entries. One tooth does not fit."""
    begin(oklch(0.30, 0.075, 18), key=1.25, fill=0.8)
    c, l = copper(0.24), lacquer(oklch(0.26, 0.06, 14))
    for y in (1.75, -1.75):
        box((8.6, 0.9, 0.5), (0, y, 0.45), mat=l, r=0.08)
    lift = 0.5 + 0.5 * C(TAU * t)
    for i in range(27):
        odd = i == 16
        y = 0.35 if i % 2 == 0 else -0.35
        box((0.17, 2.7, 0.62), (-3.9 + i * 0.3, y, 0.5 + (0.12 + 0.55 * lift if odd else 0)), (math.radians(13 * lift) if odd else 0, 0, 0),
            _amber() if odd else c, r=0.035)
    camera((4.6, -8.4, 6.2), (0.5, 0, 0.55), lens=75, fstop=3.2, focus=(0.9, 0, 0.9))


def _amber():
    m = lacquer(oklch(0.72, 0.15, 55), 0.3)
    n = m.node_tree.nodes["Principled BSDF"]
    n.inputs["Emission Color"].default_value = (*EMBER, 1)
    n.inputs["Emission Strength"].default_value = 0.55
    return m


def paperloom(t=0.0):
    """Threads run down out of loose papers and are woven into one cloth."""
    begin(oklch(0.27, 0.05, 40), key=1.15, fill=0.7)
    warp, pale, warm = cloth(SHELL, 0.75), cloth(oklch(0.86, 0.03, 50), 0.8), cloth(oklch(0.62, 0.15, 45), 0.8)
    n, step = 34, 0.15
    x0 = -(n - 1) * step / 2
    r = rng(4)
    tops = [(-2.0, 2.7, 2.9, -8), (-0.75, 3.1, 3.6, 6), (0.6, 2.8, 3.1, -4), (1.95, 3.0, 3.5, 9)]
    for i in range(n):
        x = x0 + i * step
        k = min(3, int(i / n * 4))
        tx, ty, tz, _ = tops[k]
        bob = 0.06 * S(TAU * (t + k * 0.27))
        front = [(x, -3.2 + j * 0.05, 0.42 + 0.045 * (1 if i % 2 else -1) * C(math.pi * j * 0.05 / step)) for j in range(82)]
        end = (tx + (x - tx) * 0.72, ty, tz - 0.62 + bob)
        rise = [(x + (end[0] - x) * smooth(u), 0.9 + (end[1] - 0.9) * u, 0.42 + (end[2] - 0.42) * (u ** 1.7)) for u in np.linspace(0.04, 1, 16)]
        tube(front + rise, 0.043, warp, n=8)
    for j in range(25):
        y = -3.1 + j * step
        tube([(x0 - 0.12 + i * 0.05, y, 0.42 - 0.045 * (1 if j % 2 else -1) * C(math.pi * (i * 0.05 - 0.12) / step + math.pi)) for i in range(int((n * step + 0.2) / 0.05))],
             0.05, warm if j % 8 in (2, 3, 4) else pale, n=8)
    paper = grain(matte(oklch(0.94, 0.015, 60), 0.8), 60, 0.12)
    for k, (tx, ty, tz, rot) in enumerate(tops):
        bob = 0.06 * S(TAU * (t + k * 0.27))
        curl = r.uniform(0.25, 0.5)
        surface(lambda u, v, c=curl: ((u - 0.5) * 1.25, -c * (v - 0.35) ** 2 + 0.12 * S(3 * u), (v - 0.5) * 1.65), 16, 22, paper, 0.012,
                (tx, ty, tz + 0.2 + bob), (math.radians(-14), 0, math.radians(rot)))
    camera((2.9, -10.2, 5.0), (0.05, 0.5, 1.95), lens=60, fstop=4.5, focus=(0.2, -0.8, 0.5))


def healthcare_assistant(t=0.0):
    """A seedling whose roots grip stacked glass plates: every answer grows from a source."""
    begin(oklch(0.31, 0.055, 150), key=1.2, fill=0.8, rim_color=oklch(0.9, 0.05, 120))
    plate = glass((0.93, 0.99, 0.96), 0.02)
    back = area((0.5, 4.5, 1.2), (0, 0, 0.9), 2.6, 380, oklch(0.93, 0.05, 120))
    back.visible_transmission = back.visible_glossy = back.visible_camera = False
    for i in range(5):
        clear(box((3.1 - i * 0.05, 2.1, 0.2), (0, 0, 0.12 + i * 0.36), (0, 0, math.radians((-6, 5, -2, 7, 0)[i])), plate, r=0.05))
    root = wax(oklch(0.90, 0.05, 80), scale=0.05)
    r = rng(11)

    def branch(p, d, length, rad, depth):
        pts = [Vector(p)]
        for _ in range(9):
            d = (Vector(d) + Vector((r.uniform(-0.35, 0.35), r.uniform(-0.3, 0.3), -0.12))).normalized()
            q = pts[-1] + d * length / 9
            q.z = max(0.05, q.z)
            pts.append(q)
        tube(pts, lambda u: rad * (1 - 0.8 * u), root, n=8)
        if depth:
            for u in (3, 5, 7):
                branch(pts[u], (r.uniform(-1, 1), r.uniform(-0.7, 0.7), -0.55), length * 0.62, rad * 0.55, depth - 1)

    for a in range(6):
        branch((0, 0, 1.78), (0.9 * C(a * 1.05), 0.6 * S(a * 1.05), -0.75), 1.9, 0.055, 2)
    sway = 0.06 * S(TAU * t)
    stem = [(sway * u * u, 0, 1.75 + 1.35 * u) for u in np.linspace(0, 1, 16)]
    green = wax(oklch(0.72, 0.15, 135), scale=0.06)
    tube(stem, lambda u: 0.055 - 0.02 * u, green)

    def leaf(base, yaw, size, tilt):
        def f(u, v):
            w = 0.36 * max(0.0, S(math.pi * min(1, u))) ** 0.75 * (1 - 0.2 * u)
            x = u
            return (x * size, (v - 0.5) * 2 * w * size, size * (0.42 * S(2.1 * u) * 0.8 - 0.28 * u * u + 0.22 * abs(v - 0.5) * w * 4))
        surface(f, 26, 13, green, 0.014, base, (0, math.radians(-tilt), yaw))

    leaf(stem[-1], -0.25, 1.75, 16)
    leaf(stem[-1], -0.25 + math.pi * 0.94, 1.55, 24)
    leaf(stem[9], -1.0, 0.85, 26)
    leaf(stem[-1], -1.5, 0.75, 50)
    camera((1.6, -12.6, 3.8), (0.0, 0, 2.12), lens=74, fstop=4)


def invoiceflow_ai(t=0.0):
    """A sheet passes one narrow gate and falls into one of two trays."""
    begin(oklch(0.30, 0.045, 215), key=1.2, fill=0.7)
    dark = lacquer(oklch(0.24, 0.035, 220))
    box((0.7, 2.6, 1.75), (-0.2, 0, 0.88), mat=dark, r=0.09)
    box((0.7, 2.6, 1.5), (-0.2, 0, 2.95), mat=dark, r=0.09)
    box((0.5, 2.3, 0.05), (-0.2, 0, 1.79), mat=glow(APRICOT, 7), r=0.01)
    paper = grain(matte(oklch(0.95, 0.012, 60), 0.75), 50, 0.1)

    def path(s):
        if s < 0.52:
            u = s / 0.52
            return Vector((-4.6 + 4.6 * u, 0, 1.98 + 0.10 * S(5 * u)))
        u = (s - 0.52) / 0.48
        return Vector((2.95 * (1 - (1 - u) ** 1.6), 0, 1.98 - 1.55 * u ** 2.2))

    for k in range(4):
        s0 = (k + t) / 4
        if s0 + 0.2 < 1.0:
            surface(lambda u, v, a=s0: (*path(min(0.999, a + 0.2 * u)).to_tuple()[:1], (v - 0.5) * 1.75, path(min(0.999, a + 0.2 * u)).z), 26, 6, paper, 0.014)
    for x, m, count in ((2.75, copper(0.28), 7), (4.35, lacquer(oklch(0.5, 0.05, 200)), 2)):
        box((1.5, 2.3, 0.09), (x, 0, 0.09), mat=m, r=0.03)
        for y in (-1.12, 1.12):
            box((1.5, 0.08, 0.42), (x, y, 0.25), mat=m, r=0.03)
        box((0.08, 2.3, 0.42), (x + 0.72, 0, 0.25), mat=m, r=0.03)
        for i in range(count):
            box((1.2, 1.75, 0.016), (x - 0.02 * (i % 3), 0.015 * (i % 2), 0.16 + i * 0.028), (0, 0, math.radians((i % 3 - 1) * 1.4)), paper, r=0)
    camera((3.6, -11.2, 5.4), (0.85, 0, 1.45), lens=58, fstop=4.5, focus=(0.3, -1, 1.6))


def logisticshub(t=0.0):
    """Parcels ride a spiral chute, each finding its own bay."""
    begin(oklch(0.33, 0.07, 45), key=1.25, fill=0.8)
    turns, R, w = 2.35, 1.75, 0.92
    track = lacquer(oklch(0.90, 0.02, 40), 0.3)

    def at(s, rad):
        a = 0.6 + s * turns * TAU
        return (rad * C(a), rad * S(a), 4.7 * (1 - s) + 0.18)

    surface(lambda u, v: at(u, R - w / 2 + w * v), 220, 4, track, 0.05)
    for rad in (R - w / 2, R + w / 2):
        surface(lambda u, v: (*at(u, rad)[:2], at(u, rad)[2] + 0.26 * v - 0.02), 220, 3, track, 0.035)
    cyl(0.42, 5.4, mat=metal(oklch(0.55, 0.05, 40), 0.3))
    skins = [lacquer(oklch(0.74, 0.10, 72), 0.45), lacquer(EMBER, 0.4), lacquer(oklch(0.45, 0.08, 25), 0.4), lacquer(oklch(0.86, 0.03, 60), 0.45)]
    r = rng(3)
    sizes = [(r.uniform(0.34, 0.56), r.uniform(0.34, 0.52), r.uniform(0.26, 0.5)) for _ in range(25)]
    for k in range(25):
        s = (k + t) / 25
        x, y, z = at(s, R)
        a = 0.6 + s * turns * TAU
        sx, sy, sz = sizes[k]
        box((sx, sy, sz), (x, y, z + sz / 2 + 0.04), (0.10 * S(a), -0.10 * C(a), a + 0.12 * (k % 3 - 1)), skins[k % 4], r=0.03)
        box((sx * 1.004, 0.07, sz * 1.006), (x, y, z + sz / 2 + 0.04), (0.10 * S(a), -0.10 * C(a), a + 0.12 * (k % 3 - 1)), skins[(k + 3) % 4], r=0)
    camera((3.4, -10.6, 7.0), (0.0, 0, 2.15), lens=58, fstop=5.6)


def hinglish_turn_detector(t=0.0):
    """Two voices as two rows of fins. The gap between them is the turn."""
    begin(oklch(0.31, 0.07, 5), key=1.7, rim=1.4, fill=1.1, wall=1.4)
    a, b = copper(0.22), frosted((0.74, 0.93, 0.88), 0.22)
    n = 34
    for side, m in ((-1, a), (1, b)):
        for i in range(n):
            d = 0.55 + i * 0.15
            env = (1 - math.exp(-i / 5.0)) * (0.65 + 0.35 * S(i * 0.31 + side))
            h = 0.2 + 3.7 * env * abs(0.55 * S(i * 0.83 + side * 1.1 + TAU * t) + 0.45 * S(i * 1.71 - TAU * t))
            x = side * d
            y = 0.55 * S(x * 0.7)
            box((0.088, 1.15, h), (x, y, h / 2 + 0.02), (0, 0, 0.36 * C(x * 0.7)), m, r=0.036, seg=2)
    ball(0.17, (0, 0, 0.17), glow(APRICOT, 5))
    camera((2.2, -10.0, 4.0), (0.1, 0, 1.0), lens=78, fstop=3.2, focus=(0, -0.2, 0.4))


def espcn_super_resolution(t=0.0):
    """One relief, tiled coarse on the left and ever finer to the right."""
    begin(oklch(0.29, 0.05, 195), key=1.3, fill=0.6)
    height = lambda x, y: 0.55 + 0.95 * math.exp(-((x - 0.9) ** 2 + (y - 0.1) ** 2) / 1.7) + 0.35 * S(2.1 * x + 0.6) * C(1.7 * y)
    ramp = [lacquer(mix(oklch(0.42, 0.08, 205), oklch(0.93, 0.03, 120), k / 7), 0.34) for k in range(8)]
    unit = box((1, 1, 1), (0, 0, -50), mat=ramp[0], r=0.055, seg=2)
    x = -4.2
    for size in (1.05, 1.05, 0.7, 0.7, 0.42, 0.42, 0.42, 0.24, 0.24, 0.24, 0.24, 0.24, 0.24, 0.14, 0.14, 0.14, 0.14, 0.14, 0.14, 0.14, 0.14, 0.14, 0.14):
        ny = round(4.2 / size)
        for j in range(ny):
            y = -2.1 + (j + 0.5) * 4.2 / ny
            h = max(0.1, height(x + size / 2, y))
            again(unit, (x + size / 2, y, h / 2), (0, 0, 0), (size * 0.93, 4.2 / ny * 0.93, h), ramp[min(7, max(0, int(h * 4.2)))])
        x += size
    camera((3.4, -9.4, 7.2), (-0.15, 0, 0.6), lens=62, fstop=6.3)


def fraud_detection_mlops(t=0.0):
    """A field of identical coins, and the one that landed on its edge."""
    begin(oklch(0.28, 0.06, 30), key=1.2, fill=0.55)
    prof = [(0, 0.055), (0.34, 0.055), (0.36, 0.085), (0.43, 0.085), (0.45, 0.065), (0.45, 0.02), (0.43, 0), (0, 0)]
    coin = lathe(prof, (0, 0, -50), mat=copper(0.26), n=56)
    r = rng(9)
    for i in range(-9, 10):
        for j in range(-6, 13):
            x, y = i * 0.94 + (j % 2) * 0.47, j * 0.815
            if abs(x - 0.47) < 0.1 and j == 1:
                continue
            again(coin, (x, y, 0.004), (r.uniform(-0.025, 0.025), r.uniform(-0.025, 0.025), 0))
    lathe(prof, (0.47, 0.815, 0.46), (math.pi / 2, 0, 0.55), _amber(), 80)
    spot((2.5, -2.0, 5.0), (0.47, 0.8, 0.3), 420, oklch(0.93, 0.05, 65), 18, 0.7)
    camera((-1.6, -7.6, 3.5), (0.35, 0.95, 0.25), lens=85, fstop=2.0, focus=(0.47, 0.8, 0.5))


def multibax_sklearn(t=0.0):
    """A wax relief, sampled only where a few probes are lowered."""
    begin(oklch(0.33, 0.06, 70), key=1.25, fill=0.6)
    f = lambda x, y: 0.75 + 0.26 * fbm(x * 0.85, y * 0.85, 21, 3) + 0.55 * bump2(x, y, 1.1, 0.4, 0.75) - 0.35 * bump2(x, y, -1.5, -0.4, 0.8)
    relief = surface(lambda u, v: ((u - 0.5) * 6.6, (v - 0.5) * 4.0, f((u - 0.5) * 6.6, (v - 0.5) * 4.0)), 660, 400)
    # contour ridges, like a survey model
    painted(relief, lambda x, y, z: mix(oklch(0.80, 0.11, 78), oklch(0.58, 0.13, 58), smooth(1.6 - abs((z * 8) % 1 - 0.5) * 22)), mat=wax(OCHRE, 0.36, 0.3))
    box((6.6, 4.0, 0.62), (0, 0, 0.0), mat=lacquer(oklch(0.27, 0.05, 40)), r=0.05)
    steel, tip = silver(0.16), _amber()
    for x, y, lift in ((1.1, 0.35, 0), (0.45, 0.95, 0), (1.75, -0.35, 0), (-1.45, -0.45, 0), (-0.3, -1.1, 0.75)):
        z = f(x, y) + lift
        tube([(x, y, z + 0.05), (x, y, z + 3.6)], lambda u: 0.012 + 0.022 * min(1, u * 5), steel, n=12)
        ball(0.085, (x, y, z + 0.08), tip, 24)
        cyl(0.10, 0.34, (x, y, z + 1.55), mat=steel, b=0.02, n=32)
    camera((-3.4, -9.4, 5.0), (0.15, 0, 1.15), lens=66, fstop=4)


def neuralfolio(t=0.0):
    """A hanging mobile. Move one weight and every arm finds a new balance."""
    begin(oklch(0.32, 0.08, 355), key=1.3, fill=0.7, wall=1.6)
    wire = metal(oklch(0.35, 0.02, 20), 0.35)
    skins = [lacquer(EMBER), lacquer(SHELL), lacquer(oklch(0.36, 0.1, 12)), brass(0.25), lacquer(APRICOT), lacquer(oklch(0.6, 0.06, 190))]
    r = rng(5)
    k = [0]

    def plate(p, size, yaw):
        pts = [(size * (1 + 0.28 * C(2 * a + yaw)) * C(a), size * 0.72 * (1 + 0.18 * S(a + yaw)) * S(a)) for a in np.linspace(0, TAU, 48, endpoint=False)]
        prism(pts, 0.05, skins[k[0] % 6], (p[0], p[1], p[2] - size * 0.72), (0, 0, yaw * 0.35), r=0.018, seg=2)
        k[0] += 1

    def arm(p, span, depth, yaw):
        L, R_ = span * r.uniform(0.52, 0.64), span * r.uniform(0.36, 0.48)
        tilt = r.uniform(-0.12, 0.12) + 0.05 * S(TAU * t + depth)
        c, s = C(yaw), S(yaw)
        arc = [(p[0] + x * c, p[1] + x * s, p[2] - 0.10 * (x / span) ** 2 * span + x * tilt) for x in np.linspace(-L, R_, 28)]
        tube(arc, 0.017, wire, n=8)
        for end, scale in ((arc[0], 0.92), (arc[-1], 1.1)):
            drop = r.uniform(0.35, 0.6)
            q = (end[0], end[1], end[2] - drop)
            tube([end, q], 0.009, wire, n=6)
            if depth and scale < 1 or depth > 1:
                arm(q, span * 0.62, depth - 1, yaw + r.uniform(0.4, 1.0))
            else:
                plate(q, 0.3 + 0.10 * depth + r.uniform(0, 0.16), yaw)

    tube([(0.2, 0, 5.9), (0.2, 0, 4.75)], 0.012, wire, n=8)
    arm((0.2, 0, 4.75), 4.3, 3, 0.15)
    camera((0.4, -13, 2.7), (0.1, 0, 2.95), lens=70, fstop=8)


def ai_border_security(t=0.0):
    """A ridge of slate, crossed by one watching plane of light."""
    begin(oklch(0.30, 0.045, 225), key=1.5, rim=2.4, fill=0.5, wall=1.8, rim_color=oklch(0.85, 0.05, 220))
    slate = [grain(matte(oklch(0.27 + 0.03 * i, 0.018, 230), 0.5), 18, 0.35, distance=0.05) for i in range(3)]
    r = rng(17)
    for row in range(5):
        for i in range(44):
            x = -5.4 + i * 0.25 + r.uniform(-0.05, 0.05)
            y = row * 0.55 - 0.6
            h = 0.5 + 0.42 * row + 1.15 * abs(fbm(x * 0.55 + row * 2.1, row * 0.7, 6, 3)) * (0.5 + row * 0.16)
            box((0.23, r.uniform(0.22, 0.5), h), (x, y, h / 2 - 0.05), (r.uniform(-0.09, 0.09), r.uniform(-0.05, 0.05), r.uniform(-0.12, 0.12)), slate[(i + row) % 3], r=0.02, seg=1)
    box((14, 0.014, 0.014), (0, -0.78, 1.32), (0, math.radians(-4), 0), glow(EMBER, 60), r=0)
    for x in (-3.4, 0.3, 3.9):
        point((x, -0.95, 1.32 + 0.07 * x), 16, EMBER, 0.05)
    camera((1.5, -11, 2.4), (0.1, 0, 1.35), lens=64, fstop=4, focus=(0, -0.2, 1.3))


def intelligent_vehicle_recognition_alpr(t=0.0):
    """A blank pressed plate, caught in low headlight glare on a wet road."""
    begin(oklch(0.22, 0.03, 240), key=0.28, rim=0.7, fill=0.2, floor_rough=0.12, wall=0.7)
    skin = metal(oklch(0.80, 0.03, 75), 0.33)
    g = Matrix.Rotation(math.radians(-13), 4, "Z")

    def rr(w, h, rad, n=8):
        out = []
        for cx, cz, a0 in ((w / 2 - rad, h / 2 - rad, 0), (-w / 2 + rad, h / 2 - rad, 90), (-w / 2 + rad, -h / 2 + rad, 180), (w / 2 - rad, -h / 2 + rad, 270)):
            out += [(cx + rad * C(math.radians(a0 + 90 * i / n)), cz + rad * S(math.radians(a0 + 90 * i / n))) for i in range(n + 1)]
        return list(reversed(out))

    def add(outline, depth, x, y, z, mat, r=0.03):
        p = g @ Vector((x, y, 0))
        return prism(outline, depth, mat, (p.x, p.y, z), (math.radians(-7), 0, math.radians(-13)), r=r)

    add(rr(5.3, 1.55, 0.22), 0.07, 0, 0, 1.15, skin)
    for w, h, y in ((5.06, 1.31, -0.05),):
        rim = rr(w, h, 0.17)
        pts = [g @ Vector((x, y - 0.12 * z, 1.15 + z * 0.99)) for x, z in rim + rim[:1]]
        tube(pts, 0.032, skin, n=10)
    raised = metal(oklch(0.42, 0.05, 35), 0.3)
    for i, w in enumerate((0.42, 0.42, 0.20, 0.42, 0.42, 0.42, 0.42)):
        x = -1.98 + [0, 0.56, 1.05, 1.5, 2.1, 2.7, 3.3][i] * 1.18
        add(rr(w, 0.78, 0.09), 0.09, x, -0.055, 1.15, raised, 0.025)
    for x in (-2.38, 2.38):
        p = g @ Vector((x, -0.05, 0))
        ball(0.075, (p.x, p.y, 1.15), silver(0.2), 24, (1, 0.6, 1))
    for x in (-3.0, 2.2):
        spot((x, -8.5, 0.55), (x * 0.3, 0, 1.0), 1500, oklch(0.95, 0.05, 75), 24, 0.8, 0.12)
    camera((-2.2, -9.6, 1.5), (0.0, 0, 0.98), lens=66, fstop=3.2)


def durable_queue_wal(t=0.0):
    """Seals roll their mark into a clay strip before they are filed: write first, act later."""
    begin(oklch(0.34, 0.075, 32), key=1.3, fill=0.55)
    clay = grain(matte(oklch(0.70, 0.075, 45), 0.8), 26, 0.22, distance=0.03)

    def h(x, y):
        if x > 1.55 or abs(y) > 0.62:
            return 0.0
        return -0.03 - 0.085 * smooth(3.2 * S(x * 19) + 0.4) * smooth(3.0 * C(y * 10.2) + 0.6)

    surface(lambda u, v: ((u - 0.5) * 9.4, (v - 0.5) * 1.9, 0.30 + h((u - 0.5) * 9.4, (v - 0.5) * 1.9)), 420, 70, clay)
    box((9.4, 1.9, 0.26), (0, 0, 0.13), mat=clay, r=0.03)

    def seal(loc, rot, m):
        def verts(u, v):
            rad = 0.34 + 0.05 * smooth(3.2 * S(TAU * u * 7) + 0.4) * smooth(3.0 * C((v - 0.5) * 13.8) + 0.6)
            return (rad * C(TAU * u), rad * S(TAU * u), (v - 0.5) * 1.35)

        ob = surface(verts, 336, 90, m, 0, loc, rot, closed_u=True)
        q = Vector((0, 0, 1))
        q.rotate(ob.rotation_euler)
        for s in (-1, 1):
            c = Vector(loc) + q * 0.68 * s
            ball(0.345, c, m, 40, (1, 1, 0.12)).rotation_euler = ob.rotation_euler
            ball(0.10, Vector(loc) + q * 0.78 * s, brass(0.2), 24)

    seal((1.75, 0, 0.67), (math.pi / 2, 0.6, 0), lacquer(oklch(0.30, 0.06, 200)))
    for i, x in enumerate((-2.4, -1.15, 0.1)):
        seal((x, 2.0, 0.78), (0, 0, i), lacquer([oklch(0.36, 0.09, 20), oklch(0.62, 0.13, 45), oklch(0.85, 0.03, 50)][i]))
    camera((3.6, -8.0, 5.0), (0.1, 0.35, 0.45), lens=66, fstop=3.2, focus=(1.5, -0.3, 0.6))


def dontcaught_ai_assistant(t=0.0):
    """A pane you can only find by what it bends."""
    begin(oklch(0.80, 0.045, 40), key=0.9, fill=0.9, wall=0.5)
    skins = [lacquer(oklch(0.34, 0.09, 14)), lacquer(EMBER), lacquer(oklch(0.42, 0.06, 200))]
    for i in range(27):
        cyl(0.075, 4.6, (-4.4 + i * 0.34, 1.6, 0), mat=skins[0 if i % 5 else 1], b=0.03, n=28)
    clear = glass((0.985, 1.0, 0.995), 0.0, 1.5)
    box((2.7, 0.95, 3.1), (0.5, -0.4, 1.62), (0, math.radians(3), math.radians(38)), clear, r=0.05, seg=4)
    camera((0.4, -11.5, 2.3), (0.1, 0, 1.95), lens=74, fstop=8)


def vibe_apply_job_automation(t=0.0):
    """Envelopes spring off the stack one after another, each already addressed."""
    begin(oklch(0.38, 0.10, 28), key=1.25, fill=0.9)
    paper, inner, seal = grain(matte(oklch(0.93, 0.02, 65), 0.7), 60, 0.08), matte(oklch(0.80, 0.05, 55), 0.8), lacquer(EMBER)

    def envelope(loc, rot):
        e = Euler(rot)
        R_ = Matrix.LocRotScale(Vector(loc), e, None)
        box((1.75, 1.15, 0.05), loc, rot, paper, r=0.018, seg=2)
        top = 0.031
        tri = [(-0.86, 0.565), (0.86, 0.565), (0.12, -0.10), (0.0, -0.15), (-0.12, -0.10)]
        v = [R_ @ Vector((x, y, top)) for x, y in tri] + [R_ @ Vector((x, y, top + 0.018)) for x, y in tri]
        n = len(tri)
        f = [tuple(range(n)), tuple(reversed(range(n, 2 * n)))] + [(i, (i + 1) % n, (i + 1) % n + n, i + n) for i in range(n)]
        bevel(mesh("flap", v, f, inner), 0.006, 2)
        p = R_ @ Vector((0, -0.1, top + 0.03))
        lathe(rounded(0.13, 0.035, 0.014), p, e, seal, 32)

    for i in range(11):
        envelope((-2.6 + 0.02 * (i % 3), 0.0, 0.06 + i * 0.075), (0, 0, math.radians((i * 37) % 7 - 3)))
    for i in range(6):
        u = (i + 1) / 6.4
        envelope((-2.6 + 6.0 * u, 0.4 * u, 0.95 + 4.5 * u - 3.55 * u * u), (0.35 * u + 0.12 * S(i), -0.95 * (1 - 1.35 * u), 0.5 * u - 0.1 * S(i * 2)))
    camera((1.5, -11.6, 5.4), (0.45, 0, 1.6), lens=57, fstop=5.6)


def source_code_analysis_chatbot(t=0.0):
    """Brackets inside brackets, opened until the core shows."""
    begin(oklch(0.27, 0.05, 160), key=1.2, fill=0.7)
    b = [brass(0.2), lacquer(oklch(0.33, 0.05, 165)), brass(0.26), lacquer(oklch(0.86, 0.03, 90)), copper(0.2)]
    for i in range(5):
        s = 1.0 - i * 0.175
        W, H, th, arm = 2.35 * s, 3.5 * s, 0.24 * s + 0.05, 0.75 * s
        z = 1.95
        for side in (-1, 1):
            x = side * W * (1 + 0.10 * (4 - i) * 0.35)
            out = [(0, -H / 2), (arm, -H / 2), (arm, -H / 2 + th), (th, -H / 2 + th), (th, H / 2 - th), (arm, H / 2 - th), (arm, H / 2), (0, H / 2)]
            if side > 0:
                out = [(-px, pz) for px, pz in reversed(out)]
            prism(out, 0.95 - i * 0.06, b[i], (x, i * -0.12, z), (0, 0, side * math.radians(-9 + i * 1.5)), r=0.03)
    ball(0.3, (0, -0.55, 1.95), glow(APRICOT, 7))
    point((0, -0.9, 1.95), 45, APRICOT, 0.25)
    camera((2.3, -11.5, 3.4), (0, 0, 1.9), lens=72, fstop=4.5, focus=(0, -0.5, 1.95))


def vertexai_rag(t=0.0):
    """A catalogue drawer with three cards raised: the ones that answer the question."""
    begin(oklch(0.29, 0.055, 25), key=1.25, fill=0.7)
    wood = lacquer(oklch(0.38, 0.09, 35), 0.3)
    L = 7.6
    for y, h in ((-1.1, 1.0), (1.1, 1.0)):
        box((L, 0.13, h), (0, y, h / 2 + 0.1), mat=wood, r=0.03)
    box((L, 2.3, 0.12), (0, 0, 0.12), mat=wood, r=0.03)
    box((0.16, 2.5, 1.35), (-L / 2, 0, 0.72), mat=wood, r=0.05)
    box((0.09, 0.95, 0.12), (-L / 2 - 0.2, 0, 0.8), mat=brass(), r=0.03)
    for y in (-0.42, 0.42):
        box((0.2, 0.07, 0.07), (-L / 2 - 0.12, y, 0.8), mat=brass(), r=0.02)
    card = [grain(matte(oklch(l, 0.025, 70), 0.75), 70, 0.08) for l in (0.93, 0.89, 0.85)]
    lit = _amber()
    for i in range(62):
        x = -3.5 + i * 0.112
        up = {19: 0.95, 33: 1.25, 40: 0.7}.get(i, 0)
        lean = math.radians(9 + 3 * S(i * 0.5)) if not up else math.radians(5)
        tab = -0.62 + 0.62 * (i % 3)
        pts = [(-0.97, 0), (0.97, 0), (0.97, 1.15), (tab + 0.24, 1.15), (tab + 0.2, 1.33), (tab - 0.2, 1.33), (tab - 0.24, 1.15), (-0.97, 1.15)]
        prism(pts, 0.03, lit if up else card[i % 3], (x, 0, 0.2 + up), (-lean, 0, math.pi / 2), r=0.006, seg=1)
    camera((-5.0, -8.4, 5.2), (0.1, 0, 1.05), lens=64, fstop=3.5, focus=(0.0, -0.9, 1.6))


def attritionlens(t=0.0):
    """Nine chairs in a circle, one already turned to leave."""
    begin(oklch(0.36, 0.06, 55), key=1.4, fill=0.55, wall=0.6)
    dark, warm = lacquer(oklch(0.30, 0.05, 25)), _amber()

    def chair(x, y, a, m):
        g = Matrix.Translation((x, y, 0)) @ Matrix.Rotation(a, 4, "Z")
        at = lambda p: g @ Vector(p)
        surf = lambda u, v: at(((u - 0.5) * 0.78, (v - 0.5) * 0.74, 0.8 + 0.05 * (2 * u - 1) ** 2 - 0.04 * S(math.pi * v)))
        surface(surf, 14, 14, m, 0.07)
        surface(lambda u, v: at(((u - 0.5) * 0.76, 0.40 + 0.10 * v - 0.12 * (1 - (2 * u - 1) ** 2) + 0.10, 1.22 + 0.42 * v)), 14, 8, m, 0.055)
        for sx in (-0.33, 0.33):
            tube([at((sx * 1.18, -0.36, 0)), at((sx, -0.30, 0.8))], 0.028, m, n=10)
            tube([at((sx * 1.18, 0.42, 0)), at((sx, 0.34, 0.8)), at((sx, 0.44, 1.3)), at((sx * 0.98, 0.52, 1.6))], 0.028, m, n=10)

    for k in range(9):
        a = TAU * k / 9 + 0.35
        away = k == 7
        d = 2.95 if away else 2.2
        chair(d * C(a), d * S(a), a - math.pi / 2 + (math.radians(150) if away else 0), warm if away else dark)
    camera((1.0, -10.4, 9.4), (0.1, -0.15, 0.45), lens=60, fstop=8)


def clothes_inpainting_sam(t=0.0):
    """A garment on no body at all, with one panel re-made to the exact seam."""
    begin(oklch(0.33, 0.07, 0), key=1.3, fill=0.7, wall=1.3)

    def form(a, v):
        z = 0.15 + 4.0 * v
        waist = 1.55 - 1.25 * smooth(v / 0.62) + 0.42 * math.exp(-((v - 0.86) / 0.13) ** 2) - 0.22 * smooth((v - 0.92) / 0.08)
        fold = (0.17 * (1 - smooth(v / 0.62)) + 0.012) * (S(a * 11 + 1.4 * S(v * 3)) + 0.35 * S(a * 23 + v * 6))
        rad = max(0.12, waist + fold)
        return (rad * C(a), rad * 0.78 * S(a), z)

    lo, hi = math.radians(236), math.radians(301)
    plain = cloth(oklch(0.86, 0.025, 40), 0.85)
    surface(lambda u, v: form(hi + u * (TAU - (hi - lo)), v), 300, 90, plain, 0.018)
    panel = surface(lambda u, v: tuple(c * (1.004 if i < 2 else 1) for i, c in enumerate(form(lo + u * (hi - lo), v))), 110, 200)
    painted(panel, lambda x, y, z: mix(oklch(0.52, 0.17, 28), oklch(0.80, 0.12, 70), 1.0 if (z * 5.2 + 0.0) % 1 < 0.22 else 0.0), mat=cloth(EMBER, 0.6))
    gold = brass(0.25)
    for a in (lo, hi):
        tube([tuple(c * (1.008 if i < 2 else 1) for i, c in enumerate(form(a, v))) for v in np.linspace(0, 1, 90)], 0.017, gold, n=8)
    camera((-0.6, -12, 3.1), (0.0, 0, 2.22), lens=68, fstop=5.6)


def deepfake_detection(t=0.0):
    """One face in two halves, out of register by a sliver."""
    begin(oklch(0.25, 0.045, 260), key=1.15, rim=1.4, fill=0.35, wall=1.2, sweep=True)

    def face(P):
        x, y, z = np.abs(P[..., 0]), P[..., 1], P[..., 2]
        e = lambda cx, cy, cz, rx, ry, rz: (np.sqrt(((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 + ((z - cz) / rz) ** 2) - 1) * min(rx, ry, rz)
        d = e(0, 0, 0.25, 1.30, 0.95, 1.78)
        d = smin(d, e(0, -0.25, -1.0, 0.72, 0.68, 0.72), 0.35)                 # jaw and chin
        d = smin(d, e(0.72, -0.48, -0.22, 0.34, 0.30, 0.28), 0.30)              # cheekbone
        d = smin(d, e(0.45, -0.80, 0.62, 0.52, 0.16, 0.13), 0.16)               # brow
        d = -smin(-d, e(0.48, -0.98, 0.30, 0.30, 0.24, 0.17), 0.14)             # eye socket
        d = smin(d, e(0.47, -0.72, 0.29, 0.22, 0.17, 0.11), 0.05)               # lid
        nose = np.maximum(np.maximum(x * 1.0 + (z - 0.62) * 0.28 - 0.06, -(y + 1.42) - 0.62 * (z + 0.30)), -(z + 0.33))
        d = smin(d, np.maximum(nose, y + 0.45), 0.12)
        d = smin(d, e(0.0, -1.00, -0.72, 0.36, 0.13, 0.075), 0.06)              # upper lip
        d = smin(d, e(0.0, -0.98, -0.90, 0.29, 0.14, 0.085), 0.06)              # lower lip
        return np.maximum(d, y + 0.02)                                          # a mask: open at the back

    lo, hi = (-1.6, -1.7, -2.0), (1.6, 0.3, 2.3)
    left = lambda P: np.maximum(face(P), P[..., 0] + 0.012)
    right = lambda P: np.maximum(face(P), 0.012 - P[..., 0])
    sculpt(left, lo, hi, 0.035, bone(0.35), (-0.03, 0, 2.25), (0, 0, math.radians(20)))
    sculpt(right, lo, hi, 0.035, lacquer(oklch(0.62, 0.06, 225), 0.25), (0.10, -0.16, 2.43), (0, 0, math.radians(20)))
    point((0.1, 0.35, 2.4), 60, EMBER, 0.15)
    camera((0.2, -11.5, 2.7), (0.05, 0, 2.38), lens=76, fstop=5.6, focus=(0.1, -1, 2.4))


def cloudstack_messenger(t=0.0):
    """Capsules in flight through a bank of glass pneumatic tubes."""
    begin(oklch(0.31, 0.05, 235), key=1.2, fill=0.8, wall=1.4)
    g, ring = shellglass((0.88, 0.96, 0.98)), brass(0.22)
    skins = [lacquer(EMBER), lacquer(SHELL), lacquer(oklch(0.40, 0.08, 230)), lacquer(APRICOT), lacquer(oklch(0.36, 0.1, 15))]

    def run(k, s):
        x = -5.6 + 11.2 * s
        bend = smooth((s - 0.32) / 0.36)
        return Vector((x, 0.55 * S(k), 0.75 + k * 0.72 + bend * (0.63 if k % 2 else -0.28)))

    for k in range(5):
        pts = [run(k, s) for s in np.linspace(0, 1, 90)]
        clear(tube(pts, 0.27, g, n=40, caps=False))
        for s in (0.12, 0.3, 0.7, 0.88):
            p, q = run(k, s), run(k, s + 0.004)
            torus(0.285, 0.03, p, look(q - p), ring, 48, 10)
        for j in range(3):
            s = ((j + 0.31 * k) / 3 + 0.06) % 1
            p, q = run(k, s), run(k, min(1, s + 0.01))
            prof = [(0, -0.42), (0.13, -0.40), (0.19, -0.33), (0.2, -0.28), (0.2, 0.28), (0.19, 0.33), (0.13, 0.40), (0, 0.42)]
            lathe(prof, p, look(q - p), skins[(j + k) % 5], 40)
            for o in (-0.3, 0.3):
                torus(0.2, 0.022, p + (q - p).normalized() * o, look(q - p), silver(), 40, 8)
    camera((1.4, -12.0, 2.9), (0.1, 0, 2.2), lens=64, fstop=4)
