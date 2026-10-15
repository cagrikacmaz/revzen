import { sunState, type SunMode } from '../lib/sun';
import { mixColor, rand } from '../lib/motion';
import { C } from '../theme';
import { BlurFilter, useUid } from './svg';
import { Plant } from './Plant';
import { FLOOR, FLOOR_FRONT } from './CeilingRoom';

/*
 * The site's wall scene: a tall panel in the left wall (x 12..56, y 130..290)
 * of a room with a low concrete ceiling. Light enters from the side, its
 * elevation follows the same sun clock as the ceiling scene.
 */
const WALL_X = 56;
const WIN_TOP = 130;
const WIN_BOTTOM = 290;
const CEIL = 48;
const PLANT_X = 150;

export function WallRoom({ minutes, mode = 'directional', exposure = 1 }: { minutes: number; mode?: SunMode; exposure?: number }) {
  const id = useUid('wr');
  const s = sunState(minutes, mode);
  const light = mixColor(s.color, s.color, 0);
  const lvl = s.level;
  const tan = Math.tan((s.wallElevation * Math.PI) / 180);
  const xAt = (fromY: number, y: number) => WALL_X + (y - fromY) / tan;

  const beam = [
    [WALL_X, WIN_TOP],
    [xAt(WIN_TOP, FLOOR_FRONT), FLOOR_FRONT],
    [xAt(WIN_BOTTOM, FLOOR_FRONT), FLOOR_FRONT],
    [WALL_X, WIN_BOTTOM],
  ];
  const near = s.wallPatchX;
  const far = s.wallPatchX + s.wallPatchWidth;
  const patch = [
    [near, FLOOR],
    [far, FLOOR],
    [xAt(WIN_TOP, FLOOR_FRONT), FLOOR_FRONT],
    [xAt(WIN_BOTTOM, FLOOR_FRONT), FLOOR_FRONT],
  ];
  const pts = (p: number[][]) => p.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
  const patchCx = Math.min(600, (near + Math.min(far, 640)) / 2);

  // Shadow of the plant: points at height h land h / tan(elevation) further into the room.
  const t = 1 / tan;
  const k = 0.1;
  const sc = 0.85;
  const plantT = `translate(${PLANT_X} ${FLOOR}) scale(${sc}) translate(-320 ${-FLOOR})`;
  const shadowMatrix = `matrix(1 0 ${-t} ${-k} ${(t * FLOOR).toFixed(2)} ${(FLOOR * (1 + k)).toFixed(2)})`;
  const wallTone = '#22262c';

  return (
    <g>
      <defs>
        <linearGradient id={`${id}-beam`} x1={WALL_X} y1="0" x2="640" y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={light} stopOpacity={0.62} />
          <stop offset="0.75" stopColor={light} stopOpacity={0.14} />
          <stop offset="1" stopColor={light} stopOpacity={0.04} />
        </linearGradient>
        <linearGradient id={`${id}-sky`} x1="0" y1={WIN_TOP} x2="0" y2={WIN_BOTTOM} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#173f7a" />
          <stop offset="0.55" stopColor={mixColor('#3d74b3', light, 0.2)} />
          <stop offset="1" stopColor={mixColor('#7fb0dc', light, 0.6)} />
        </linearGradient>
        <radialGradient id={`${id}-halo`}>
          <stop offset="0" stopColor={light} stopOpacity={0.95} />
          <stop offset="1" stopColor={light} stopOpacity={0} />
        </radialGradient>
        <clipPath id={`${id}-room`}>
          <rect x={WALL_X} y={CEIL} width={640 - WALL_X} height={FLOOR_FRONT - CEIL} />
        </clipPath>
        <clipPath id={`${id}-panel`}>
          <rect x="12" y={WIN_TOP} width={WALL_X - 12} height={WIN_BOTTOM - WIN_TOP} />
        </clipPath>
        <mask id={`${id}-lit`} maskUnits="userSpaceOnUse" x="-200" y="300" width="1200" height="120">
          <polygon points={pts(patch)} fill="#fff" filter={`url(#${id}-b4)`} />
        </mask>
        <BlurFilter id={`${id}-b1`} blur={0.8} />
        <BlurFilter id={`${id}-b4`} blur={4} />
        <BlurFilter id={`${id}-b8`} blur={8} />
        <BlurFilter id={`${id}-b16`} blur={16} />
      </defs>

      <g opacity={exposure}>
        <rect x={WALL_X} y={CEIL} width={640 - WALL_X} height={FLOOR - CEIL} fill={wallTone} />
        <rect x={WALL_X} y={FLOOR - 7} width={640 - WALL_X} height="7" fill="#1a1d22" />
        <rect x={WALL_X} y={FLOOR} width={640 - WALL_X} height={FLOOR_FRONT - FLOOR} fill="#4a3624" />
        <rect x={WALL_X} y={FLOOR_FRONT - 3} width={640 - WALL_X} height="3" fill="#33251a" />

        <g style={{ mixBlendMode: 'screen' }}>
          <rect x={WALL_X} y={CEIL} width={640 - WALL_X} height={FLOOR_FRONT - CEIL} fill={light} opacity={0.03 + 0.07 * lvl} />
        </g>

        <g style={{ mixBlendMode: 'screen' }} clipPath={`url(#${id}-room)`}>
          <polygon points={pts(patch)} fill={light} opacity={0.4 + 0.5 * lvl} filter={`url(#${id}-b4)`} />
          <ellipse cx={patchCx} cy={(FLOOR + FLOOR_FRONT) / 2} rx={Math.min(260, (far - near) / 2 + 40)} ry="20" fill={light} opacity={0.3 * lvl} filter={`url(#${id}-b16)`} />
        </g>

        <g mask={`url(#${id}-lit)`} opacity={0.45 + 0.4 * lvl}>
          <g transform={shadowMatrix} filter={`url(#${id}-b1)`}>
            <Plant silhouette transform={plantT} />
            <LoungeChair silhouette />
          </g>
        </g>
        <ellipse cx={PLANT_X} cy={FLOOR + 1.5} rx="26" ry="3" fill={C.shadow} opacity="0.5" />
        <ellipse cx="470" cy={FLOOR + 1.5} rx="66" ry="3.5" fill={C.shadow} opacity="0.45" />

        <LoungeChair />
        <Plant transform={plantT} />

        <g style={{ mixBlendMode: 'screen' }} clipPath={`url(#${id}-room)`}>
          <polygon points={pts(beam)} fill={`url(#${id}-beam)`} opacity={0.25 + 0.75 * lvl} filter={`url(#${id}-b4)`} />
        </g>
      </g>

      {/* Section cut: thick left wall holding the panel, low concrete ceiling */}
      <rect x="-26" y="-16" width={WALL_X + 26} height={FLOOR_FRONT + 40} fill={C.surface} />
      <rect x="640" y="-16" width="26" height={FLOOR_FRONT + 40} fill={C.surface} />
      <Concrete id={id} />
      <rect x="-26" y={FLOOR_FRONT} width="692" height="24" fill={C.surface} />
      <line x1={WALL_X} y1={CEIL} x2="640" y2={CEIL} stroke={C.ceilingLine} strokeWidth="1.5" />
      <line x1={WALL_X} y1={CEIL} x2={WALL_X} y2={FLOOR_FRONT} stroke={C.ceilingLine} strokeWidth="1.5" />
      <line x1="640" y1={CEIL} x2="640" y2={FLOOR_FRONT} stroke={C.ceilingLine} strokeWidth="1.5" />
      <line x1={WALL_X} y1={FLOOR_FRONT} x2="640" y2={FLOOR_FRONT} stroke={C.ceilingLine} strokeWidth="1.5" />

      <rect x="12" y={WIN_TOP} width={WALL_X - 12} height={WIN_BOTTOM - WIN_TOP} fill="#060a12" />
      <g clipPath={`url(#${id}-panel)`}>
        <rect x="12" y={WIN_TOP} width={WALL_X - 12} height={WIN_BOTTOM - WIN_TOP} fill={`url(#${id}-sky)`} />
        {mode === 'directional' && (
          <g transform={`translate(${s.wallDiscX.toFixed(1)} ${s.wallDiscY.toFixed(1)})`}>
            <circle cx="34" cy="210" r="24" fill={`url(#${id}-halo)`} />
            <circle cx="34" cy="210" r="7" fill="#fffaf0" />
          </g>
        )}
      </g>
      <rect x="12" y={WIN_TOP} width={WALL_X - 12} height={WIN_BOTTOM - WIN_TOP} fill="none" stroke={C.frame} strokeWidth="2" />
      <ellipse cx={WALL_X + 2} cy="210" rx="7" ry="80" fill={light} opacity={0.5 * lvl} filter={`url(#${id}-b8)`} style={{ mixBlendMode: 'screen' }} />
    </g>
  );
}

function Concrete({ id }: { id: string }) {
  return (
    <g>
      <rect x="-26" y="-16" width="692" height={CEIL + 16} fill="#2a2f37" />
      {Array.from({ length: 70 }, (_, i) => (
        <circle key={i} cx={-20 + rand(i + 5) * 680} cy={-12 + rand(i + 77) * (CEIL + 8)} r={0.6 + rand(i + 33) * 1.1} fill={rand(i + 9) > 0.5 ? '#3a4049' : '#21252c'} />
      ))}
      {[120, 300, 480].map((x) => (
        <line key={x} x1={x} y1="-16" x2={x} y2={CEIL} stroke="#20242a" strokeWidth="1" />
      ))}
    </g>
  );
}

function LoungeChair({ silhouette = false }: { silhouette?: boolean }) {
  const f = (c: string) => (silhouette ? C.shadow : c);
  return (
    <g>
      <path d="M408 300 Q 404 284 420 282 L 520 282 Q 534 284 530 300 L 526 330 L 412 330 Z" fill={f('#8a7a62')} />
      <rect x="402" y="318" width="136" height="20" rx="7" fill={f('#b5a487')} />
      <rect x="410" y="338" width="4" height="14" fill={f('#3a2a1c')} />
      <rect x="526" y="338" width="4" height="14" fill={f('#3a2a1c')} />
    </g>
  );
}
