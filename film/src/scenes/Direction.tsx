import { useCurrentFrame } from 'remotion';
import { Caption } from '../components/Caption';
import { CeilingRoom } from '../components/CeilingRoom';
import { roomCamera, Stage } from '../components/Stage';
import { COPY } from '../copy';
import type { SceneProps } from '../Film';
import { ramp, sec } from '../lib/motion';
import { C } from '../theme';
import { useLayout } from '../layout';
import { clamp01 } from '../lib/motion';

/** Side by side in landscape, stacked in portrait. */
function useSplit() {
  const { portrait } = useLayout();
  const scale = portrait ? 1.3 : 1.24;
  const a = portrait ? { x: 540, y: 560 } : { x: 488, y: 440 };
  const b = portrait ? { x: 540, y: 1250 } : { x: 1432, y: 440 };
  return { portrait, scale, a, b, halfW: 692 * scale * 0.5, labelDy: 214 * scale + 44, captionY: portrait ? 1760 : 930 };
}

/**
 * Day clock for the comparison: it passes noon early and lingers in the afternoon,
 * where the two panels differ most (at noon both beams fall straight down).
 */
function comparisonClock(frame: number, duration: number) {
  const t = clamp01(frame / duration);
  const k = 9;
  const t0 = 0.35;
  const s = (x: number) => 1 / (1 + Math.exp(-k * (x - t0)));
  return 420 + 720 * ((s(t) - s(0)) / (s(1) - s(0)));
}

/** Scene 5: a colour-only panel next to Revzen, both running the same day. */
export function Direction({ lang, duration }: SceneProps) {
  const f = useCurrentFrame();
  const copy = COPY[lang].direction;
  const minutes = comparisonClock(f, duration + sec(0.6));
  const dim = ramp(f, sec(3.0), sec(4.2));
  const { portrait, scale, a, b, halfW, labelDy, captionY } = useSplit();
  return (
    <Stage
      overlay={
        <>
          <Caption text={copy.colourOnly} variant="label" from={sec(0.6)} to={duration} y={a.y + labelDy} x={a.x - halfW} width={halfW * 2} opacity={1 - 0.5 * dim} />
          <Caption text={copy.revzen} variant="label" from={sec(0.6)} to={duration} y={b.y + labelDy} x={b.x - halfW} width={halfW * 2} />
          <Caption text={copy.caption} from={sec(3.4)} to={duration} y={captionY} size={54} />
        </>
      }
    >
      <g opacity={1 - 0.42 * dim}>
        <g transform={roomCamera(a.x, a.y, scale)}>
          <CeilingRoom minutes={minutes} mode="colour" exposure={1 - 0.25 * dim} />
        </g>
      </g>
      <g transform={roomCamera(b.x, b.y, scale)}>
        <CeilingRoom minutes={minutes} />
      </g>
      {portrait ? (
        <line x1="190" y1="935" x2="890" y2="935" stroke={C.lineSoft} strokeWidth="2" />
      ) : (
        <line x1="960" y1="150" x2="960" y2="730" stroke={C.lineSoft} strokeWidth="2" />
      )}
    </Stage>
  );
}
