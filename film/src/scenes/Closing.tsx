import { useCurrentFrame } from 'remotion';
import { Caption } from '../components/Caption';
import { LatticeWindow } from '../components/LatticeWindow';
import { Stage } from '../components/Stage';
import { BlurFilter, useUid } from '../components/svg';
import { COPY } from '../copy';
import type { SceneProps } from '../Film';
import { easeOut, lerp, ramp, sec } from '../lib/motion';
import { SFX_CUES } from '../Soundtrack';
import { C, FONT } from '../theme';
import { useLayout } from '../layout';

/** Scene 9: the lattice forms, light blooms through it, then wordmark and tagline. Everything is still for the last 2 s. */
export function Closing({ lang, duration }: SceneProps) {
  const f = useCurrentFrame();
  const id = useUid('cl');
  const copy = COPY[lang].closing;
  const { w, h, cx, portrait } = useLayout();
  const dy = portrait ? 420 : 0;
  const at = (a: number, b: number) => ramp(f, sec(a), sec(b));
  const mark = SFX_CUES.swellAt;

  const draw = at(0.2, 1.6);
  const fill = at(0.9, 2.0);
  const bloom = at(1.4, 2.3) * (1 - 0.7 * at(2.3, 3.6));
  const settle = at(2.0, 3.4);
  const y = lerp(760, 470, settle);
  const scale = lerp(1, 0.52, settle);
  const word = ramp(f, sec(mark), sec(mark + 1.2), 0, 1, easeOut);
  const hold = duration;

  return (
    <Stage
      background={C.bgDeep}
      vignette={0.6}
      overlay={
        <>
          <div
            style={{
              position: 'absolute',
              left: 0,
              width: w,
              top: 548 + dy,
              textAlign: 'center',
              fontFamily: FONT,
              fontWeight: 300,
              fontSize: 112,
              letterSpacing: '0.42em',
              textIndent: '0.42em',
              lineHeight: 1,
              color: C.text,
              opacity: word,
              transform: `translateY(${(1 - word) * 14}px)`,
            }}
          >
            REVZEN
          </div>
          <Caption text={copy.tagline} from={sec(mark + 0.7)} to={hold + sec(10)} y={735 + dy} size={44} />
          <Caption text={copy.concept} from={sec(mark + 1.2)} to={hold + sec(10)} y={h - 50} x={w - 64 - 600} width={600} align="right" size={20} opacity={0.45} />
        </>
      }
    >
      <defs>
        <radialGradient id={`${id}-bloom`}>
          <stop offset="0" stopColor="#ffd59a" stopOpacity="0.9" />
          <stop offset="0.4" stopColor="#ffb65c" stopOpacity="0.35" />
          <stop offset="1" stopColor="#ffb65c" stopOpacity="0" />
        </radialGradient>
        <BlurFilter id={`${id}-b20`} blur={20} />
      </defs>
      <g style={{ mixBlendMode: 'screen' }}>
        <circle cx={cx} cy={y + dy - 260 * scale} r={lerp(120, 900, bloom)} fill={`url(#${id}-bloom)`} opacity={bloom} />
      </g>
      <g transform={`translate(${cx} ${(y + dy).toFixed(1)}) scale(${scale.toFixed(4)})`}>
        <LatticeWindow width={360} height={520} step={52} draw={draw} fill={fill} glow={0.4 + 0.6 * Math.max(bloom, 0.35)} />
      </g>
    </Stage>
  );
}
