import { useEffect, useState, type ComponentType } from 'react';
import { AbsoluteFill, continueRender, delayRender, Sequence, useCurrentFrame, type CalculateMetadataFunction } from 'remotion';
import '@fontsource-variable/manrope';
import { COPY, type Lang } from './copy';
import { audioSeconds, MUSIC_PATH, publicFiles, SFX, sfxPath, voPath, type SfxName } from './media';
import { ramp, sec } from './lib/motion';
import { Soundtrack } from './Soundtrack';
import { C } from './theme';
import { buildSchedule, CROSSFADE, estimateVoSeconds, type SceneKey, type Schedule } from './timing';
import { Windowless } from './scenes/Windowless';
import { Heritage } from './scenes/Heritage';
import { Reveal } from './scenes/Reveal';
import { Day } from './scenes/Day';
import { Direction } from './scenes/Direction';
import { Mount } from './scenes/Mount';
import { Uses } from './scenes/Uses';
import { Opportunity } from './scenes/Opportunity';
import { Closing } from './scenes/Closing';

export interface SceneProps {
  lang: Lang;
  /** Scene length in frames, not counting the crossfade tail. */
  duration: number;
}

const SCENES: Record<SceneKey, ComponentType<SceneProps>> = {
  windowless: Windowless,
  heritage: Heritage,
  reveal: Reveal,
  day: Day,
  direction: Direction,
  mount: Mount,
  uses: Uses,
  opportunity: Opportunity,
  closing: Closing,
};

export type AudioAvailability = {
  vo: boolean[];
  music: boolean;
  /** Length of the music file in seconds (0 when missing). */
  musicSeconds: number;
  sfx: Record<SfxName, boolean>;
};

export type FilmProps = {
  lang: Lang;
  /** Scenes to leave out, together with their narration. */
  skip?: SceneKey[];
  schedule?: Schedule;
  audio?: AudioAvailability;
  /** Real narration lengths when known, otherwise word-rate estimates. */
  voSource?: 'audio' | 'estimate';
};

export const calculateFilmMetadata: CalculateMetadataFunction<FilmProps> = async ({ props }) => {
  const files = publicFiles();
  const lines = COPY[props.lang].vo;
  const vo = lines.map((_, i) => files.has(voPath(props.lang, i)));
  const voSeconds = await Promise.all(
    lines.map((line, i) => (vo[i] ? audioSeconds(voPath(props.lang, i)) : Promise.resolve(estimateVoSeconds(line, props.lang)))),
  );
  const schedule = buildSchedule(voSeconds, props.skip);
  const music = files.has(MUSIC_PATH);
  const musicSeconds = music ? await audioSeconds(MUSIC_PATH) : 0;
  const sfx = Object.fromEntries(SFX.map((n) => [n, files.has(sfxPath(n))])) as Record<SfxName, boolean>;
  return {
    durationInFrames: schedule.total,
    props: {
      ...props,
      schedule,
      audio: { vo, music, musicSeconds, sfx },
      voSource: vo.every(Boolean) ? 'audio' : 'estimate',
    },
  };
};

function useFonts() {
  const [handle] = useState(() => delayRender('Loading Manrope'));
  useEffect(() => {
    Promise.all([
      document.fonts.load('620 58px "Manrope Variable"', 'ŞğİıçöüâÖÜ'),
      document.fonts.load('300 120px "Manrope Variable"', 'REVZEN'),
    ]).then(() => continueRender(handle));
  }, [handle]);
}

function SceneFade({ index, children }: { index: number; children: React.ReactNode }) {
  const frame = useCurrentFrame();
  const opacity = index === 0 ? ramp(frame, 0, sec(1.0)) : ramp(frame, 0, sec(CROSSFADE));
  return <AbsoluteFill style={{ opacity }}>{children}</AbsoluteFill>;
}

export function Film({ lang, schedule, audio }: FilmProps) {
  useFonts();
  if (!schedule || !audio) return null;
  const tail = sec(CROSSFADE);
  return (
    <AbsoluteFill lang={lang} style={{ background: C.bg }}>
      {schedule.scenes.map((slot, i) => {
        const Scene = SCENES[slot.key];
        const last = i === schedule.scenes.length - 1;
        return (
          <Sequence key={slot.key} name={slot.key} from={slot.from} durationInFrames={slot.duration + (last ? 0 : tail)}>
            <SceneFade index={i}>
              <Scene lang={lang} duration={slot.duration} />
            </SceneFade>
          </Sequence>
        );
      })}
      <Soundtrack lang={lang} schedule={schedule} audio={audio} />
    </AbsoluteFill>
  );
}
