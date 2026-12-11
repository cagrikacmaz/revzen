/**
 * Puts the customer cut on the site: copies the finished films into ../public/video,
 * grabs a poster frame and writes captions from the narration script.
 *   npm run render:customer && npm run publish:web
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { en } from '../src/copy/en';
import { tr } from '../src/copy/tr';
import { buildSchedule, CUSTOMER_SKIP, FPS } from '../src/timing';

const require = createRequire(import.meta.url);
const FFMPEG: string = require('ffmpeg-static');
const FFPROBE: string = require('ffprobe-static').path;

const ROOT = path.resolve(import.meta.dirname, '..');
const OUT = path.resolve(ROOT, '..', 'public', 'video');
const MAX_BYTES = 30 * 1024 * 1024;
fs.mkdirSync(OUT, { recursive: true });

function run(bin: string, args: string[]): string {
  const r = spawnSync(bin, args, { encoding: 'utf8' });
  if (r.status !== 0) throw new Error(`${path.basename(bin)} failed:\n${r.stderr.slice(-2000)}`);
  return r.stdout;
}

const seconds = (file: string) => Number(run(FFPROBE, ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file]).trim());

const stamp = (t: number) => {
  const ms = Math.round(t * 1000);
  const p = (n: number, w = 2) => String(n).padStart(w, '0');
  return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)}.${p(ms % 1000, 3)}`;
};

for (const [lang, copy] of Object.entries({ tr, en })) {
  const film = path.join(ROOT, 'out', `revzen-customer-${lang}.mp4`);
  const size = fs.statSync(film).size;
  if (size > MAX_BYTES) throw new Error(`${film} is ${(size / 1048576).toFixed(1)} MB, the site limit is 30 MB`);
  fs.copyFileSync(film, path.join(OUT, `revzen-${lang}.mp4`));

  const voSeconds = copy.vo.map((_, i) => seconds(path.join(ROOT, 'public', 'audio', lang, `${String(i + 1).padStart(2, '0')}.mp3`)));
  const schedule = buildSchedule(voSeconds, CUSTOMER_SKIP);

  // One cue per sentence, timed by its share of the line's characters.
  const cues: string[] = ['WEBVTT'];
  for (const s of schedule.scenes) {
    const sentences = copy.vo[s.line].match(/[^.]+\.?/g)!.map((x) => x.trim());
    const chars = sentences.reduce((n, x) => n + x.length, 0);
    let t = s.voFrom / FPS;
    for (const x of sentences) {
      const end = t + (voSeconds[s.line] * x.length) / chars;
      cues.push(`${stamp(t)} --> ${stamp(end)}\n${x}`);
      t = end;
    }
  }
  fs.writeFileSync(path.join(OUT, `revzen-${lang}.vtt`), `${cues.join('\n\n')}\n`);

  const reveal = schedule.scenes.find((s) => s.key === 'reveal')!;
  const at = (reveal.from + reveal.duration * 0.85) / FPS;
  run(FFMPEG, ['-hide_banner', '-loglevel', 'error', '-y', '-ss', at.toFixed(2), '-i', film, '-frames:v', '1', '-vf', 'scale=1280:-2', '-q:v', '4', path.join(OUT, `revzen-${lang}.jpg`)]);

  console.log(`${lang}: ${(size / 1048576).toFixed(1)} MB, ${seconds(film).toFixed(1)} s (schedule ${(schedule.total / FPS).toFixed(1)} s)`);
}
