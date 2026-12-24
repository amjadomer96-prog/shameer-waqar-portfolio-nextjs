"""Close-up frames of Island for its film (render.mjs picks them up).

The app is a small panel at the top of a plain desktop, so the whole screen is
mostly empty. This crops the recording to the panel and lays it on a wallpaper.
  python scripts/teaser/island.py      (needs ffmpeg, or FFMPEG=path; Pillow, numpy)
"""
import os, pathlib, shutil, subprocess, tempfile
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

OUT = pathlib.Path("node_modules/.cache/films/island")
W, H, N = 1680, 1050, 168
X, WIDE, TALL, DOWN = 90, 780, 400, 150  # the panel's part of the recording, and how far down the screen it goes
k = W / WIDE

# wallpaper: long folds of tangerine light over dark pine
y, x = np.mgrid[0:H, 0:W].astype(float)
u, v = x / W, y / H
fold = np.sin((u * 1.1 + v * 1.5 + 0.22 * np.sin(u * 4.2 + 0.6)) * 5.2)
light = np.clip(fold, 0, 1)[..., None] ** 1.7
wall = np.array([14, 46, 40]) * (1 - light) + np.array([214, 112, 62]) * light
wall = Image.fromarray(np.clip(wall, 0, 255).astype("uint8")).filter(ImageFilter.GaussianBlur(3))

tmp = pathlib.Path(tempfile.mkdtemp())
subprocess.run([os.environ.get("FFMPEG", "ffmpeg"), "-loglevel", "error", "-ss", "7.6", "-i", "public/work/island/walkthrough.mp4",
                "-vf", f"setpts=PTS/1.75,fps=24,crop={WIDE}:{TALL}:{X}:0", "-frames:v", str(N), str(tmp / "%03d.png")], check=True)
OUT.mkdir(parents=True, exist_ok=True)
for n, f in enumerate(sorted(tmp.glob("*.png"))):
    im = Image.open(f).convert("RGB")
    # the panel is the black in it: draw its own rounded box, for a clean edge
    left, top, right, foot = Image.fromarray((np.asarray(im).max(-1) < 9).astype("uint8")).getbbox()
    size = (W, round(TALL * k))
    box = [left * k, top * k, right * k, foot * k]
    panel = Image.new("L", (size[0] * 2, size[1] * 2))
    ImageDraw.Draw(panel).rounded_rectangle([2 * b for b in box], radius=2 * k * min(22, (foot - top) / 2), fill=255)
    panel = panel.resize(size, Image.LANCZOS)
    big = im.resize(size, Image.LANCZOS).filter(ImageFilter.UnsharpMask(2, 90, 2))
    frame = wall.copy()
    shadow = Image.new("L", (W, H))
    shadow.paste(panel.point(lambda a: a // 2), (0, DOWN + 24))
    frame.paste((4, 14, 12), (0, 0), shadow.filter(ImageFilter.GaussianBlur(30)))
    frame.paste(big, (0, DOWN), panel)
    frame.save(OUT / f"r{n:03d}.jpg", quality=93)
shutil.rmtree(tmp)
print(len(list(OUT.glob("r*.jpg"))), "frames")
