# Expertise illustrations

The three Expertise images were rendered for this portfolio from `scene.html`, a three.js studio scene with one shared
plinth, backdrop, camera and lighting. Each concept adds a single frosted-glass accent:

| Concept | File | Accent | Idea |
| --- | --- | --- | --- |
| `leadership` | `expertise-team-leadership` | Powder blue | Porcelain modules aligned in a chevron behind a guiding module |
| `clients` | `expertise-client-relationships` | Sage | Two equal pillars joined by a bridge, anchored by champagne rings |
| `staffing` | `expertise-staff-augmentation` | Champagne | A team grid with one open place and a distinct module settling into it |

The images contain no text, figures or claims; headings and captions are HTML on the page.

## Re-render

three.js is not a site dependency. From the project folder:

```sh
npm i --no-save three@0.188.0
python3 -m http.server 8123 --bind 127.0.0.1   # in another terminal, from the project folder
node design/expertise/render.mjs 2             # renders at 2x into design/expertise/
```

Then resize each PNG to 1200 and 720 px wide WebP files in `public/images/expertise/` (the published files use quality 86).
