# Globe land mask

`src/globe.ts` draws the world as evenly spaced dots. `LAND` in that file is a compact list of which dots fall on land, sampled from Natural Earth 1:110m data. It only needs regenerating to change the number of dots.

```sh
npm i --no-save world-atlas topojson-client d3-geo
node design/globe/land.mjs   # prints the new value for LAND
```

Keep `POINTS` the same in both files.
