# Shashank Sahu: portfolio

A light, fast portfolio with a small backend. `/` holds the portfolio and `/bengaluru-tech-summit-2026/` the summit gallery. Pages are static (Astro, no framework in the browser). Netlify Functions handle the enquiry forms, the assistant and the alerts.

- [docs/setup.md](docs/setup.md): accounts, environment variables, WhatsApp template, first tests
- [docs/design-notes.md](docs/design-notes.md): the idea, references and sources
- [.env.example](.env.example): every setting, with placeholders

## Work on it

Use Node.js 24 (22.23.4 or later also works).

| Command | What it does |
| --- | --- |
| `npm ci` | Installs the packages |
| `npm run dev` | Edits with live reload. Pages only, without the backend. |
| `npm run build` | Builds into `dist/` |
| `npm run preview:full` | Serves `dist/` at port 3000 with the real backend code and storage in memory. Add `-- --demo` for pretend assistant answers. No account is contacted. |
| `npm test` | Runs the backend tests, then the browser checks on `dist/`. Build first. Set `CHROME_PATH` if Chromium is somewhere unusual. |
| `npm run check` | Checks the types of the backend |
| `npm run portable` | Writes self-contained copies into `portable/`. Keep both files together. Forms and the live assistant need the hosted site. |

## Where things are

| Part | Files |
| --- | --- |
| All facts and copy | `src/profile.ts` |
| Page order | `src/pages/index.astro` |
| Clients: services, process, five pillars, market clocks, deep dive, form | `src/components/Clients.astro`, `Markets.astro`, `src/globe.ts` |
| Career: about, strengths, experience, award, education, form | `src/components/Career.astro` |
| Stories, skills, contact | `Stories.astro`, `Skills.astro`, `ContactLinks.astro` |
| Form questions and their rules, shared by browser and server | `src/enquiry.ts` |
| Assistant: panel, voice, approved facts, saved answers | `src/scripts/assistant.ts`, `src/scripts/voice.ts`, `src/knowledge.ts` |
| Backend | `server/`, with thin wrappers in `netlify/functions/` |
| Colours, type, spacing | `src/styles/site.css`, `forms.css`, `gallery.css` |

Links to `#home`, `#about`, `#enterprise`, `#expertise`, `#experience`, `#stories` and `#contact` still work. `#clients`, `#career`, `#skills`, `#deep-dive`, `#client-enquiry` and `#career-enquiry` are new.

## Adding content later

The assistant picks up changes to `src/profile.ts` by itself. Its saved answers are in `src/knowledge.ts`.

| To add | Where in `src/profile.ts` | How |
| --- | --- | --- |
| Client feedback | `feedback` | Add `{ quote, name, title }`. Use the client’s own words and publish only with their permission. “What clients say” appears once there is an entry. |
| An engagement highlight | `highlights` | Title, employer and dates, the need, your part, what it led to. Add figures only if you can support them. |
| A service | `services` | Name and one line, under `build` or `staff` |
| A market | `markets` | Name, a city with its time zone and coordinates. A flag only for a single country. |
| A booking link | `profile.bookingUrl` | A public https link. Request a Meeting then becomes Book a Meeting. |
| A skill or tool | `skills`, `tools` | Add only what you use. Record a logo’s source in `public/licenses/brand-marks.txt`. |
| A summit photo | `summitGallery` | Export 400 px, 640 px and full-size WebPs to `public/images/summit-2026/`, following the names used by `summit()`. |
| An award photo | `recognition.photos` | Export a 640 px preview and a full-size WebP to `public/images/award/`. |
| A new résumé | `profile.resume` | Replace `public/shashank-sahu-resume.pdf` |

Clear `profile.whatsapp` to use email and phone links only.

## Before a public launch

- Both pages ask search engines to stay away (`noindex` in `src/layouts/Base.astro`). Change it there when the site should be found.
- Check the contact details, the client names and the summit photos you want to keep public.
- Work through [docs/setup.md](docs/setup.md) and run its tests.

## Photographs and marks

All seven originals were checked against the existing web exports. The two additional files were company logos. The Drive originals stay outside the public build. The edited exports retain faces and lettering. The stand selfie is unmirrored to make the signage readable. The robot preview is cropped, and the viewer opens a full-height export. The gallery credits Shashank’s collection and avoids identifying other people or attributing deals to meetings.

| Drive file | Subject | Web asset stem |
| --- | --- | --- |
| image.jpg | Selfie at an exhibition stand | bts-exhibitor-booth |
| image (1).jpg | Award trophy | rising-star-trophy |
| image (2).jpg | Enterprise AI display | bts-enterprise-ai-stand |
| image (3).jpg | Delegates in the exhibition hall | bts-exhibition-floor |
| image (4).jpg | Outdoor eye installation | bts-ai-beyond |
| image (5).jpg | Gaming exhibit | bts-immersive-exhibit |
| image (6).jpg | Summit billboard | bts-billboard |

Official wordmarks for the client strip were taken from [Birlasoft](https://www.birlasoft.com/), [Persistent](https://www.persistent.com/), [Xebia](https://xebia.com/), [Turing’s help centre](https://help.turing.com/) and [Collabera](https://www.collabera.com/). The summit story on the home page draws on the supplied account and Ancilar’s invitation, visible in [public LinkedIn activity](https://in.linkedin.com/in/shivendra-thakur-b30853167). The [opening photograph](https://www.bengalurutechsummit.com/assets/images/bts-2026-inauguration-group.jpg) and [lamp lighting photograph](https://www.bengalurutechsummit.com/assets/images/bts-2026-lamp-lighting.jpg) there come from the [Bengaluru Tech Summit website](https://www.bengalurutechsummit.com/). Their captions identify the occasion without attributing any appearance on stage to Shashank.
