import { useCurrentFrame } from 'remotion';
import { Caption } from '../components/Caption';
import { Stage } from '../components/Stage';
import { BlurFilter, useUid } from '../components/svg';
import { COPY } from '../copy';
import type { SceneProps } from '../Film';
import { clamp01, noise1, ramp, sec } from '../lib/motion';
import { C } from '../theme';
import { useLayout } from '../layout';

/*
 * Four line-art interiors in one-point perspective. Room space:
 * x -1..1 (width), y 0..1 (floor to ceiling), z 0..1 (front to back wall).
 */
type V3 = [number, number, number];
const CX = 960;
const CY = 460;
const HW = 720;
const HH = 380;
const DEPTH = 1.35;

const proj = ([x, y, z]: V3): [number, number] => {
  const s = 1 / (1 + DEPTH * z);
  return [CX + x * HW * s, CY + (0.5 - y) * 2 * HH * s];
};
const pts = (vs: V3[]) => vs.map((v) => proj(v).map((n) => n.toFixed(1)).join(',')).join(' ');

const LINE = '#4d6690';
const LINE_SOFT = '#2f4466';

function Quad({ v, fill = 'none', stroke = LINE, width = 2, opacity = 1 }: { v: V3[]; fill?: string; stroke?: string; width?: number; opacity?: number }) {
  return <polygon points={pts(v)} fill={fill} stroke={stroke} strokeWidth={width} strokeLinejoin="round" opacity={opacity} />;
}

function Line({ a, b, stroke = LINE_SOFT, width = 1.5 }: { a: V3; b: V3; stroke?: string; width?: number }) {
  const [x1, y1] = proj(a);
  const [x2, y2] = proj(b);
  return <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={stroke} strokeWidth={width} />;
}

/** Solid box drawn as its three visible faces (front, top, side facing the centre). */
function Box({ x0, x1, y0, y1, z0, z1, fill = C.room, stroke = LINE }: { x0: number; x1: number; y0: number; y1: number; z0: number; z1: number; fill?: string; stroke?: string }) {
  const sideX = (x0 + x1) / 2 < 0 ? x1 : x0;
  return (
    <g>
      <Quad v={[[sideX, y0, z0], [sideX, y0, z1], [sideX, y1, z1], [sideX, y1, z0]]} fill={fill} stroke={stroke} />
      <Quad v={[[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]]} fill={fill} stroke={stroke} />
      <Quad v={[[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]]} fill={fill} stroke={stroke} />
    </g>
  );
}

/** Light from the ceiling panel: direction per unit of drop. */
const DIR = { x: 0.32, z: -0.12 };
const PANEL: V3[] = [
  [-0.32, 1, 0.38],
  [0.32, 1, 0.38],
  [0.32, 1, 0.66],
  [-0.32, 1, 0.66],
];
/** Where light from a panel point lands on a surface at height h. */
const land = ([x, , z]: V3, h = 0): V3 => [x + DIR.x * (1 - h), h, z + DIR.z * (1 - h)];

function hull(p: Array<[number, number]>) {
  const s = [...p].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cross = (o: number[], a: number[], b: number[]) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lower: Array<[number, number]> = [];
  for (const q of s) {
    while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], q) <= 0) lower.pop();
    lower.push(q);
  }
  const upper: Array<[number, number]> = [];
  for (const q of [...s].reverse()) {
    while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], q) <= 0) upper.pop();
    upper.push(q);
  }
  return [...lower.slice(0, -1), ...upper.slice(0, -1)];
}

function Shell({ plaster = false, stone = false }: { plaster?: boolean; stone?: boolean }) {
  const back: V3[] = [[-1, 0, 1], [1, 0, 1], [1, 1, 1], [-1, 1, 1]];
  const floor: V3[] = [[-1, 0, 0], [1, 0, 0], [1, 0, 1], [-1, 0, 1]];
  const ceil: V3[] = [[-1, 1, 0], [1, 1, 0], [1, 1, 1], [-1, 1, 1]];
  const left: V3[] = [[-1, 0, 0], [-1, 0, 1], [-1, 1, 1], [-1, 1, 0]];
  const right: V3[] = [[1, 0, 0], [1, 0, 1], [1, 1, 1], [1, 1, 0]];
  const wallFill = plaster ? '#1a2333' : '#111b2e';
  return (
    <g>
      <Quad v={ceil} fill="#0e1729" stroke={LINE_SOFT} />
      <Quad v={left} fill="#0f192b" stroke={LINE_SOFT} />
      <Quad v={right} fill="#0f192b" stroke={LINE_SOFT} />
      <Quad v={back} fill={wallFill} stroke={LINE} />
      <Quad v={floor} fill={stone ? '#151d2b' : '#111a2a'} stroke={LINE} />
      {stone &&
        [0.2, 0.4, 0.6, 0.8].map((z) => <Line key={z} a={[-1, 0, z]} b={[1, 0, z]} />)}
      {stone &&
        [-0.6, -0.2, 0.2, 0.6].map((x) => <Line key={x} a={[x, 0, 0]} b={[x, 0, 1]} />)}
    </g>
  );
}

function Villa({ light }: { light: number }) {
  const id = useUid('vl');
  return (
    <g>
      <Shell plaster stone />
      {/* Rug, side table, reading chair */}
      <Quad v={[[0.0, 0.002, 0.25], [0.75, 0.002, 0.25], [0.75, 0.002, 0.62], [0.0, 0.002, 0.62]]} fill="#1d2738" stroke={LINE_SOFT} />
      <Box x0={-0.02} x1={0.14} y0={0} y1={0.2} z0={0.42} z1={0.52} />
      <Box x0={0.28} x1={0.66} y0={0} y1={0.16} z0={0.34} z1={0.6} fill="#1a2436" />
      <Box x0={0.28} x1={0.66} y0={0.16} y1={0.42} z0={0.56} z1={0.62} fill="#1a2436" />
      <Box x0={0.26} x1={0.32} y0={0} y1={0.26} z0={0.34} z1={0.62} fill="#1a2436" />
      <Box x0={0.62} x1={0.68} y0={0} y1={0.26} z0={0.34} z1={0.62} fill="#1a2436" />
      {/* Niche in the back wall */}
      <Quad v={[[-0.62, 0.28, 1], [-0.34, 0.28, 1], [-0.34, 0.72, 1], [-0.62, 0.72, 1]]} stroke={LINE} />
      <Lit id={id} light={light} />
    </g>
  );
}

/** Light drawn last so it falls over furniture lines. */
function Lit({ id, light, h = 0 }: { id: string; light: number; h?: number }) {
  const beamPts = hull([...PANEL, ...PANEL.map((p) => land(p, h))].map(proj));
  const patch = PANEL.map((p) => land(p, h));
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#173f7a" />
          <stop offset="1" stopColor="#7fb0dc" />
        </linearGradient>
        <linearGradient id={`${id}-beam`} x1="0" y1={proj(PANEL[0])[1]} x2="0" y2={proj(land(PANEL[0], h))[1]} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#ffd9a0" stopOpacity="0.5" />
          <stop offset="1" stopColor="#ffb65c" stopOpacity="0.14" />
        </linearGradient>
        <BlurFilter id={`${id}-p6`} blur={6} />
        <BlurFilter id={`${id}-p20`} blur={20} />
      </defs>
      <g style={{ mixBlendMode: 'screen' }} opacity={light}>
        <polygon points={pts(patch)} fill="#ffc47a" opacity="0.45" filter={`url(#${id}-p6)`} />
        <polygon points={pts(patch)} fill="#ffb65c" opacity="0.3" filter={`url(#${id}-p20)`} />
        <polygon points={beamPts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ')} fill={`url(#${id}-beam)`} filter={`url(#${id}-p6)`} />
      </g>
      <Quad v={PANEL} fill={`url(#${id}-sky)`} stroke="#6f8bb8" width={2} />
    </g>
  );
}

function Spa({ light, t }: { light: number; t: number }) {
  const id = useUid('sp');
  // Steam: soft wisps rising from the platform, brighter where they cross the beam.
  const wisps = Array.from({ length: 8 }, (_, i) => {
    const phase = (t * 0.16 + i / 8) % 1;
    const x0 = -0.32 + (i % 4) * 0.2 + (i > 3 ? 0.08 : 0);
    const pts3: V3[] = Array.from({ length: 18 }, (_, k) => {
      const h = 0.22 + phase * 0.42 + k * 0.022;
      const sway = Math.sin(k * 0.45 + t * 0.9 + i * 1.7) * 0.035 + (noise1(t * 0.25 + i, i) - 0.5) * 0.08;
      return [x0 + sway + k * 0.006, h, 0.5];
    });
    const xy = pts3.map(proj);
    const d = `M${xy.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L')}`;
    const fade = Math.sin(Math.PI * phase);
    return { d, a: fade };
  });
  return (
    <g>
      <Shell plaster />
      {/* Marble platform and wall basins */}
      <Box x0={-0.55} x1={0.55} y0={0} y1={0.2} z0={0.3} z1={0.7} fill="#1e2838" stroke="#6a7fa3" />
      <Quad v={[[-0.48, 0.2, 0.36], [0.48, 0.2, 0.36], [0.48, 0.2, 0.64], [-0.48, 0.2, 0.64]]} stroke={LINE_SOFT} />
      <Box x0={-0.98} x1={-0.86} y0={0.2} y1={0.32} z0={0.45} z1={0.6} />
      <Box x0={0.86} x1={0.98} y0={0.2} y1={0.32} z0={0.45} z1={0.6} />
      <Lit id={id} light={light} h={0.2} />
      <g style={{ mixBlendMode: 'screen' }} filter={`url(#${id}-st)`}>
        <defs>
          <BlurFilter id={`${id}-st`} blur={12} />
        </defs>
        {wisps.map((w, i) => (
          <path key={i} d={w.d} fill="none" stroke="#f3e6d3" strokeWidth="26" strokeLinecap="round" strokeLinejoin="round" opacity={0.13 * w.a * light} />
        ))}
      </g>
    </g>
  );
}

function Office({ light }: { light: number }) {
  const id = useUid('of');
  const chairs = [0.28, 0.42, 0.56, 0.7];
  return (
    <g>
      <Shell />
      {/* Chairs behind the table first, table, then front chairs */}
      {chairs.map((z) => (
        <Box key={`r${z}`} x0={0.34} x1={0.46} y0={0} y1={0.36} z0={z - 0.04} z1={z + 0.04} fill="#141f33" />
      ))}
      <Box x0={-0.3} x1={0.3} y0={0.27} y1={0.3} z0={0.2} z1={0.8} fill="#1b273c" stroke="#6a7fa3" />
      <Line a={[-0.24, 0, 0.26]} b={[-0.24, 0.27, 0.26]} stroke={LINE} />
      <Line a={[0.24, 0, 0.26]} b={[0.24, 0.27, 0.26]} stroke={LINE} />
      {chairs.map((z) => (
        <Box key={`l${z}`} x0={-0.46} x1={-0.34} y0={0} y1={0.36} z0={z - 0.04} z1={z + 0.04} fill="#141f33" />
      ))}
      {/* Screen on the back wall */}
      <Quad v={[[-0.3, 0.42, 1], [0.3, 0.42, 1], [0.3, 0.74, 1], [-0.3, 0.74, 1]]} fill="#0b1322" stroke={LINE} />
      <Lit id={id} light={light} />
    </g>
  );
}

function Clinic({ light }: { light: number }) {
  const id = useUid('cl');
  const [cx0, cy0] = proj([0.92, 0.95, 0.15]);
  const [cx1, cy1] = proj([0.92, 0.05, 0.15]);
  return (
    <g>
      <Shell plaster />
      {/* Bed with headboard, pillow and folded blanket */}
      <Box x0={-0.5} x1={0.1} y0={0} y1={0.24} z0={0.3} z1={0.88} fill="#1b2638" stroke="#6a7fa3" />
      <Box x0={-0.52} x1={0.12} y0={0} y1={0.46} z0={0.88} z1={0.92} fill="#18233a" />
      <Box x0={-0.42} x1={0.02} y0={0.24} y1={0.3} z0={0.74} z1={0.86} fill="#26324a" stroke="#8193b5" />
      <Box x0={-0.5} x1={0.1} y0={0.24} y1={0.27} z0={0.3} z1={0.5} fill="#2a3550" stroke="#8193b5" />
      {/* Bedside cabinet */}
      <Box x0={0.24} x1={0.42} y0={0} y1={0.26} z0={0.78} z1={0.9} />
      {/* Soft curtain folds on the right wall */}
      {[0, 1, 2, 3, 4].map((k) => (
        <path
          key={k}
          d={`M${cx0 - k * 10} ${cy0 + k * 4} C ${cx0 - k * 10 - 12} ${(cy0 + cy1) / 2}, ${cx1 - k * 10 + 12} ${(cy0 + cy1) / 2}, ${cx1 - k * 10} ${cy1 - k * 4}`}
          fill="none"
          stroke={LINE}
          strokeWidth="1.6"
        />
      ))}
      <Lit id={id} light={light} />
    </g>
  );
}

/** Scene 7: villa, spa and hammam, office, clinic. */
export function Uses({ lang, duration }: SceneProps) {
  const f = useCurrentFrame();
  const copy = COPY[lang].uses;
  const { portrait } = useLayout();
  const frameT = portrait ? `translate(${540 - 960 * 0.72} ${900 - 460 * 0.72}) scale(0.72)` : undefined;
  const slot = duration / 4;
  const fade = sec(0.7);
  const items = [
    { label: copy.villa, el: (l: number) => <Villa light={l} /> },
    { label: copy.spa, el: (l: number) => <Spa light={l} t={f / 30} /> },
    { label: copy.office, el: (l: number) => <Office light={l} /> },
    { label: copy.clinic, el: (l: number) => <Clinic light={l} /> },
  ];
  return (
    <Stage
      overlay={items.map((it, i) => (
        <Caption key={it.label} text={it.label} variant="label" size={34} from={Math.round(i * slot + sec(0.25))} to={Math.round((i + 1) * slot + (i === 3 ? 0 : sec(0.1)))} y={portrait ? 1330 : 968} />
      ))}
    >
      {items.map((it, i) => {
        const a = i * slot;
        const b = (i + 1) * slot;
        const opacity = i === 0 ? 1 - ramp(f, b, b + fade) : Math.min(ramp(f, a, a + fade), i === 3 ? 1 : 1 - ramp(f, b, b + fade));
        if (opacity <= 0) return null;
        const local = clamp01((f - a) / (b - a + fade));
        const dx = 50 - local * 100;
        const light = 0.75 + 0.25 * Math.sin(Math.PI * local);
        return (
          <g key={i} opacity={opacity} transform={frameT}>
            <g transform={`translate(${dx.toFixed(1)} 0)`}>{it.el(light)}</g>
          </g>
        );
      })}
    </Stage>
  );
}
