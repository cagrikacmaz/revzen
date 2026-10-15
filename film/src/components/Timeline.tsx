import { formatTime, MAX_TIME, MIN_TIME } from '../lib/sun';
import { C, FONT } from '../theme';

/** Thin 06:00 to 20:00 rail with a glowing marker. Screen units. */
export function Timeline({ minutes, x0, x1, y, opacity = 1, color = C.amber }: { minutes: number; x0: number; x1: number; y: number; opacity?: number; color?: string }) {
  const k = (minutes - MIN_TIME) / (MAX_TIME - MIN_TIME);
  const mx = x0 + (x1 - x0) * k;
  const ticks = [360, 540, 720, 900, 1080, 1200];
  return (
    <g opacity={opacity}>
      <line x1={x0} y1={y} x2={x1} y2={y} stroke={C.line} strokeWidth="2" strokeLinecap="round" />
      <line x1={x0} y1={y} x2={mx} y2={y} stroke={color} strokeOpacity="0.55" strokeWidth="2" strokeLinecap="round" />
      {ticks.map((t) => {
        const x = x0 + ((t - MIN_TIME) / (MAX_TIME - MIN_TIME)) * (x1 - x0);
        return <line key={t} x1={x} y1={y - 6} x2={x} y2={y + 6} stroke={C.line} strokeWidth="2" />;
      })}
      {[MIN_TIME, 720, MAX_TIME].map((t) => (
        <text
          key={t}
          x={x0 + ((t - MIN_TIME) / (MAX_TIME - MIN_TIME)) * (x1 - x0)}
          y={y + 34}
          textAnchor="middle"
          fontFamily={FONT}
          fontSize="19"
          fontWeight="600"
          letterSpacing="0.08em"
          fill={C.faint}
        >
          {formatTime(t)}
        </text>
      ))}
      <circle cx={mx} cy={y} r="18" fill={color} opacity="0.18" />
      <circle cx={mx} cy={y} r="7" fill={color} />
    </g>
  );
}
