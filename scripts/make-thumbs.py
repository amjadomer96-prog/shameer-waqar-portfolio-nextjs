"""Small poster copies for the lab's image trail: public/work/<slug>/thumb.webp.

Usage: python scripts/make-thumbs.py '<json [[slug, poster src], ...]>'
(a JSON file of [slug, posterOf(p)] pairs from lib/projects.js)
Each is 440px wide; tall phone screens are cut to a square from the top.
"""
import json, sys
from pathlib import Path
from PIL import Image

pub = Path(__file__).resolve().parent.parent / "public"
for slug, src in json.loads(Path(sys.argv[1]).read_text()):
    im = Image.open(pub / src.lstrip("/")).convert("RGB")
    w = 440
    im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    if im.height > w:
        im = im.crop((0, 0, w, w))
    out = pub / "work" / slug / "thumb.webp"
    out.parent.mkdir(parents=True, exist_ok=True)
    im.save(out, "WEBP", quality=72, method=6)
    print(slug, im.size, round(out.stat().st_size / 1024, 1), "KB")
