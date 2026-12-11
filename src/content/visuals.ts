export interface VisualImage {
  /** Path inside public/, e.g. 'images/ceiling.jpg'. */
  src: string;
  width: number;
  height: number;
  alt: { tr: string; en: string };
  /** 'photo' is a real installation, 'render' gets a "rendered image" caption. */
  kind: 'photo' | 'render';
}

/** Fill in an entry to replace that illustration with a picture. */
export const visuals: Record<'hero' | 'ceiling' | 'wall', VisualImage | null> = {
  hero: null,
  ceiling: null,
  wall: null,
};
