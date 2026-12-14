# Decoration images

Made by `scripts/optimize-images.py` from the PNGs in `images-raw/`. Do not edit these by hand.

Each image is here twice: `.avif` (served first, smallest) and `.webp` (fallback for older browsers).
Sizes go into `src/data/decor-sizes.json`, so the page does not jump while images load.

To add or replace an image: put the PNG in `images-raw/`, add or change its line in `FILES` in the script, then run

    python3 scripts/optimize-images.py
