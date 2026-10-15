import type { ReactNode } from 'react';
import { AbsoluteFill } from 'remotion';
import { C } from '../theme';

/** Full-frame SVG in 1920 x 1080 screen units with a soft vignette. */
export function Stage({ children, overlay, background = C.bg, vignette = 0.55 }: { children: ReactNode; overlay?: ReactNode; background?: string; vignette?: number }) {
  return (
    <AbsoluteFill style={{ background }}>
      <svg viewBox="0 0 1920 1080" width="1920" height="1080" style={{ position: 'absolute', inset: 0 }}>
        {children}
      </svg>
      {vignette > 0 && (
        <AbsoluteFill
          style={{
            background: `radial-gradient(ellipse 75% 70% at 50% 48%, rgba(7,12,22,0) 55%, rgba(7,12,22,${vignette}) 100%)`,
          }}
        />
      )}
      {overlay}
    </AbsoluteFill>
  );
}

/** Places the 640 x 400 room units on screen: (cx, cy) is where the room centre lands. */
export const roomCamera = (cx: number, cy: number, scale: number) =>
  `translate(${cx.toFixed(2)} ${cy.toFixed(2)}) scale(${scale.toFixed(4)}) translate(-320 -190)`;
