import { Audio } from '@remotion/media';
import { Sequence, staticFile, useCurrentFrame } from 'remotion';
import type { Lang } from './copy';
import type { AudioAvailability } from './Film';
import { MUSIC_PATH, sfxPath, voPath } from './media';
import { clamp01, sec } from './lib/motion';
import { FPS, type Schedule } from './timing';

const MUSIC_LEVEL = 0.5;
/** Music sits at this fraction of its level while a narration line plays. */
const DUCK_TO = 0.3;
const DUCK_RAMP = 0.3;
const VO_LEVEL = 1;

/** Moments (seconds into a scene) where effects land; scenes animate to the same marks. */
export const SFX_CUES = {
  shimmerAt: 3.0,
  swellAt: 2.2,
};

function duckEnvelope(frame: number, schedule: Schedule): number {
  const r = sec(DUCK_RAMP);
  let duck = 0;
  for (const s of schedule.scenes) {
    const a = s.voFrom;
    const b = s.voFrom + s.voDuration;
    const v = Math.min(clamp01((frame - (a - r)) / r), clamp01((b + r - frame) / r));
    duck = Math.max(duck, v);
  }
  return duck;
}

function Music({ schedule, offset }: { schedule: Schedule; offset: number }) {
  const local = useCurrentFrame();
  const frame = local + offset;
  const fadeIn = clamp01(local / sec(1.5));
  const fadeOut = clamp01((schedule.total - frame) / sec(3));
  const duck = 1 - (1 - DUCK_TO) * duckEnvelope(frame, schedule);
  return <Audio src={staticFile(MUSIC_PATH)} volume={MUSIC_LEVEL * fadeIn * fadeOut * duck} />;
}

/** Effect bed that fades in and out with its scene. */
function Bed({ src, level, length }: { src: string; level: number; length: number }) {
  const frame = useCurrentFrame();
  const v = level * Math.min(clamp01(frame / sec(0.8)), clamp01((length - frame) / sec(1.2)));
  return <Audio src={staticFile(src)} volume={v} />;
}

export function Soundtrack({ lang, schedule, audio }: { lang: Lang; schedule: Schedule; audio: AudioAvailability }) {
  const [s1, s2, s3, , , , , , s9] = schedule.scenes;
  const bed1 = s1.duration + sec(0.6);
  const bed2 = s2.duration + sec(0.6);
  const musicDelay = Math.max(0, schedule.total - Math.floor(audio.musicSeconds * FPS));
  return (
    <>
      {audio.music && (
        // The track is sized for the Turkish cut. If a film runs longer, the music starts
        // later so its final chord still lands on the last frame.
        <Sequence name="music" from={musicDelay} durationInFrames={schedule.total - musicDelay}>
          <Music schedule={schedule} offset={musicDelay} />
        </Sequence>
      )}
      {schedule.scenes.map((s, i) =>
        audio.vo[i] ? (
          <Sequence key={s.key} name={`vo ${i + 1}`} from={s.voFrom} durationInFrames={s.voDuration + sec(0.5)}>
            <Audio src={staticFile(voPath(lang, i))} volume={VO_LEVEL} />
          </Sequence>
        ) : null,
      )}
      {audio.sfx.room && (
        <Sequence name="sfx room" from={s1.from} durationInFrames={bed1}>
          <Bed src={sfxPath('room')} level={0.22} length={bed1} />
        </Sequence>
      )}
      {audio.sfx.stone && (
        <Sequence name="sfx stone" from={s2.from} durationInFrames={bed2}>
          <Bed src={sfxPath('stone')} level={0.22} length={bed2} />
        </Sequence>
      )}
      {audio.sfx.shimmer && (
        <Sequence name="sfx shimmer" from={s3.from + sec(SFX_CUES.shimmerAt)} durationInFrames={sec(2.5)}>
          <Audio src={staticFile(sfxPath('shimmer'))} volume={0.3} />
        </Sequence>
      )}
      {audio.sfx.swell && (
        <Sequence name="sfx swell" from={s9.from + sec(SFX_CUES.swellAt) - sec(0.4)} durationInFrames={sec(3.5)}>
          <Audio src={staticFile(sfxPath('swell'))} volume={0.3} />
        </Sequence>
      )}
    </>
  );
}
