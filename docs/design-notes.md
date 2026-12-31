# Design notes

## Idea

Shashank’s work is introductions: writing to someone, setting out what each side needs, and following up. So the site borrows from correspondence. The portrait is a postage stamp, cancelled with the current time in Indore. Two envelopes hold the two routes, one for clients and one for recruiters. The enquiry forms are letters that begin “Dear Shashank”, and the summit photos are postcards.

| Token | Value | Use |
| --- | --- | --- |
| Ivory, parchment, stone | `#f6f2e8` and darker steps | Page and quiet bands |
| Ink | charcoal `#23272e` | Text |
| Dusty blue | one deep and two light tones | Everything for clients |
| Sage | one deep and two light tones | Everything for career |
| Clay | one deep tone | Actions, and details that belong to neither route |

Libre Caslon Condensed sets the headings, Cabin the text and WindSong the signature.

**Motion.** Envelopes open and postcards settle as they enter the screen, using CSS scroll-driven animation. The globe takes one tour of the eight markets, then rests, and it has a pause button. Everything is readable without motion, and people who ask for reduced motion get a still page.

**Nothing to discover.** No flip cards, accordions, tabs or carousels hold content. Hover only adds emphasis.

## References inspected

Seen on screen on 31 December 2026:

- [Awwwards portfolio gallery](https://www.awwwards.com/websites/portfolio/), for how strong portfolios commit to one idea
- Pierce He’s portfolio and Sofia Ossman’s Little World, both on their Awwwards pages, for turning a person’s work into an environment

Read as articles:

- Codrops case studies on the portfolios of Stefan Vitasovic and Jonas Reymondin, for pacing between loud and quiet sections
- Codrops articles on scroll typography and hover motion, for restraint and for reduced-motion fallbacks

`elsa.works` and `cssdesignawards.com` showed a robot check, so they were not used. Pinterest was not visited. Layout, drawings, copy and code here are original.

## Sources

- **Facts** come from the résumé, the previous site and the approved brief. `src/profile.ts` holds them all, and the assistant reads the same file.
- **Experience** reads “2.5+ years”, as instructed. The dated roles start in August 2024.
- **Client list** is worded as work across Shashank’s professional roles. It claims no partnership or endorsement.
- **Priority queue** in the client section is marked as an example.
- **Faces** next to the four departments are drawn for this site and show nobody in particular.
- **Portrait** is an AI-assisted restyling of a photo Shashank supplied. It was already on the previous site.
- **Photos** of the summit and the award are described below.
