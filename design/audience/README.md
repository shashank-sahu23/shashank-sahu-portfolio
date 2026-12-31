# Client and career paths

Both cards use the homepage’s Plus Jakarta Sans, Instrument Serif, grid, orange and lavender. Two linked forms represent partnership. Steps suggest career progression. Each object travels from its card to the corresponding introduction in browsers with cross-document view transitions. Other browsers follow the same ordinary links. Reduced motion disables the transition, tilt and traced connectors.

## Reference notes

- [Pinterest interactive card search](https://www.pinterest.com/search/pins/?q=interactive%20cards%20ui%20design) — the public grid showed examples of tilted cards. The sign-up prompt limited inspection. Here, pointer position affects depth without hiding the link or description.
- [Awwwards portfolio gallery](https://www.awwwards.com/websites/portfolio/) — different focal objects and a shared type hierarchy help visitors distinguish adjacent choices.
- [Codrops on Stefan Vitasović’s portfolio](https://tympanus.net/codrops/2025/03/05/case-study-stefan-vitasovic-portfolio-2025/) — repeat a visual element across views to connect an action and its destination.
- [Codrops on Podium](https://tympanus.net/codrops/2026/06/23/podium-building-a-website-where-running-becomes-storytelling/) — use rhythm to describe progression. The staffing workflow draws a single line as the nodes appear in sequence.
- [Codrops on Animating Agents](https://tympanus.net/codrops/2026/10/26/animating-agents-gsap-animaxxing/) — keep type emphasis brief and let readers set the pace. The introductory text settles once and stays still.

## Artwork

The two original transparent WebPs are pre-rendered. No Blender or 3D dependency is needed at runtime. To reproduce the geometry with Blender 4.3 and ImageMagick, run from this directory and keep intermediate PNGs out of the commit.

```sh
SAMPLES=112 SIZE=1080 blender -b -t 4 -P render.py
for name in clients career; do
  convert "$name.png" -resize 900x900 -quality 89 "../../public/images/paths/$name.webp"
done
```
