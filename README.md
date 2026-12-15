# The Christmas Escape

The invite site for three family nights, 25 to 27 December 2026.
Built with React, Vite, Tailwind CSS v4, GSAP (ScrollTrigger) and Lenis.

```bash
npm install
npm run dev      # also on your network, so you can open it on a phone
npm run build
npm run lint
```

## Where things live

```
src/
  main.jsx, App.jsx   page entry; App sets up smooth scroll and the scroll reveals
  index.css           design tokens (@theme) and the few shared classes
  sections/           one file per section of the page, top to bottom
  components/         pieces used inside sections (countdown, hero word, loader, ...)
  hooks/              useGsap (scoped GSAP setup), useFit (fit a word to its width)
  lib/                scroll setup, scroll reveals, load signal, calendar and share
  data/               the event's words and facts (content.js) and image sizes
public/
  decor/              cut-out images, made by scripts/optimize-images.py
  fonts/              Nyght Serif (OFL)
images-raw/           source PNGs, not served
```

Event facts (dates, nights, activities, FAQ) are all in `src/data/content.js`.
The venue, times and entry price live in `EVENT` there; change them once and the site follows.

## Before going live

- `SHOW_LOADER` in `src/components/Loader.jsx` is `false` while developing; set it to `true`.
- The beard and moustache images need a licensed copy without a watermark.
