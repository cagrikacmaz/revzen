/**
 * Renders still frames for visual checks.
 *   npm run stills                 middle of every scene, both languages
 *   npm run stills -- tr 4:0.2,4:0.8   scene 4 at 20 % and 80 %, Turkish only
 *   npm run stills -- vertical        the 1080 x 1920 compositions
 */
import path from 'node:path';
import fs from 'node:fs';
import { bundle } from '@remotion/bundler';
import { renderStill, selectComposition } from '@remotion/renderer';
import type { Schedule } from '../src/timing';

const root = path.resolve(import.meta.dirname, '..');
const args = process.argv.slice(2);
const langs = args.filter((a) => a === 'tr' || a === 'en');
const vertical = args.includes('vertical');
const spec = args.find((a) => /^\d/.test(a));
const marks: Array<[number, number]> = spec
  ? spec.split(',').map((p) => {
      const [s, f] = p.split(':');
      return [Number(s), f === undefined ? 0.5 : Number(f)];
    })
  : Array.from({ length: 9 }, (_, i) => [i + 1, 0.5]);

const outDir = path.join(root, 'out', 'stills');
fs.mkdirSync(outDir, { recursive: true });

const serveUrl = await bundle({ entryPoint: path.join(root, 'src', 'index.ts'), publicDir: path.join(root, 'public') });
for (const lang of langs.length ? langs : ['tr', 'en']) {
  const id = (lang === 'tr' ? 'RevzenTR' : 'RevzenEN') + (vertical ? '-Vertical' : '');
  const composition = await selectComposition({ serveUrl, id, inputProps: { lang } });
  const schedule = (composition.props as { schedule: Schedule }).schedule;
  console.log(`${id}: ${composition.durationInFrames} frames (${(composition.durationInFrames / composition.fps).toFixed(1)} s)`);
  for (const [scene, at] of marks) {
    const slot = schedule.scenes[scene - 1];
    const frame = slot.from + Math.min(slot.duration - 1, Math.round(slot.duration * at));
    const file = path.join(outDir, `${vertical ? 'v-' : ''}${lang}-${String(scene).padStart(2, '0')}-${slot.key}-${Math.round(at * 100)}.png`);
    await renderStill({ serveUrl, composition, frame, output: file, inputProps: composition.props, imageFormat: 'png' });
    console.log(`  scene ${scene} @ ${at} -> frame ${frame}  ${path.relative(root, file)}`);
  }
}
