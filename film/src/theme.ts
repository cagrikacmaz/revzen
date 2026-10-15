/** Design tokens from the investor site (src/styles/global.css). */
export const C = {
  bg: '#0b1220',
  bgDeep: '#070c16',
  surface: '#15233a',
  surface2: '#1b2c47',
  line: '#263a5a',
  lineSoft: '#1d2e4a',
  text: '#eef2f8',
  muted: '#a9b7cc',
  faint: '#8596ae',
  amber: '#ffb65c',
  teal: '#63d6c6',
  coral: '#ff8a6b',
  room: '#0f1a2d',
  ceiling: '#1a2942',
  ceilingLine: '#2c4062',
  floor: '#142137',
  frame: '#3a5078',
  shadow: '#02050b',
  leaf: '#2f7d72',
  leafLight: '#3c9387',
  pot: '#c9b79c',
  potRim: '#ddcdb4',
  skyTop: '#7fb0dc',
} as const;

export const FONT = "'Manrope Variable', 'Manrope', system-ui, 'Segoe UI', sans-serif";

/** Glass tints for the lattice window. */
export const GLASS = ['#ffb65c', '#63d6c6', '#b8323a', '#7fa8e0'] as const;
