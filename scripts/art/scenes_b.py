"""Projects 22 to 42."""
import hand
from kit import *
from scenes_a import _amber

C, S = math.cos, math.sin


def vertexai_llm_finetuning(t=0.0):
    """A rough block with one facet cut and polished: a general model, finished for one job."""
    begin(oklch(0.29, 0.03, 60), key=1.25, fill=0.6)
    n = np.array([-0.42, -0.86, 0.28])
    n = n / np.linalg.norm(n)

    def rock(P):
        d = np.linalg.norm(P * np.array([0.82, 1.0, 0.92]), axis=-1) - 1.62
        d = np.maximum(d, np.abs(P[..., 0] + 0.2 * P[..., 2]) - 1.72)
        d += 0.13 * np.sin(3.1 * P[..., 0] + 1.3) * np.sin(2.7 * P[..., 1]) * np.sin(3.4 * P[..., 2] + 0.5)
        d += 0.055 * np.sin(8.3 * P[..., 0]) * np.sin(7.1 * P[..., 1] + 1) * np.sin(9.2 * P[..., 2]) + 0.02 * np.sin(23 * P[..., 0] + 5 * P[..., 2]) * np.sin(21 * P[..., 1])
        return np.maximum(d, -(P[..., 2] + 1.45))

    cut = lambda P, a, b: np.maximum(np.maximum(rock(P), P @ n - b), a - P @ n)
    lo, hi = (-2.3, -2.1, -1.6), (2.3, 2.1, 2.1)
    sculpt(lambda P: np.maximum(rock(P), P @ n - 0.93), lo, hi, 0.05, grain(matte(oklch(0.36, 0.02, 60), 0.85), 14, 0.5, distance=0.06), (0, 0, 1.5))
    sculpt(lambda P: cut(P, 0.86, 0.97) + 0.012, lo, hi, 0.03, lacquer(oklch(0.70, 0.15, 52), 0.12), (0, 0, 1.5))
    r, chip = rng(8), matte(oklch(0.62, 0.12, 52), 0.5)
    for _ in range(60):
        s = r.uniform(0.02, 0.09)
        box((s * 1.6, s, s * 0.6), (r.uniform(-0.6, 3.0), r.uniform(-3.1, -1.5), s * 0.3), (r.uniform(-0.4, 0.4), r.uniform(-0.4, 0.4), r.uniform(0, 6)), chip, r=0.005, seg=1)
    camera((2.6, -10.6, 3.6), (0.15, 0, 1.35), lens=80, fstop=4, focus=(0.4, -1, 1.5))


def aeroscale_sr(t=0.0):
    """One stretch of land from above: stepped where the pixels are coarse, sharp where they resolve."""
    begin(oklch(0.26, 0.04, 200), key=1.5, rim=0.5, fill=0.2, wall=0.3)
    river = lambda x: 0.75 * S(0.62 * x + 0.5) + 0.22 * S(1.9 * x)

    def h(x, y):
        d = abs(y - river(x))
        ridge = 0.60 * abs(fbm(x * 0.8, y * 0.8, 31, 4)) + 0.10 * abs(fbm(x * 4.1, y * 4.1, 7, 4))
        return 0.18 + ridge * smooth((d - 0.12) / 1.0) - 0.12 * (1 - smooth(d / 0.22))

    def tint(x, y, z):
        if abs(y - river(x)) < 0.17:
            return oklch(0.62, 0.07, 205)
        return mix(oklch(0.42, 0.07, 135), oklch(0.78, 0.09, 78), smooth((z - 0.2) / 0.55))

    edge = -0.35
    land = surface(lambda u, v: (edge + u * 5.4, (v - 0.5) * 6.6, h(edge + u * 5.4, (v - 0.5) * 6.6)), 330, 400)
    painted(land, tint, 0.75)
    s, x = 0.62, edge
    for size in (0.17, 0.17, 0.17, 0.33, 0.33, 0.33, 0.66, 0.66, 0.66, 0.66):
        ny = round(6.6 / size)
        for j in range(ny):
            y = -3.3 + (j + 0.5) * 6.6 / ny
            cx = x - size / 2
            z = h(cx, y)
            box((size * 0.985, 6.6 / ny * 0.985, z + 0.4), (cx, y, z / 2 - 0.2), mat=matte(tint(cx, y, z), 0.7), r=0.012, seg=1)
        x -= size
    camera((-0.2, -2.6, 11.4), (0.0, 0.0, 0.2), lens=70, fstop=11)


def object_detection_hackbyte(t=0.0):
    """A tank adrift in a station corridor, held in a fine wire frame."""
    begin(oklch(0.24, 0.03, 220), key=0.5, rim=0.35, fill=0.5, sweep=False)
    rib, panel = lacquer(oklch(0.72, 0.02, 220), 0.35), matte(oklch(0.34, 0.03, 225), 0.5)
    lamp = glow(oklch(0.93, 0.04, 200), 9)
    for k in range(9):
        y = -4.4 + k * 1.9
        pts = [(3.05 * C(math.radians(22.5 + 45 * i)), y, 3.05 * S(math.radians(22.5 + 45 * i))) for i in range(9)]
        tube(pts, 0.17, rib, n=12, caps=False)
        for i in range(8):
            a = math.radians(45 * i)
            q = 1.0
            m = lamp if i in (1, 3) and k % 2 == 0 else panel
            box((0.08, 1.45, 1.75 if m is panel else 0.22), (2.92 * C(a), y + 0.95, 2.92 * S(a)), (0, -a, 0), m, r=0.03, seg=1)
    cyl(3.3, 0.1, (0, 13.2, 0), (math.pi / 2, 0, 0), glow(oklch(0.80, 0.05, 215), 1.6), n=8)
    prof = [(0, -1.12), (0.30, -1.10), (0.46, -0.98), (0.52, -0.8), (0.52, 0.55), (0.46, 0.78), (0.30, 0.93), (0.16, 0.99), (0.15, 1.12), (0.22, 1.13), (0.22, 1.24), (0.1, 1.26), (0.1, 1.42), (0, 1.43)]
    e = Euler((0.5, 0.62, 0.3))
    tank = lathe(prof, (0.15, -0.6, -0.05), e, lacquer(oklch(0.80, 0.14, 75), 0.3), 72)
    band = Vector((0, 0, 0.35)); band.rotate(e)
    torus(0.53, 0.03, Vector((0.15, -0.6, -0.05)) + band, e, silver(), 64, 10)
    band = Vector((0, 0, -0.55)); band.rotate(e)
    torus(0.53, 0.03, Vector((0.15, -0.6, -0.05)) + band, e, silver(), 64, 10)
    w = glow(EMBER, 7)
    X, Y, Z = 1.12, 0.95, 1.3
    P = [(sx * X + 0.2, sy * Y - 0.6, sz * Z) for sx in (-1, 1) for sy in (-1, 1) for sz in (-1, 1)]
    for a in range(8):
        for b in range(a + 1, 8):
            if bin(a ^ b).count("1") == 1:
                p, q = Vector(P[a]), Vector(P[b])
                for u, v in ((p, p.lerp(q, 0.26)), (q, q.lerp(p, 0.26))):
                    tube([u, v], 0.016, w, n=8)
    area((-2.0, -5.5, 2.4), (0.1, -0.6, 0), 2.0, 260, oklch(0.92, 0.05, 70))
    camera((0.75, -9.4, 0.5), (0.1, 0, 0.0), lens=48, fstop=2.8, focus=(0.15, -0.9, 0))


def rl_music_recommendation(t=0.0):
    """Records wait on their arms. One is lowered to play next."""
    begin(oklch(0.33, 0.09, 345), key=1.25, fill=0.7, wall=1.3)
    black, brs = lacquer(oklch(0.20, 0.015, 340), 0.16), brass(0.2)
    labels = [lacquer(EMBER), lacquer(SHELL), lacquer(oklch(0.55, 0.07, 195)), lacquer(APRICOT), lacquer(oklch(0.45, 0.13, 12))]
    groove = [(0, 0.03)] + [(0.42 + i * 0.018, 0.03 + (0.008 if i % 2 else 0)) for i in range(48)] + [(1.3, 0.03), (1.32, 0.015), (1.3, 0), (0, 0)]

    def record(x, y, z, k, rot=(0, 0, 0)):
        lathe(groove, (x, y, z), rot, black, 96)
        n = Vector((0, 0, 1)); n.rotate(Euler(rot))
        lathe(rounded(0.42, 0.015, 0.005), Vector((x, y, z)) + n * 0.03, rot, labels[k], 64)
        cyl(0.03, 0.05, Vector((x, y, z)) + n * 0.03, rot, brs, 0.01, 20)

    cyl(0.13, 5.0, (0, 0.3, 0), mat=brs)
    cyl(1.65, 0.24, (1.75, -1.05, 0), mat=lacquer(oklch(0.34, 0.08, 345)), b=0.08, n=96)
    dip = 0.5 + 0.5 * C(TAU * t)
    spots = [(-0.55, 0.62 + 0.5 * dip, 0, 2.05), (0.65, 1.75, 1, 1.9), (2.25, 2.5, 2, 1.9), (3.55, 3.2, 3, 1.9), (4.95, 3.95, 4, 1.8)]
    for a, z, k, d in spots:
        x, y = d * C(a), 0.3 + d * S(a)
        record(x, y, z, k, (0.05 * S(a * 3), 0.05 * C(a * 2), 0))
        tube([(0, 0.3, z + 0.34), (x * 0.55, 0.3 + (y - 0.3) * 0.55, z + 0.40), (x, y, z + 0.32), (x, y, z + 0.07)], 0.028, brs, n=12)
    camera((1.0, -11.5, 5.6), (0.2, 0, 1.75), lens=66, fstop=5)


def sign_language_detection(t=0.0):
    """The letter K, assembled from solids, as the model sees it: sampled, not outlined."""
    begin(oklch(0.31, 0.08, 14), key=1.35, fill=0.6, wall=1.5)
    step = 0.52
    P = field(*hand.BOUNDS, step)
    d = hand.letter_k(P)
    shell_ = P[(d < 0) & (d > -step * 1.1)]
    skins = [lacquer(oklch(0.90, 0.025, 35), 0.4), lacquer(oklch(0.84, 0.045, 45), 0.4), lacquer(oklch(0.74, 0.10, 52), 0.35)]
    unit = box((1, 1, 1), (0, 0, -50), mat=skins[0], r=0.12, seg=2)
    r, s = rng(2), 0.17
    g = Matrix.Rotation(math.radians(-22), 4, "Z")
    for p in shell_:
        fall = smooth((3.0 - p[2]) / 11.0)                      # the wrist is still noise
        jit = 0.05 + 2.6 * fall ** 2
        q = Vector((p[0] + r.gauss(0, 1) * jit, p[1] + r.gauss(0, 1) * jit, p[2] + r.gauss(0, 1) * jit))
        q = g @ (q * s) + Vector((0, 0, 1.35))
        a = 0.06 + 1.4 * fall
        again(unit, q, (r.gauss(0, a), r.gauss(0, a), r.gauss(0, a)), s * step * r.uniform(0.9, 1.06), skins[0 if r.random() < 0.62 else 1 if r.random() < 0.8 else 2])
    camera((0.5, -13, 3.5), (-0.05, 0, 2.78), lens=66, fstop=6.3)


def progressive_gan(t=0.0):
    """The same pear, five times: four blocks across, then eight, sixteen, thirty-two, whole."""
    begin(oklch(0.34, 0.055, 110), key=1.3, fill=0.7)

    def pear(P):
        a = np.linalg.norm(P - np.array([0, 0, -0.28]), axis=-1) - 0.62
        b = np.linalg.norm(P - np.array([0.05, 0, 0.45]), axis=-1) - 0.33
        return smin(a, b, 0.55)

    skin = lambda z: mix(oklch(0.72, 0.13, 118), oklch(0.78, 0.13, 72), smooth((z + 0.7) / 1.5))
    plinth = lacquer(oklch(0.30, 0.04, 100))
    for i, (x, n) in enumerate(((-3.3, 4), (-1.72, 8), (-0.08, 14), (1.6, 26), (3.35, 0))):
        top = 0.25 + i * 0.22
        box((1.45, 1.45, top), (x, 0, top / 2), mat=plinth, r=0.04)
        base = Vector((x, 0, top + 0.94))
        if n:
            step = 1.75 / n
            lo = -0.95 + step / 2
            axis = lo + step * np.arange(n + 2)
            G = np.stack(np.meshgrid(axis, axis, axis, indexing="ij"), -1)
            keep = G[(pear(G) < step * 0.12) & (pear(G) > -step * 1.6)]
            bands = [lacquer(skin(z), 0.38) for z in np.linspace(-0.9, 0.9, 7)]
            unit = box((1, 1, 1), (0, 0, -50), mat=bands[0], r=0.05, seg=2 if n < 20 else 1)
            for p in keep:
                again(unit, base + Vector(p), (0, 0, 0), step * 0.95, bands[min(6, max(0, int((p[2] + 0.9) / 1.8 * 7)))])
        else:
            ob = sculpt(pear, (-0.9, -0.9, -1.1), (0.9, 0.9, 1.0), 0.05, None, base)
            painted(ob, lambda px, py, pz: skin(pz), mat=lacquer(OCHRE, 0.3))
        tube([base + Vector((0.05, 0, 0.72)), base + Vector((0.09, 0, 0.92)), base + Vector((0.19, 0, 1.06))], 0.032, matte(oklch(0.33, 0.05, 60)), n=10)
    camera((1.0, -12, 3.2), (0.05, 0, 1.25), lens=58, fstop=8)


def srgan(t=0.0):
    """A feather that starts as slabs and resolves to every barb."""
    begin(oklch(0.27, 0.05, 185), key=1.3, fill=0.7, wall=1.3)
    quill = lambda u: Vector((-3.6 + 7.2 * u, -0.25 * S(math.pi * u), 0.75 + 1.9 * u + 0.75 * S(math.pi * u * 0.9)))
    tube([quill(u) for u in np.linspace(-0.05, 1, 60)], lambda u: 0.05 * (1 - 0.85 * u) + 0.006, bone(0.3), n=12)
    tones = [lacquer(mix(oklch(0.55, 0.08, 195), oklch(0.93, 0.03, 60), k / 6), 0.45) for k in range(7)]
    u, k = 0.10, 0
    while u < 0.992:
        fine = smooth((u - 0.10) / 0.62)
        width = 0.62 * (1 - fine) ** 1.6 + 0.021
        length = 1.55 * (S(math.pi * min(1, u * 0.93 + 0.05)) ** 0.75)
        p, q = quill(u), quill(min(1, u + 0.01))
        fwd = (q - p).normalized()
        for side in (-1, 1):
            out = (Vector((0, side, 0)).cross(fwd)).cross(fwd) * -1
            n = 12
            pts = []
            for i in range(n):
                v = i / (n - 1)
                L = length * (1.0 if side > 0 else 0.72)
                pts.append(p + Vector((0, 0, side * L * v)) * 0.92 + fwd * (L * 0.72 * v ** 1.25) + Vector((0, 0.18 * S(3 * v) * (0.4 + fine * 0.6), 0)))
            r_ = width * 0.5
            if fine < 0.86:
                a, b = pts[0], pts[-1]
                d = b - a
                box((d.length, 0.07, width * 7.2 * 0.115 + 0.02), a + d / 2, (0, -math.atan2(d.z, d.x), 0), tones[min(6, int(fine * 5) + k % 2)], r=0.012, seg=2)
            else:
                tube(pts, lambda v: 0.0135 * (1 - 0.7 * v), tones[4 + k % 3], n=6)
        u += (width * 0.92 + 0.004) / 7.2
        k += 1
    camera((0.6, -11.5, 2.9), (0.15, 0, 2.05), lens=66, fstop=5)


def cyclegan(t=0.0):
    """A ring that is stone, becomes fruit, and comes back as stone."""
    begin(oklch(0.36, 0.055, 75), key=1.3, fill=0.7, wall=1.2)
    ob = torus(1.65, 0.62, (0, 0, 0), (0, 0, 0), None, 320, 96)
    m = matte(EMBER, 0.42)
    nt = m.node_tree
    N, link = nt.nodes, nt.links.new
    co = N.new("ShaderNodeTexCoord")
    sep = N.new("ShaderNodeSeparateXYZ")
    ang = N.new("ShaderNodeMath"); ang.operation = "ARCTAN2"
    wave = N.new("ShaderNodeMath"); wave.operation = "COSINE"
    noise = N.new("ShaderNodeTexNoise"); noise.inputs["Scale"].default_value = 2.2; noise.inputs["Detail"].default_value = 8
    push = N.new("ShaderNodeMath"); push.operation = "MULTIPLY_ADD"; push.inputs[1].default_value = 2.0; push.inputs[2].default_value = -1.0
    add = N.new("ShaderNodeMath"); add.operation = "ADD"
    ramp = N.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].position, ramp.color_ramp.elements[1].position = 0.40, 0.56
    ramp.color_ramp.elements[0].color, ramp.color_ramp.elements[1].color = (0, 0, 0, 1), (1, 1, 1, 1)
    scale = N.new("ShaderNodeMapRange"); scale.inputs[1].default_value = -1.6; scale.inputs[2].default_value = 1.6
    link(co.outputs["Object"], sep.inputs[0]); link(sep.outputs[1], ang.inputs[0]); link(sep.outputs[0], ang.inputs[1])
    link(ang.outputs[0], wave.inputs[0]); link(co.outputs["Object"], noise.inputs["Vector"]); link(noise.outputs[0], push.inputs[0])
    link(wave.outputs[0], add.inputs[0]); link(push.outputs[0], add.inputs[1]); link(add.outputs[0], scale.inputs[0]); link(scale.outputs[0], ramp.inputs[0])
    col = N.new("ShaderNodeMix"); col.data_type = "RGBA"
    rgba = [s for s in col.inputs if s.type == "RGBA"]
    rgba[0].default_value, rgba[1].default_value = (*oklch(0.62, 0.015, 80), 1), (*oklch(0.72, 0.17, 58), 1)
    link(ramp.outputs[0], col.inputs[0])
    bsdf = N["Principled BSDF"]
    link([s for s in col.outputs if s.type == "RGBA"][0], bsdf.inputs["Base Color"])
    pore = N.new("ShaderNodeTexVoronoi"); pore.inputs["Scale"].default_value = 26
    rough = N.new("ShaderNodeTexNoise"); rough.inputs["Scale"].default_value = 9; rough.inputs["Detail"].default_value = 12
    hmix = N.new("ShaderNodeMix"); hmix.data_type = "FLOAT"
    flo = [s for s in hmix.inputs if s.type == "VALUE"]
    link(ramp.outputs[0], flo[0]); link(rough.outputs[0], flo[1]); link(pore.outputs[0], flo[2])
    bump = N.new("ShaderNodeBump"); bump.inputs["Strength"].default_value = 0.55; bump.inputs["Distance"].default_value = 0.05
    link([s for s in hmix.outputs if s.type == "VALUE"][0], bump.inputs["Height"]); link(bump.outputs[0], bsdf.inputs["Normal"])
    bsdf.inputs["Coat Weight"].default_value = 0.35
    ob.data.materials.append(m)
    ob.location, ob.rotation_euler = (0, 0, 2.05), (math.radians(68), math.radians(18), math.radians(32))
    box((2.0, 1.5, 0.16), (0, 0.1, 0.08), mat=lacquer(oklch(0.30, 0.04, 60)), r=0.05)
    camera((0.8, -11, 3.0), (0.0, 0, 1.95), lens=78, fstop=5)


def ddpm_diffusion(t=0.0):
    """Five moments of one denoising: a cloud of grains becomes a vessel."""
    begin(oklch(0.33, 0.085, 18), key=1.35, fill=0.7, wall=1.3)
    prof = [(0.0, 0.0), (0.34, 0.0), (0.40, 0.05), (0.62, 0.55), (0.70, 0.95), (0.60, 1.35), (0.36, 1.68), (0.25, 1.95), (0.30, 2.2), (0.40, 2.32)]

    def radius(z):
        for (r0, z0), (r1, z1) in zip(prof, prof[1:]):
            if z0 <= z <= z1 and z1 > z0:
                return r0 + (r1 - r0) * smooth((z - z0) / (z1 - z0))
        return 0.3

    r = rng(1)
    skins = [lacquer(oklch(0.90, 0.03, 40), 0.4), lacquer(oklch(0.76, 0.12, 58), 0.4)]
    unit = ball(1.0, (0, 0, -50), skins[0], 14)
    pts = []
    while len(pts) < 1500:
        z, a = r.uniform(0.02, 2.32), r.uniform(0, TAU)
        if r.random() < radius(z) / 0.72:
            pts.append((radius(z) * C(a), radius(z) * S(a), z - 1.15))
    eps = [(r.gauss(0, 1), r.gauss(0, 1), r.gauss(0, 1)) for _ in pts]
    for i, ab in enumerate((0.03, 0.30, 0.68, 0.94, 1.0)):
        cx = -4.15 + i * 2.05
        for (x, y, z), e in zip(pts, eps):
            q = [math.sqrt(ab) * v + math.sqrt(1 - ab) * 0.72 * n for v, n in zip((x, y, z), e)]
            again(unit, (cx + q[0], q[1], 1.35 + q[2]), (0, 0, 0), 0.036, skins[1 if e[0] > 1.0 else 0])
        if i == 4:
            lathe([(max(0.0, a - 0.03), b) for a, b in prof], (cx, 0, 0.2), mat=lacquer(oklch(0.60, 0.14, 40)))
    camera((0.6, -13.5, 2.4), (0.0, 0, 1.4), lens=52, fstop=8)


def wgan(t=0.0):
    """Two mounds of grain and every path that would carry one into the other."""
    begin(oklch(0.30, 0.05, 50), key=1.3, fill=0.55)
    r = rng(12)
    heap = lambda x, y, k: (1.45 * math.exp(-(x * x + y * y) / 0.85) if k else 0.72 * (math.exp(-((x + 0.55) ** 2 + y * y) / 0.55) + math.exp(-((x - 0.62) ** 2 + (y - 0.15) ** 2) / 0.42))) + 0.06
    sand = [grain(matte(oklch(0.78, 0.11, 74), 0.85), 90, 0.5, distance=0.02), grain(matte(oklch(0.58, 0.07, 200), 0.85), 90, 0.5, distance=0.02)]
    tray = lacquer(oklch(0.24, 0.04, 40))
    bead = [ball(1.0, (0, 0, -50), sand[0], 10), ball(1.0, (0, 0, -50), sand[1], 10)]
    tops = [[], []]
    for k, cx in enumerate((-2.5, 2.5)):
        cyl(1.95, 0.1, (cx, 0, 0), mat=tray, n=96)
        torus(1.9, 0.07, (cx, 0, 0.13), mat=tray, n=96, m=16)
        surface(lambda u, v: (cx + 1.8 * u * C(TAU * v), 1.8 * u * S(TAU * v), 0.08 + heap(1.8 * u * C(TAU * v), 1.8 * u * S(TAU * v), k)), 60, 80, sand[k])
        for _ in range(1300):
            a, d = r.uniform(0, TAU), 1.8 * math.sqrt(r.random())
            x, y = d * C(a), d * S(a)
            again(bead[k], (cx + x, y, 0.09 + heap(x, y, k)), (0, 0, 0), r.uniform(0.014, 0.034))
            if d < 1.35:
                tops[k].append((cx + x, y, 0.1 + heap(x, y, k)))
    left, right = sorted(r.sample(tops[0], 58), key=lambda p: p[1]), sorted(r.sample(tops[1], 58), key=lambda p: p[1])
    thread = glow(APRICOT, 1.6)
    for a, b in zip(left, right):
        lift = r.uniform(1.0, 1.9)
        tube([(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u + lift * 4 * u * (1 - u)) for u in np.linspace(0, 1, 40)], 0.0075, thread, n=5)
        for u in (r.random(), r.random()):
            again(bead[0 if u < 0.5 else 1], (a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u + lift * 4 * u * (1 - u)), (0, 0, 0), 0.04)
    camera((0.9, -11, 4.6), (0, 0, 1.0), lens=56, fstop=5.6)


def multimodal_generation_ai(t=0.0):
    """One stone split open: ruled lines inside the left half, a mosaic inside the right."""
    begin(oklch(0.29, 0.055, 330), key=1.35, fill=0.8, wall=1.2)
    rock = grain(matte(oklch(0.40, 0.03, 330), 0.85), 9, 0.6, distance=0.08)
    tones = [lacquer(oklch(l, c, h), 0.3) for l, c, h in ((0.78, 0.13, 62), (0.66, 0.16, 38), (0.62, 0.07, 195), (0.88, 0.03, 50), (0.42, 0.10, 12), (0.72, 0.09, 130))]
    line = lacquer(SHELL, 0.35)
    r = rng(6)
    for side in (-1, 1):
        g = Matrix.Translation((side * 1.95, 0, 1.75)) @ Matrix.Rotation(math.radians(side * -14), 4, "Z") @ Matrix.Rotation(math.radians(90 - 14), 4, "X")
        e = g.to_euler()
        ro, ri = 1.62, 1.38
        wob = lambda a: 1 + 0.035 * S(3 * a + side) + 0.025 * S(7 * a)
        outer = surface(lambda u, v: (ro * wob(TAU * u) * S(v * math.pi / 2) * C(TAU * u), ro * wob(TAU * u) * S(v * math.pi / 2) * S(TAU * u), -ro * C(v * math.pi / 2)), 96, 40, rock, 0, g.translation, e, closed_u=True)
        surface(lambda u, v: ((ri + (ro - ri) * v) * wob(TAU * u) * C(TAU * u), (ri + (ro - ri) * v) * wob(TAU * u) * S(TAU * u), 0.02 * S(math.pi * v)), 96, 6, lacquer(oklch(0.62, 0.05, 340), 0.2), 0, g.translation, e, closed_u=True)
        surface(lambda u, v: (ri * wob(TAU * u) * S(v * math.pi / 2) * C(TAU * u), ri * wob(TAU * u) * S(v * math.pi / 2) * S(TAU * u), -ri * C(v * math.pi / 2)), 96, 30, matte(oklch(0.24, 0.04, 330)), 0, g.translation, e, closed_u=True)
        if side < 0:
            for i in range(17):
                y = -1.24 + i * 0.155
                w = math.sqrt(max(0, ri * ri - y * y)) * 0.96
                stop = r.uniform(0.35, 1.0) if i % 4 == 3 else 1.0
                pts = [g @ Vector((-w + 2 * w * u * stop, -y, -math.sqrt(max(0, ri * ri - y * y - (-w + 2 * w * u * stop) ** 2)) + 0.05)) for u in np.linspace(0, 1, 30)]
                tube(pts, 0.036, line, n=10)
        else:
            unit = box((1, 1, 1), (0, 0, -50), mat=tones[0], r=0.12, seg=2)
            for i in range(-8, 9):
                for j in range(-8, 9):
                    x, y = i * 0.158, j * 0.158
                    q = ri * ri - x * x - y * y
                    if q > 0.06:
                        n = Vector((-x, -y, math.sqrt(q))).normalized()
                        rot = (g.to_3x3() @ n.to_track_quat("Z", "Y").to_matrix()).to_euler()
                        k = int(3 + 2.4 * S(x * 2.4) + 2.4 * C(y * 2.9 + x)) % 6
                        again(unit, g @ (Vector((x, y, -math.sqrt(q))) + n * 0.06), rot, (0.142, 0.142, 0.11 + 0.10 * r.random()), tones[k])
    camera((0.2, -11.8, 3.0), (0, 0, 1.7), lens=64, fstop=5.6)


def dcgan_image_generation(t=0.0):
    """A cast coin faces the lens that decides whether it is real."""
    begin(oklch(0.28, 0.06, 350), key=1.3, fill=0.6, wall=1.2)
    R = 1.75

    def relief(u, v):
        a, d = TAU * u, R * v
        ray = 0.055 * max(0, C(a * 12)) * smooth((d - 0.62) / 0.2) * (1 - smooth((d - 1.35) / 0.1))
        dome = 0.13 * math.sqrt(max(0, 1 - (d / 0.62) ** 2))
        rim = 0.10 * smooth((d - 1.48) / 0.05) * (1 - smooth((d - 1.70) / 0.05))
        return (d * C(a), d * S(a), 0.11 + ray + dome + rim)

    m = copper(0.28)
    loc, rot = (-1.05, 0.55, 1.98), (math.radians(82), 0, math.radians(24))
    surface(relief, 480, 130, m, 0, loc, rot, closed_u=True)
    lathe([(0, 0), (R - 0.04, 0), (R, 0.04), (R, 0.11)], loc, rot, m, 160)
    box((1.7, 0.8, 0.26), (-1.05, 0.55, 0.13), mat=lacquer(oklch(0.27, 0.05, 350)), r=0.06)
    # the loupe
    c = Vector((0.55, -2.1, 2.35))
    e = Euler((math.radians(86), 0, math.radians(12)))
    lens = [(0, -0.17), (0.4, -0.145), (0.75, -0.075), (0.98, 0), (0.75, 0.075), (0.4, 0.145), (0, 0.17)]
    lathe(lens, c, e, glass((0.98, 1, 0.99), 0.0, 1.5), 96)
    torus(1.03, 0.085, c, e, brass(0.18), 96, 20)
    d = Vector((0.45, 0.0, -0.9)).normalized()
    tube([c + d * 1.1, c + d * 1.45], 0.07, brass(0.18))
    tube([c + d * 1.42, c + d * 3.1], lambda u: 0.13 + 0.03 * S(math.pi * u), lacquer(oklch(0.24, 0.05, 20)), n=24)
    camera((0.9, -11.6, 3.0), (0.0, 0, 1.85), lens=72, fstop=5.6, focus=(-0.4, -0.6, 2))


def crop_disease_detection(t=0.0):
    """A leaf held to the light, its lesions plain to see."""
    begin(oklch(0.62, 0.09, 100), key=0.55, rim=0.5, fill=0.7, wall=2.4)
    L = 5.4
    r = rng(14)
    spots = [(r.uniform(0.18, 0.86), r.uniform(-0.62, 0.62), r.uniform(0.10, 0.24)) for _ in range(13)]
    half = lambda u: 1.18 * S(math.pi * u ** 0.82) ** 0.85 * (1 - 0.12 * u) + 0.004

    def f(u, v):
        w = half(u)
        y = (v - 0.5) * 2 * w * (1 + 0.02 * S(u * 46))
        vein = 0.05 * abs(S((u * 9 - abs(v - 0.5) * 3.1) * math.pi))
        return ((u - 0.5) * L, y, 0.34 * S(2.6 * u) - 0.26 * u + 0.34 * (abs(v - 0.5) * 2) ** 1.6 * 0.6 + vein * 0.7)

    ob = surface(f, 420, 200, None)

    def tint(x, y, z):
        u = x / L + 0.5
        w = half(u)
        q = y / w if w else 0
        vein = abs(S((u * 9 - abs(q) * 1.55) * math.pi))
        c = mix(oklch(0.76, 0.12, 116), oklch(0.47, 0.105, 136), smooth(vein * 1.7))
        if abs(q) < 0.028:
            c = oklch(0.88, 0.10, 108)
        for su, sq, sr in spots:
            d = math.hypot(x - (su - 0.5) * L, y - sq * w) / sr * (1 + 0.10 * fbm(x * 5.5, y * 5.5, 5, 3))
            if d < 1.75:
                ring = mix(oklch(0.30, 0.06, 45), oklch(0.62, 0.13, 62), smooth((d - 0.55) / 0.35)) if d < 1 else mix(oklch(0.84, 0.15, 98), c, smooth((d - 1) / 0.75))
                c = ring
        return c

    m = matte(MOSS, 0.42)
    n = m.node_tree.nodes["Principled BSDF"]
    n.inputs["Transmission Weight"].default_value = 0.0
    n.inputs["Subsurface Weight"].default_value = 0.35
    n.inputs["Subsurface Scale"].default_value = 0.12
    painted(ob, tint, mat=m)
    nt = m.node_tree
    out = nt.nodes["Material Output"]
    tr, mixer = nt.nodes.new("ShaderNodeBsdfTranslucent"), nt.nodes.new("ShaderNodeMixShader")
    mixer.inputs[0].default_value = 0.55
    paint = [k for k in nt.nodes if k.bl_idname == "ShaderNodeVertexColor"][0]
    nt.links.new(paint.outputs[0], tr.inputs[0])
    nt.links.new(n.outputs[0], mixer.inputs[1]); nt.links.new(tr.outputs[0], mixer.inputs[2]); nt.links.new(mixer.outputs[0], out.inputs[0])
    ob.location, ob.rotation_euler = (0.1, 0, 2.2), (math.radians(74), math.radians(-24), math.radians(6))
    stem = ob.matrix_basis
    tube([stem @ Vector(p) for p in ((-L / 2 + 0.05, 0, 0), (-L / 2 - 0.35, 0.02, 0.0), (-L / 2 - 0.8, 0.10, 0.08))], lambda u: 0.045 + 0.03 * u, wax(oklch(0.70, 0.12, 112)))
    area((1.2, 5.5, 4.6), (0, 0, 2.2), 3.0, 1300, oklch(0.95, 0.07, 95))
    camera((0.3, -11.5, 2.3), (0.0, 0, 2.2), lens=76, fstop=6.3)


def stock_price_predictor(t=0.0):
    """Layers of past, cut clean. One seam carries on past the edge."""
    begin(oklch(0.32, 0.055, 235), key=1.3, fill=0.7, wall=1.2)
    cols = [oklch(0.34, 0.05, 235), oklch(0.80, 0.03, 60), oklch(0.46, 0.06, 215), oklch(0.62, 0.05, 50), oklch(0.29, 0.045, 245), oklch(0.72, 0.045, 200), oklch(0.40, 0.055, 230), oklch(0.86, 0.02, 70)]
    wave = lambda x, k: 0.17 * S(1.3 * x + k * 0.5) + 0.10 * S(2.9 * x + k * 0.9) + 0.05 * S(6.1 * x + k)
    base = [0.0, 0.42, 0.78, 1.24, 1.52, 1.98, 2.28, 2.62, 2.95]
    level = lambda x, k: 0.05 if k == 0 else base[k] + wave(x, k) * (0.5 + 0.09 * k) + 0.09 * (x + 4)
    x0, x1, D, n = -5.2, 0.9, 1.9, 120
    X = np.linspace(x0, x1, n)
    for k in range(8):
        v, f = [], []
        for x in X:
            a, b = level(x, k), level(x, k + 1)
            v += [(x, -D / 2, a), (x, -D / 2, b), (x, D / 2, b), (x, D / 2, a)]
        for i in range(n - 1):
            for j in range(4):
                f.append((4 * i + j, 4 * i + (j + 1) % 4, 4 * i + 4 + (j + 1) % 4, 4 * i + 4 + j))
        f += [(0, 3, 2, 1), (4 * n - 4, 4 * n - 3, 4 * n - 2, 4 * n - 1)]
        mesh("layer", v, f, grain(matte(cols[k], 0.65), 24, 0.18), False)
    ribbon = _amber()
    on = lambda x: level(min(x, x1), 6) + (0 if x < x1 else 0.09 * (x - x1) + (wave(x, 6) - wave(x1, 6)) * 1.5 + 0.10 * (x - x1))
    surface(lambda u, v: (x0 + 9.6 * u, -D / 2 - 0.05 + 1.0 * v, on(x0 + 9.6 * u) + 0.045), 260, 8, ribbon, 0.075)
    camera((2.6, -11.2, 4.3), (-0.3, 0, 1.65), lens=58, fstop=5.6, focus=(0.9, -1, 2))


def earthquake_prediction(t=0.0):
    """Ripples frozen into a slab, broken along one fault."""
    begin(oklch(0.31, 0.06, 25), key=1.35, fill=0.45, wall=0.8)
    fault = lambda x: 0.55 * x + 0.16 * S(2.3 * x) + 0.07 * S(6.7 * x) - 0.35

    def h(x, y):
        d = math.hypot(x - 0.75, y + 0.15)
        return 0.62 + 0.26 * C(d * 5.2) * math.exp(-d * 0.42)

    stone = grain(matte(oklch(0.83, 0.03, 45), 0.62), 30, 0.12)
    for side, drop in ((1, 0.0), (-1, -0.30)):
        gap = 0.06 * side

        def f(u, v, s=side, z=drop, g=gap):
            x = (u - 0.5) * 7.4
            edge = max(-2.5, min(2.5, fault(x) + g))
            y = edge + (2.5 - edge) * v if s > 0 else -2.5 + (edge + 2.5) * v
            return (x, y, h(x, y) + z)

        surface(f, 300, 150, stone)
        low = lambda u, v, s=side: (*f(u, 0 if s > 0 else 1, s, drop, gap)[:2], f(u, 0 if s > 0 else 1, s, drop, gap)[2] * (1 - v) - 0.4 * v)
        surface(low, 300, 4, stone)
        rim = lambda u, v, s=side: (*f(u, 1 if s > 0 else 0, s, drop, gap)[:2], f(u, 1 if s > 0 else 0, s, drop, gap)[2] * (1 - v) - 0.4 * v)
        surface(rim, 300, 4, stone)
        for end in (0, 1):
            surface(lambda u, v, e=end, s=side: (*f(e, u, s, drop, gap)[:2], f(e, u, s, drop, gap)[2] * (1 - v) - 0.4 * v), 80, 4, stone)
    surface(lambda u, v: ((u - 0.5) * 7.3, max(-2.45, min(2.45, fault((u - 0.5) * 7.3))) + (v - 0.5) * 0.14, 0.12), 200, 3, glow(EMBER, 26))
    camera((-2.4, -9.4, 6.6), (0.0, -0.1, 0.35), lens=62, fstop=5.6)


def vae_digit_generation(t=0.0):
    """A plane of small forms. Step sideways and a ring slowly pinches into two."""
    begin(oklch(0.36, 0.06, 60), key=1.35, fill=0.7, wall=0.7)
    for i in range(9):
        for j in range(5):
            u, v = i / 8, j / 4
            x, y = -3.85 + i * 0.96, -2.0 + j * 1.0
            pinch, tall = smooth(u), 0.75 + 0.35 * v
            pts = []
            for a in np.linspace(0, TAU, 73):
                w = 0.27 * (1 - pinch) + 0.0 * pinch
                rx = 0.27 * S(a) * (1 - pinch) + 0.215 * S(2 * a) * pinch * (1 - 0.1 * C(a))
                rz = 0.42 * tall * -C(a)
                pts.append((x + rx + 0.10 * (v - 0.5) * rz, y - 0.03 * S(a) * (1 - pinch) - 0.055 * C(a * 1.0) * 0 - 0.05 * pinch * S(a), 0.52 * tall + 0.10 + rz))
            tone = mix(mix(EMBER, APRICOT, v), mix(oklch(0.52, 0.08, 200), CELADON, v), smooth(u))
            tube(pts, 0.075, lacquer(tone, 0.28), n=14, caps=False)
    camera((1.6, -9.6, 5.6), (0.0, -0.1, 0.3), lens=60, fstop=4.5, focus=(0, -0.8, 0.5))


def sentiment_analysis_engine(t=0.0):
    """Smooth stones fall through a sieve. The jagged one stays."""
    begin(oklch(0.34, 0.03, 200), key=1.3, fill=0.65, wall=1.1)
    r = rng(19)
    wood, wire = lacquer(oklch(0.52, 0.10, 45), 0.3), silver(0.25)
    z = 2.15
    lathe([(2.2, z - 0.32), (2.32, z - 0.32), (2.32, z + 0.38), (2.2, z + 0.38)], (0, 0, 0), mat=wood, n=140, closed=True)
    for i in range(-10, 11):
        a = i * 0.21
        w = math.sqrt(max(0, 2.22 ** 2 - a * a))
        tube([(a, -w, z), (a, w, z)], 0.017, wire, n=6)
        tube([(-w, a, z + 0.02), (w, a, z + 0.02)], 0.017, wire, n=6)
    tones = [lacquer(oklch(l, 0.02, 60), 0.3) for l in (0.90, 0.78, 0.66)]
    for k in range(110):
        a, d = r.uniform(0, TAU), 1.9 * math.sqrt(r.random())
        s = r.uniform(0.09, 0.17)
        h = s * 0.62 if k > 34 else r.uniform(0.35, 1.75)
        ball(s, (d * C(a), d * S(a), h), tones[k % 3], 24, (1, r.uniform(0.75, 1), 0.62))
    pts = [Vector((r.gauss(0, 1), r.gauss(0, 1), r.gauss(0, 1))).normalized() * r.uniform(0.42, 0.78) for _ in range(26)]
    import bmesh
    bm = bmesh.new()
    for p in pts:
        bm.verts.new(p)
    bmesh.ops.convex_hull(bm, input=bm.verts)
    me = bpy.data.meshes.new("jag")
    bm.to_mesh(me)
    me.materials.append(lacquer(oklch(0.40, 0.15, 25), 0.16))
    put(me, (0.25, -0.35, z + 0.52))
    for x, y in ((-1.95, 1.0), (1.95, 1.0), (0, -2.26), (0, 2.26)):
        tube([(x, y, 0), (x, y, z - 0.3)], 0.035, wire, n=10)
    camera((1.8, -10.2, 5.4), (0, 0, 1.55), lens=66, fstop=5, focus=(0.2, -0.8, 2.4))


def language_translation_summarization(t=0.0):
    """A long ribbon enters the prism in one weave and leaves shorter, in another."""
    begin(oklch(0.84, 0.03, 45), key=0.95, fill=0.9, wall=0.5)

    def left(u, v):
        x = -6.4 + 6.0 * u
        return (x, (v - 0.5) * 1.15 + 0.10 * S(2 * x), 1.55 + 0.62 * S(2.5 * x) * (1 - u) ** 0.8)

    a = surface(left, 420, 24, None, 0.02)
    painted(a, lambda x, y, z: mix(oklch(0.40, 0.12, 20), oklch(0.86, 0.04, 55), 1.0 if (x * 4.2) % 1 < 0.16 else 0.0), mat=cloth(OXIDE, 0.6))

    def right(u, v):
        x = 0.45 + 2.7 * u
        return (x, (v - 0.5) * 1.15, 1.55 + 0.10 * S(2.2 * u * math.pi) * u)

    b = surface(right, 200, 60, None, 0.02)
    painted(b, lambda x, y, z: mix(oklch(0.42, 0.075, 205), oklch(0.90, 0.03, 60), 1.0 if (y * 5.4 + 0.2) % 1 < 0.28 else 0.0), mat=cloth(TEAL, 0.6))
    tri = [(-1.15, 0), (1.15, 0), (0, 2.05)]
    prism(tri, 2.0, glass((0.97, 0.99, 0.98), 0.0, 1.47), (0.0, 0, 0.42), r=0.05, seg=3)
    box((3.0, 2.4, 0.4), (0, 0, 0.2), mat=lacquer(oklch(0.33, 0.07, 18)), r=0.05)
    camera((1.0, -11.8, 4.0), (-0.7, 0, 1.3), lens=62, fstop=6.3)


def vertexai_gemini_chatbot(t=0.0):
    """Two glass forms, one conversation passing between them."""
    begin(oklch(0.33, 0.07, 285 - 265 + 5), key=1.2, fill=0.9, wall=1.7)
    prof = lambda s: [(0.0, 0.0)] + [(s * (0.82 * S(a) ** 0.8 * (1 - 0.28 * smooth((a - 1.4) / 1.7)) + 0.0), s * 1.45 * (1 - C(a))) for a in np.linspace(0.12, math.pi - 0.02, 48)]
    g1, g2 = glass((0.99, 0.86, 0.76), 0.04, 1.38), glass((0.80, 0.94, 0.92), 0.04, 1.38)
    lathe(prof(0.98), (-2.15, 0, 0.02), mat=g1, n=128)
    lathe(prof(0.98), (2.15, 0, 0.02), mat=g2, n=128)
    beads = [lacquer(EMBER, 0.2), lacquer(oklch(0.62, 0.08, 195), 0.2), lacquer(SHELL, 0.2)]
    n = 23
    for k in range(n):
        u = (k + t) / (n - 1)
        x = -2.15 + 4.3 * u
        z = 1.55 + 1.75 * 4 * u * (1 - u) * 0.62
        y = -0.35 * S(TAU * u)
        ball(0.075 + 0.055 * S(math.pi * u), (x, y, z), beads[0 if k % 3 == 0 else 1 if k % 3 == 1 else 2], 32)
    for x, c in ((-2.15, EMBER), (2.15, oklch(0.75, 0.08, 190))):
        ball(0.24, (x, 0, 1.1), glow(c, 3.5), 40)
    camera((0.7, -12, 2.9), (0, 0, 1.55), lens=66, fstop=5.6)


def chainlit_llm_assistant(t=0.0):
    """A heavy chain, one link alight."""
    begin(oklch(0.24, 0.035, 20), key=1.35, rim=1.5, fill=0.4, wall=1.1)
    dark = lacquer(oklch(0.23, 0.03, 20), 0.22)

    def link(center, roll, m):
        half, rad = 0.62, 0.56
        pts = []
        for a in np.linspace(-math.pi / 2, math.pi / 2, 26):
            pts.append((half + rad * C(a), rad * S(a), 0))
        for a in np.linspace(math.pi / 2, 1.5 * math.pi, 26):
            pts.append((-half + rad * C(a), rad * S(a), 0))
        pts += pts[:2]
        g = Matrix.Translation(center) @ Matrix.Rotation(math.radians(-24), 4, "Y") @ Matrix.Rotation(roll, 4, "X")
        tube([g @ Vector(p) for p in pts], 0.2, m, n=28, caps=False)

    d = Vector((C(math.radians(24)), 0, S(math.radians(24))))
    for k in range(-4, 5):
        c = Vector((0.1, 0, 2.2)) + d * (k * 1.78)
        link(c, math.radians(38 + 90 * (k % 2) + 5 * S(k * 2.1)), wax(oklch(0.80, 0.13, 58), 0.2, 0.4) if k == 0 else dark)
        if k == 0:
            for s in (-0.75, 0, 0.75):
                point(c + d * s, 26, EMBER, 0.12)
    camera((1.2, -9.6, 2.4), (0.0, 0, 2.2), lens=72, fstop=2.8, focus=(0.1, -0.5, 2.2))


def broken_semantic_search(t=0.0):
    """Every needle points home again, across a break mended in gold."""
    begin(oklch(0.31, 0.055, 205), key=1.35, fill=0.6, wall=0.8)
    crack = lambda x: 0.42 * x + 0.30 * S(1.6 * x + 0.6) + 0.10 * S(5.3 * x) + 0.15
    R = 3.25
    cyl(R, 0.24, mat=lacquer(oklch(0.88, 0.02, 60), 0.35), b=0.09, n=180)
    gold = metal(oklch(0.83, 0.13, 86), 0.18)
    main = [(x, crack(x)) for x in np.linspace(-3.2, 3.1, 160) if math.hypot(x, crack(x)) < R - 0.03]
    r = rng(23)
    tube([(x, y, 0.245) for x, y in main], lambda u: 0.045 + 0.018 * S(u * 40), gold, n=10)
    for i, side in ((40, 1), (88, -1), (120, 1)):
        x, y = main[min(i, len(main) - 1)]
        tube([(x + 0.35 * u + 0.10 * S(4 * u), y + side * (1.3 * u + 0.12 * S(5 * u)), 0.245) for u in np.linspace(0, 1.25, 30)], lambda u: 0.036 * (1 - 0.75 * u) + 0.006, gold, n=8)
    home = Vector((1.05, 0.75))
    needle = [lacquer(oklch(0.34, 0.09, 18), 0.25), lacquer(oklch(0.40, 0.065, 205), 0.25)]
    outline = [(-0.24, 0), (0, -0.055), (0.24, 0), (0, 0.055)]
    for i in range(-9, 10):
        for j in range(-9, 10):
            x, y = i * 0.40 + (j % 2) * 0.20, j * 0.36
            d = math.hypot(x, y)
            if d > R - 0.38 or abs(y - crack(x)) < 0.15 or (home - Vector((x, y))).length < 0.3:
                continue
            a = math.atan2(home.y - y, home.x - x)
            for half, m in ((1, 0), (-1, 1)):
                pts = [(0, 0.052), (0, -0.052), (half * 0.17, 0)]
                v = [(px, py, 0) for px, py in pts] + [(px * 0.9, py * 0.5, 0.05) for px, py in pts]
                f = [(0, 1, 2), (3, 5, 4), (0, 3, 4, 1), (1, 4, 5, 2), (2, 5, 3, 0)]
                mesh("needle", v, f, needle[m], loc=(x, y, 0.29), rot=(0, 0, a))
            ball(0.026, (x, y, 0.33), gold, 12)
    lathe(rounded(0.17, 0.12, 0.05), (home.x, home.y, 0.24), mat=_amber())
    camera((1.2, -8.8, 7.6), (0.1, -0.05, 0.15), lens=70, fstop=6.3)
