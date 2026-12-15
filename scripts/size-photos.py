"""Make the site's photos load fast: every photo in public/images/ gets small AVIF copies in public/images/sized/,
640 px (phones), 1200 px (desktop) and 1800 px (large tiles) wide. The page loads those, never the originals.

Run:  python scripts/size-photos.py   (needs Pillow 11.3+, which reads and writes AVIF)
Run it again after adding or replacing a photo in public/images/.
"""
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SRC, OUT = ROOT / 'public/images', ROOT / 'public/images/sized'
WIDTHS = (640, 1200, 1800)  # must match WIDTHS in src/lib/photos.js (1800: the venue's big tile on wide screens)

OUT.mkdir(parents=True, exist_ok=True)
for f in sorted(SRC.iterdir()):
    if not f.is_file() or f.suffix.lower() not in {'.avif', '.jpg', '.jpeg', '.png', '.webp'}:
        continue
    im = Image.open(f).convert('RGB')
    for w in WIDTHS:
        # Never upscale: a photo narrower than w is saved at its own width under the same name.
        small = im if im.width <= w else im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
        small.save(OUT / f'{f.stem}-{w}.avif', quality=60, speed=4)
    kb = lambda w: (OUT / f'{f.stem}-{w}.avif').stat().st_size // 1024
    print(f'{f.name:34} {im.width:>5}x{im.height:<5} -> 640: {kb(640):>3} KB   1200: {kb(1200):>3} KB')
