export type Lang = 'tr' | 'en';

export interface FilmCopy {
  /** Narration, one line per scene, in scene order. */
  vo: [string, string, string, string, string, string, string, string, string];
  day: { morning: string; noon: string; evening: string };
  direction: { caption: string; colourOnly: string; revzen: string };
  mount: { caption: string };
  uses: { villa: string; spa: string; office: string; clinic: string };
  closing: { tagline: string; concept: string };
}
