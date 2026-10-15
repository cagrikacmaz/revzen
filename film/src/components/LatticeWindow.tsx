import { useMemo } from 'react';
import { archPath, insideArch, latticeCells, pointsAttr, type Cell } from '../lib/lattice';
import { clamp01, rand } from '../lib/motion';
import { GLASS } from '../theme';
import { BlurFilter, useUid } from './svg';

export interface LatticeWindowProps {
  width: number;
  height: number;
  step: number;
  /** Plaster lines drawn, 0..1. */
  draw?: number;
  /** Glass cells filled, 0..1. */
  fill?: number;
  /** Warm light behind the glass, 0..1. */
  glow?: number;
  /** Cells drift upwards and fade, 0..1. */
  dissolve?: number;
  lineColor?: string;
  lineWidth?: number;
}

export interface LatticeLayout {
  cells: Array<Cell & { inside: boolean; drawAt: number; fillAt: number; driftAt: number; color: string }>;
  arch: ReturnType<typeof archPath>;
}

export function useLatticeLayout(width: number, height: number, step: number): LatticeLayout {
  return useMemo(() => {
    const arch = archPath(width, height);
    const cells = latticeCells(-width / 2, -height, width / 2, 0, step)
      .filter((c) => insideArch(c.center[0], c.center[1], width, height) || c.points.some(([x, y]) => insideArch(x, y, width, height)))
      .map((c) => {
        const up = clamp01(-c.center[1] / height);
        const side = Math.abs(c.center[0]) / (width / 2);
        const r = rand(c.i * 7.13 + c.j * 3.71);
        const palette = c.kind === 'star' ? [0, 2, 0, 3] : [1, 3, 1, 0];
        return {
          ...c,
          inside: c.points.every(([x, y]) => insideArch(x, y, width, height)),
          drawAt: clamp01(up * 0.75 + side * 0.25),
          fillAt: clamp01(0.55 * r + 0.45 * up),
          driftAt: rand(c.i * 1.7 + c.j * 9.1),
          color: GLASS[palette[Math.floor(rand(c.i * 3.3 + c.j * 5.9) * 4)]],
        };
      });
    return { cells, arch };
  }, [width, height, step]);
}

const local = (v: number, at: number, spread: number) => clamp01((v - at * (1 - spread)) / spread);

export function LatticeWindow({ width, height, step, draw = 1, fill = 1, glow = 1, dissolve = 0, lineColor = '#ece6da', lineWidth = 4.5 }: LatticeWindowProps) {
  const id = useUid('lw');
  const { cells, arch } = useLatticeLayout(width, height, step);

  const cellState = cells.map((c) => {
    const drift = c.inside ? local(dissolve, c.driftAt, 0.5) : clamp01(dissolve * 3);
    return {
      c,
      line: local(draw, c.drawAt, 0.35),
      glass: local(fill, c.fillAt, 0.22),
      drift,
      dy: c.inside ? -drift * drift * height * 0.35 : 0,
    };
  });

  const layer = (list: typeof cellState) => (
    <>
        <g style={{ mixBlendMode: 'screen' }}>
          {list.map(({ c, glass, drift, dy }, i) =>
            glass > 0 && drift < 1 ? (
              <polygon key={`g${i}`} points={pointsAttr(c.points)} fill={c.color} opacity={glass * (0.42 + 0.3 * glow) * (1 - drift)} transform={dy ? `translate(0 ${dy.toFixed(1)})` : undefined} />
            ) : null,
          )}
        </g>
        {glow > 0 && (
          <g style={{ mixBlendMode: 'screen' }} filter={`url(#${id}-b6)`} opacity={glow * 0.6 * (1 - clamp01(dissolve * 2.5))}>
            {list.map(({ c, glass }, i) => (glass > 0 ? <polygon key={`h${i}`} points={pointsAttr(c.points)} fill={c.color} opacity={glass * 0.6} /> : null))}
          </g>
        )}
        {list.map(({ c, line, drift, dy }, i) =>
          line > 0 && drift < 1 ? (
            <polygon
              key={`l${i}`}
              points={pointsAttr(c.points)}
              fill="none"
              stroke={lineColor}
              strokeWidth={lineWidth}
              strokeLinejoin="round"
              pathLength={1}
              strokeDasharray="1 1"
              strokeDashoffset={1 - line}
              opacity={1 - drift}
              transform={dy ? `translate(0 ${dy.toFixed(1)})` : undefined}
            />
          ) : null,
        )}
    </>
  );

  return (
    <g>
      <defs>
        <clipPath id={`${id}-arch`}>
          <path d={arch.d} />
        </clipPath>
        <radialGradient id={`${id}-back`} cx="0" cy={-height * 0.45} r={height * 0.75} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#ffe2b0" stopOpacity="0.95" />
          <stop offset="0.5" stopColor="#ffb65c" stopOpacity="0.45" />
          <stop offset="1" stopColor="#ff8a40" stopOpacity="0.08" />
        </radialGradient>
        <BlurFilter id={`${id}-b6`} blur={6} />
        <BlurFilter id={`${id}-b30`} blur={30} />
      </defs>

      {glow > 0 && (
        <g style={{ mixBlendMode: 'screen' }} opacity={glow * (1 - dissolve)}>
          <path d={arch.d} fill="#ffb65c" opacity="0.35" filter={`url(#${id}-b30)`} transform={`scale(1.12)`} />
        </g>
      )}

      {glow > 0 && <path d={arch.d} fill={`url(#${id}-back)`} opacity={glow * 0.55 * (1 - dissolve)} />}
      <g clipPath={`url(#${id}-arch)`}>{layer(cellState.filter((x) => !x.c.inside))}</g>
      {layer(cellState.filter((x) => x.c.inside))}
      <path
        d={arch.d}
        fill="none"
        stroke={lineColor}
        strokeWidth={lineWidth * 2.6}
        pathLength={1}
        strokeDasharray="1 1"
        strokeDashoffset={1 - clamp01(draw * 1.4)}
        opacity={1 - clamp01(dissolve * 1.6)}
      />
    </g>
  );
}
