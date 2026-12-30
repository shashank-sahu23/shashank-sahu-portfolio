# Shashank Sahu — portfolio handover

This is a private, static Astro site with two pages: the portfolio at `/` and the Bengaluru Tech Summit 2026 gallery at `/bengaluru-tech-summit-2026/`. It has no tracking scripts, contact database or external font requests. The profile, phone number and original résumé are in the deliverables. Share the files only with intended recipients.

## Open and edit

- Open `portable/Shashank-Sahu-Portfolio.html` in a browser for a self-contained copy. The summit gallery is `portable/Bengaluru-Tech-Summit-2026.html`; keep both files in the same folder so the links between them work. External websites and email or calling apps require the corresponding connections or device handlers.
- Serve `dist/` as the web root to preview the built site. A local preview can be started with `python3 -m http.server 3000 --bind 127.0.0.1 --directory dist`. Visit `http://127.0.0.1:3000/`. The gallery page is a real route and works when opened directly or refreshed.
- To edit, use Node.js 24 (the lockfile accepts 22.23.4 or later; the checks for this update ran on 22.24.0) and run `npm ci`, then `npm run dev` from this folder. Follow the local address Astro prints. Run `npm run build` and `npm run portable` after edits to refresh both deliverables.
- Change profile copy, contact details, clients, career entries, skills, tools, the award and both photo galleries in `src/profile.ts`. Page structure is in `src/pages/index.astro` and `src/pages/bengaluru-tech-summit-2026.astro`, the shared page shell in `src/layouts/Base.astro`, navigation, image and viewer components in `src/components/`, and typography, spacing and responsive breakpoints in `src/styles/site.css`.
- To run checks, serve the build at port 3000 (`npm run preview`) and run `npm test` in another terminal. The test uses system Chromium at `/usr/bin/chromium` if available. Otherwise use `npx playwright install chromium` or set `CHROME_PATH`. Set `TEST_URL` to use another local address. The checks cover links, the résumé download, layouts from 320 to 2560 px, the employer links, the photo viewer (mouse, keyboard and touch), the gallery route and an automated accessibility audit of both pages.

## Adding content later

| To add | Where | How |
| --- | --- | --- |
| A summit photo | `summitGallery` in `src/profile.ts` | Export a 640 px wide WebP and a full-size WebP (up to about 1280 px) to `public/images/summit-2026/`. Add an entry with its alt text, a short title, one or two factual points and the credit. It appears in the grid and the viewer automatically. |
| An award photo | `recognition.photos` in `src/profile.ts` | Export the same two sizes to `public/images/award/` and add an entry. With two or more photos the viewer shows previous and next buttons and a count. |
| A skill | `skills` in `src/profile.ts` | Add plain text to a group’s `items`, or `{ label, icon }` with `database`, `sheet` or `workflow` for a highlighted item. Add only skills you have confirmed. |
| A tool | `tools` in `src/profile.ts` | Add `{ name, note, logo }` with an SVG in `public/tools/`, or `icon: 'sheet' \| 'contact'` for a neutral symbol. Use logos from official or licensed sources and record the source in `public/licenses/brand-marks.txt`. |

## Optional changes before launch

| Item | Current behaviour | How to update |
| --- | --- | --- |
| Meetings | Request a Meeting opens an addressed email | Set `profile.bookingUrl` to a public HTTPS calendar link. The button changes to Book a Meeting. |
| WhatsApp | Both contact sections use prefilled WhatsApp chats with matching email options. The hero retains direct calling. | Edit `profile.whatsapp` and the messages in `src/profile.ts`. Clear the number to use email and telephone links only. |
| Summit section photos | Two credited photographs of the event from the organiser on the home page; Shashank’s own photos on the gallery page | Organiser photos stay in `event.photos` with the credit in `Stories.astro`; personal photos are in `summitGallery`. |
| Portrait | AI-assisted restyling of the supplied image with a navy blazer and skyline. The script name is decorative lettering. | Replace the two WebP sizes in `public/images/` with a similarly framed 3:2 image. Adjust `.portrait` for a different crop. |
| Résumé | Original two-page PDF | Replace `public/shashank-sahu-resume.pdf` or set `profile.resume` to an empty string to hide the links. |

The temporary Cloud preview may stop when the workspace sleeps. No public deployment has been made. Both pages have a noindex directive. Before a future authorised launch, review the public contact details and third-party imagery, set the final site URL and absolute sharing image URLs, and change the robots setting in `src/layouts/Base.astro` if indexing is wanted. `astro.config.mjs` still reads `CODEX_PREVIEW_HOST` to allow a named development host; it is unset by default and not needed for local previews.

## Design and source notes

The opening uses an original monogram, Newsreader display type, DM Sans body copy and WindSong lettering. [Olha Lazarieva on Awwwards](https://www.awwwards.com/sites/olha-lazarieva) informed the scale of the name alongside the portrait. [Dian Brown on CSS Design Awards](https://www.cssdesignawards.com/sites/dian-brown/51290/) informed the uncluttered navigation and type hierarchy. Font and icon licences are in `public/licenses/`.

### December 2026 update: rationale and references

The update keeps the light theme of pearl white, warm ivory, powder blue and slate, adds soft sage and restrained champagne as accents, and treats every new element as part of one system: numbered labels, hairline rules, rounded pearl cards and the same Newsreader/DM Sans pairing.

- [Elsa Hanneke — Creative Direction](https://elsa.works/) by Querida. Recognition checked on the official record: [CSS Design Awards Website of the Day, 29 December 2025](https://www.cssdesignawards.com/sites/elsa-hanneke/48653/) (judges’ score 8.14). Lesson: numbered entries with factual metadata beside documentary images. Used for the gallery’s numbered photos with titles and points that are always visible, not hidden behind hover.
- [Lusion](https://lusion.co/), whose third portfolio was [Awwwards Site of the Year 2023](https://awwwards.com/annual-awards-2023/site-of-the-year) and [Developer Site of the Year 2023](https://www.awwwards.com/annual-awards-2023/developer-site-of-the-year). Lesson: 3D works best as storytelling with a restrained palette and a clean interface. In a headless check the homepage showed only its loading counter for several seconds, a reminder not to make content wait on 3D. The Expertise art is therefore pre-rendered: real 3D studio renders delivered as 8–18 KB WebP files, with no 3D library shipped to visitors.
- [Communication Arts Webpick on elsa.works](https://www.commarts.com/webpicks/elsa-hanneke). Lesson: limit navigation to essential sections and keep filtering inside the project view. Used for a gallery page with a single clear return path and an in-place viewer.

### What changed

- **Work experience.** Ancilar Technologies and BestPeers Infosystem marks sit beside each employer name. Mark and name form one link to the official website (`https://www.ancilar.com/`, `https://bestpeers.com/`), opening in a new tab with a visible arrow and “opens in a new tab” for screen readers. Both marks were supplied by Shashank in the Drive folder; the Ancilar mark was traced to SVG without changing its shape or colour (#0C8381).
- **Expertise.** Three original renders from one studio (shared plinth, camera, light and porcelain material), each with a single frosted accent: powder blue for team leadership (an aligned chevron behind a guiding module), sage for client relationships (two equal pillars joined by a bridge) and champagne for staff augmentation (a module settling into an open place in a team grid). No charts or numbers. The source scene is in `design/expertise/`.
- **Skills and tools.** Four capability groups (Business Development & Client Relationships, Leadership & Staffing Operations, Data & Reporting, AI & Automation), kept separate from a curated toolkit. SQL, Advanced Excel, AI agent building, Claude and Codex were confirmed by Shashank. ChatGPT, Perplexity and Gemini come from his earlier brief; LinkedIn, Sales Navigator, Upwork, Slack, CRM systems and spreadsheets come from the earlier site and the résumé. Logo sources are listed in `public/licenses/brand-marks.txt`. Microsoft restricts use of its product icons, so Excel uses a neutral spreadsheet symbol with its name.
- **Recognition.** The award is now a feature with a framed photograph, a champagne laurel drawn for the site and a light photo viewer. The trophy is engraved “The Rising Star” with Shashank’s name and the Ancilar mark. It shows no year, so “2026” and “recognised for professional performance” come from the résumé.
- **Bengaluru Tech Summit 2026 gallery.** A new page, opened from “Explore Summit Highlights” in the existing summit section, which is otherwise unchanged. It has an opening photograph, six numbered photographs from Shashank’s collection with factual captions, four professional takeaways, return links to the summit section and the existing contact destinations. The 17–19 November dates and BIEC venue are as printed on the summit signage in his photograph.

### Photographs

All seven Drive photographs were inspected before use: one award photograph and six from the summit. Each received the same restrained edit: a partial white-balance correction, a gentle levels stretch, light clarity and slightly reduced saturation, plus noise reduction on the dim award photo. Faces, skin tone, signage, badges and the trophy text are unchanged. Crops: the billboard photo loses a strip of pavement, the robot-exhibit photo is cropped towards the exhibit, and the award photo is trimmed slightly. The selfie at the exhibitor stand had been saved mirrored (its “HARROW” sign and lanyard text read backwards), so it was flipped to restore true orientation. Exports are WebP with no EXIF or location data. The originals remain in Drive and are not part of the repository. Captions describe what each photo shows. They do not name the people photographed or say what was discussed.

Official wordmarks for the client strip were taken from [Birlasoft](https://www.birlasoft.com/), [Persistent](https://www.persistent.com/), [Xebia](https://xebia.com/), [Turing’s help centre](https://help.turing.com/) and [Collabera](https://www.collabera.com/). The summit story on the home page draws on the supplied account and Ancilar’s invitation, visible in [public LinkedIn activity](https://in.linkedin.com/in/shivendra-thakur-b30853167). The [opening photograph](https://www.bengalurutechsummit.com/assets/images/bts-2026-inauguration-group.jpg) and [lamp lighting photograph](https://www.bengalurutechsummit.com/assets/images/bts-2026-lamp-lighting.jpg) there come from the [Bengaluru Tech Summit website](https://www.bengalurutechsummit.com/). Their captions identify the occasion without attributing any appearance on stage to Shashank.
