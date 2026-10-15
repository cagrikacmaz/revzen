import { useCurrentFrame } from 'remotion';
import { LatticeWindow, useLatticeLayout } from '../components/LatticeWindow';
import { Stage } from '../components/Stage';
import { BlurFilter, useUid } from '../components/svg';
import type { SceneProps } from '../Film';
import { pointsAttr } from '../lib/lattice';
import { clamp01, noise1, rand, ramp, sec } from '../lib/motion';
import { useLayout } from '../layout';

const WIN_W = 400;
const WIN_H = 600;
const STEP = 58;
const BASE_Y = 820;

/** Scene 2: a plaster revzen draws itself, glass fills in, light reaches a stone floor, then a dome. */
export function Heritage({ duration }: SceneProps) {
  const f = useCurrentFrame();
  const at = (a: number, b: number) => ramp(f, sec(a), sec(b));
  const id = useUid('hr');
  const { portrait } = useLayout();

  const draw = at(0.3, 2.8);
  const fill = at(2.2, 4.4);
  const glow = at(3.2, 5.0);
  const tiltStart = Math.min(5.0, duration / 30 - 3.0);
  const tilt = ramp(f, sec(tiltStart), duration + sec(0.6));
  const ty = tilt * 1000;
  const dome = at(tiltStart + 0.6, tiltStart + 2.4);

  return (
    <Stage background="#080d18" vignette={0.7}>
      <defs>
        <linearGradient id={`${id}-wall`} x1="0" y1="-1100" x2="0" y2={BASE_Y} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#0a101c" />
          <stop offset="1" stopColor="#0e1626" />
        </linearGradient>
        <linearGradient id={`${id}-floor`} x1="0" y1={BASE_Y} x2="0" y2="1080" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#141d2c" />
          <stop offset="1" stopColor="#0c1320" />
        </linearGradient>
        <radialGradient id={`${id}-pool`} cx="1010" cy="950" r="520" gradientUnits="userSpaceOnUse" gradientTransform="translate(1010 950) scale(1 0.32) translate(-1010 -950)">
          <stop offset="0" stopColor="#ffb65c" stopOpacity="0.32" />
          <stop offset="1" stopColor="#ffb65c" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}-shaft`} x1="0" y1="220" x2="0" y2="1060" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#ffcf8a" stopOpacity="0.12" />
          <stop offset="1" stopColor="#ffcf8a" stopOpacity="0.02" />
        </linearGradient>
        <BlurFilter id={`${id}-b5`} blur={5} />
        <BlurFilter id={`${id}-b24`} blur={24} />
      </defs>

      <g transform={`translate(${portrait ? -420 : 0} ${(ty + (portrait ? 420 : 0)).toFixed(1)})`}>
        {/* Wall and stone floor */}
        <rect x="0" y="-1100" width="1920" height={BASE_Y + 1100} fill={`url(#${id}-wall)`} />
        <StoneCourses />
        <rect x="0" y={BASE_Y} width="1920" height="1200" fill={`url(#${id}-floor)`} />
        <FloorJoints />

        {/* Light shaft from the window to the floor */}
        <polygon points={`760,${BASE_Y - 420} 1160,${BASE_Y - 420} 1500,1080 680,1080`} fill={`url(#${id}-shaft)`} opacity={glow} filter={`url(#${id}-b24)`} style={{ mixBlendMode: 'screen' }} />
        <rect x="0" y={BASE_Y} width="1920" height="400" fill={`url(#${id}-pool)`} opacity={glow} style={{ mixBlendMode: 'screen' }} />
        <FloorPattern fill={fill} glow={glow} drift={f / 30} blurId={`${id}-b5`} />

        <g transform={`translate(960 ${BASE_Y})`}>
          <LatticeWindow width={WIN_W} height={WIN_H} step={STEP} draw={draw} fill={fill} glow={glow} />
        </g>

        {/* Dome above */}
        <Dome opacity={dome} frame={f} />
      </g>
    </Stage>
  );
}

function StoneCourses() {
  const rows = Array.from({ length: 12 }, (_, i) => BASE_Y - 70 - i * 92);
  return (
    <g stroke="#131c2c" strokeWidth="1.5" opacity="0.9">
      {rows.map((y) => (
        <line key={y} x1="0" y1={y} x2="1920" y2={y} />
      ))}
    </g>
  );
}

function FloorJoints() {
  const ys = [836, 858, 886, 922, 968, 1026, 1100, 1196, 1320, 1480];
  return (
    <g stroke="#1b2536" strokeWidth="1.2">
      {ys.map((y) => (
        <line key={y} x1="0" y1={y} x2="1920" y2={y} />
      ))}
      {Array.from({ length: 15 }, (_, i) => {
        const x = -400 + i * 200;
        return <line key={i} x1={960 + (x - 960) * 0.42} y1={BASE_Y} x2={960 + (x - 960) * 4.4} y2="1780" />;
      })}
    </g>
  );
}

/** The window's glass cells projected onto the floor: flattened, sheared along the light, drifting. */
function FloorPattern({ fill, glow, drift, blurId }: { fill: number; glow: number; drift: number; blurId: string }) {
  const { cells } = useLatticeLayout(WIN_W, WIN_H, STEP);
  if (glow <= 0) return null;
  const shear = 0.42 + 0.04 * Math.sin(drift * 0.5);
  const e = 960 + 40 + drift * 7;
  const m = `matrix(1.45 0 ${-shear} -0.37 ${e.toFixed(1)} ${BASE_Y + 16})`;
  return (
    <g transform={m} style={{ mixBlendMode: 'screen' }} opacity={glow * 0.9} filter={`url(#${blurId})`}>
      {cells.map((c, i) => {
        const g = clamp01((fill - c.fillAt * 0.78) / 0.22);
        if (g <= 0) return null;
        const [cx, cy] = c.center;
        const pts = c.points.map(([x, y]) => [cx + (x - cx) * 0.84, cy + (y - cy) * 0.84] as [number, number]);
        return <polygon key={i} points={pointsAttr(pts)} fill={c.color} opacity={0.55 * g} />;
      })}
    </g>
  );
}

const DOME_CX = 960;
const DOME_CY = -200;
const DOME_R = 560;
const RAY = (14 * Math.PI) / 180;

function Dome({ opacity, frame }: { opacity: number; frame: number }) {
  const id = useUid('dm');
  if (opacity <= 0) return null;
  const oculi = Array.from({ length: 7 }, (_, i) => {
    const a = ((-150 + i * 20) * Math.PI) / 180;
    return [DOME_CX + DOME_R * 0.86 * Math.cos(a), DOME_CY + DOME_R * 0.86 * Math.sin(a)] as [number, number];
  });
  const dx = Math.sin(RAY);
  const dy = Math.cos(RAY);
  const len = 1150;
  const dust = Array.from({ length: 260 }, (_, i) => {
    const x0 = 420 + rand(i + 1) * 1080;
    const y0 = -760 + rand(i + 501) * 1500;
    const t = frame / 30;
    const x = x0 + (noise1(t * 0.35, i) - 0.5) * 40 + t * 3;
    const y = y0 - t * 6 + (noise1(t * 0.3, i + 300) - 0.5) * 30;
    // Brighter inside a beam.
    let lit = 0;
    for (const [ox, oy] of oculi) {
      const along = (x - ox) * dx + (y - oy) * dy;
      if (along < 0 || along > len) continue;
      const across = Math.abs((x - ox) * dy - (y - oy) * dx);
      const half = 4 + along * 0.016;
      lit = Math.max(lit, clamp01(1 - across / (half * 1.6)));
    }
    return { x, y, r: 0.9 + rand(i + 909) * 1.6, a: 0.08 + 0.85 * lit };
  });
  return (
    <g opacity={opacity}>
      <defs>
        <linearGradient id={`${id}-ray`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffe3b5" stopOpacity="0.55" />
          <stop offset="1" stopColor="#ffb65c" stopOpacity="0" />
        </linearGradient>
        <radialGradient id={`${id}-haze`} cx={DOME_CX} cy={DOME_CY - 200} r="760" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#ffb65c" stopOpacity="0.08" />
          <stop offset="1" stopColor="#ffb65c" stopOpacity="0" />
        </radialGradient>
        <BlurFilter id={`${id}-b3`} blur={3} />
        <BlurFilter id={`${id}-b10`} blur={10} />
      </defs>
      <rect x="0" y="-1100" width="1920" height="1300" fill={`url(#${id}-haze)`} />
      {/* Drum and dome outline */}
      <path d={`M${DOME_CX - DOME_R} ${DOME_CY} A${DOME_R} ${DOME_R} 0 0 1 ${DOME_CX + DOME_R} ${DOME_CY}`} fill="#0c1424" stroke="#2c4062" strokeWidth="3" />
      <path d={`M${DOME_CX - DOME_R + 26} ${DOME_CY} A${DOME_R - 26} ${DOME_R - 26} 0 0 1 ${DOME_CX + DOME_R - 26} ${DOME_CY}`} fill="none" stroke="#1d2e4a" strokeWidth="2" />
      <rect x={DOME_CX - DOME_R - 30} y={DOME_CY} width={DOME_R * 2 + 60} height="26" fill="#121c2e" stroke="#2c4062" strokeWidth="2" />
      <line x1={DOME_CX - DOME_R - 30} y1={DOME_CY + 26} x2={DOME_CX - DOME_R - 30} y2={BASE_Y} stroke="#1d2e4a" strokeWidth="2" />
      <line x1={DOME_CX + DOME_R + 30} y1={DOME_CY + 26} x2={DOME_CX + DOME_R + 30} y2={BASE_Y} stroke="#1d2e4a" strokeWidth="2" />

      {/* Beams */}
      <g style={{ mixBlendMode: 'screen' }} filter={`url(#${id}-b3)`}>
        {oculi.map(([x, y], i) => {
          const w0 = 4;
          const w1 = 4 + len * 0.016;
          const nx = dy;
          const ny = -dx;
          const ex = x + dx * len;
          const ey = y + dy * len;
          const p = [
            [x + nx * w0, y + ny * w0],
            [x - nx * w0, y - ny * w0],
            [ex - nx * w1, ey - ny * w1],
            [ex + nx * w1, ey + ny * w1],
          ];
          const flick = 0.85 + 0.15 * noise1(frame / 20, i + 40);
          return (
            <polygon
              key={i}
              points={p.map(([a, b]) => `${a.toFixed(1)},${b.toFixed(1)}`).join(' ')}
              fill={`url(#${id}-ray)`}
              opacity={0.5 * flick}
            />
          );
        })}
      </g>
      {/* Openings */}
      {oculi.map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r="16" fill="#ffd7a0" opacity="0.3" filter={`url(#${id}-b10)`} />
          <circle cx={x} cy={y} r="5.5" fill="#fff3dd" />
        </g>
      ))}
      {/* Dust */}
      {dust.map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r={p.r} fill="#ffe6c0" opacity={p.a} />
      ))}
    </g>
  );
}
