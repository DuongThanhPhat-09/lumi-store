import { sceneImage } from './images';

/** Hero artwork. Shared by the homepage and the preload in the page head, so both always ask for the same file. */
export const HERO = {
  wide: sceneImage('hero', [640, 1200, 2000, 2800]),
  tall: sceneImage('hero-mobile', [640, 900, 1200]),
  wideQuery: '(min-width: 64rem)',
  tallQuery: '(max-width: 63.99rem)',
  sizes: '100vw',
};
