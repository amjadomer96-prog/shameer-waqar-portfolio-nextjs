"""Cuts the letters the films need out of the site's own typeface, as outlines
film.js can turn into solid 3D type. Run again after adding a project:
    pip install fonttools brotli skia-pathops && python scripts/teaser/glyphs.py"""
import json
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import OverlapMode, instantiateVariableFont
from fontTools.pens.svgPathPen import SVGPathPen

font = instantiateVariableFont(TTFont("app/fonts/switzer-variable.woff2"), {"wght": 640}, overlap=OverlapMode.REMOVE)
cmap, glyphs = font.getBestCmap(), font.getGlyphSet()
out = {}
for ch in [*map(chr, range(32, 127)), "ü"]:
    if ord(ch) not in cmap:
        continue
    pen = SVGPathPen(glyphs)
    glyphs[cmap[ord(ch)]].draw(pen)
    out[ch] = [glyphs[cmap[ord(ch)]].width, pen.getCommands()]
json.dump({"em": font["head"].unitsPerEm, "cap": font["OS/2"].sCapHeight, "glyphs": out}, open("scripts/teaser/glyphs.json", "w"))
print(len(out), "glyphs", font["head"].unitsPerEm, font["OS/2"].sCapHeight)
