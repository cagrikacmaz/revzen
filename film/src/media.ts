import { ALL_FORMATS, Input, UrlSource } from 'mediabunny';
import { getStaticFiles, staticFile } from 'remotion';
import type { Lang } from './copy/types';

export const SFX = ['room', 'stone', 'shimmer', 'swell'] as const;
export type SfxName = (typeof SFX)[number];

export const voPath = (lang: Lang, i: number) => `audio/${lang}/${String(i + 1).padStart(2, '0')}.mp3`;
export const MUSIC_PATH = 'audio/music.mp3';
export const sfxPath = (name: SfxName) => `audio/sfx/${name}.mp3`;

/** Which files exist in public/, so missing audio falls back to silence. */
export function publicFiles(): Set<string> {
  return new Set(getStaticFiles().map((f) => f.name.split('\\').join('/')));
}

export async function audioSeconds(path: string): Promise<number> {
  const input = new Input({ formats: ALL_FORMATS, source: new UrlSource(staticFile(path)) });
  return input.computeDuration();
}
