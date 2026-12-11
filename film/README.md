# Revzen product film

A short motion graphics film about Revzen, rendered with [Remotion](https://www.remotion.dev)
in Turkish and English. Visuals are React SVG components that reuse the site's
design tokens and its sun model (`../src/lib/sun.ts`), so light directions match the site.
Narration, music and sound effects come from the ElevenLabs API.

This folder is its own npm project. The Astro site ignores it (`film` is excluded in the
root `tsconfig.json`, and the site build only reads `src/`).

## Setup

```bash
cd film
npm install
```

Put the ElevenLabs key in `film/.env` (gitignored) or export it in the shell:

```
ELEVENLABS_API_KEY=your-key
```

The scripts read the key from the environment inside the process. It is never printed,
logged or written anywhere else.

## Commands

| Command | What it does |
| --- | --- |
| `npm run studio` | Opens Remotion Studio to preview and scrub the compositions |
| `npm run audio` | Generates any missing audio through ElevenLabs |
| `npm run render:tr` | Renders `out/revzen-tanitim-tr.mp4` and normalises it to about -14 LUFS |
| `npm run render:en` | Renders `out/revzen-intro-en.mp4` the same way |
| `npm run render:all` | Both renders |
| `npm run render:vertical` | The 1080x1920 versions: `out/revzen-tanitim-tr-dikey.mp4` and `out/revzen-intro-en-vertical.mp4` |
| `npm run render:customer` | The customer cut in both languages: `out/revzen-customer-tr.mp4` and `out/revzen-customer-en.mp4` |
| `npm run publish:web` | Copies the customer cut to `../public/video/` with a poster frame and captions |
| `npm run film` | Audio (skipping existing files), then both renders |
| `npm run stills` | Still frames from the middle of every scene into `out/stills/` (`-- vertical` for the 1080x1920 versions, `-- tr 4:0.2` for one scene at 20 %) |
| `npm run check` | Typecheck plus the copy guard (no em dash, no prices or figures) |

Rebuild everything from scratch:

```bash
npm run audio -- --force
npm run render:all
```

## Compositions

`RevzenTR` and `RevzenEN`, 1920x1080 at 30 fps, plus `RevzenTR-Vertical` and
`RevzenEN-Vertical` at 1080x1920. All four use the same scene components; the language is a
prop and each scene re-lays itself out for portrait (`src/layout.ts`). Scene lengths come from the narration: each scene lasts
`max(minimum, narration + 1.2 s)` and its line starts 0.4 s in (`src/timing.ts`). Without
audio files the film falls back to word-rate estimates (2.4 words/s TR, 2.6 EN) and silence.

## Copy

- On-screen text and narration lines: `src/copy/tr.ts` and `src/copy/en.ts`.
- After changing a narration line, regenerate it (below) so the timing follows.

## Customer cut

`RevzenCustomerTR` and `RevzenCustomerEN` are the films shown on the site. They leave out the
scenes listed in `CUSTOMER_SKIP` (`src/timing.ts`) together with their narration and reuse the
existing audio. Because the cut is shorter than the music, the track jumps ahead under the
closing scene so its final chord still lands on the last frame.

```bash
npm run render:customer && npm run publish:web
```

## Audio

Generated files live in `public/audio/` and are not committed:

```
public/audio/tr/01.mp3 ... 09.mp3
public/audio/en/01.mp3 ... 09.mp3
public/audio/music.mp3
public/audio/sfx/room.mp3, stone.mp3, shimmer.mp3, swell.mp3
```

`npm run audio` options:

| Option | Effect |
| --- | --- |
| `--plan` | Lists voice candidates for both languages, generates nothing |
| `--only=tr/03` | Regenerates one narration line (comma separated list allowed) |
| `--only=tr` | Regenerates every Turkish line |
| `--only=voices` | Auditions voices again and picks new ones |
| `--only=music` or `--only=sfx/room` | Regenerates the music or one effect |
| `--check` | Transcribes the narration and compares it with the script, changes nothing |
| `--force` | Regenerates everything |
| `--allow-more` | Lets the run go past the budget of 10 narration regenerations |

Each request is logged with the cost headers ElevenLabs returns, and the run ends with the
characters used according to the subscription counter. Regenerations are counted in
`audio-candidates/ledger.json`.

### Swapping voices

`audio.config.json` holds the chosen voice ids and names (no key). To use another voice:

- set `ELEVENLABS_VOICE_TR` or `ELEVENLABS_VOICE_EN` to a voice id, or
- edit the id in `audio.config.json`, or
- run `npm run audio -- --only=voices` to audition again.

Then regenerate that language with `npm run audio -- --only=tr` (or `en`).

### How voices are chosen

The script searches the account voices and the shared voice library for calm, mature
narrators (native Turkish for TR, neutral American or British English for EN), takes the
top three per language, and generates narration line 1 plus a short probe built from
script fragments with the hard words ("Revzen", "mekânın", "Türkiye'den"). Each take is
transcribed with ElevenLabs speech to text and scored on word error rate, key words,
transcription confidence and a calm pace. Takes and scores are kept in `audio-candidates/`.

### Pronunciation check

After generating narration the Turkish lines are transcribed and compared with the script.
If a key word does not come through, that line is regenerated once with the fallback model
(`eleven_multilingual_v2`) and the better take is kept. The report is written to
`audio-candidates/pronunciation-tr.json`.

### Mix

Music runs under the whole film (fade in 1.5 s, fade out over the last 3 s) and ducks to
30 % while a narration line plays. Room and stone beds sit under scenes 1 and 2, the shimmer
lands when the panel turns on in scene 3 and the swell when the wordmark appears.
Levels are in `src/Soundtrack.tsx`.

## Reusing the pipeline for another film

1. Copy this folder, replace `src/copy/*` and the scenes in `src/scenes/`.
2. Adjust scene minimums in `src/timing.ts` and the prompts in `audio.config.json`.
3. `npm run audio`, check with `npm run stills`, then `npm run render:all`.
