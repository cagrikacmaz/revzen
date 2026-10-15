import { useMemo } from 'react';
import { useCurrentFrame } from 'remotion';
import { Stage } from '../components/Stage';
import { BlurFilter, useUid } from '../components/svg';
import worldDots from '../data/world-dots.json';
import type { SceneProps } from '../Film';
import { clamp01, easeInOut, lerp, rand, ramp } from '../lib/motion';
import { C } from '../theme';
import { useLayout } from '../layout';

const GROUND = 1010;
const TARGET = { x: 1012, y: 640 };

interface Tower {
  x: number;
  w: number;
  top: number;
  shade: string;
  windows: Array<{ x: number; y: number; on: number }>;
}

function useSkyline(): Tower[] {
  return useMemo(() => {
    const towers: Tower[] = [];
    let x = -260;
    let i = 0;
    while (x < 2180) {
      const w = 90 + rand(i + 7) * 120;
      const near = Math.abs(x + w / 2 - TARGET.x) < 120;
      const top = near ? 360 : 300 + rand(i + 19) * 520;
      const shade = rand(i + 31) > 0.5 ? '#0f1829' : '#111c30';
      const windows: Tower['windows'] = [];
      for (let wy = top + 30; wy < GROUND - 40; wy += 38) {
        for (let wx = x + 14; wx < x + w - 24; wx += 26) {
          const r = rand(wx * 0.37 + wy * 0.91);
          if (r < 0.55) windows.push({ x: wx, y: wy, on: 0.04 + rand(wx * 1.3 + wy * 0.7) * 0.5 });
        }
      }
      towers.push({ x, w, top, shade, windows });
      x += w + 8 + rand(i + 3) * 26;
      i++;
    }
    return towers;
  }, []);
}

const ORIGIN: [number, number] = [33.5, 39.3];
const DESTINATIONS: Array<[number, number]> = [
  [-0.1, 51.5],
  [13.4, 52.5],
  [-74, 40.7],
  [55.3, 25.2],
  [77.2, 28.6],
  [103.8, 1.35],
  [139.7, 35.7],
  [3.4, 6.5],
];

const MW = 1760;
const MX = 80;
const { latTop, latBottom, dots } = worldDots as unknown as { latTop: number; latBottom: number; dots: Array<[number, number, number]> };
const MH = (MW * (latTop - latBottom)) / 360;
const MY = 560 - MH / 2;
const geo = ([lon, lat]: [number, number]): [number, number] => [MX + ((lon + 180) / 360) * MW, MY + ((latTop - lat) / (latTop - latBottom)) * MH];

/** Scene 8: a city at dusk, one warm room, then a dotted world map with light travelling out from Turkey. */
export function Opportunity({ duration }: SceneProps) {
  const f = useCurrentFrame();
  const id = useUid('op');
  const k = f / duration;
  const towers = useSkyline();
  const { w, h, cx, cy, pick } = useLayout();

  const push = ramp(k, 0.06, 0.56);
  const toMap = ramp(k, 0.54, 0.76);
  const zoom = lerp(1, 2.7, push) * lerp(1, 0.55, toMap);
  const fx = lerp(960, TARGET.x, push);
  const fy = lerp(540, TARGET.y, push);
  const warm = ramp(k, 0.2, 0.36);
  const cityCam = `translate(${cx} ${cy}) scale(${(zoom * pick(1, 1.6)).toFixed(4)}) translate(${-fx} ${-fy})`;
  const mapScale = lerp(1.25, 1, toMap);
  const mapCam = `translate(${cx} ${cy}) scale(${(mapScale * pick(1, 0.9)).toFixed(4)}) translate(${pick(-960, -1100)} ${pick(-540, -600)})`;

  return (
    <Stage background="#080e1a" vignette={0.6}>
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#070c17" />
          <stop offset="0.62" stopColor="#14203a" />
          <stop offset="0.86" stopColor="#2b2a44" />
          <stop offset="1" stopColor="#4a3440" />
        </linearGradient>
        <radialGradient id={`${id}-room`}>
          <stop offset="0" stopColor="#fff0d2" />
          <stop offset="0.5" stopColor="#ffc26e" />
          <stop offset="1" stopColor="#ff9a48" />
        </radialGradient>
        <BlurFilter id={`${id}-b3`} blur={3} />
        <BlurFilter id={`${id}-b14`} blur={14} />
        <BlurFilter id={`${id}-b40`} blur={40} />
      </defs>

      {toMap < 1 && (
        <g opacity={1 - toMap}>
          <rect x="0" y="0" width={w} height={h} fill={`url(#${id}-sky)`} />
          <g transform={cityCam}>
            {towers.map((t, i) => (
              <g key={i}>
                <rect x={t.x} y={t.top} width={t.w} height={GROUND + 200 - t.top} fill={t.shade} />
                <line x1={t.x} y1={t.top} x2={t.x + t.w} y2={t.top} stroke="#1e2c45" strokeWidth="1.5" />
                {t.windows.map((w, j) => {
                  const on = clamp01((k - w.on) / 0.04);
                  return <rect key={j} x={w.x} y={w.y} width="12" height="18" fill={on > 0 ? '#d4e2fb' : '#16223a'} opacity={on > 0 ? 0.2 + 0.38 * on : 0.7} />;
                })}
              </g>
            ))}
            {/* The one room with daylight */}
            <g opacity={warm}>
              <rect x={TARGET.x - 60} y={TARGET.y - 70} width="120" height="140" fill="#ffb65c" opacity="0.35" filter={`url(#${id}-b40)`} style={{ mixBlendMode: 'screen' }} />
              <rect x={TARGET.x - 22} y={TARGET.y - 28} width="44" height="56" fill={`url(#${id}-room)`} />
              <polygon points={`${TARGET.x - 22},${TARGET.y - 28} ${TARGET.x + 4},${TARGET.y - 28} ${TARGET.x + 22},${TARGET.y + 14} ${TARGET.x + 22},${TARGET.y + 28} ${TARGET.x + 2},${TARGET.y + 28}`} fill="#fff6e4" opacity="0.5" />
              <rect x={TARGET.x - 22} y={TARGET.y - 28} width="44" height="56" fill="none" stroke="#ffe2b4" strokeWidth="1" opacity="0.6" />
            </g>
          </g>
        </g>
      )}

      {toMap > 0 && (
        <g opacity={toMap} transform={mapCam}>
          <WorldMap k={k} id={id} />
        </g>
      )}
    </Stage>
  );
}

function WorldMap({ k, id }: { k: number; id: string }) {
  const [ox, oy] = geo(ORIGIN);
  const glow = ramp(k, 0.6, 0.74);
  return (
    <g>
      {dots.map(([lon, lat, tr], i) => {
        const [x, y] = geo([lon, lat]);
        return tr ? null : <circle key={i} cx={x} cy={y} r="2.5" fill="#24365a" />;
      })}
      <g style={{ mixBlendMode: 'screen' }} opacity={glow}>
        <circle cx={ox} cy={oy} r="60" fill={C.amber} opacity="0.25" filter={`url(#${id}-b14)`} />
      </g>
      {dots.map(([lon, lat, tr], i) => {
        if (!tr) return null;
        const [x, y] = geo([lon, lat]);
        return <circle key={`t${i}`} cx={x} cy={y} r="3" fill={glow > 0 ? C.amber : '#24365a'} opacity={0.35 + 0.65 * glow} />;
      })}
      {DESTINATIONS.map((d, i) => (
        <Arc key={i} from={[ox, oy]} to={geo(d)} progress={easeInOut(clamp01((k - 0.66 - i * 0.018) / 0.18))} id={id} />
      ))}
    </g>
  );
}

function Arc({ from, to, progress, id }: { from: [number, number]; to: [number, number]; progress: number; id: string }) {
  if (progress <= 0) return null;
  const [x0, y0] = from;
  const [x1, y1] = to;
  const dist = Math.hypot(x1 - x0, y1 - y0);
  const cx = (x0 + x1) / 2;
  const cy = (y0 + y1) / 2 - dist * 0.32;
  const at = (t: number) => [
    (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * cx + t * t * x1,
    (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * cy + t * t * y1,
  ];
  const [hx, hy] = at(progress);
  const arrived = clamp01((progress - 0.92) / 0.08);
  return (
    <g>
      <path d={`M${x0} ${y0} Q${cx} ${cy} ${x1} ${y1}`} fill="none" stroke={C.amber} strokeWidth="1.6" strokeOpacity="0.55" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - progress} />
      {progress < 1 && <circle cx={hx} cy={hy} r="4" fill="#ffe2b4" filter={`url(#${id}-b3)`} />}
      {arrived > 0 && (
        <g opacity={arrived}>
          <circle cx={x1} cy={y1} r="10" fill={C.teal} opacity="0.25" />
          <circle cx={x1} cy={y1} r="3.2" fill={C.teal} />
        </g>
      )}
    </g>
  );
}
