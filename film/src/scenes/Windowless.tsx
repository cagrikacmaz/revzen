import { useCurrentFrame } from 'remotion';
import { CeilingRoom } from '../components/CeilingRoom';
import { roomCamera, Stage } from '../components/Stage';
import type { SceneProps } from '../Film';
import { noise1, ramp } from '../lib/motion';
import { useLayout } from '../layout';

/** Scene 1: a city room with no window, lit only by a cold ceiling fixture. */
export function Windowless({ duration }: SceneProps) {
  const frame = useCurrentFrame();
  const { pick, portrait } = useLayout();
  const push = ramp(frame, 0, duration + 18);
  const scale = pick(1.6 + 0.38 * push, 1.36 + 0.24 * push);
  // Faint fluorescent flicker: rare small dips in level.
  const n = noise1(frame / 2.5, 3);
  const flicker = n > 0.82 ? 0.82 : 1 - 0.04 * noise1(frame / 6, 9);
  return (
    <Stage>
      <g transform={roomCamera(pick(960, 540), pick(560, 960) - push * 10, scale)}>
        <CeilingRoom minutes={720} daylight={0} panel={0} warmth={0} fixture={0.9 * flicker} city={1} cityBehind={portrait} />
      </g>
    </Stage>
  );
}
