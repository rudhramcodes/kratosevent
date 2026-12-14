"""Turn the cut-outs in images-raw/ into small AVIF + WebP files in public/decor/.

Run:  python3 scripts/optimize-images.py   (needs Pillow, avifenc and cwebp: brew install libavif webp)
Add a new image: drop the PNG in images-raw/ and add a line to FILES below.
"""
import json, subprocess, tempfile
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
RAW, OUT = ROOT / 'images-raw', ROOT / 'public/decor'

# site name -> (raw file, max width in px; ~2x the biggest size it is shown at)
FILES = {
    'santa-sleigh': ("Santa’s Festive Flying Sleigh.png", 1400),
    'snow-drift':   ('Sparkling Snowbank Border (1).png', 2000),
    'sky':          ('Dreamy Starry Night with Golden Bokeh.png', 1672),
    'bokeh':        ('Warm Festive Bokeh Lights.png', 1600),
    'garland':      ('Festive Evergreen Christmas Garland (1).png', 1600),
    'pine-corner':  ('Frosted Christmas Branch with Ornaments.png', 1000),
    'tree':         ('Glowing Red and Gold Christmas Tree.png', 720),
    'snowman':      ('Cheerful Snowman with Holly Hat.png', 720),
    'santa':        ('Festive Santa with Gift Sack.png', 720),
    'reindeer':     ('Cheerful Rudolph with Golden Bells.png', 720),
    'elf':          ('Cheerful Christmas Elf Waving.png', 720),
    'santa-dj':     ('Santa DJ Holiday Party.png', 1000),
    'star':         ('Glowing Golden Star Ornament.png', 360),
    'bauble':       ('Reflective Red Christmas Ornament with Gold Cap.png', 300),
    'hat':          ('Photorealistic Santa Hat Cutout.png', 320),
    'bells':        ('Golden Christmas Bells with Velvet Bow.png', 280),
    'lantern':      ('Snowy Vintage Lantern with Candle Glow.png', 260),
    'mistletoe':    ('Elegant Red-Ribbon Mistletoe Bundle.png', 320),
    'stocking':     ('Festive Red Christmas Stocking with Gifts.png', 300),
    'gingerbread':  ('Gingerbread Man with Icing Decorations.png', 600),
    'boots':        ('Glossy Santa Boots with Snowy Fur Cuffs.png', 400),
    'magic-hat':    ('Magical Top Hat and Wand ACAI.png', 720),
    'tarot':        ('Mystical Celestial Tarot Card Fan.png', 500),
    'snowflakes':   ('Six Icy Crystal Snowflakes.png', 500),
    # Candy cane skipped: its "transparent" background is a baked-in grey checkerboard.
}

OUT.mkdir(parents=True, exist_ok=True)
sizes = {}
for name, (src, max_w) in FILES.items():
    im = Image.open(RAW / src).convert('RGBA')
    box = im.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox()  # trim empty edges
    im = im.crop(box)
    if im.width > max_w:
        im = im.resize((max_w, round(im.height * max_w / im.width)), Image.LANCZOS)
    with tempfile.NamedTemporaryFile(suffix='.png') as tmp:
        im.save(tmp.name)
        subprocess.run(['avifenc', '-q', '62', '--qalpha', '80', '-s', '4', '-j', 'all', tmp.name, OUT / f'{name}.avif'], check=True, capture_output=True)
        subprocess.run(['cwebp', '-q', '80', '-alpha_q', '90', '-m', '6', '-quiet', tmp.name, '-o', OUT / f'{name}.webp'], check=True)
    sizes[name] = [im.width, im.height]
    kb = lambda ext: (OUT / f'{name}.{ext}').stat().st_size // 1024
    print(f'{name:13} {im.width:>5}x{im.height:<5} avif {kb("avif"):>4} KB   webp {kb("webp"):>4} KB')

(ROOT / 'src/decor-sizes.json').write_text(json.dumps(sizes, indent=1) + '\n')
