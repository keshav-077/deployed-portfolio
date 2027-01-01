"""Export the hero's sculptures: evenly spaced points with normals and a tone, as small binaries.

Layout per point, 10 bytes: int16 x, y, z (scaled by 1/32767 * reach), int8 nx, ny, nz, uint8 tone.
Coordinates are already in the browser's space: x right, y up, z towards the viewer.

  python points.py ../../public/art/points [form ...]
"""
import json
import math
import pathlib
import random
import sys

import numpy as np

sys.path.insert(0, str(pathlib.Path(__file__).parent))
import hand
from kit import TAU, fbm, field, smooth, surface_nets

C, S = np.cos, np.sin
COUNTS = (6400, 2600)


def from_sdf(sdf, lo, hi, step=0.24):
    v, _ = surface_nets(sdf(field(lo, hi, step)), lo, step)
    e = 0.02
    n = np.stack([sdf(v + d) - sdf(v - d) for d in np.eye(3) * e], axis=1)
    return v, n / np.linalg.norm(n, axis=1, keepdims=True)


def from_sheet(fn, nu, nv):
    """Dense samples of fn(u, v) with normals by differences."""
    u, v = np.random.default_rng(1).random((2, nu * nv))
    e = 1e-3
    p = np.array([fn(a, b) for a, b in zip(u, v)])
    du = np.array([fn(min(1, a + e), b) for a, b in zip(u, v)]) - np.array([fn(max(0, a - e), b) for a, b in zip(u, v)])
    dv = np.array([fn(a, min(1, b + e)) for a, b in zip(u, v)]) - np.array([fn(a, max(0, b - e)) for a, b in zip(u, v)])
    n = np.cross(du, dv)
    return p, n / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-9)


def from_boxes(boxes, density):
    """Points on the faces of (size, centre, yaw) boxes."""
    rng = np.random.default_rng(2)
    P, N, K = [], [], []
    for k, (size, c, yaw) in enumerate(boxes):
        s = np.array(size) / 2
        R = np.array([[math.cos(yaw), -math.sin(yaw), 0], [math.sin(yaw), math.cos(yaw), 0], [0, 0, 1]])
        for ax in range(3):
            a, b = [i for i in range(3) if i != ax]
            m = max(3, int(4 * s[a] * s[b] * density))
            for sign in (-1, 1):
                q = np.zeros((m, 3))
                q[:, a], q[:, b], q[:, ax] = rng.uniform(-s[a], s[a], m), rng.uniform(-s[b], s[b], m), sign * s[ax]
                n = np.zeros(3)
                n[ax] = sign
                P.append(q @ R.T + np.array(c)); N.append(np.tile(R @ n, (m, 1))); K.append(np.full(m, k))
    return np.concatenate(P), np.concatenate(N), np.concatenate(K)


def spread(p, count, seed=3):
    """Pick `count` samples that keep their distance from each other."""
    order = np.random.default_rng(seed).permutation(len(p))
    lo, hi = 0.0, float(np.ptp(p, axis=0).max()) / 6
    best = None
    for _ in range(13):
        r = (lo + hi) / 2
        cells, kept = {}, []
        for i in order:
            q = p[i]
            key = tuple((q // r).astype(int))
            ok = True
            for dx in (-1, 0, 1):
                for dy in (-1, 0, 1):
                    for dz in (-1, 0, 1):
                        for j in cells.get((key[0] + dx, key[1] + dy, key[2] + dz), ()):
                            if ((p[j] - q) ** 2).sum() < r * r:
                                ok = False
                                break
                        if not ok: break
                    if not ok: break
                if not ok: break
            if ok:
                cells.setdefault(key, []).append(i)
                kept.append(i)
                if len(kept) > count * 1.05:
                    break
        if len(kept) >= count:
            lo, best = r, kept
        else:
            hi = r
    return np.array(best[:count]), lo


# ------------------------------------------------------------------ the forms
def sign_language():
    p, n = from_sdf(hand.letter_k, *hand.BOUNDS)
    keep = p[:, 2] > -6.2
    p, n = p[keep], n[keep]
    r = random.Random(4)
    tone = np.array([0.10 if r.random() < 0.82 else 0.75 for _ in p])
    return p, n, tone


def wave():
    p, n = from_sdf(hand.open_palm, *hand.BOUNDS)
    keep = p[:, 2] > -6.2
    p, n = p[keep], n[keep]
    r = random.Random(5)
    return p, n, np.array([0.10 if r.random() < 0.82 else 0.75 for _ in p])


def earthquake():
    fault = lambda x: 0.55 * x + 0.16 * math.sin(2.3 * x) + 0.07 * math.sin(6.7 * x) - 0.35
    def f(u, v):
        x, y = (u - 0.5) * 7.4, (v - 0.5) * 5.2
        d = math.hypot(x - 0.75, y + 0.15)
        return (x, y, 0.62 + 0.34 * math.cos(d * 4.6) * math.exp(-d * 0.34) - (0.42 if y < fault(x) else 0))
    p, n = from_sheet(f, 260, 180)
    edge = np.array([abs(q[1] - fault(q[0])) for q in p])
    keep = edge > 0.05
    return p[keep], n[keep], np.clip(1 - (edge[keep] - 0.05) / 0.22, 0.08, 1)


def leaf():
    L, r = 5.4, random.Random(14)
    spots = [(r.uniform(0.18, 0.86), r.uniform(-0.62, 0.62), r.uniform(0.12, 0.26)) for _ in range(12)]
    half = lambda u: 1.25 * math.sin(math.pi * u ** 0.82) ** 0.85 * (1 - 0.12 * u) + 0.004
    def f(u, v):
        w, q = half(u), (v - 0.5) * 2
        return ((u - 0.5) * L, q * w, 0.9 * math.sin(2.6 * u) - 0.7 * u + 0.42 * abs(q) ** 1.6)
    p, n = from_sheet(f, 260, 160)
    u = p[:, 0] / L + 0.5
    hw = np.array([half(a) for a in u])
    tone = np.full(len(p), 0.42)
    q = p[:, 1] / hw
    vein = np.abs(np.sin((u * 9 - np.abs(q) * 1.55) * np.pi))
    tone[vein < 0.16] = 0.18
    tone[np.abs(q) < 0.05] = 0.12
    for su, sq, sr in spots:
        d = np.hypot(p[:, 0] - (su - 0.5) * L, p[:, 1] - sq * half(su))
        tone[d < sr] = 1.0
    return p, n, tone


def parcels():
    turns, R, w = 2.0, 1.75, 0.95
    at = lambda s, rad: (rad * math.cos(0.6 + s * turns * TAU), rad * math.sin(0.6 + s * turns * TAU), 4.4 * (1 - s))
    a, na = from_sheet(lambda u, v: at(u, R - w / 2 + w * v), 260, 120)
    r = random.Random(3)
    boxes = []
    for k in range(15):
        s = (k + 0.4) / 15
        size = (r.uniform(0.42, 0.62), r.uniform(0.42, 0.6), r.uniform(0.36, 0.6))
        x, y, z = at(s, R)
        boxes.append((size, (x, y, z + size[2] / 2 + 0.05), 0.6 + s * turns * TAU + r.uniform(-0.2, 0.2)))
    b, nb, k = from_boxes(boxes, 900)
    return np.concatenate([a, b]), np.concatenate([na * np.sign(na[:, 2:3]), nb]), np.concatenate([np.full(len(a), 0.08), 0.55 + 0.45 * (k % 3) / 2])


def voices():
    boxes = []
    for side in (-1, 1):
        for i in range(17):
            env = (1 - math.exp(-i / 3.0)) * (0.65 + 0.35 * math.sin(i * 0.6 + side))
            h = 0.35 + 3.6 * env * abs(0.55 * math.sin(i * 1.33 + side * 1.1) + 0.45 * math.sin(i * 2.71))
            x = side * (0.62 + i * 0.27)
            boxes.append(((0.15, 0.8, h), (x, 0.5 * math.sin(x * 0.7), h / 2), 0.33 * math.cos(x * 0.7)))
    p, n, k = from_boxes(boxes, 700)
    return p, n, np.where(k < 17, 0.8, 0.12)


FORMS = {"sign": sign_language, "seismic": earthquake, "leaf": leaf, "parcels": parcels, "voices": voices, "wave": wave}

if __name__ == "__main__":
    out = pathlib.Path(sys.argv[1])
    out.mkdir(parents=True, exist_ok=True)
    meta = {}
    for name in sys.argv[2:] or FORMS:
        make = FORMS[name]
        p, n, tone = make()
        p = np.stack([p[:, 0], p[:, 2], -p[:, 1]], axis=1)      # z up, looking down +y  ->  y up, looking down -z
        n = np.stack([n[:, 0], n[:, 2], -n[:, 1]], axis=1)
        c = (p.min(0) + p.max(0)) / 2
        p = p - c
        reach = float(np.abs(p).max())
        meta[name] = {"spacing": {}}
        for count in COUNTS:
            idx, gap = spread(p, count)
            np.random.default_rng(9).shuffle(idx)
            row = np.zeros(count, dtype=[("p", "<i2", 3), ("n", "i1", 3), ("t", "u1")])
            row["p"] = np.round(p[idx] / reach * 32767)
            row["n"] = np.round(n[idx] * 127)
            row["t"] = np.round(np.clip(tone[idx], 0, 1) * 255)
            (out / f"{name}-{count}.bin").write_bytes(row.tobytes())
            meta[name]["spacing"][str(count)] = round(gap / reach, 5)
        print(name, len(p), meta[name], flush=True)
    print(json.dumps(meta))
