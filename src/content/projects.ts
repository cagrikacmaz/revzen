import type { Mount } from './product';

export interface Project {
  title: { tr: string; en: string };
  city: string;
  space: 'home' | 'villa' | 'hotel' | 'office' | 'clinic' | 'shop' | 'project';
  mount: Mount;
  /** Path inside public/, e.g. 'images/projects/example.jpg'. */
  image: string;
  year: number;
}

/** Real installations only. The section stays hidden while this list is empty. */
export const projects: Project[] = [];
