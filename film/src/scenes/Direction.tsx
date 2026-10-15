import { useCurrentFrame } from 'remotion';
import { Caption } from '../components/Caption';
import { CeilingRoom } from '../components/CeilingRoom';
import { roomCamera, Stage } from '../components/Stage';
import { COPY } from '../copy';
import type { SceneProps } from '../Film';
import { ramp, sec } from '../lib/motion';
import { C } from '../theme';
import { clamp01 } from '../lib/motion';

const SCALE = 1.24;
const LEFT = 488;
const RIGHT = 1432;
const CY = 440;
const HALF_W = 692 * SCALE * 0.5;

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
  const labelY = CY + 214 * SCALE + 44;
  return (
    <Stage
      overlay={
        <>
          <Caption text={copy.colourOnly} variant="label" from={sec(0.6)} to={duration} y={labelY} x={LEFT - HALF_W} width={HALF_W * 2} opacity={1 - 0.5 * dim} />
          <Caption text={copy.revzen} variant="label" from={sec(0.6)} to={duration} y={labelY} x={RIGHT - HALF_W} width={HALF_W * 2} />
          <Caption text={copy.caption} from={sec(3.4)} to={duration} y={930} size={54} />
        </>
      }
    >
      <g opacity={1 - 0.42 * dim}>
        <g transform={roomCamera(LEFT, CY, SCALE)}>
          <CeilingRoom minutes={minutes} mode="colour" exposure={1 - 0.25 * dim} />
        </g>
      </g>
      <g transform={roomCamera(RIGHT, CY, SCALE)}>
        <CeilingRoom minutes={minutes} />
      </g>
      <line x1="960" y1="150" x2="960" y2="730" stroke={C.lineSoft} strokeWidth="2" />
    </Stage>
  );
}
