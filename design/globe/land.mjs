// Writes the land mask used by the globe. See README.md in this folder.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { feature } from 'topojson-client';
import { geoContains } from 'd3-geo';

const POINTS = 11000; // Keep in step with POINTS in src/globe.ts
const require = createRequire(import.meta.url);
const world = JSON.parse(readFileSync(require.resolve('world-atlas/land-110m.json'), 'utf8'));
const land = feature(world, world.objects.land);
const bits = new Uint8Array(Math.ceil(POINTS / 8));
let count = 0;
for (let i = 0; i < POINTS; i++) {
  const lat = Math.asin(1 - 2 * (i + .5) / POINTS) * 180 / Math.PI;
  const lng = ((i * 137.50776405) % 360) - 180;
  if (lat < -60 || !geoContains(land, [lng, lat])) continue; // Antarctica is left out
  bits[i >> 3] |= 1 << (i & 7);
  count++;
}
console.error(count + ' land points');
console.log(Buffer.from(bits).toString('base64'));
