# Shashank Sahu — portfolio handover

This is a private, static Astro site with four pages. It includes the portfolio at `/`, client services at `/clients/`, career information at `/career/` and the Bengaluru Tech Summit 2026 gallery at `/bengaluru-tech-summit-2026/`. It has no tracking scripts, contact database or external font requests. The profile, phone number and original résumé are in the deliverables. Share the files only with intended recipients.

## Open and edit

- Open `portable/Shashank-Sahu-Portfolio.html` in a browser for a self-contained copy. Keep Clients.html, Career.html and Bengaluru-Tech-Summit-2026.html in that folder so navigation works. External websites and email or calling apps require the corresponding connections or device handlers.
- Serve `dist/` as the web root to preview the built site. A local preview can be started with `python3 -m http.server 3000 --bind 127.0.0.1 --directory dist`. Visit `http://127.0.0.1:3000/`. The gallery page is a real route and works when opened directly or refreshed.
- To edit, use Node.js 24 (the lockfile accepts 22.23.4 or later and this update was checked on 24.22.3) and run `npm ci`, then `npm run dev` from this folder. Follow the local address Astro prints. Run `npm run build` and `npm run portable` after edits to refresh both deliverables.
- Change profile copy, contact details, clients, the enterprise section, career entries, skills, tools, the award and both photo galleries in `src/profile.ts`. Page structure is in `src/pages/`, the shared page shell in `src/layouts/Base.astro`, navigation, image and viewer components in `src/components/`, and typography, spacing and responsive breakpoints in `src/styles/site.css`.
- To run checks, serve the build at port 3000 (`npm run preview`) and run `npm test` in another terminal. The test uses system Chromium at `/usr/bin/chromium` if available. Otherwise use `npx playwright install chromium` or set `CHROME_PATH`. If the port is occupied, run `npm run preview -- --port 3017` and `TEST_URL=http://127.0.0.1:3017 npm test`. The checks cover links, the résumé download, layouts from 320 to 2560 px, the employer links, the photo viewer (mouse, keyboard and touch), the gallery route and automated accessibility audits. Run `node tests/audiences.mjs` with the same server and environment to check the two audience pages, estimator and enquiry drafts.

## Audience pages

Edit services, model comparisons and workflow steps in `src/engagements.ts`. Edit role interests in `src/pages/career.astro`. Experience, skills, stories and contact details share the homepage components. See [design notes and render instructions](design/audience/README.md).

`src/components/Planner.astro` calculates a planning total in the browser. All people use the same rate. Hourly estimates also require billable hours per person per month. A rate is optional for enquiries. The email and WhatsApp actions open drafts using the contacts in `src/profile.ts`. There is no server submission, storage, pricing feed or currency conversion. Without JavaScript the visitor can still compare options and use the direct contact links.

## Adding content later

| To add | Where | How |
| --- | --- | --- |
| A summit photo | `summitGallery` in `src/profile.ts` | Export 400 px, 640 px and full-size WebPs to `public/images/summit-2026/`. Follow the file naming used by the `summit()` helper. Add an entry with its alt text, a short title, one or two factual points and the credit. It appears in the grid and the viewer automatically. |
| An award photo | `recognition.photos` in `src/profile.ts` | Export a 640 px preview and a full-size WebP to `public/images/award/`. Add a photo entry with dimensions, alt text, title, points and credit. Optionally set `small` and `smallWidth` for a 350 px preview. With two or more photos the viewer shows previous and next buttons and a count. |
| Client feedback | `feedback` in `src/profile.ts` | Add `{ quote, name, title }`. Use the client’s own words and publish only with their permission. “What clients say” appears in the deep dive once there is an entry. |
| An engagement highlight | `acquisition.highlights` in `src/profile.ts` | Add a title, employer and dates, the need, your part and what it led to. Add figures only if you can support them. |
| A market | `acquisition.markets` in `src/profile.ts` | Add a name, a city with its time zone and coordinates, and a square SVG flag in `public/flags/`. |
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

The temporary Cloud preview may stop when the workspace sleeps. The branch can be reviewed without a production deployment. Both pages have a noindex directive. Before a future authorised launch, review the public contact details and third-party imagery, set the final site URL and absolute sharing image URLs, and change the robots setting in `src/layouts/Base.astro` if indexing is wanted. `astro.config.mjs` still reads `CODEX_PREVIEW_HOST` to allow a named development host; it is unset by default and not needed for local previews.

## Design and source notes

The opening uses an original monogram, Newsreader display type, DM Sans body copy and WindSong lettering. [Olha Lazarieva on Awwwards](https://www.awwwards.com/sites/olha-lazarieva) informed the scale of the name alongside the portrait. [Dian Brown on CSS Design Awards](https://www.cssdesignawards.com/sites/dian-brown/51290/) informed the uncluttered navigation and type hierarchy. Font and icon licences are in `public/licenses/`.

### Design rationale

The existing Newsreader headings, DM Sans labels and light surfaces carry through the gallery. The illustrations use blue, sage and champagne so each capability has a distinct silhouette and colour.

- [Elsa Hanneke](https://elsa.works/) pairs numbered entries with concise metadata. The gallery keeps its captions visible and opens each full photograph in place. [CSS Design Awards](https://www.cssdesignawards.com/sites/elsa-hanneke/48653/) lists this reference as Website of the Day on 29 December 2025.
- [Lusion](https://lusion.co/) uses dimensional objects to tell a story. Its live loader did not progress to the full experience during inspection. This site delivers the illustrations as static WebP files and keeps the headings and descriptions in HTML.
- [Awwwards portfolio gallery](https://www.awwwards.com/websites/portfolio/) shows how consistent framing makes different subjects easy to scan. The three images share a camera angle, material and crop.
- [Dian Brown on CSS Design Awards](https://www.cssdesignawards.com/sites/dian-brown/51290/) informed the contrast between large display headings and compact controls. The award uses the existing italic type beside the real photograph.

### Editing and sources

- The client strip uses one accessible list. Its duplicate maintains the animation loop and stays out of keyboard navigation. Hover or the pause button stops motion. Keyboard navigation and reduced motion present a static list.
- The employer links use the symbol from [Ancilar’s header](https://www.ancilar.com/) and [BestPeers’ site icon](https://bestpeers.com/wp-content/uploads/2025/07/bestpeers-fevicons.png). Source notes for employers and tools are in `public/licenses/brand-marks.txt`.
- “Global Enterprise & IT Acquisition” replaces the Expertise and Enterprise sections. Its anchor is `#enterprise`, and `#expertise` still leads there. The section is in `Acquisition.astro`, `MarketGlobe.astro`, `PillarPreview.astro` and `DeepDive.astro`.
- The globe (`src/globe.ts`) is a 2D canvas with no library. The day and night sides follow the real position of the sun. Market times and working hours come from the visitor’s clock and the browser’s time zone data. They don’t account for public holidays. Regenerating the land dots is described in `design/globe/README.md`.
- The tour of markets stops when someone uses the globe or a market button. Pause motion stops all ambient movement, and reduced motion shows a still globe.
- The priority queue is marked as a sample. The engagement highlights come from the résumé and the existing stories.
- Skills and tools are maintained separately. SQL, Advanced Excel, AI agent building, Claude and Codex are user-confirmed. The remaining product names come from the portfolio brief and existing site. CRM is kept generic.
- The résumé lists “Rising Star Award”, Ancilar Technologies, 2026, for professional performance. The trophy itself reads “The Rising Star” and shows Shashank Sahu’s name and the Ancilar mark. No date is engraved.

### Photographs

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
