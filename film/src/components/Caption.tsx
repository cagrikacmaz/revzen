import type { CSSProperties } from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import { C, FONT } from '../theme';
import { easeOut, ramp, sec } from '../lib/motion';

interface Props {
  text: string;
  /** Scene-relative frames: start of fade in and end of fade out. */
  from: number;
  to: number;
  /** Vertical centre of the line in px. */
  y: number;
  x?: number;
  width?: number;
  size?: number;
  variant?: 'line' | 'label';
  opacity?: number;
  align?: CSSProperties['textAlign'];
}

/** One line of on-screen text: slow fade with a slight upward drift, hold, fade out. */
export function Caption({ text, from, to, y, x = 0, width, size, variant = 'line', opacity = 1, align = 'center' }: Props) {
  const frame = useCurrentFrame();
  const frameWidth = useVideoConfig().width;
  const fadeIn = sec(0.9);
  const fadeOut = sec(0.7);
  const a = ramp(frame, from, from + fadeIn, 0, 1, easeOut);
  const b = 1 - ramp(frame, to - fadeOut, to);
  const alpha = Math.min(a, b) * opacity;
  if (alpha <= 0.001) return null;
  const drift = (1 - a) * 16 - (1 - b) * 6;
  const label = variant === 'label';
  const fontSize = size ?? (label ? 26 : 58);
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        width: width ?? frameWidth,
        top: y - fontSize * 0.7,
        textAlign: align,
        fontFamily: FONT,
        fontSize,
        lineHeight: 1.4,
        fontWeight: label ? 650 : 620,
        letterSpacing: label ? '0.16em' : '-0.015em',
        textTransform: label ? 'uppercase' : 'none',
        color: label ? C.amber : C.text,
        opacity: alpha,
        transform: `translateY(${drift}px)`,
        whiteSpace: 'nowrap',
        textShadow: label ? 'none' : '0 2px 24px rgba(7,12,22,0.65)',
      }}
    >
      {text}
    </div>
  );
}
