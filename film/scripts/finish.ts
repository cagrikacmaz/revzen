/**
 * Normalises a rendered film to about -14 LUFS (two-pass ffmpeg loudnorm),
 * keeps the H.264 video stream as is, and checks the result with ffprobe.
 *   tsx scripts/finish.ts tr|en|tr-vertical|en-vertical|tr-customer|en-customer
 */
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const FFMPEG: string = require('ffmpeg-static');
const FFPROBE: string = require('ffprobe-static').path;

const ROOT = path.resolve(import.meta.dirname, '..');
const NAMES = {
  tr: 'revzen-tanitim-tr.mp4',
  en: 'revzen-intro-en.mp4',
  'tr-vertical': 'revzen-tanitim-tr-dikey.mp4',
  'en-vertical': 'revzen-intro-en-vertical.mp4',
  'tr-customer': 'revzen-customer-tr.mp4',
  'en-customer': 'revzen-customer-en.mp4',
} as const;
const lang = process.argv[2] as keyof typeof NAMES;
if (!NAMES[lang]) throw new Error(`Usage: tsx scripts/finish.ts ${Object.keys(NAMES).join('|')}`);

const raw = path.join(ROOT, 'out', 'raw', NAMES[lang]);
const out = path.join(ROOT, 'out', NAMES[lang]);
const LOUDNORM = 'loudnorm=I=-14:TP=-1.5:LRA=11';

function run(bin: string, args: string[]): string {
  const r = spawnSync(bin, args, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  if (r.status !== 0) throw new Error(`${path.basename(bin)} failed:\n${r.stderr.slice(-2000)}`);
  return `${r.stdout}\n${r.stderr}`;
}

function loudness(file: string) {
  const text = run(FFMPEG, ['-hide_banner', '-nostats', '-i', file, '-af', `${LOUDNORM}:print_format=json`, '-f', 'null', '-']);
  const json = text.slice(text.lastIndexOf('{'), text.lastIndexOf('}') + 1);
  return JSON.parse(json) as Record<string, string>;
}

// Pass 1: measure. Pass 2: apply with the measured values (linear where possible).
const m = loudness(raw);
const filter = `${LOUDNORM}:measured_I=${m.input_i}:measured_TP=${m.input_tp}:measured_LRA=${m.input_lra}:measured_thresh=${m.input_thresh}:offset=${m.target_offset}:linear=true`;
run(FFMPEG, ['-hide_banner', '-y', '-i', raw, '-map', '0:v:0', '-map', '0:a:0', '-c:v', 'copy', '-af', filter, '-ar', '48000', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', out]);

const after = loudness(out);
const probe = JSON.parse(
  run(FFPROBE, ['-v', 'error', '-show_entries', 'stream=codec_type,codec_name,width,height,r_frame_rate:format=duration', '-of', 'json', out]).trim().split('\n\n')[0],
) as { streams: Array<Record<string, string | number>>; format: { duration: string } };
const v = probe.streams.find((s) => s.codec_type === 'video')!;
const a = probe.streams.find((s) => s.codec_type === 'audio')!;
console.log(
  `${path.relative(ROOT, out)}: ${v.codec_name} ${v.width}x${v.height} @ ${v.r_frame_rate}, ${a.codec_name}, ${Number(probe.format.duration).toFixed(2)} s, ${after.input_i} LUFS (was ${m.input_i}), true peak ${after.input_tp} dBTP`,
);
