import { useId } from 'react';

/** SVG-safe unique id prefix. */
export function useUid(prefix: string) {
  return `${prefix}${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
}

/** Soft bloom: blurred copy of the source added back over itself. */
export function BloomFilter({ id, blur = 12, strength = 1 }: { id: string; blur?: number; strength?: number }) {
  return (
    <filter id={id} x="-50%" y="-50%" width="200%" height="200%" colorInterpolationFilters="sRGB">
      <feGaussianBlur in="SourceGraphic" stdDeviation={blur} result="b" />
      <feComponentTransfer in="b" result="bs">
        <feFuncA type="linear" slope={strength} />
      </feComponentTransfer>
      <feMerge>
        <feMergeNode in="bs" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>
  );
}

export function BlurFilter({ id, blur }: { id: string; blur: number }) {
  return (
    <filter id={id} x="-50%" y="-50%" width="200%" height="200%" colorInterpolationFilters="sRGB">
      <feGaussianBlur stdDeviation={blur} />
    </filter>
  );
}
