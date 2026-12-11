import type { Dict } from '../i18n';
import type { Product } from '../content/product';

export interface SpecRow {
  label: string;
  value?: string;
  /** Shown as separate chips instead of one value. */
  chips?: string[];
}

export const controlNames = (t: Dict, control: string[]) =>
  control.map((c) => (t.specs.controls as Record<string, string>)[c] ?? c).join(', ');

/** One row per filled value, in display order. */
export function specRows(p: Product, t: Dict): SpecRow[] {
  const n = (v: number) => new Intl.NumberFormat(t.meta.locale).format(v);
  const s = t.specs;
  const rows: SpecRow[] = [];
  if (p.sizesCm?.length) rows.push({ label: s.sizes, chips: p.sizesCm.map(([w, h]) => `${n(w)} × ${n(h)} cm`) });
  if (p.ceilingDepthMm !== null) rows.push({ label: s.ceilingDepth, value: `${n(p.ceilingDepthMm)} mm` });
  if (p.wallDepthMm !== null) rows.push({ label: s.wallDepth, value: `${n(p.wallDepthMm)} mm` });
  if (p.powerW !== null) rows.push({ label: s.power, value: `${n(p.powerW)} W` });
  if (p.lumen !== null) rows.push({ label: s.lumen, value: `${n(p.lumen)} lm` });
  if (p.cctRangeK) rows.push({ label: s.cct, value: `${n(p.cctRangeK[0])} - ${n(p.cctRangeK[1])} K` });
  if (p.cri !== null) rows.push({ label: s.cri, value: n(p.cri) });
  if (p.control?.length) rows.push({ label: s.control, value: controlNames(t, p.control) });
  if (p.installHours !== null) rows.push({ label: s.installTime, value: s.hours.replace('{n}', n(p.installHours)) });
  if (p.warrantyYears !== null) rows.push({ label: s.warranty, value: s.years.replace('{n}', n(p.warrantyYears)) });
  return rows;
}
