import { Easing, interpolate } from 'remotion';
import { FPS } from '../timing';

/** Slow, symmetric ease used for almost every move in the film. */
export const easeInOut = Easing.bezier(0.45, 0, 0.55, 1);
export const easeOut = Easing.bezier(0.22, 0.61, 0.36, 1);

export const sec = (s: number) => Math.round(s * FPS);

/** Eased 0..1 (or from..to) progress between two frames, clamped on both ends. */
export function ramp(frame: number, start: number, end: number, from = 0, to = 1, easing = easeInOut) {
  return interpolate(frame, [start, end], [from, to], {
    easing,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
}

/** Fade in over [a, b], hold, fade out over [c, d]. */
export function envelope(frame: number, a: number, b: number, c: number, d: number) {
  return Math.min(ramp(frame, a, b), 1 - ramp(frame, c, d));
}

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
export const smoothstep = (a: number, b: number, v: number) => {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

type RGB = [number, number, number];

export function parseColor(c: string): RGB {
  if (c.startsWith('#')) {
    const n = parseInt(c.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const m = c.match(/[\d.]+/g);
  if (!m) throw new Error(`Unknown colour ${c}`);
  return [Number(m[0]), Number(m[1]), Number(m[2])];
}

export function mixColor(a: string, b: string, t: number): string {
  const ca = parseColor(a);
  const cb = parseColor(b);
  const k = clamp01(t);
  const v = ca.map((x, i) => Math.round(x + (cb[i] - x) * k));
  return `rgb(${v[0]},${v[1]},${v[2]})`;
}

/** Deterministic pseudo random in [0, 1). */
export function rand(seed: number): number {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

/** Smooth 1D value noise in [0, 1). */
export function noise1(t: number, seed = 0): number {
  const i = Math.floor(t);
  const f = t - i;
  const u = f * f * (3 - 2 * f);
  return lerp(rand(i + seed * 1000), rand(i + 1 + seed * 1000), u);
}
