import { describe, expect, it } from 'vitest';
import { product, type Product } from '../content/product';
import { en } from '../i18n/en';
import { tr } from '../i18n/tr';
import { specRows } from './specs';

const none: Product = {
  ...product,
  sizesCm: null,
  ceilingDepthMm: null,
  wallDepthMm: null,
  powerW: null,
  lumen: null,
  cctRangeK: null,
  cri: null,
  control: null,
  warrantyYears: null,
  installHours: null,
};

describe('specRows', () => {
  it('is empty when nothing is known yet', () => {
    expect(specRows(none, tr)).toEqual([]);
  });
  it('shows only the filled values', () => {
    expect(specRows({ ...none, powerW: 1, sizesCm: [[1, 2]] }, tr)).toEqual([
      { label: tr.specs.sizes, chips: ['1 × 2 cm'] },
      { label: tr.specs.power, value: '1 W' },
    ]);
  });
  it('translates control methods', () => {
    expect(specRows({ ...none, control: ['remote', 'wall switch'] }, en)).toEqual([
      { label: en.specs.control, value: 'remote control, wall switch' },
    ]);
  });
});
