/**
 * Generates every audio file the film needs through the ElevenLabs API:
 * narration (TR and EN), music and four sound effects.
 *
 *   npm run audio                       generate whatever is missing
 *   npm run audio -- --force            regenerate everything
 *   npm run audio -- --only=tr/03       regenerate one narration line
 *   npm run audio -- --only=voices      audition voices again
 *   npm run audio -- --only=music,sfx/room
 *   npm run audio -- --check            only run the pronunciation check
 *   npm run audio -- --plan             list voice candidates, generate nothing
 *
 * The API key is read from ELEVENLABS_API_KEY or film/.env and never printed.
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { en } from '../src/copy/en';
import { tr } from '../src/copy/tr';
import type { Lang } from '../src/copy/types';
import { buildSchedule, FPS } from '../src/timing';

const require = createRequire(import.meta.url);
const FFPROBE: string = require('ffprobe-static').path;

const ROOT = path.resolve(import.meta.dirname, '..');
const PUBLIC_AUDIO = path.join(ROOT, 'public', 'audio');
const CANDIDATES = path.join(ROOT, 'audio-candidates');
const CONFIG_PATH = path.join(ROOT, 'audio.config.json');
const LEDGER_PATH = path.join(CANDIDATES, 'ledger.json');
const BASE = 'https://api.elevenlabs.io';
const LANGS: Lang[] = ['tr', 'en'];
const COPY = { tr, en };
const REGEN_BUDGET = 10;

/* ------------------------------------------------------------------ */
/* Configuration                                                       */
/* ------------------------------------------------------------------ */

interface VoiceChoice {
  id: string;
  name: string;
  source: 'env' | 'account' | 'library';
  publicOwnerId?: string;
  selection?: unknown;
}

interface AudioConfig {
  ttsModel: string;
  fallbackTtsModel: string;
  sttModel: string;
  musicModel: string;
  sfxModel: string;
  voiceSettings: Record<string, number | boolean>;
  voices: Partial<Record<Lang, VoiceChoice>>;
  musicPrompt: string;
  sfx: Record<string, { text: string; seconds: number; loop: boolean }>;
  notes?: string[];
}

const DEFAULT_CONFIG: AudioConfig = {
  ttsModel: 'eleven_v3',
  fallbackTtsModel: 'eleven_multilingual_v2',
  sttModel: 'scribe_v2',
  musicModel: 'music_v2_5',
  sfxModel: 'eleven_text_to_sound_v2',
  voiceSettings: { stability: 0.5, similarity_boost: 0.75, style: 0, use_speaker_boost: true, speed: 0.92 },
  voices: {},
  musicPrompt:
    'Cinematic ambient score for a premium architectural lighting film, about 85 seconds, no vocals. Opens quiet and slightly cold with sparse low piano and soft room tone. Around 0:08 a gentle Anatolian ney melody enters over warm strings, reverent and timeless. Around 0:16 the music opens up with soft modern piano, warm pads and a light pulse, hopeful and elegant, around 72 BPM. Builds gradually through the middle with fuller strings, never loud or epic. Near the end a slow swell, then resolves into a calm warm final chord that rings out under the logo.',
  sfx: {
    room: { text: 'muffled distant city traffic heard from inside a closed room, low hum of fluorescent light', seconds: 8, loop: true },
    stone: { text: 'quiet reverberant stone interior, faint birdsong outside, soft wind', seconds: 8, loop: true },
    shimmer: { text: 'soft airy shimmer as light turns on, subtle and elegant', seconds: 2, loop: false },
    swell: { text: 'gentle warm swell with a soft glassy chime', seconds: 3, loop: false },
  },
};

function loadConfig(): AudioConfig {
  if (!fs.existsSync(CONFIG_PATH)) return structuredClone(DEFAULT_CONFIG);
  const saved = JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf8')) as Partial<AudioConfig>;
  return { ...structuredClone(DEFAULT_CONFIG), ...saved, voices: saved.voices ?? {} };
}

function saveConfig(c: AudioConfig) {
  fs.writeFileSync(CONFIG_PATH, JSON.stringify(c, null, 2) + '\n');
}

/* ------------------------------------------------------------------ */
/* Arguments and ledger                                                */
/* ------------------------------------------------------------------ */

const argv = process.argv.slice(2);
const FORCE = argv.includes('--force');
const CHECK_ONLY = argv.includes('--check');
const ALLOW_MORE = argv.includes('--allow-more');
const ONLY = (argv.find((a) => a.startsWith('--only='))?.slice(7) ?? '')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);

/** Is a target selected? Targets look like "voices", "tr", "tr/03", "music", "sfx", "sfx/room". */
function selected(target: string): boolean {
  if (!ONLY.length) return true;
  return ONLY.some((o) => target === o || target.startsWith(o + '/'));
}
const forced = (target: string) => FORCE || (ONLY.length > 0 && selected(target));

interface Ledger {
  ttsRegenerations: number;
  log: Array<{ at: string; what: string }>;
}
function loadLedger(): Ledger {
  try {
    return JSON.parse(fs.readFileSync(LEDGER_PATH, 'utf8')) as Ledger;
  } catch {
    return { ttsRegenerations: 0, log: [] };
  }
}
const ledger = loadLedger();
function countRegeneration(what: string) {
  if (ledger.ttsRegenerations >= REGEN_BUDGET && !ALLOW_MORE) {
    throw new StopError(
      `TTS regeneration budget reached (${ledger.ttsRegenerations}/${REGEN_BUDGET}). Skipped: ${what}. Re-run with --allow-more to continue.`,
    );
  }
  ledger.ttsRegenerations++;
  ledger.log.push({ at: new Date().toISOString(), what });
  fs.mkdirSync(CANDIDATES, { recursive: true });
  fs.writeFileSync(LEDGER_PATH, JSON.stringify(ledger, null, 2));
}

/* ------------------------------------------------------------------ */
/* API                                                                 */
/* ------------------------------------------------------------------ */

class StopError extends Error {}
class ValidationError extends Error {
  constructor(
    message: string,
    public fields: string[],
  ) {
    super(message);
  }
}

function readKey(): string {
  let key = process.env.ELEVENLABS_API_KEY?.trim();
  const envFile = path.join(ROOT, '.env');
  if (!key && fs.existsSync(envFile)) {
    const m = fs.readFileSync(envFile, 'utf8').match(/^\s*ELEVENLABS_API_KEY\s*=\s*(.+?)\s*$/m);
    key = m?.[1].replace(/^["']|["']$/g, '').trim();
  }
  if (!key) throw new StopError('ELEVENLABS_API_KEY is not set (environment or film/.env).');
  return key;
}
const KEY = readKey();

const costs: Array<{ what: string; headers: Record<string, string> }> = [];

async function api(
  method: 'GET' | 'POST',
  route: string,
  opts: { json?: unknown; form?: FormData; query?: Record<string, string | number | boolean | undefined>; what?: string } = {},
): Promise<{ status: number; headers: Headers; body: Buffer }> {
  const url = new URL(BASE + route);
  for (const [k, v] of Object.entries(opts.query ?? {})) if (v !== undefined) url.searchParams.set(k, String(v));
  const headers: Record<string, string> = { 'xi-api-key': KEY };
  let body: BodyInit | undefined;
  if (opts.json !== undefined) {
    headers['content-type'] = 'application/json';
    body = JSON.stringify(opts.json);
  } else if (opts.form) body = opts.form;
  const res = await fetch(url, { method, headers, body });
  const buf = Buffer.from(await res.arrayBuffer());
  if (!res.ok) {
    const text = buf.toString('utf8');
    let message = text;
    let fields: string[] = [];
    try {
      const j = JSON.parse(text);
      const d = j.detail ?? j;
      if (Array.isArray(d)) {
        message = d.map((e: { msg?: string; loc?: unknown[] }) => `${(e.loc ?? []).join('.')}: ${e.msg}`).join('; ');
        fields = d.flatMap((e: { loc?: unknown[] }) => (e.loc ?? []).map(String));
      } else if (typeof d === 'object' && d) {
        message = [d.status, d.message].filter(Boolean).join(': ') || text;
      }
    } catch {
      /* plain text body */
    }
    const quota = /quota|credits?|plan|subscription|limit|payment|insufficient/i.test(message);
    if ([401, 402, 403].includes(res.status) || res.status === 429 || quota) {
      throw new StopError(`${method} ${route} returned ${res.status}: ${message}`);
    }
    if (res.status === 400 || res.status === 422) throw new ValidationError(`${method} ${route} returned ${res.status}: ${message}`, fields);
    throw new Error(`${method} ${route} returned ${res.status}: ${message}`);
  }
  const costHeaders: Record<string, string> = {};
  res.headers.forEach((v, k) => {
    if (/char|cost|credit/i.test(k)) costHeaders[k] = v;
  });
  if (opts.what) {
    costs.push({ what: opts.what, headers: costHeaders });
    const shown = Object.entries(costHeaders)
      .map(([k, v]) => `${k}=${v}`)
      .join(' ');
    console.log(`  ${opts.what}${shown ? `  [${shown}]` : ''}`);
  }
  return { status: res.status, headers: res.headers, body: buf };
}

const getJson = async <T>(route: string, query?: Record<string, string | number | boolean | undefined>) =>
  JSON.parse((await api('GET', route, { query })).body.toString('utf8')) as T;

/* ------------------------------------------------------------------ */
/* Audio helpers                                                       */
/* ------------------------------------------------------------------ */

function durationOf(file: string): number {
  const out = execFileSync(FFPROBE, ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=nw=1:nk=1', file]).toString();
  return Number(out.trim());
}

const voFile = (lang: Lang, i: number) => path.join(PUBLIC_AUDIO, lang, `${String(i + 1).padStart(2, '0')}.mp3`);

function write(file: string, data: Buffer) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, data);
}

/* ------------------------------------------------------------------ */
/* Text to speech                                                      */
/* ------------------------------------------------------------------ */

/** Request stitching is not available for eleven_v3 (ElevenLabs docs), so neighbours are only sent to other models. */
const supportsStitching = (model: string) => model !== 'eleven_v3';

async function tts(
  cfg: AudioConfig,
  voiceId: string,
  text: string,
  lang: Lang,
  what: string,
  opts: { model?: string; previous?: string; next?: string } = {},
): Promise<Buffer> {
  const model = opts.model ?? cfg.ttsModel;
  const settings = { ...cfg.voiceSettings };
  for (let attempt = 0; attempt < 3; attempt++) {
    const json: Record<string, unknown> = { text, model_id: model, language_code: lang, voice_settings: settings };
    if (supportsStitching(model)) {
      if (opts.previous) json.previous_text = opts.previous;
      if (opts.next) json.next_text = opts.next;
    }
    try {
      const r = await api('POST', `/v1/text-to-speech/${voiceId}`, { json, query: { output_format: 'mp3_44100_128' }, what: `${what} (${model}, ${text.length} chars)` });
      return r.body;
    } catch (e) {
      // A validation error naming a voice setting: drop that setting once and note it.
      if (e instanceof ValidationError) {
        const bad = Object.keys(settings).filter((k) => e.fields.includes(k) || e.message.includes(k));
        if (bad.length) {
          for (const k of bad) delete settings[k];
          const note = `${model} rejected voice setting(s) ${bad.join(', ')}: ${e.message}`;
          console.log(`  note: ${note}`);
          cfg.notes = [...new Set([...(cfg.notes ?? []), note])];
          if (model === cfg.ttsModel) cfg.voiceSettings = { ...settings };
          continue;
        }
      }
      throw e;
    }
  }
  throw new Error(`TTS failed for ${what}`);
}

/* ------------------------------------------------------------------ */
/* Speech to text and comparison                                       */
/* ------------------------------------------------------------------ */

interface Transcript {
  text: string;
  words: Array<{ text: string; type: string; logprob?: number }>;
}

async function stt(cfg: AudioConfig, file: string, lang: Lang, what: string): Promise<Transcript> {
  const form = new FormData();
  form.set('model_id', cfg.sttModel);
  form.set('language_code', lang);
  form.set('tag_audio_events', 'false');
  form.set('file', new Blob([fs.readFileSync(file)], { type: 'audio/mpeg' }), path.basename(file));
  const r = await api('POST', '/v1/speech-to-text', { form, what });
  return JSON.parse(r.body.toString('utf8')) as Transcript;
}

function norm(text: string, lang: Lang): string[] {
  return text
    .toLocaleLowerCase(lang === 'tr' ? 'tr-TR' : 'en-GB')
    .replace(/[âà]/g, 'a')
    .replace(/[îì]/g, 'i')
    .replace(/[ûù]/g, 'u')
    .replace(/['’`]/g, '')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .split(/\s+/)
    .filter(Boolean);
}

function editDistance<T>(a: T[], b: T[]): number {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}

/** Words that must come back from speech to text exactly (prefix match for suffixed forms). */
const KEYWORDS: Record<Lang, string[]> = {
  tr: ['revzen', 'mekanın', 'mekanlarda', 'türkiyeden'],
  en: ['revzen'],
};

interface Check {
  wer: number;
  missing: string[];
  differences: string[];
  confidence: number;
  transcript: string;
}

function compare(script: string, t: Transcript, lang: Lang): Check {
  const want = norm(script, lang);
  const got = norm(t.text, lang);
  const wer = editDistance(want, got) / Math.max(1, want.length);
  const missing = KEYWORDS[lang].filter((k) => want.some((w) => w.startsWith(k)) && !got.some((g) => g.startsWith(k)));
  const differences = want.filter((w) => !got.includes(w));
  const probs = t.words.filter((w) => w.type === 'word' && typeof w.logprob === 'number').map((w) => Math.exp(w.logprob!));
  const confidence = probs.length ? probs.reduce((a, b) => a + b, 0) / probs.length : 0;
  return { wer, missing, differences, confidence, transcript: t.text };
}

/* ------------------------------------------------------------------ */
/* Voice selection                                                     */
/* ------------------------------------------------------------------ */

interface LibraryVoice {
  public_owner_id: string;
  voice_id: string;
  name: string;
  accent: string;
  gender: string;
  age: string;
  descriptive: string;
  use_case: string;
  category: string;
  language?: string | null;
  usage_character_count_1y: number;
  cloned_by_count: number;
  verified_languages?: Array<{ language: string; model_id: string; accent?: string | null }> | null;
  description?: string | null;
}

interface AccountVoice {
  voice_id: string;
  name: string;
  category: string;
  labels?: Record<string, string>;
  verified_languages?: Array<{ language: string; model_id: string; accent?: string | null }>;
}

interface Candidate {
  id: string;
  name: string;
  source: 'account' | 'library';
  publicOwnerId?: string;
  score: number;
  traits: string;
}

const GOOD_TRAITS = ['calm', 'warm', 'deep', 'mature', 'soft', 'smooth', 'soothing', 'professional', 'confident', 'rich', 'gentle', 'relaxed', 'resonant', 'wise', 'classy', 'formal', 'pleasant', 'narrat', 'documentary', 'belgesel', 'anlatıcı', 'sakin', 'sıcak'];
const BAD_TRAITS = ['child', 'kid', 'energetic', 'excited', 'hyper', 'playful', 'robot', 'whisper', 'asmr', 'meditation', 'sleep', 'angry', 'shout', 'anime', 'cartoon', 'character', 'game', 'villain', 'funny', 'comedy', 'sales', 'news'];
const GOOD_USES = ['narrative_story', 'informative_educational', 'advertisement', 'entertainment_tv', 'documentary', 'narration'];
const EN_ACCENTS = ['american', 'british', 'standard', 'neutral', 'us', 'uk', 'transatlantic', 'english'];

function traitScore(text: string): number {
  const t = text.toLowerCase();
  return GOOD_TRAITS.filter((g) => t.includes(g)).length * 2 - BAD_TRAITS.filter((b) => t.includes(b)).length * 4;
}

function scoreLibrary(v: LibraryVoice, lang: Lang, model: string): number {
  if ((v.language ?? '') !== lang) return -Infinity;
  if (lang === 'en' && !EN_ACCENTS.some((a) => (v.accent ?? '').toLowerCase().includes(a))) return -Infinity;
  const text = `${v.name} ${v.descriptive} ${v.description ?? ''} ${v.use_case}`;
  let s = traitScore(text);
  s += v.age === 'middle_aged' ? 4 : v.age === 'old' ? 2 : v.age === 'young' ? -1 : 0;
  s += GOOD_USES.includes(v.use_case) ? 3 : 0;
  s += Math.log10(1 + v.usage_character_count_1y) * 0.7 + Math.log10(1 + v.cloned_by_count) * 0.5;
  const verified = (v.verified_languages ?? []).some((l) => l.language === lang && l.model_id === model);
  s += verified ? 2 : 0;
  return s;
}

async function findCandidates(lang: Lang, cfg: AudioConfig): Promise<Candidate[]> {
  const pool = new Map<string, Candidate>();

  // Account voices (premade and saved). Only native speakers count for Turkish.
  let token: string | undefined;
  for (let page = 0; page < 3; page++) {
    const r = await getJson<{ voices: AccountVoice[]; has_more: boolean; next_page_token?: string }>('/v2/voices', { page_size: 100, next_page_token: token });
    for (const v of r.voices) {
      const l = v.labels ?? {};
      const native = lang === 'tr' ? (l.language ?? '') === 'tr' || /turk/i.test(l.accent ?? '') : !l.language || l.language === 'en';
      if (!native) continue;
      if (lang === 'en' && !EN_ACCENTS.some((a) => (l.accent ?? '').toLowerCase().includes(a))) continue;
      const text = `${v.name} ${Object.values(l).join(' ')}`;
      let s = traitScore(text) + (l.age === 'middle_aged' ? 4 : l.age === 'old' ? 2 : 0) + (GOOD_USES.includes(l.use_case ?? '') ? 3 : 0) + 3;
      if (lang === 'en' && v.category !== 'premade') s -= 1;
      pool.set(v.voice_id, { id: v.voice_id, name: v.name, source: 'account', score: s, traits: text });
    }
    if (!r.has_more || !r.next_page_token) break;
    token = r.next_page_token;
  }

  // Shared library.
  const queries: Array<Record<string, string | number | boolean>> = [
    { language: lang, page_size: 100, sort: 'usage_character_count_1y' },
    { language: lang, page_size: 100, sort: 'usage_character_count_1y', use_cases: 'narrative_story' },
    { language: lang, page_size: 100, sort: 'usage_character_count_1y', use_cases: 'informative_educational' },
    { language: lang, page_size: 100, sort: 'usage_character_count_1y', search: lang === 'tr' ? 'belgesel' : 'documentary' },
  ];
  for (const q of queries) {
    const r = await getJson<{ voices: LibraryVoice[] }>('/v1/shared-voices', q);
    for (const v of r.voices) {
      const s = scoreLibrary(v, lang, cfg.ttsModel);
      if (!Number.isFinite(s)) continue;
      const prev = pool.get(v.voice_id);
      if (!prev || prev.score < s) {
        pool.set(v.voice_id, {
          id: v.voice_id,
          name: v.name,
          source: 'library',
          publicOwnerId: v.public_owner_id,
          score: s,
          traits: `${v.gender}, ${v.age}, ${v.accent}, ${v.descriptive}, ${v.use_case}`,
        });
      }
    }
  }
  return [...pool.values()].sort((a, b) => b.score - a.score).slice(0, 3);
}

/** Library voices are used by id; if the API insists, the voice is added to the account first. */
async function usableVoiceId(c: { id: string; name: string; source: string; publicOwnerId?: string }, run: (id: string) => Promise<Buffer>): Promise<{ id: string; audio: Buffer }> {
  try {
    return { id: c.id, audio: await run(c.id) };
  } catch (e) {
    const notFound = e instanceof Error && /voice.?not.?found|not found|does not exist/i.test(e.message);
    if (c.source !== 'library' || !c.publicOwnerId || !notFound) throw e;
    console.log(`  adding library voice "${c.name}" to the account so it can be used`);
    const r = await api('POST', `/v1/voices/add/${c.publicOwnerId}/${c.id}`, { json: { new_name: `${c.name} (Revzen film)` } });
    const id = (JSON.parse(r.body.toString('utf8')) as { voice_id: string }).voice_id;
    return { id, audio: await run(id) };
  }
}

const PROBE: Record<Lang, string> = {
  tr: "Revzenler gün ışığını süzer, mekânın içine taşırdı. Türkiye'den başlayıp dünyaya açılan bir cevap.",
  en: 'Revzen brings that heritage into today. Starting in Turkey and opening to the world.',
};

async function audition(lang: Lang, cfg: AudioConfig): Promise<VoiceChoice> {
  console.log(`\nAuditioning ${lang.toUpperCase()} voices`);
  const candidates = await findCandidates(lang, cfg);
  if (!candidates.length) throw new StopError(`No ${lang} narrator voices found in the account or the shared library.`);
  const line1 = COPY[lang].vo[0];
  const results = [];
  for (const c of candidates) {
    console.log(` candidate ${c.name} (${c.source}, score ${c.score.toFixed(1)}): ${c.traits}`);
    const slug = `${lang}-${c.id}`;
    const f1 = path.join(CANDIDATES, `${slug}-line1.mp3`);
    const f2 = path.join(CANDIDATES, `${slug}-probe.mp3`);
    let id = c.id;
    if (!fs.existsSync(f1)) {
      const r = await usableVoiceId(c, (vid) => tts(cfg, vid, line1, lang, `audition ${c.name} line 1`));
      id = r.id;
      write(f1, r.audio);
    }
    if (!fs.existsSync(f2)) write(f2, await tts(cfg, id, PROBE[lang], lang, `audition ${c.name} probe`));
    const a = compare(line1, await stt(cfg, f1, lang, `transcribe ${c.name} line 1`), lang);
    const b = compare(PROBE[lang], await stt(cfg, f2, lang, `transcribe ${c.name} probe`), lang);
    const seconds = durationOf(f1);
    const wps = line1.split(/\s+/).length / seconds;
    // Clarity (word error rate), key words, model confidence and a calm pace.
    const pace = lang === 'tr' ? 2.1 : 2.4;
    const score = 100 * (1 - a.wer) + 80 * (1 - b.wer) - 25 * (a.missing.length + b.missing.length) + 30 * ((a.confidence + b.confidence) / 2) - 12 * Math.abs(wps - pace);
    results.push({ c, id, a, b, seconds, wps, score });
    console.log(`   WER ${(a.wer * 100).toFixed(0)}% / ${(b.wer * 100).toFixed(0)}%, missing [${[...a.missing, ...b.missing].join(', ')}], confidence ${(((a.confidence + b.confidence) / 2) * 100).toFixed(0)}%, ${wps.toFixed(2)} words/s -> ${score.toFixed(1)}`);
  }
  results.sort((x, y) => y.score - x.score);
  const best = results[0];
  fs.writeFileSync(path.join(CANDIDATES, `audition-${lang}.json`), JSON.stringify(results.map((r) => ({ ...r, c: { ...r.c } })), null, 2));
  const target = voFile(lang, 0);
  if (!fs.existsSync(target)) {
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.copyFileSync(path.join(CANDIDATES, `${lang}-${best.c.id}-line1.mp3`), target);
  }
  console.log(` chosen: ${best.c.name}`);
  return {
    id: best.id,
    name: best.c.name,
    source: best.c.source,
    publicOwnerId: best.c.publicOwnerId,
    selection: {
      method: 'speech-to-text word error rate on line 1 and a pronunciation probe, key words, confidence, pace',
      candidates: results.map((r) => ({ name: r.c.name, id: r.id, score: +r.score.toFixed(1), werLine1: +r.a.wer.toFixed(3), werProbe: +r.b.wer.toFixed(3), wordsPerSecond: +r.wps.toFixed(2) })),
    },
  };
}

async function resolveVoice(lang: Lang, cfg: AudioConfig): Promise<VoiceChoice> {
  const env = process.env[`ELEVENLABS_VOICE_${lang.toUpperCase()}`];
  if (env) {
    const v = await getJson<{ voice_id: string; name: string }>(`/v1/voices/${env}`);
    return { id: v.voice_id, name: v.name, source: 'env' };
  }
  const saved = cfg.voices[lang];
  if (saved && !forced(`voices/${lang}`)) return saved;
  return audition(lang, cfg);
}

/* ------------------------------------------------------------------ */
/* Narration                                                           */
/* ------------------------------------------------------------------ */

async function narration(lang: Lang, cfg: AudioConfig, voice: VoiceChoice) {
  const lines = COPY[lang].vo;
  console.log(`\nNarration ${lang.toUpperCase()} with ${voice.name}`);
  for (let i = 0; i < lines.length; i++) {
    const target = `${lang}/${String(i + 1).padStart(2, '0')}`;
    const file = voFile(lang, i);
    const exists = fs.existsSync(file);
    if (!selected(target) && !selected(lang)) continue;
    if (exists && !forced(target)) {
      console.log(`  skip ${target} (exists)`);
      continue;
    }
    if (exists) countRegeneration(`${target} regenerated on request`);
    write(file, await tts(cfg, voice.id, lines[i], lang, `tts ${target}`, { previous: lines[i - 1], next: lines[i + 1] }));
  }
}

/** Transcribes the narration back and regenerates a line once if a key word clearly did not come through. */
async function pronunciationCheck(lang: Lang, cfg: AudioConfig, voice: VoiceChoice, fix: boolean) {
  const lines = COPY[lang].vo;
  console.log(`\nPronunciation check ${lang.toUpperCase()}`);
  const report: Array<Record<string, unknown>> = [];
  for (let i = 0; i < lines.length; i++) {
    const file = voFile(lang, i);
    if (!fs.existsSync(file)) continue;
    const name = `${lang}/${String(i + 1).padStart(2, '0')}`;
    let check = compare(lines[i], await stt(cfg, file, lang, `transcribe ${name}`), lang);
    const entry: Record<string, unknown> = { line: name, wer: +check.wer.toFixed(3), missing: check.missing, differences: check.differences, transcript: check.transcript };
    console.log(`  ${name}: WER ${(check.wer * 100).toFixed(0)}%${check.missing.length ? `, missing ${check.missing.join(', ')}` : ''}${check.differences.length ? `, differs: ${check.differences.join(' ')}` : ''}`);
    if (fix && check.missing.length) {
      // One retry with the fallback model, which handles Turkish well and accepts the neighbouring lines.
      const alt = path.join(CANDIDATES, `${lang}-${String(i + 1).padStart(2, '0')}-retry.mp3`);
      countRegeneration(`${name} pronunciation retry (${check.missing.join(', ')}) with ${cfg.fallbackTtsModel}`);
      write(alt, await tts(cfg, voice.id, lines[i], lang, `retry ${name}`, { model: cfg.fallbackTtsModel, previous: lines[i - 1], next: lines[i + 1] }));
      const retry = compare(lines[i], await stt(cfg, alt, lang, `transcribe ${name} retry`), lang);
      const better = retry.missing.length < check.missing.length || (retry.missing.length === check.missing.length && retry.wer < check.wer);
      entry.retry = { model: cfg.fallbackTtsModel, wer: +retry.wer.toFixed(3), missing: retry.missing, kept: better };
      console.log(`   retry with ${cfg.fallbackTtsModel}: WER ${(retry.wer * 100).toFixed(0)}%, missing [${retry.missing.join(', ')}] -> ${better ? 'kept retry' : 'kept original'}`);
      if (better) {
        fs.copyFileSync(file, path.join(CANDIDATES, `${lang}-${String(i + 1).padStart(2, '0')}-original.mp3`));
        fs.copyFileSync(alt, file);
        check = retry;
      }
    }
    report.push(entry);
  }
  fs.mkdirSync(CANDIDATES, { recursive: true });
  fs.writeFileSync(path.join(CANDIDATES, `pronunciation-${lang}.json`), JSON.stringify(report, null, 2));
}

/* ------------------------------------------------------------------ */
/* Music and effects                                                   */
/* ------------------------------------------------------------------ */

function filmSeconds(lang: Lang): number {
  const lines = COPY[lang].vo;
  const secs = lines.map((_, i) => durationOf(voFile(lang, i)));
  return buildSchedule(secs).total / FPS;
}

async function music(cfg: AudioConfig) {
  const file = path.join(PUBLIC_AUDIO, 'music.mp3');
  if (!selected('music')) return;
  if (fs.existsSync(file) && !forced('music')) {
    console.log('\nMusic: skip (exists)');
    return;
  }
  const missing = COPY.tr.vo.some((_, i) => !fs.existsSync(voFile('tr', i)));
  if (missing) throw new StopError('Music length depends on the Turkish narration; generate it first.');
  const seconds = Math.ceil(filmSeconds('tr')) + 3;
  console.log(`\nMusic: ${seconds} s (Turkish film length rounded up plus 3 s)`);
  const json = { prompt: cfg.musicPrompt, music_length_ms: seconds * 1000, model_id: cfg.musicModel, force_instrumental: true };
  try {
    write(file, (await api('POST', '/v1/music', { json, what: `music ${cfg.musicModel}` })).body);
  } catch (e) {
    if (e instanceof ValidationError && cfg.musicModel !== 'music_v1') {
      console.log(`  ${cfg.musicModel} rejected the request (${e.message}); using music_v1`);
      write(file, (await api('POST', '/v1/music', { json: { ...json, model_id: 'music_v1' }, what: 'music music_v1' })).body);
      cfg.musicModel = 'music_v1';
    } else throw e;
  }
}

async function effects(cfg: AudioConfig) {
  console.log('\nSound effects');
  for (const [name, s] of Object.entries(cfg.sfx)) {
    const target = `sfx/${name}`;
    if (!selected(target)) continue;
    const file = path.join(PUBLIC_AUDIO, 'sfx', `${name}.mp3`);
    if (fs.existsSync(file) && !forced(target)) {
      console.log(`  skip ${target} (exists)`);
      continue;
    }
    const json = { text: s.text, duration_seconds: s.seconds, prompt_influence: 0.5, loop: s.loop, model_id: cfg.sfxModel };
    write(file, (await api('POST', '/v1/sound-generation', { json, query: { output_format: 'mp3_44100_128' }, what: `sfx ${name}` })).body);
  }
}

/* ------------------------------------------------------------------ */
/* Main                                                                */
/* ------------------------------------------------------------------ */

async function usage(): Promise<number> {
  const s = await getJson<{ character_count: number }>('/v1/user/subscription');
  return s.character_count;
}

async function main() {
  const cfg = loadConfig();
  fs.mkdirSync(CANDIDATES, { recursive: true });
  if (argv.includes('--plan')) {
    for (const lang of LANGS) {
      console.log(`
${lang.toUpperCase()} candidates`);
      for (const c of await findCandidates(lang, cfg)) console.log(`  ${c.name} [${c.source}] score ${c.score.toFixed(1)}: ${c.traits}`);
    }
    return;
  }
  const before = await usage();
  console.log(`ElevenLabs key found. Model ${cfg.ttsModel}, regenerations used ${ledger.ttsRegenerations}/${REGEN_BUDGET}.`);

  try {
    for (const lang of LANGS) {
      const wantsVoice = !CHECK_ONLY && (selected(lang) || selected(`voices/${lang}`) || COPY[lang].vo.some((_, i) => selected(`${lang}/${String(i + 1).padStart(2, '0')}`)));
      if (!wantsVoice && !CHECK_ONLY) continue;
      const voice = await resolveVoice(lang, cfg);
      cfg.voices[lang] = voice;
      saveConfig(cfg);
      const linesChanged = !CHECK_ONLY && COPY[lang].vo.some((_, i) => !fs.existsSync(voFile(lang, i)) || forced(`${lang}/${String(i + 1).padStart(2, '0')}`));
      if (!CHECK_ONLY) await narration(lang, cfg, voice);
      if (CHECK_ONLY || linesChanged) await pronunciationCheck(lang, cfg, voice, !CHECK_ONLY && lang === 'tr');
    }
    if (!CHECK_ONLY) {
      await music(cfg);
      await effects(cfg);
    }
  } finally {
    saveConfig(cfg);
    const after = await usage().catch(() => before);
    console.log(`\nCharacters/credits used this run (subscription counter): ${after - before}`);
    const sums: Record<string, number> = {};
    for (const c of costs) for (const [k, v] of Object.entries(c.headers)) if (!Number.isNaN(Number(v))) sums[k] = (sums[k] ?? 0) + Number(v);
    if (Object.keys(sums).length) console.log(`Header totals: ${Object.entries(sums).map(([k, v]) => `${k}=${v}`).join(', ')}`);
    console.log(`TTS regenerations used: ${ledger.ttsRegenerations}/${REGEN_BUDGET}`);
  }
}

main().catch((e) => {
  if (e instanceof StopError) {
    console.error(`\nStopped: ${e.message}`);
    process.exit(2);
  }
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
