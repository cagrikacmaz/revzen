import { useCurrentFrame } from 'remotion';
import { Caption } from '../components/Caption';
import { CeilingRoom } from '../components/CeilingRoom';
import { roomCamera, Stage } from '../components/Stage';
import { Timeline } from '../components/Timeline';
import { COPY } from '../copy';
import type { SceneProps } from '../Film';
import { easeInOut, ramp, sec } from '../lib/motion';
import { MAX_TIME, MIN_TIME } from '../lib/sun';
import { useLayout } from '../layout';

/** Minutes for a day cycle that runs between two scene-relative frames. */
export function dayClock(frame: number, start: number, end: number, from = MIN_TIME, to = MAX_TIME) {
  return ramp(frame, start, end, from, to, (t) => 0.15 * easeInOut(t) + 0.85 * t);
}

/** Frame at which the clock reaches a given time (inverse of dayClock, by search). */
function frameAt(minutes: number, start: number, end: number) {
  for (let f = start; f <= end; f++) if (dayClock(f, start, end) >= minutes) return f;
  return end;
}

/** Scene 4: one day in the ceiling scene, with a timeline and its three moments. */
export function Day({ lang, duration }: SceneProps) {
  const frame = useCurrentFrame();
  const copy = COPY[lang].day;
  const { pick } = useLayout();
  const start = sec(0.5);
  const end = duration - sec(0.3);
  const minutes = dayClock(frame, start, end);
  const phases: Array<[string, number, number]> = [
    [copy.morning, 390, 600],
    [copy.noon, 640, 830],
    [copy.evening, 930, 1190],
  ];
  return (
    <Stage
      overlay={phases.map(([text, a, b]) => (
        <Caption key={text} text={text} from={frameAt(a, start, end)} to={frameAt(b, start, end) + sec(0.6)} y={pick(930, 1290)} size={52} />
      ))}
    >
      <g transform={roomCamera(pick(960, 540), pick(446, 850), pick(2.02, 1.48))}>
        <CeilingRoom minutes={minutes} />
      </g>
      <Timeline minutes={minutes} x0={pick(620, 170)} x1={pick(1300, 910)} y={pick(1002, 1400)} opacity={ramp(frame, 0, sec(0.8))} />
    </Stage>
  );
}
