import { useVideoConfig } from 'remotion';

/** Frame size and orientation. Scenes are laid out for 1920 x 1080 and re-laid out when portrait. */
export function useLayout() {
  const { width, height } = useVideoConfig();
  const portrait = height > width;
  return {
    w: width,
    h: height,
    portrait,
    /** Horizontal centre. */
    cx: width / 2,
    /** Vertical centre. */
    cy: height / 2,
    /** Pick a value by orientation. */
    pick: <T,>(landscape: T, vertical: T): T => (portrait ? vertical : landscape),
  };
}
