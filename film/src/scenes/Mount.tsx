import { useCurrentFrame } from 'remotion';
import { Caption } from '../components/Caption';
import { CeilingRoom } from '../components/CeilingRoom';
import { roomCamera, Stage } from '../components/Stage';
import { WallRoom } from '../components/WallRoom';
import { COPY } from '../copy';
import type { SceneProps } from '../Film';
import { lerp, ramp, sec } from '../lib/motion';
import { dayClock } from './Day';
import { useLayout } from '../layout';

/** Scene 6: the wall-mounted panel, then ceiling and wall side by side. */
export function Mount({ lang, duration }: SceneProps) {
  const f = useCurrentFrame();
  const { portrait } = useLayout();
  const minutes = dayClock(f, sec(0.3), duration + sec(0.6), 380, 1160);
  const split = ramp(f, duration - sec(2.6), duration - sec(1.4));
  const wallCam = portrait
    ? roomCamera(540, lerp(1000, 1250, split), lerp(1.48, 1.3, split))
    : roomCamera(lerp(960, 1432, split), lerp(446, 440, split), lerp(2.02, 1.24, split));
  const ceilingCam = portrait ? roomCamera(540, lerp(500, 560, split), 1.3) : roomCamera(lerp(400, 488, split), 440, 1.24);
  return (
    <Stage overlay={<Caption text={COPY[lang].mount.caption} from={sec(0.8)} to={duration} y={portrait ? 1760 : 930} size={54} />}>
      <g opacity={split}>
        <g transform={ceilingCam}>
          <CeilingRoom minutes={minutes} />
        </g>
      </g>
      <g transform={wallCam}>
        <WallRoom minutes={minutes} />
      </g>
    </Stage>
  );
}
