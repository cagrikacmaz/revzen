/**
 * Procedural star-and-cross lattice, the eight-pointed pattern found in
 * Seljuk and Ottoman plaster window screens. Stars sit on the even cells of
 * a square grid and crosses fill the odd cells, so the cells tile exactly.
 */
export type Pt = [number, number];

export interface Cell {
  kind: 'star' | 'cross';
  center: Pt;
  points: Pt[];
  /** Grid indices, used for colour and reveal order. */
  i: number;
  j: number;
}

const TIP = Math.SQRT1_2; // star tip radius as a fraction of the grid step
const INNER = TIP * (Math.SQRT1_2 / Math.cos(Math.PI / 8));

function starPoints(cx: number, cy: number, s: number): Pt[] {
  const pts: Pt[] = [];
  for (let k = 0; k < 16; k++) {
    const a = (k * Math.PI) / 8;
    const r = (k % 2 === 0 ? TIP : INNER) * s;
    pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
  }
  return pts;
}

function crossPoints(cx: number, cy: number, s: number): Pt[] {
  const a = 0.5;
  const b = INNER * Math.sin(Math.PI / 8); // 0.207
  const t = 1 - TIP; // 0.293
  const rel: Pt[] = [
    [-a, -a], [-b, -a], [0, -t], [b, -a],
    [a, -a], [a, -b], [t, 0], [a, b],
    [a, a], [b, a], [0, t], [-b, a],
    [-a, a], [-a, b], [-t, 0], [-a, -b],
  ];
  return rel.map(([x, y]) => [cx + x * s, cy + y * s]);
}

/** All cells whose centre lies within the given box (plus one step of margin). */
export function latticeCells(x0: number, y0: number, x1: number, y1: number, s: number): Cell[] {
  const cells: Cell[] = [];
  const i0 = Math.floor(x0 / s) - 1;
  const i1 = Math.ceil(x1 / s) + 1;
  const j0 = Math.floor(y0 / s) - 1;
  const j1 = Math.ceil(y1 / s) + 1;
  for (let i = i0; i <= i1; i++) {
    for (let j = j0; j <= j1; j++) {
      const cx = i * s;
      const cy = j * s;
      const star = (((i + j) % 2) + 2) % 2 === 0;
      cells.push({
        kind: star ? 'star' : 'cross',
        center: [cx, cy],
        points: star ? starPoints(cx, cy, s) : crossPoints(cx, cy, s),
        i,
        j,
      });
    }
  }
  return cells;
}

export const pointsAttr = (pts: Pt[]) => pts.map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`).join(' ');

export const pathD = (pts: Pt[]) =>
  `M${pts.map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join('L')}Z`;

/** Pointed arch outline centred on x = 0, bottom at y = 0, opening upwards. */
export function archPath(width: number, height: number, radius = width * 0.82): { d: string; apex: number; springing: number } {
  const half = width / 2;
  const rise = Math.sqrt(radius * radius - (radius - half) * (radius - half));
  const springing = -(height - rise);
  const apex = springing - rise;
  const d = [
    `M${-half} 0`,
    `L${-half} ${springing}`,
    `A${radius} ${radius} 0 0 1 0 ${apex}`,
    `A${radius} ${radius} 0 0 1 ${half} ${springing}`,
    `L${half} 0`,
    'Z',
  ].join(' ');
  return { d, apex, springing };
}

/** Is the point inside the pointed arch from archPath? */
export function insideArch(x: number, y: number, width: number, height: number, radius = width * 0.82): boolean {
  const half = width / 2;
  const { springing } = archPath(width, height, radius);
  if (x < -half || x > half || y > 0) return false;
  if (y >= springing) return true;
  const cl = -half + radius;
  const cr = half - radius;
  const inL = (x - cl) ** 2 + (y - springing) ** 2 <= radius * radius;
  const inR = (x - cr) ** 2 + (y - springing) ** 2 <= radius * radius;
  return inL && inR;
}
