/**
 * Scene timing shared by the compositions and the audio script.
 * Pure TypeScript so it also runs under Node.
 */
import type { Lang } from './copy/types';

export const FPS = 30;

export const SCENE_KEYS = [
  'windowless',
  'heritage',
  'reveal',
  'day',
  'direction',
  'mount',
  'uses',
  'opportunity',
  'closing',
] as const;
export type SceneKey = (typeof SCENE_KEYS)[number];

/** Minimum scene lengths in seconds, in scene order. */
export const SCENE_MIN_SECONDS = [7, 8, 7, 8, 8, 8, 14, 9, 6];

/** Narration starts this far into its scene. */
export const VO_LEAD = 0.4;
/** Breathing room added after each narration line. */
export const VO_BREATH = 1.2;
/** Each scene keeps running this long under the next one while it fades in. */
export const CROSSFADE = 0.6;

/** Placeholder speaking rates used before the narration exists. */
export const WORDS_PER_SECOND: Record<Lang, number> = { tr: 2.4, en: 2.6 };

export const estimateVoSeconds = (line: string, lang: Lang) =>
  line.trim().split(/\s+/).length / WORDS_PER_SECOND[lang];

export interface SceneSlot {
  key: SceneKey;
  /** Index of the scene's narration line, which stays fixed when a cut leaves scenes out. */
  line: number;
  from: number;
  duration: number;
  voFrom: number;
  voDuration: number;
}

export interface Schedule {
  scenes: SceneSlot[];
  total: number;
}

/** Scenes left out of the customer cut. */
export const CUSTOMER_SKIP: SceneKey[] = ['opportunity'];

export function buildSchedule(voSeconds: number[], skip: SceneKey[] = []): Schedule {
  let from = 0;
  const scenes = SCENE_KEYS.map((key, i) => ({ key, i })).filter(({ key }) => !skip.includes(key)).map(({ key, i }) => {
    const seconds = Math.max(SCENE_MIN_SECONDS[i], voSeconds[i] + VO_BREATH);
    const duration = Math.ceil(seconds * FPS);
    const slot: SceneSlot = {
      key,
      line: i,
      from,
      duration,
      voFrom: from + Math.round(VO_LEAD * FPS),
      voDuration: Math.ceil(voSeconds[i] * FPS),
    };
    from += duration;
    return slot;
  });
  return { scenes, total: from };
}
