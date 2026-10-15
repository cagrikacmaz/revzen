import { Composition } from 'remotion';
import { calculateFilmMetadata, Film, type FilmProps } from './Film';
import { FPS } from './timing';

export function Root() {
  return (
    <>
      <Composition
        id="RevzenTR"
        component={Film}
        width={1920}
        height={1080}
        fps={FPS}
        durationInFrames={FPS * 80}
        defaultProps={{ lang: 'tr' }}
        calculateMetadata={calculateFilmMetadata}
      />
      <Composition
        id="RevzenEN"
        component={Film}
        width={1920}
        height={1080}
        fps={FPS}
        durationInFrames={FPS * 80}
        defaultProps={{ lang: 'en' }}
        calculateMetadata={calculateFilmMetadata}
      />
      <Composition
        id="RevzenTR-Vertical"
        component={Film}
        width={1080}
        height={1920}
        fps={FPS}
        durationInFrames={FPS * 80}
        defaultProps={{ lang: 'tr' }}
        calculateMetadata={calculateFilmMetadata}
      />
      <Composition
        id="RevzenEN-Vertical"
        component={Film}
        width={1080}
        height={1920}
        fps={FPS}
        durationInFrames={FPS * 80}
        defaultProps={{ lang: 'en' }}
        calculateMetadata={calculateFilmMetadata}
      />
    </>
  );
}
