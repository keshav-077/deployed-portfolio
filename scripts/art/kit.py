"""Shared studio for the project artwork: one lens, one light family, one set of materials.

Every picture on the site is path-traced from a scene written with these helpers, so the
set stays coherent while each project keeps its own object, camera and backdrop colour.
"""
from __future__ import annotations

import math
import random

import bpy
import numpy as np
from mathutils import Euler, Matrix, Vector

TAU = math.tau


# ---------------------------------------------------------------- colour
def oklch(l, c, h):
    """OKLCH to linear sRGB, so scene colours use the same units as the site's tokens."""
    a, b = c * math.cos(math.radians(h)), c * math.sin(math.radians(h))
    l_ = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3
    m_ = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3
    s_ = (l - 0.0894841775 * a - 1.2914855480 * b) ** 3
    rgb = (
        4.0767416621 * l_ - 3.3077115913 * m_ + 0.2309699292 * s_,
        -1.2684380046 * l_ + 2.6097574011 * m_ - 0.3413193965 * s_,
        -0.0041960863 * l_ - 0.7034186147 * m_ + 1.7076147010 * s_,
    )
    return tuple(max(0.0, v) for v in rgb)


WINE = oklch(0.24, 0.06, 14)
SHELL = oklch(0.93, 0.018, 30)
APRICOT = oklch(0.80, 0.12, 62)
EMBER = oklch(0.66, 0.17, 42)
CELADON = oklch(0.80, 0.07, 175)
TEAL = oklch(0.45, 0.07, 200)
MOSS = oklch(0.52, 0.09, 130)
ROSE = oklch(0.68, 0.13, 12)
OXIDE = oklch(0.42, 0.12, 30)
INK = oklch(0.17, 0.02, 14)
STEEL = oklch(0.55, 0.035, 240)
OCHRE = oklch(0.70, 0.12, 82)


# ---------------------------------------------------------------- scene
def begin(backdrop=WINE, key=1.0, rim=1.0, fill=0.35, rim_color=None, sweep=True, floor_rough=0.8, wall=1.0):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.use_denoising = True
    scene.cycles.denoiser = "OPENIMAGEDENOISE"
    scene.cycles.use_adaptive_sampling = True
    scene.cycles.adaptive_threshold = 0.03
    scene.cycles.max_bounces = 8
    scene.cycles.diffuse_bounces = 3
    scene.cycles.glossy_bounces = 4
    scene.cycles.transmission_bounces = 8
    scene.cycles.sample_clamp_indirect = 6
    scene.cycles.caustics_reflective = False
    scene.cycles.caustics_refractive = False
    scene.view_settings.view_transform = "AgX"
    try:
        scene.view_settings.look = "AgX - Medium High Contrast"
    except TypeError:
        pass
    scene.view_settings.exposure = 0.45
    scene.render.threads_mode = "FIXED"
    scene.render.threads = 10
    world = bpy.data.worlds.new("studio")
    scene.world = world
    world.use_nodes = True
    bg = world.node_tree.nodes.get("Background")
    bg.inputs[0].default_value = (*[v * 0.35 for v in backdrop], 1)
    bg.inputs[1].default_value = 0.8
    if sweep:
        _sweep(backdrop, floor_rough)
        # a soft pool on the wall behind, so the ground reads as colour and never as black
        area((-1.5, 3.2, 1.2), (0.5, 11, 5.5), 2.5, 900 * wall, tuple(min(1.0, v * 2.6 + 0.12) for v in backdrop))
    area((-5.5, -4.5, 7.5), (0, 0, 0.8), 5.0, 720 * key, oklch(0.90, 0.07, 65))
    area((6.0, 5.0, 4.5), (0, 0, 1.0), 3.2, 560 * rim, rim_color or oklch(0.86, 0.06, 190))
    area((3.5, -7.0, 2.2), (0, 0, 0.8), 6.0, 90 * fill, oklch(0.92, 0.03, 30))
    return scene


def _sweep(color, rough):
    """A photographer's paper sweep: floor curving up into the wall."""
    prof = [(-14, 0)] + [(6 + 5 * math.sin(a), 5 - 5 * math.cos(a)) for a in np.linspace(0, math.pi / 2, 18)] + [(11, 26)]
    verts, faces = [], []
    for y, z in prof:
        verts += [(-30, y, z), (30, y, z)]
    for i in range(len(prof) - 1):
        faces.append((2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2))
    mesh("sweep", verts, faces, matte(color, rough), smooth=True)


def area(loc, target, size, power, color):
    data = bpy.data.lights.new("area", "AREA")
    data.shape = "DISK"
    data.size, data.energy, data.color = size, power, color
    ob = bpy.data.objects.new("area", data)
    ob.location = loc
    ob.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    bpy.context.collection.objects.link(ob)
    return ob


def spot(loc, target, power, color, angle=40, blend=0.6, radius=0.15):
    data = bpy.data.lights.new("spot", "SPOT")
    data.energy, data.color = power, color
    data.spot_size, data.spot_blend = math.radians(angle), blend
    data.shadow_soft_size = radius
    ob = bpy.data.objects.new("spot", data)
    ob.location = loc
    ob.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    bpy.context.collection.objects.link(ob)
    return ob


def point(loc, power, color, radius=0.1):
    data = bpy.data.lights.new("point", "POINT")
    data.energy, data.color, data.shadow_soft_size = power, color, radius
    ob = bpy.data.objects.new("point", data)
    ob.location = loc
    bpy.context.collection.objects.link(ob)
    return ob


def camera(loc, target, lens=85, fstop=4.0, focus=None):
    data = bpy.data.cameras.new("cam")
    data.lens = lens * 0.87  # a little air round every subject
    data.clip_end = 200
    data.dof.use_dof = fstop is not None
    if fstop:
        data.dof.aperture_fstop = fstop
        data.dof.focus_distance = (Vector(focus or target) - Vector(loc)).length
    ob = bpy.data.objects.new("cam", data)
    ob.location = loc
    ob.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    bpy.context.collection.objects.link(ob)
    bpy.context.scene.camera = ob
    return ob


def clear(ob):
    """Let light through a glass object, so what is inside it is lit."""
    ob.visible_shadow = False
    return ob


def shoot(path, w=1280, h=800, samples=72):
    r = bpy.context.scene.render
    r.resolution_x, r.resolution_y, r.resolution_percentage = w, h, 100
    r.image_settings.file_format = "PNG"
    r.filepath = str(path)
    bpy.context.scene.cycles.samples = samples
    bpy.ops.render.render(write_still=True)


# ---------------------------------------------------------------- materials
def _mat(name, **inputs):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    n = m.node_tree.nodes["Principled BSDF"]
    for key, value in inputs.items():
        socket = n.inputs[key.replace("_", " ")]
        socket.default_value = (*value, 1) if isinstance(value, tuple) and len(value) == 3 and socket.type == "RGBA" else value
    return m


def matte(color, rough=0.6):
    return _mat("matte", Base_Color=color, Roughness=rough)


def lacquer(color, rough=0.28):
    return _mat("lacquer", Base_Color=color, Roughness=rough + 0.12, Coat_Weight=1.0, Coat_Roughness=0.06)


def metal(color, rough=0.24):
    return _mat("metal", Base_Color=color, Metallic=1.0, Roughness=rough)


def copper(rough=0.22):
    return metal(oklch(0.70, 0.11, 48), rough)


def brass(rough=0.2):
    return metal(oklch(0.80, 0.11, 82), rough)


def silver(rough=0.2):
    return metal(oklch(0.86, 0.01, 200), rough)


def bone(rough=0.42):
    return _mat("bone", Base_Color=SHELL, Roughness=rough, Subsurface_Weight=0.25, Subsurface_Scale=0.08, Subsurface_Radius=(1.0, 0.55, 0.4))


def wax(color, rough=0.34, scale=0.25):
    return _mat("wax", Base_Color=color, Roughness=rough, Subsurface_Weight=0.8, Subsurface_Scale=scale, Subsurface_Radius=(1.0, 0.45, 0.3))


def glass(color=(0.95, 0.98, 0.97), rough=0.02, ior=1.45):
    return _mat("glass", Base_Color=color, Roughness=rough, Transmission_Weight=1.0, IOR=ior)


def shellglass(color=(0.9, 0.97, 0.95), rough=0.02):
    """Hollow glass: tubes and bubbles whose wall is one sheet."""
    m = glass(color, rough)
    m.node_tree.nodes["Principled BSDF"].inputs["Thin Wall"].default_value = True
    return m


def frosted(color=(0.93, 0.96, 0.95), rough=0.32):
    return glass(color, rough, 1.35)


def cloth(color, rough=0.9):
    return _mat("cloth", Base_Color=color, Roughness=rough, Sheen_Weight=0.6, Sheen_Roughness=0.4)


def glow(color, strength=6.0):
    return _mat("glow", Base_Color=color, Emission_Color=color, Emission_Strength=strength)


def grain(mat, scale=40.0, strength=0.15, detail=6.0, distance=0.02):
    """Break up a surface with a fine bump, so stone and paper stop looking like plastic."""
    nt = mat.node_tree
    noise = nt.nodes.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = scale
    noise.inputs["Detail"].default_value = detail
    bump = nt.nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = strength
    bump.inputs["Distance"].default_value = distance
    nt.links.new(noise.outputs[0], bump.inputs["Height"])
    nt.links.new(bump.outputs[0], nt.nodes["Principled BSDF"].inputs["Normal"])
    return mat


def mottled(a, b, scale=3.0, rough=0.6, **kw):
    """Two colours blended through noise: stone, soil, patina."""
    m = matte(a, rough)
    nt = m.node_tree
    noise = nt.nodes.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = scale
    noise.inputs["Detail"].default_value = 8
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].position, ramp.color_ramp.elements[1].position = 0.38, 0.62
    ramp.color_ramp.elements[0].color, ramp.color_ramp.elements[1].color = (*a, 1), (*b, 1)
    nt.links.new(noise.outputs[0], ramp.inputs[0])
    nt.links.new(ramp.outputs[0], nt.nodes["Principled BSDF"].inputs["Base Color"])
    return grain(m, **kw) if kw else m


def painted(ob, fn, rough=0.5, mat=None):
    """Colour a mesh point by point with fn(x, y, z) -> linear rgb."""
    me = ob.data
    co = np.empty(len(me.vertices) * 3)
    me.vertices.foreach_get("co", co)
    layer = me.color_attributes.new("paint", "FLOAT_COLOR", "POINT")
    layer.data.foreach_set("color", np.array([(*fn(*c), 1.0) for c in co.reshape(-1, 3)]).ravel())
    m = mat or matte(SHELL, rough)
    node = m.node_tree.nodes.new("ShaderNodeVertexColor")
    node.layer_name = "paint"
    m.node_tree.links.new(node.outputs[0], m.node_tree.nodes["Principled BSDF"].inputs["Base Color"])
    me.materials.clear()
    me.materials.append(m)
    return ob


def mix(a, b, t):
    return tuple(x + (y - x) * t for x, y in zip(a, b))


# ---------------------------------------------------------------- geometry
def mesh(name, verts, faces, mat=None, smooth=False, loc=(0, 0, 0), rot=(0, 0, 0), scale=(1, 1, 1)):
    me = bpy.data.meshes.new(name)
    me.from_pydata([tuple(map(float, v)) for v in verts], [], [tuple(map(int, f)) for f in faces])
    me.update()
    if smooth:
        me.polygons.foreach_set("use_smooth", [True] * len(me.polygons))
    if mat:
        me.materials.append(mat)
    return put(me, loc, rot, scale)


def put(me, loc=(0, 0, 0), rot=(0, 0, 0), scale=(1, 1, 1)):
    ob = bpy.data.objects.new(me.name, me)
    ob.location, ob.rotation_euler = loc, rot
    ob.scale = scale if isinstance(scale, (tuple, list)) else (scale,) * 3
    bpy.context.collection.objects.link(ob)
    return ob


def again(ob, loc=(0, 0, 0), rot=(0, 0, 0), scale=(1, 1, 1), mat=None):
    """Another copy that shares the first one's mesh, so thousands stay cheap."""
    o = put(ob.data, loc, rot, scale)
    for mod in ob.modifiers:
        new = o.modifiers.new(mod.name, mod.type)
        for prop in mod.bl_rna.properties:
            if not prop.is_readonly:
                try:
                    setattr(new, prop.identifier, getattr(mod, prop.identifier))
                except (AttributeError, TypeError):
                    pass
    if mat:
        o.material_slots[0].link = "OBJECT"
        o.material_slots[0].material = mat
    return o


def bevel(ob, width=0.03, segments=3):
    m = ob.modifiers.new("bevel", "BEVEL")
    m.width, m.segments, m.limit_method = width, segments, "ANGLE"
    ob.data.polygons.foreach_set("use_smooth", [True] * len(ob.data.polygons))
    w = ob.modifiers.new("normals", "WEIGHTED_NORMAL")
    w.keep_sharp = True
    return ob


def box(size, loc=(0, 0, 0), rot=(0, 0, 0), mat=None, r=0.03, seg=3):
    x, y, z = (s / 2 for s in size)
    v = [(-x, -y, -z), (x, -y, -z), (x, y, -z), (-x, y, -z), (-x, -y, z), (x, -y, z), (x, y, z), (-x, y, z)]
    f = [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]
    ob = mesh("box", v, f, mat, loc=loc, rot=rot)
    return bevel(ob, r, seg) if r else ob


def lathe(profile, loc=(0, 0, 0), rot=(0, 0, 0), mat=None, n=96, closed=False, scale=(1, 1, 1)):
    """Spin a (radius, height) profile round the vertical axis."""
    verts, faces, m = [], [], len(profile)
    for i in range(n):
        a = TAU * i / n
        verts += [(r * math.cos(a), r * math.sin(a), z) for r, z in profile]
    for i in range(n):
        j = (i + 1) % n
        for k in range(m if closed else m - 1):
            l = (k + 1) % m
            faces.append((i * m + k, j * m + k, j * m + l, i * m + l))
    return mesh("lathe", verts, faces, mat, True, loc, rot, scale)


def rounded(r, h, b=0.04, k=6):
    """A solid cylinder's profile with rounded lips."""
    out = [(0, 0)]
    out += [(r - b + b * math.sin(a), b - b * math.cos(a)) for a in np.linspace(0, math.pi / 2, k)]
    out += [(r - b + b * math.cos(a), h - b + b * math.sin(a)) for a in np.linspace(0, math.pi / 2, k)]
    return out + [(0, h)]


def cyl(r, h, loc=(0, 0, 0), rot=(0, 0, 0), mat=None, b=0.04, n=64):
    return lathe(rounded(r, h, min(b, r * 0.45, h * 0.45)), loc, rot, mat, n)


def ball(r, loc=(0, 0, 0), mat=None, n=48, scale=(1, 1, 1)):
    prof = [(r * math.sin(a), -r * math.cos(a)) for a in np.linspace(0, math.pi, n // 2)]
    return lathe(prof, loc, (0, 0, 0), mat, n, scale=scale)


def torus(R, r, loc=(0, 0, 0), rot=(0, 0, 0), mat=None, n=96, m=24):
    prof = [(R + r * math.cos(a), r * math.sin(a)) for a in np.linspace(0, TAU, m, endpoint=False)]
    return lathe(prof, loc, rot, mat, n, closed=True)


def tube(points, r=0.04, mat=None, n=14, caps=True):
    """A round bar along a path. `r` is a number, or a function of progress 0..1."""
    P = [Vector(p) for p in points]
    verts, faces = [], []
    up = Vector((0, 0, 1))
    prev = None
    for i, p in enumerate(P):
        t = (P[min(i + 1, len(P) - 1)] - P[max(i - 1, 0)]).normalized()
        side = t.cross(up if prev is None else prev.cross(t))
        if side.length < 1e-4:
            side = t.cross(Vector((1, 0, 0)))
        side.normalize()
        prev = side if prev is None else (prev - t * prev.dot(t)).normalized()
        b = t.cross(prev)
        rad = r(i / (len(P) - 1)) if callable(r) else r
        verts += [p + (prev * math.cos(a) + b * math.sin(a)) * rad for a in np.linspace(0, TAU, n, endpoint=False)]
    for i in range(len(P) - 1):
        for k in range(n):
            l = (k + 1) % n
            faces.append((i * n + k, i * n + l, (i + 1) * n + l, (i + 1) * n + k))
    if caps:
        faces += [tuple(reversed(range(n))), tuple(range((len(P) - 1) * n, len(P) * n))]
    return mesh("tube", verts, faces, mat, True)


def surface(fn, nu, nv, mat=None, thick=0.0, loc=(0, 0, 0), rot=(0, 0, 0), closed_u=False):
    """A sheet from fn(u, v) -> (x, y, z), u and v in 0..1; `thick` gives it body."""
    verts = [fn(i / (nu if closed_u else nu - 1), j / (nv - 1)) for i in range(nu) for j in range(nv)]
    faces = []
    for i in range(nu if closed_u else nu - 1):
        k = (i + 1) % nu
        for j in range(nv - 1):
            faces.append((i * nv + j, k * nv + j, k * nv + j + 1, i * nv + j + 1))
    ob = mesh("surface", verts, faces, mat, True, loc, rot)
    if thick:
        s = ob.modifiers.new("solid", "SOLIDIFY")
        s.thickness, s.offset = thick, 0
    return ob


def prism(outline, depth, mat=None, loc=(0, 0, 0), rot=(0, 0, 0), r=0.02, seg=3):
    """Extrude a flat outline (x, z) to `depth` along y."""
    n = len(outline)
    v = [(x, -depth / 2, z) for x, z in outline] + [(x, depth / 2, z) for x, z in outline]
    f = [tuple(range(n)), tuple(reversed(range(n, 2 * n)))]
    f += [(i, i + n, (i + 1) % n + n, (i + 1) % n) for i in range(n)]
    ob = mesh("prism", v, f, mat, loc=loc, rot=rot)
    return bevel(ob, r, seg) if r else ob


# ---------------------------------------------------------------- sculpted forms
def smin(a, b, k):
    h = np.clip(0.5 + 0.5 * (b - a) / k, 0, 1)
    return b + (a - b) * h - k * h * (1 - h)


def cone_sdf(P, a, b, ra, rb):
    """Distance to a capsule that tapers from ra to rb."""
    a, b = np.asarray(a, float), np.asarray(b, float)
    ab = b - a
    t = np.clip(((P - a) @ ab) / (ab @ ab), 0, 1)
    return np.linalg.norm(P - (a + t[..., None] * ab), axis=-1) - (ra + (rb - ra) * t)


def field(lo, hi, step):
    axes = [np.arange(l, h + step, step) for l, h in zip(lo, hi)]
    return np.stack(np.meshgrid(*axes, indexing="ij"), axis=-1)


def surface_nets(F, lo, step):
    """Turn a distance field into a smooth quad mesh."""
    s = F < 0
    nx, ny, nz = F.shape
    corners = [(i, j, k) for i in (0, 1) for j in (0, 1) for k in (0, 1)]
    cell = lambda A, c: A[c[0]:nx - 1 + c[0], c[1]:ny - 1 + c[1], c[2]:nz - 1 + c[2]]
    count = sum(cell(s, c).astype(int) for c in corners)
    active = (count > 0) & (count < 8)
    total = np.zeros(active.shape + (3,))
    hits = np.zeros(active.shape)
    for a in corners:
        for ax in range(3):
            if a[ax]:
                continue
            b = tuple(1 if i == ax else a[i] for i in range(3))
            fa, fb = cell(F, a), cell(F, b)
            cross = (fa < 0) != (fb < 0)
            t = np.where(cross, fa / np.where(cross, fa - fb, 1), 0)
            for i in range(3):
                total[..., i] += np.where(cross, a[i] + (t if i == ax else 0), 0)
            hits += cross
    idx = np.full(active.shape, -1)
    where = np.argwhere(active)
    idx[active] = np.arange(len(where))
    verts = (where + total[active] / hits[active][:, None]) * step + np.asarray(lo)
    faces = []
    for ax in range(3):
        u, v = [i for i in range(3) if i != ax]
        A = np.moveaxis(s, (ax, u, v), (0, 1, 2))
        I = np.moveaxis(idx, (ax, u, v), (0, 1, 2))
        flip = ax == 1
        e = np.argwhere(A[:-1, 1:-1, 1:-1] != A[1:, 1:-1, 1:-1])
        if not len(e):
            continue
        i, j, k = e[:, 0], e[:, 1] + 1, e[:, 2] + 1
        q = np.stack([I[i, j - 1, k - 1], I[i, j, k - 1], I[i, j, k], I[i, j - 1, k]], axis=1)
        inside = A[i, j, k]
        rev = inside == flip
        q[rev] = q[rev][:, ::-1]
        faces.append(q)
    return verts, np.concatenate(faces)


def sculpt(sdf, lo, hi, step, mat=None, loc=(0, 0, 0), rot=(0, 0, 0), scale=(1, 1, 1)):
    v, f = surface_nets(sdf(field(lo, hi, step)), lo, step)
    return mesh("sculpt", v, f, mat, True, loc, rot, scale)


# ---------------------------------------------------------------- small maths
def rng(seed):
    return random.Random(seed)


def bump2(x, y, cx, cy, s):
    return math.exp(-((x - cx) ** 2 + (y - cy) ** 2) / (2 * s * s))


def fbm(x, y, seed=0, octaves=4):
    """Cheap layered sine noise: smooth, repeatable, good enough for terrain."""
    r = random.Random(seed)
    total, amp, freq = 0.0, 1.0, 1.0
    for _ in range(octaves):
        a, b, c, d = (r.uniform(0, TAU) for _ in range(4))
        total += amp * math.sin(freq * (x * math.cos(a) + y * math.sin(a)) + b) * math.cos(freq * (x * math.sin(c) - y * math.cos(c)) + d)
        amp, freq = amp * 0.5, freq * 1.93
    return total


def smooth(t):
    t = min(1.0, max(0.0, t))
    return t * t * (3 - 2 * t)


def look(d, up=(0, 0, 1)):
    return Vector(d).to_track_quat("Z", "Y").to_euler()


__all__ = [n for n in dir() if not n.startswith("_")]
