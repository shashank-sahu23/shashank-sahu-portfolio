# Shashank Sahu — portfolio handover

This is a private, static Astro site. It has no tracking scripts, contact database or external font requests. The profile, phone number and original résumé are in the deliverables. Share the files only with intended recipients.

## Open and edit

- Open `portable/Shashank-Sahu-Portfolio.html` in a browser for a self-contained copy. External websites and email or calling apps require the corresponding connections or device handlers.
- Serve `dist/` as the web root to preview the built site. A local preview can be started with `python3 -m http.server 3000 --bind 127.0.0.1 --directory dist`. Visit `http://127.0.0.1:3000/`.
- To edit, use Node.js 24 and run `npm ci`, then `npm run dev` from this folder. Follow the local address Astro prints. Run `npm run build` and `npm run portable` after edits to refresh both deliverables.
- Change profile copy, contact details, clients, career entries, certifications and photo paths in `src/profile.ts`. Page structure is in `src/pages/index.astro`, navigation and image components in `src/components/`, and typography, spacing and responsive breakpoints in `src/styles/site.css`.
- To run checks, serve the build at port 3000 and run `npm test` in another terminal. The test uses system Chromium at `/usr/bin/chromium` if available. Otherwise use `npx playwright install chromium` or set `CHROME_PATH`. Set `TEST_URL` to use another local address.

## Optional changes before launch

| Item | Current behaviour | How to update |
| --- | --- | --- |
| Meetings | Request a Meeting opens an addressed email | Set `profile.bookingUrl` to a public HTTPS calendar link. The button changes to Book a Meeting. |
| WhatsApp | Hidden. Calling works independently. | Set `profile.whatsapp` to the confirmed number with country code. |
| Summit photos | Two credited photographs of the event from the organiser | For photos of Shashank attending, replace the two files and captions in `event.photos` and update the credit in `Stories.astro`. |
| Portrait | AI-assisted restyling of the supplied image with a navy blazer and skyline. The script name is decorative lettering. | Replace the two WebP sizes in `public/images/` with a similarly framed 3:2 image. Adjust `.portrait` for a different crop. |
| Résumé | Original two-page PDF | Replace `public/shashank-sahu-resume.pdf` or set `profile.resume` to an empty string to hide the links. |

The temporary Cloud preview may stop when the workspace sleeps. No public deployment has been made. The site has a noindex directive. Access control comes from the private preview. Before a future authorised launch, review the public contact details and third-party imagery, set the final site URL and absolute sharing image URL, and change the robots setting in `src/pages/index.astro` if indexing is wanted.

## Design and source notes

The opening uses an original monogram, Newsreader display type, DM Sans body copy and WindSong lettering. [Olha Lazarieva on Awwwards](https://www.awwwards.com/sites/olha-lazarieva) informed the scale of the name alongside the portrait. [Dian Brown on CSS Design Awards](https://www.cssdesignawards.com/sites/dian-brown/51290/) informed the uncluttered navigation and type hierarchy. The three glass illustrations were created for this portfolio. Font and icon licences are in `public/licenses/`.

The supplied brief governs contact information and designations. The certifications come from the uploaded LinkedIn profile. The 2026 Rising Star Award and downloadable document come from the supplied résumé. The five relationships are presented across the two featured business development roles. Official wordmarks were taken from [Birlasoft](https://www.birlasoft.com/), [Persistent](https://www.persistent.com/), [Xebia](https://xebia.com/), [Turing’s help centre](https://help.turing.com/) and [Collabera](https://www.collabera.com/).

The summit story draws on the supplied account and Ancilar’s invitation, visible in [public LinkedIn activity](https://in.linkedin.com/in/shivendra-thakur-b30853167). The [opening photograph](https://www.bengalurutechsummit.com/assets/images/bts-2026-inauguration-group.jpg) and [lamp lighting photograph](https://www.bengalurutechsummit.com/assets/images/bts-2026-lamp-lighting.jpg) come from the [Bengaluru Tech Summit website](https://www.bengalurutechsummit.com/). The captions identify the occasion without attributing any appearance on stage to Shashank.
