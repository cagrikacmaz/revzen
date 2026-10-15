import { en } from './en';
import { tr } from './tr';
import type { FilmCopy, Lang } from './types';

export const COPY: Record<Lang, FilmCopy> = { tr, en };
export type { FilmCopy, Lang };
