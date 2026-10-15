import { sunState, type SunMode } from '../lib/sun';
import { mixColor, rand, smoothstep } from '../lib/motion';
import { latticeCells, pointsAttr } from '../lib/lattice';
import { C } from '../theme';
import { BlurFilter, useUid } from './svg';
import { Plant, PLANT_X } from './Plant';

/*
 * Apartment room in the site's 640 x 400 cross-section units:
 * ceiling underside at y 48, floor line at y 352, panel recess 180..460.
 * A shallow floor band (352..374) stands in for floor depth so the light
 * patch and shadows can lie on it.
 */
export const FLOOR = 352;
export const FLOOR_FRONT = 374;
const CEIL = 48;
const PANEL_X0 = 180;
const PANEL_X1 = 460;

export interface CeilingRoomProps {
  minutes: number;
  mode?: SunMode;
  /** Daylight through the panel, 0..1. */
  daylight?: number;
  /** Panel recess and frame visible, 0..1. */
  panel?: number;
  /** Sky inside the panel lit, 0..1. */
  sky?: number;
  /** Surfaces: 0 cold grey, 1 warm wood and linen. */
  warmth?: number;
  /** Cold ceiling fixture level, 0..1. */
  fixture?: number;
  /** Exterior city silhouettes, 0..1. */
  city?: number;
  /** Also draw towers behind the room, visible above the ceiling (vertical framing). */
  cityBehind?: boolean;
  /** Extra dimming of the whole room, 0..1 (1 = normal). */
  exposure?: number;
  /** How far the beam has travelled from the panel to the floor, 0..1. */
  reach?: number;
  /** Plaster lattice lines over the panel, 0..1. */
  pattern?: number;
}

export function CeilingRoom({
  minutes,
  mode = 'directional',
  daylight = 1,
  panel = 1,
  sky = 1,
  warmth = 1,
  fixture = 0,
  city = 0,
  cityBehind = false,
  exposure = 1,
  reach = 1,
  pattern = 0,
}: CeilingRoomProps) {
  const id = useUid('cr');
  const s = sunState(minutes, mode);
  const light = mixColor(s.color, s.color, 0);
  const tan = Math.tan((s.angle * Math.PI) / 180);
  const lvl = s.level;
  const d = daylight;
  const landed = d * smoothstep(0.75, 1, reach);
  const beamEnd = CEIL + reach * (FLOOR_FRONT - CEIL);

  const wall = mixColor('#1f2631', '#211d1a', warmth);
  const floorTop = mixColor('#262c36', '#5a3f27', warmth);
  const floorFront = mixColor('#1d222b', '#3f2b1b', warmth);
  const linen = mixColor('#3a404b', '#b5a487', warmth);
  const linenDark = mixColor('#2c313b', '#8a7a62', warmth);
  const wood = mixColor('#29303b', '#4b3424', warmth);

  // Beam and patch geometry from the site's model.
  const shiftAt = (y: number) => tan * (y - CEIL);
  const beam = [
    [PANEL_X0, CEIL],
    [PANEL_X1, CEIL],
    [PANEL_X1 + shiftAt(beamEnd), beamEnd],
    [PANEL_X0 + shiftAt(beamEnd), beamEnd],
  ];
  const core = [
    [PANEL_X0 + 40, CEIL],
    [PANEL_X1 - 40, CEIL],
    [PANEL_X1 - 40 + shiftAt(Math.min(beamEnd, FLOOR)), Math.min(beamEnd, FLOOR)],
    [PANEL_X0 + 40 + shiftAt(Math.min(beamEnd, FLOOR)), Math.min(beamEnd, FLOOR)],
  ];
  const patch = [
    [PANEL_X0 + shiftAt(FLOOR), FLOOR],
    [PANEL_X1 + shiftAt(FLOOR), FLOOR],
    [PANEL_X1 + shiftAt(FLOOR_FRONT), FLOOR_FRONT],
    [PANEL_X0 + shiftAt(FLOOR_FRONT), FLOOR_FRONT],
  ];
  const pts = (p: number[][]) => p.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
  const patchCx = (PANEL_X0 + PANEL_X1) / 2 + shiftAt((FLOOR + FLOOR_FRONT) / 2);

  // Shadows: silhouettes sheared along the light and laid flat on the floor band.
  // The 1.3 factor matches the site's shadow length.
  const t = tan * 1.3;
  const k = 0.08;
  const shadowMatrix = `matrix(1 0 ${-t} ${-k} ${(t * FLOOR).toFixed(2)} ${(FLOOR * (1 + k)).toFixed(2)})`;
  const shadowAlpha = landed * (0.45 + 0.4 * lvl);

  const beamAlpha = d * (0.25 + 0.75 * lvl);
  const sunX = 320 + s.sunShift;

  return (
    <g>
      <defs>
        <linearGradient id={`${id}-beam`} x1="0" y1={CEIL} x2="0" y2={FLOOR_FRONT} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={light} stopOpacity={0.5} />
          <stop offset="1" stopColor={light} stopOpacity={0.1} />
        </linearGradient>
        <radialGradient id={`${id}-patch`} cx={patchCx} cy={(FLOOR + FLOOR_FRONT) / 2} r={190} gradientUnits="userSpaceOnUse" gradientTransform={`translate(${patchCx} ${(FLOOR + FLOOR_FRONT) / 2}) scale(1 0.14) translate(${-patchCx} ${-(FLOOR + FLOOR_FRONT) / 2})`}>
          <stop offset="0" stopColor={mixColor(light, '#ffffff', 0.25)} stopOpacity={1} />
          <stop offset="0.65" stopColor={light} stopOpacity={0.7} />
          <stop offset="1" stopColor={light} stopOpacity={0} />
        </radialGradient>
        <linearGradient id={`${id}-sky`} x1="0" y1="14" x2="0" y2={CEIL} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#173f7a" />
          <stop offset="0.6" stopColor={mixColor('#3d74b3', light, 0.2)} />
          <stop offset="1" stopColor={mixColor('#7fb0dc', light, 0.55)} />
        </linearGradient>
        <radialGradient id={`${id}-halo`}>
          <stop offset="0" stopColor={light} stopOpacity={0.95} />
          <stop offset="1" stopColor={light} stopOpacity={0} />
        </radialGradient>
        <linearGradient id={`${id}-cold`} x1="0" y1={CEIL} x2="0" y2={FLOOR} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#c9d6e8" stopOpacity={0.22} />
          <stop offset="1" stopColor="#c9d6e8" stopOpacity={0.03} />
        </linearGradient>
        <linearGradient id={`${id}-reach`} x1="0" y1={beamEnd - 70} x2="0" y2={beamEnd} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#fff" />
          <stop offset="1" stopColor="#000" />
        </linearGradient>
        <mask id={`${id}-reachmask`} maskUnits="userSpaceOnUse" x="-200" y="0" width="1040" height="420">
          <rect x="-200" y="0" width="1040" height="420" fill={`url(#${id}-reach)`} />
        </mask>
        <clipPath id={`${id}-room`}>
          <rect x="0" y={CEIL} width="640" height={FLOOR_FRONT - CEIL} />
        </clipPath>
        <clipPath id={`${id}-panel`}>
          <rect x={PANEL_X0} y="14" width={PANEL_X1 - PANEL_X0} height={CEIL - 14} />
        </clipPath>
        <mask id={`${id}-lit`} maskUnits="userSpaceOnUse" x="-200" y="300" width="1040" height="120">
          <polygon points={pts(patch)} fill="#fff" filter={`url(#${id}-b4)`} />
        </mask>
        <BlurFilter id={`${id}-b1`} blur={0.8} />
        <BlurFilter id={`${id}-b4`} blur={4} />
        <BlurFilter id={`${id}-b8`} blur={8} />
        <BlurFilter id={`${id}-b16`} blur={16} />
      </defs>

      {city > 0 && <City opacity={city} behind={cityBehind} />}

      <g opacity={exposure}>
        {/* Interior */}
        <rect x="0" y={CEIL} width="640" height={FLOOR - CEIL} fill={wall} />
        <rect x="0" y={FLOOR - 7} width="640" height="7" fill={mixColor(wall, '#000000', 0.25)} />

        {/* Door */}
        <g>
          <rect x="48" y="190" width="72" height={FLOOR - 190} fill={mixColor(wall, '#000000', 0.3)} />
          <rect x="53" y="195" width="62" height={FLOOR - 195} fill={wood} />
          <rect x="61" y="205" width="46" height="62" fill="none" stroke={mixColor(wood, '#000000', 0.35)} strokeWidth="1.2" />
          <rect x="61" y="276" width="46" height="66" fill="none" stroke={mixColor(wood, '#000000', 0.35)} strokeWidth="1.2" />
          <circle cx="108" cy="276" r="2.4" fill={mixColor('#8a93a3', '#d8c4a0', warmth)} />
        </g>

        {/* Floor band and slab */}
        <rect x="0" y={FLOOR} width="640" height={FLOOR_FRONT - FLOOR} fill={floorTop} />
        <rect x="0" y={FLOOR_FRONT - 3} width="640" height="3" fill={floorFront} />
        {warmth > 0.02 &&
          [60, 140, 220, 300, 380, 460, 540, 620].map((x, i) => (
            <line key={x} x1={x + (i % 2) * 18} y1={FLOOR + 1} x2={x - 26 + (i % 2) * 18} y2={FLOOR_FRONT - 3} stroke="#000" strokeOpacity={0.12 * warmth} strokeWidth="0.8" />
          ))}

        {/* Cold fixture light */}
        {fixture > 0 && (
          <g style={{ mixBlendMode: 'screen' }}>
            <polygon points={`300,54 340,54 520,${FLOOR_FRONT} 120,${FLOOR_FRONT}`} fill={`url(#${id}-cold)`} opacity={fixture} filter={`url(#${id}-b16)`} clipPath={`url(#${id}-room)`} />
            <ellipse cx="320" cy="363" rx="190" ry="10" fill="#c9d6e8" opacity={0.16 * fixture} filter={`url(#${id}-b8)`} />
            <rect x="0" y={CEIL} width="640" height={FLOOR_FRONT - CEIL} fill="#9fb0c8" opacity={0.035 * fixture} />
          </g>
        )}

        {/* Daylight wash on surfaces */}
        {d > 0 && (
          <g style={{ mixBlendMode: 'screen' }}>
            <rect x="0" y={CEIL} width="640" height={FLOOR_FRONT - CEIL} fill={light} opacity={d * (0.02 + 0.05 * lvl)} />
            <ellipse cx={patchCx} cy={FLOOR - 30} rx="240" ry="70" fill={light} opacity={landed * 0.08 * lvl} filter={`url(#${id}-b16)`} />
          </g>
        )}

        {/* Floor light patch */}
        {d > 0 && (
          <g style={{ mixBlendMode: 'screen' }} clipPath={`url(#${id}-room)`}>
            <polygon points={pts(patch)} fill={`url(#${id}-patch)`} opacity={landed * (0.45 + 0.55 * lvl)} filter={`url(#${id}-b1)`} />
            <ellipse cx={patchCx} cy={(FLOOR + FLOOR_FRONT) / 2} rx="200" ry="22" fill={light} opacity={landed * 0.3 * lvl} filter={`url(#${id}-b16)`} />
          </g>
        )}

        {/* Shadows on the floor, visible only inside the patch */}
        {d > 0 && (
          <g mask={`url(#${id}-lit)`} opacity={shadowAlpha}>
            <g transform={shadowMatrix} filter={`url(#${id}-b1)`}>
              <Plant silhouette />
              <SofaShape silhouette />
            </g>
          </g>
        )}
        <ellipse cx={PLANT_X} cy={FLOOR + 1.5} rx="30" ry="3.5" fill={C.shadow} opacity="0.5" />
        <ellipse cx="527" cy={FLOOR + 1.5} rx="88" ry="4" fill={C.shadow} opacity="0.45" />

        {/* Furniture */}
        <SofaShape linen={linen} linenDark={linenDark} />
        <Plant />

        {/* Beam */}
        {d > 0 && (
          <g style={{ mixBlendMode: 'screen' }} clipPath={`url(#${id}-room)`} mask={reach < 1 ? `url(#${id}-reachmask)` : undefined}>
            <polygon points={pts(beam)} fill={`url(#${id}-beam)`} opacity={beamAlpha} filter={`url(#${id}-b4)`} />
            <polygon points={pts(core)} fill={light} opacity={beamAlpha * 0.12} filter={`url(#${id}-b16)`} />
          </g>
        )}
      </g>

      {/* Section cut: walls, ceiling slab, floor slab */}
      <rect x="-26" y="-16" width="26" height={FLOOR_FRONT + 40} fill={C.surface} />
      <rect x="640" y="-16" width="26" height={FLOOR_FRONT + 40} fill={C.surface} />
      <rect x="-26" y="-16" width="692" height={CEIL + 16} fill={C.ceiling} />
      <rect x="-26" y={FLOOR_FRONT} width="692" height="24" fill={C.surface} />
      <line x1="0" y1={CEIL} x2="640" y2={CEIL} stroke={C.ceilingLine} strokeWidth="1.5" />
      <line x1="0" y1={CEIL} x2="0" y2={FLOOR_FRONT} stroke={C.ceilingLine} strokeWidth="1.5" />
      <line x1="640" y1={CEIL} x2="640" y2={FLOOR_FRONT} stroke={C.ceilingLine} strokeWidth="1.5" />
      <line x1="0" y1={FLOOR_FRONT} x2="640" y2={FLOOR_FRONT} stroke={C.ceilingLine} strokeWidth="1.5" />

      {/* Ceiling fixture */}
      <rect x="298" y={CEIL - 1} width="44" height="5" rx="2" fill={mixColor('#2c3648', '#e4ecf6', fixture)} opacity={1 - panel * 0.9} />

      {/* Panel */}
      {panel > 0 && (
        <g opacity={panel}>
          <rect x={PANEL_X0} y="14" width={PANEL_X1 - PANEL_X0} height={CEIL - 14} fill="#060a12" />
          <g clipPath={`url(#${id}-panel)`} opacity={sky}>
            <rect x={PANEL_X0} y="14" width={PANEL_X1 - PANEL_X0} height={CEIL - 14} fill={`url(#${id}-sky)`} />
            {mode === 'directional' && (
              <g>
                <circle cx={sunX} cy="31" r="28" fill={`url(#${id}-halo)`} />
                <circle cx={sunX} cy="31" r="7.5" fill="#fffaf0" />
              </g>
            )}
          </g>
          {pattern > 0 && (
            <g clipPath={`url(#${id}-panel)`} opacity={pattern}>
              {PANEL_CELLS.map((c, i) => (
                <polygon key={i} points={pointsAttr(c.points)} fill="none" stroke="#ece6da" strokeWidth="1.1" strokeLinejoin="round" />
              ))}
            </g>
          )}
          <rect x={PANEL_X0} y="14" width={PANEL_X1 - PANEL_X0} height={CEIL - 14} fill="none" stroke={C.frame} strokeWidth="2" />
          {d > 0 && (
            <ellipse cx="320" cy={CEIL + 2} rx="170" ry="7" fill={light} opacity={d * 0.55 * lvl} filter={`url(#${id}-b8)`} style={{ mixBlendMode: 'screen' }} />
          )}
        </g>
      )}
    </g>
  );
}

const PANEL_CELLS = latticeCells(-140, -17, 140, 17, 17).map((c) => ({
  ...c,
  points: c.points.map(([x, y]) => [x + 320, y + 31] as [number, number]),
}));

function SofaShape({ linen = '#000', linenDark = '#000', silhouette = false }: { linen?: string; linenDark?: string; silhouette?: boolean }) {
  const f = (c: string) => (silhouette ? C.shadow : c);
  return (
    <g>
      <rect x="452" y="282" width="150" height="44" rx="10" fill={f(linenDark)} />
      <rect x="446" y="314" width="162" height="26" rx="7" fill={f(linen)} />
      <rect x="438" y="298" width="24" height="44" rx="8" fill={f(linenDark)} />
      <rect x="592" y="298" width="24" height="44" rx="8" fill={f(linenDark)} />
      <rect x="448" y="338" width="158" height="8" rx="2" fill={f('#1a1d23')} />
      <rect x="454" y="346" width="5" height="6" fill={f('#15171c')} />
      <rect x="596" y="346" width="5" height="6" fill={f('#15171c')} />
      {!silhouette && <rect x="470" y="300" width="58" height="22" rx="7" fill={linen} opacity="0.8" />}
    </g>
  );
}

/** Distant towers seen past the section cut. Nothing they emit reaches inside. */
function City({ opacity, behind }: { opacity: number; behind: boolean }) {
  const towers = Array.from({ length: 34 }, (_, i) => {
    const x = -980 + i * 78 + rand(i + 3) * 40;
    const w = 56 + rand(i + 11) * 70;
    const top = -260 + rand(i + 29) * 330;
    const far = rand(i + 41) > 0.5;
    return { x, w, top, far };
  }).filter((b) => behind || b.x + b.w < -30 || b.x > 670);
  return (
    <g opacity={opacity}>
      {towers.map((b, i) => (
        <g key={i}>
          <rect x={b.x} y={b.top} width={b.w} height={FLOOR_FRONT + 24 - b.top} fill={b.far ? '#0e1828' : '#111d31'} />
          {Array.from({ length: Math.floor((FLOOR_FRONT - b.top) / 22) }, (_, r) =>
            Array.from({ length: Math.floor(b.w / 18) }, (_, c) => {
              const on = rand(i * 97 + r * 13 + c) > 0.86;
              return (
                <rect key={`${r}-${c}`} x={b.x + 7 + c * 18} y={b.top + 10 + r * 22} width="8" height="10" fill={on ? '#33476a' : '#16233a'} opacity={on ? 0.9 : 0.6} />
              );
            }),
          )}
        </g>
      ))}
    </g>
  );
}
