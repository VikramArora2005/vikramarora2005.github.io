# Vikram Arora — portfolio site

React + TypeScript + Vite, GSAP ScrollTrigger + Lenis for scroll, Tailwind for utilities.
All words and project data live in `src/content.ts`.

## Run it

```bash
npm install
npm run dev      # local preview at http://localhost:5173
npm run build    # static site in dist/ — upload that folder to any static host
```

`dist/` is fully static with relative paths, so it works on Netlify (drag the folder in), Vercel, GitHub Pages or any web server.

## Where things are

| What | Where |
| --- | --- |
| Titles, blurbs, roles, credits, tools, links | `src/content.ts` |
| Email address (empty = hidden) | `links.email` in `src/content.ts` |
| Waveforms and cut points per film | `src/data/media.json` (measured from each film's audio and picture) |
| Web copies of the films | `public/media/full/` (H.264, 720p, AAC 160k, faststart) |
| Hover / hero loops | `public/media/loop/` (muted, short) |
| Posters, stills, cut-map shots | `public/media/poster/`, `strip/`, `cutmap/` |
| Sections | `src/sections/` |
| Viewer, cursor, slate, top bar, timeline | `src/components/` |
| Styles | `src/index.css` (design notes at the top) |

## Adding a film

1. Export or encode a web copy into `public/media/full/<slug>.mp4` and a poster into `public/media/poster/<slug>.webp`.
2. Add an entry to `personal` or `clientWork` in `src/content.ts`.
3. Add its waveform/cuts to `src/data/media.json` (the viewer needs `duration`, `cuts` and `peaks`).

Example encode (same settings used here):

```bash
ffmpeg -i "source.mov" -vf "scale=720:1280,fps=30,format=yuv420p" -c:v libx264 -preset veryfast -crf 24 \
  -maxrate 2200k -bufsize 4400k -c:a aac -b:a 160k -movflags +faststart public/media/full/<slug>.mp4
```

## Behaviour notes

- Nothing is audible until the visitor turns sound on (or opens a film in the viewer).
- `prefers-reduced-motion` turns off the slate, pinning, scrubbed animation and autoplay; everything stays reachable.
- The custom cursor only appears on mouse/trackpad devices.
- Films can be linked directly: `#film-the-idea`, `#film-create-a-feeling`, `#film-the-loop`, etc.
