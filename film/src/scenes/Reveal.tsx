import { useCurrentFrame } from 'remotion';
import { CeilingRoom } from '../components/CeilingRoom';
import { LatticeWindow } from '../components/LatticeWindow';
import { roomCamera, Stage } from '../components/Stage';
import type { SceneProps } from '../Film';
import { ramp, sec } from '../lib/motion';
import { SFX_CUES } from '../Soundtrack';
import { useLayout } from '../layout';

/** Scene 3: the lattice lifts away and becomes the Revzen panel in the ceiling of the room. */
export function Reveal({ duration }: SceneProps) {
  const f = useCurrentFrame();
  const { pick, portrait } = useLayout();
  const at = (a: number, b: number) => ramp(f, sec(a), sec(b));
  const on = SFX_CUES.shimmerAt;

  const dissolve = at(0.2, 2.0);
  const room = at(0.8, 2.4);
  const pattern = at(1.5, 2.3) * (1 - at(on - 0.4, on + 0.5));
  const sky = at(on - 0.6, on + 0.4);
  const reach = at(on, on + 1.4);
  const warmth = at(on + 0.6, on + 3.0);
  const push = ramp(f, 0, duration + sec(0.6));

  return (
    <Stage>
      <g opacity={room} transform={roomCamera(pick(960, 540), pick(548, 960), pick(1.86 + 0.14 * push, 1.4 + 0.1 * push))}>
        <CeilingRoom
          minutes={520}
          daylight={sky}
          panel={at(1.4, 2.2)}
          sky={sky}
          reach={reach}
          pattern={pattern}
          warmth={warmth}
          fixture={0.7 * (1 - at(on, on + 1.2))}
          city={0.55 * (1 - warmth * 0.6)}
          cityBehind={portrait}
        />
      </g>
      {dissolve < 1 && (
        <g transform={`translate(${pick(960, 540)} ${pick(840, 1260)})`} opacity={1 - at(1.2, 2.0)}>
          <LatticeWindow width={400} height={600} step={58} draw={1} fill={1} glow={1 - dissolve * 0.6} dissolve={dissolve} />
        </g>
      )}
    </Stage>
  );
}
