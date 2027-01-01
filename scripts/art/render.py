"""Render project artwork.

  python render.py all --out DIR                full size stills
  python render.py srgan wgan --size preview    quick look
  python render.py paperloom --loop 20          frames for an animated loop
  python render.py ledgeriq --loop 20 --size loop-large   the same, for the widest plate
"""
import argparse
import pathlib
import sys
import time
import traceback

HERE = pathlib.Path(__file__).parent
sys.path.insert(0, str(HERE))

import scenes_a
import scenes_b
from kit import shoot

SCENES = {}
for module in (scenes_a, scenes_b):
    for name, fn in vars(module).items():
        if callable(fn) and getattr(fn, "__module__", "") == module.__name__ and not name.startswith("_"):
            SCENES[name.replace("_", "-")] = fn

SIZES = {"preview": (480, 300, 16), "loop": (640, 400, 24), "loop-large": (1280, 800, 22), "full": (1280, 800, 56)}

if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("ids", nargs="+")
    p.add_argument("--out", required=True, type=pathlib.Path)
    p.add_argument("--size", choices=SIZES, default="full")
    p.add_argument("--loop", type=int, default=0)
    a = p.parse_args()
    a.out.mkdir(parents=True, exist_ok=True)
    ids = list(dict.fromkeys(x for i in a.ids for x in (SCENES if i == "all" else [i])))
    w, h, samples = SIZES["loop" if a.loop and a.size == "full" else a.size]
    for i in ids:
        for k in range(a.loop or 1):
            path = a.out / (f"{i}.{k:03d}.png" if a.loop else f"{i}.png")
            if path.exists():
                continue
            start = time.time()
            try:
                SCENES[i](k / a.loop if a.loop else 0.0)
                shoot(path, w, h, samples)
                print(f"DONE {path.name} {time.time() - start:.0f}s", flush=True)
            except Exception:
                print(f"FAIL {i}", flush=True)
                traceback.print_exc()
