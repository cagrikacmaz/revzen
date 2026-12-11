import { Audio } from '@remotion/media';
import { Sequence, staticFile, useCurrentFrame } from 'remotion';
import type { Lang } from './copy';
import type { AudioAvailability } from './Film';
import { MUSIC_PATH, sfxPath, voPath } from './media';
import { clamp01, sec } from './lib/motion';
import { FPS, SCENE_KEYS, type SceneKey, type Schedule } from './timing';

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

/** Overlap where the music jumps ahead in a shortened cut. */
const SPLICE = 2.4;

interface MusicProps {
  schedule: Schedule;
  /** Film frame where this stretch of music starts. */
  offset: number;
  /** Frames of the track to skip at its start. */
  trim?: number;
  fadeInSeconds?: number;
  /** Film frame where this stretch has faded out, with the fade length in seconds. */
  end: number;
  fadeOutSeconds: number;
}

function Music({ schedule, offset, trim = 0, fadeInSeconds = 1.5, end, fadeOutSeconds }: MusicProps) {
  const local = useCurrentFrame();
  const frame = local + offset;
  const fadeIn = clamp01(local / sec(fadeInSeconds));
  const fadeOut = clamp01((end - frame) / sec(fadeOutSeconds));
  const duck = 1 - (1 - DUCK_TO) * duckEnvelope(frame, schedule);
  return <Audio src={staticFile(MUSIC_PATH)} trimBefore={trim} volume={MUSIC_LEVEL * fadeIn * fadeOut * duck} />;
}

/** Effect bed that fades in and out with its scene. */
function Bed({ src, level, length }: { src: string; level: number; length: number }) {
  const frame = useCurrentFrame();
  const v = level * Math.min(clamp01(frame / sec(0.8)), clamp01((length - frame) / sec(1.2)));
  return <Audio src={staticFile(src)} volume={v} />;
}

export function Soundtrack({ lang, schedule, audio }: { lang: Lang; schedule: Schedule; audio: AudioAvailability }) {
  const scene = (key: SceneKey) => schedule.scenes.find((s) => s.key === key)!;
  const s1 = scene('windowless');
  const s2 = scene('heritage');
  const s3 = scene('reveal');
  const s9 = scene('closing');
  const bed1 = s1.duration + sec(0.6);
  const bed2 = s2.duration + sec(0.6);
  const musicFrames = Math.floor(audio.musicSeconds * FPS);
  const musicDelay = Math.max(0, schedule.total - musicFrames);
  // A cut that leaves scenes out is shorter than the track: the music jumps ahead by the
  // surplus under the closing scene, so its final chord still lands on the last frame.
  const shortened = schedule.scenes.length < SCENE_KEYS.length;
  const surplus = shortened ? Math.max(0, musicFrames - schedule.total) : 0;
  const spliceFrom = s9.from - sec(SPLICE / 2);
  const spliceTo = s9.from + sec(SPLICE / 2);
  return (
    <>
      {audio.music && surplus > 0 && (
        <>
          <Sequence name="music" from={0} durationInFrames={spliceTo}>
            <Music schedule={schedule} offset={0} end={spliceTo} fadeOutSeconds={SPLICE} />
          </Sequence>
          <Sequence name="music end" from={spliceFrom} durationInFrames={schedule.total - spliceFrom}>
            <Music schedule={schedule} offset={spliceFrom} trim={spliceFrom + surplus} fadeInSeconds={SPLICE} end={schedule.total} fadeOutSeconds={1} />
          </Sequence>
        </>
      )}
      {audio.music && surplus === 0 && (
        // The track is sized for the Turkish cut. If a film runs longer, the music starts
        // later so its final chord still lands on the last frame.
        <Sequence name="music" from={musicDelay} durationInFrames={schedule.total - musicDelay}>
          <Music schedule={schedule} offset={musicDelay} end={schedule.total} fadeOutSeconds={3} />
        </Sequence>
      )}
      {schedule.scenes.map((s) =>
        audio.vo[s.line] ? (
          <Sequence key={s.key} name={`vo ${s.line + 1}`} from={s.voFrom} durationInFrames={s.voDuration + sec(0.5)}>
            <Audio src={staticFile(voPath(lang, s.line))} volume={VO_LEVEL} />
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
