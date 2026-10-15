import { C } from '../theme';

/** Plant from the site's sun clock, standing on the floor line at x 320. */
export const PLANT_X = 320;

export function Plant({ silhouette = false, transform }: { silhouette?: boolean; transform?: string }) {
  const f = (c: string) => (silhouette ? C.shadow : c);
  return (
    <g transform={transform}>
      <path d="M320 300 C 300 280, 282 262, 268 246 C 292 250, 312 266, 320 300 Z" fill={f(C.leaf)} />
      <path d="M320 300 C 338 276, 356 258, 372 250 C 360 274, 340 290, 320 300 Z" fill={f(C.leafLight)} />
      <path d="M320 302 C 316 276, 318 258, 324 242 C 334 262, 330 282, 320 302 Z" fill={f(C.leaf)} />
      <path d="M320 304 C 304 292, 290 286, 276 284 C 292 300, 306 304, 320 304 Z" fill={f(C.leafLight)} />
      <path d="M320 304 C 336 294, 350 290, 364 290 C 350 304, 334 306, 320 304 Z" fill={f(C.leaf)} />
      <path d="M292 312 H348 L342 352 H298 Z" fill={f(C.pot)} />
      <rect x="288" y="306" width="64" height="8" rx="2" fill={f(C.potRim)} />
    </g>
  );
}
