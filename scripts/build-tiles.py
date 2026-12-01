# Builds the corridor's tiles: stills from each project's walkthrough (or its app
# screens), packed into WebP atlases, plus lib/corridor/manifest.json.
# Run from the repo root:  python -I scripts/build-tiles.py
# Needs Pillow and imageio-ffmpeg.

import json, os, subprocess, tempfile
import imageio_ffmpeg
from PIL import Image, ImageFilter, ImageStat

ROOT = os.getcwd()
PUBLIC = os.path.join(ROOT, 'public')
OUT = os.path.join(PUBLIC, 'corridor')
TILE_W, TILE_H = 512, 320
COLS, ROWS, GUTTER = 7, 12, 4  # 7 x 516 px fits in 4096
ATLAS = 4096
STILLS = 7
BG = (17, 19, 23)
FF = imageio_ffmpeg.get_ffmpeg_exe()

projects = json.loads(subprocess.run(
    ['node', '-e', "import('./lib/projects.js').then(m=>console.log(JSON.stringify(m.PROJECTS.map(p=>({slug:p.slug,video:p.video||null,screens:(p.screens||p.deck||[]).map(s=>s.src)})))))"],
    capture_output=True, text=True, check=True).stdout.strip().splitlines()[-1])

def cover(im):
    # fill the tile, cropping the overflow from the centre (site stills are 16:10 already)
    r = max(TILE_W / im.width, TILE_H / im.height)
    im = im.resize((round(im.width * r), round(im.height * r)), Image.LANCZOS)
    x, y = (im.width - TILE_W) // 2, (im.height - TILE_H) // 2
    return im.crop((x, y, x + TILE_W, y + TILE_H))

def contain(im):
    # phone screens: whole screen on a dark tile, a little inset
    r = min(TILE_W / im.width, (TILE_H - 24) / im.height)
    im = im.resize((round(im.width * r), round(im.height * r)), Image.LANCZOS)
    tile = Image.new('RGB', (TILE_W, TILE_H), BG)
    tile.paste(im, ((TILE_W - im.width) // 2, (TILE_H - im.height) // 2))
    return tile

def duration(path):
    out = subprocess.run([FF, '-hide_banner', '-i', path], capture_output=True, text=True).stderr
    h, m, s = out.split('Duration: ')[1].split(',')[0].split(':')
    return int(h) * 3600 + int(m) * 60 + float(s)

def stills(video):
    path = os.path.join(PUBLIC, video.lstrip('/'))
    d = duration(path)
    # sample more frames than needed, drop the emptiest (blank transitions, dark
    # pauses), keep the rest in time order
    cands = []
    samples = STILLS + 5
    with tempfile.TemporaryDirectory() as tmp:
        for i in range(samples):
            t = 1 + (d - 2) * i / (samples - 1)
            f = os.path.join(tmp, f'{i}.png')
            subprocess.run([FF, '-y', '-loglevel', 'error', '-ss', f'{t:.2f}', '-i', path, '-frames:v', '1', f], check=True)
            im = cover(Image.open(f).convert('RGB'))
            detail = sum(ImageStat.Stat(im.convert('L').filter(ImageFilter.FIND_EDGES)).mean)
            cands.append((i, detail, im))
    # most detailed first, but skip a frame that looks like one already kept
    thumb = lambda im: list(im.convert('L').resize((64, 40)).getdata())
    diff = lambda a, b: sum(abs(x - y) for x, y in zip(a, b)) / len(a)
    keep, seen = [], []
    for c in sorted(cands, key=lambda c: -c[1]):
        t = thumb(c[2])
        if all(diff(t, s) > 14 for s in seen):
            keep.append(c); seen.append(t)
        if len(keep) == STILLS:
            break
    for c in sorted(cands, key=lambda c: -c[1]):  # top up if too few distinct frames
        if len(keep) == STILLS:
            break
        if c not in keep:
            keep.append(c)
    return [c[2] for c in sorted(keep, key=lambda c: c[0])]

tiles = []
for p in projects:
    if p['screens'] and not p['video']:
        imgs = [contain(Image.open(os.path.join(PUBLIC, s.lstrip('/'))).convert('RGB')) for s in p['screens'][:9]]
    else:
        imgs = stills(p['video'])
    for n, im in enumerate(imgs):
        tiles.append({'slug': p['slug'], 'n': n, 'img': im})
    print(p['slug'], len(imgs))

os.makedirs(OUT, exist_ok=True)
per = COLS * ROWS
atlases, manifest_tiles = [], []
cell_w, cell_h = TILE_W + GUTTER, TILE_H + GUTTER
for a in range(0, len(tiles), per):
    chunk = tiles[a:a + per]
    rows = (len(chunk) + COLS - 1) // COLS
    h = 1 << (rows * cell_h - 1).bit_length()  # power-of-two height, trimmed to what is used
    sheet = Image.new('RGB', (ATLAS, h), BG)
    idx = len(atlases)
    for k, t in enumerate(chunk):
        x, y = (k % COLS) * cell_w, (k // COLS) * cell_h
        sheet.paste(t['img'], (x, y))
        manifest_tiles.append({'slug': t['slug'], 'n': t['n'], 'atlas': idx,
                               'u': x / ATLAS, 'v': y / h, 'uw': TILE_W / ATLAS, 'vh': TILE_H / h})
    name = f'atlas-{idx}.webp'
    sheet.save(os.path.join(OUT, name), 'WEBP', quality=78, method=6)
    sheet.resize((ATLAS // 2, h // 2), Image.LANCZOS).save(os.path.join(OUT, f'atlas-m-{idx}.webp'), 'WEBP', quality=72, method=6)
    atlases.append({'src': f'/corridor/{name}', 'srcMobile': f'/corridor/atlas-m-{idx}.webp', 'w': ATLAS, 'h': h})

os.makedirs(os.path.join(ROOT, 'lib', 'corridor'), exist_ok=True)
with open(os.path.join(ROOT, 'lib', 'corridor', 'manifest.json'), 'w', encoding='utf-8') as f:
    json.dump({'tile': {'w': TILE_W, 'h': TILE_H}, 'atlases': atlases, 'tiles': manifest_tiles}, f, indent=1)
    f.write('\n')
for a in atlases:
    print(a['src'], os.path.getsize(PUBLIC + a['src']) // 1024, 'KB', os.path.getsize(PUBLIC + a['srcMobile']) // 1024, 'KB')
