/**
 * Builds the dotted world map used in scene 8 from Natural Earth country
 * shapes (world-atlas, 110m). Output: src/data/world-dots.json.
 * Run once with: npx tsx scripts/build-map.ts
 */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { geoContains } from 'd3-geo';
import { feature } from 'topojson-client';
import type { Topology, GeometryCollection } from 'topojson-specification';

const require = createRequire(import.meta.url);
const topo = require('world-atlas/countries-110m.json') as Topology<{ countries: GeometryCollection }>;
const countries = feature(topo, topo.objects.countries).features;
const turkey = countries.find((c) => String(c.id) === '792');
if (!turkey) throw new Error('Turkey not found in world-atlas data');

const STEP = 1.6;
const LAT_TOP = 78;
const LAT_BOTTOM = -56;
const dots: Array<[number, number, number]> = [];
for (let lat = LAT_TOP; lat >= LAT_BOTTOM; lat -= STEP) {
  for (let lon = -180 + STEP / 2; lon < 180; lon += STEP) {
    const p: [number, number] = [lon, lat];
    if (geoContains(turkey, p)) dots.push([+lon.toFixed(2), +lat.toFixed(2), 1]);
    else if (countries.some((c) => c.id !== '010' && geoContains(c, p))) dots.push([+lon.toFixed(2), +lat.toFixed(2), 0]);
  }
}
const out = path.resolve(import.meta.dirname, '../src/data/world-dots.json');
fs.writeFileSync(out, JSON.stringify({ step: STEP, latTop: LAT_TOP, latBottom: LAT_BOTTOM, dots }));
console.log(`${dots.length} dots, ${dots.filter((d) => d[2]).length} in Turkey -> ${path.relative(process.cwd(), out)}`);
