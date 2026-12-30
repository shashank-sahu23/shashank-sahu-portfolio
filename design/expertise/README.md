# Expertise illustrations

The current site uses a custom triptych of AI-assisted studio illustrations, exported separately at 400 and 720 px square in `public/images/expertise/`. Use the same filenames and keep the subject inside the centre 75% vertically for the responsive crop. The headings and captions live in `src/profile.ts`.

## Earlier scene

The original scene below is retained for reference. Its renders are outside the current website build.

The three previous Expertise images were rendered for this portfolio from `scene.html`, a three.js studio scene with one shared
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

Review the PNGs in this directory before deciding whether to replace the current illustrations.
