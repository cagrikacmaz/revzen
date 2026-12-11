import { Composition } from 'remotion';
import { calculateFilmMetadata, Film, type FilmProps } from './Film';
import { CUSTOMER_SKIP, FPS } from './timing';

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
      <Composition
        id="RevzenCustomerTR"
        component={Film}
        width={1920}
        height={1080}
        fps={FPS}
        durationInFrames={FPS * 70}
        defaultProps={{ lang: 'tr', skip: CUSTOMER_SKIP }}
        calculateMetadata={calculateFilmMetadata}
      />
      <Composition
        id="RevzenCustomerEN"
        component={Film}
        width={1920}
        height={1080}
        fps={FPS}
        durationInFrames={FPS * 70}
        defaultProps={{ lang: 'en', skip: CUSTOMER_SKIP }}
        calculateMetadata={calculateFilmMetadata}
      />
    </>
  );
}
