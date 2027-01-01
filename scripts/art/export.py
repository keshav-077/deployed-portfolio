"""Turn finished renders into the files the site serves.

  python export.py RENDERS ../../public/art/projects

RENDERS holds full/<id>.png and loop/<id>.<frame>.png, as render-all.sh writes them.
"""
import pathlib
import re
import sys

from PIL import Image, ImageChops, ImageFilter

src, out = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2])
out.mkdir(parents=True, exist_ok=True)

for png in sorted((src / "full").glob("*.png")):
    big = out / f"{png.stem}.webp"
    if big.exists() and big.stat().st_mtime > png.stat().st_mtime:
        continue
    image = Image.open(png).convert("RGB").resize((1280, 800), Image.LANCZOS)
    image.save(big, quality=91, method=6)
    image.resize((640, 400), Image.LANCZOS).save(out / f"{png.stem}-640.webp", quality=86, method=6)
    print(big.name, big.stat().st_size // 1024, "KB")

frames: dict[str, list[pathlib.Path]] = {}
for png in sorted((src / "loop").glob("*.png")):
    frames.setdefault(re.sub(r"\.\d+$", "", png.stem), []).append(png)


def sharpen(still: Image.Image, first: Image.Image, frame: Image.Image) -> Image.Image:
    """Keep the full-size still wherever nothing moves, and blend the small frame in where it does."""
    moved = ImageChops.difference(first, frame).convert("L").point(lambda v: 255 if v > 9 else 0)
    mask = moved.filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.GaussianBlur(3)).resize(still.size, Image.BICUBIC)
    return Image.composite(frame.resize(still.size, Image.LANCZOS), still, mask)


for name, files in frames.items():
    if len(files) < 20:
        continue
    loop = [Image.open(f).convert("RGB") for f in files]
    if loop[0].width < 1280:
        still = Image.open(src / "full" / f"{name}.png").convert("RGB")
        loop = [sharpen(still, loop[0], frame) for frame in loop]
    target = out / f"{name}-loop.webp"
    small = [frame.resize((960, 600), Image.LANCZOS) for frame in loop] if name != "ledgeriq" else loop
    small[0].save(target, save_all=True, append_images=small[1:], duration=95, loop=0, quality=74, method=6)
    print(target.name, len(small), "frames", target.stat().st_size // 1024, "KB")
