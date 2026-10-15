/**
 * Guards for the film copy and sources:
 *  - no em dash anywhere in film/ sources, copy or docs
 *  - no price, currency or financial figure in the copy files
 */
import fs from 'node:fs';
import path from 'node:path';
import { en } from '../src/copy/en';
import { tr } from '../src/copy/tr';

const ROOT = path.resolve(import.meta.dirname, '..');
const SKIP = new Set(['node_modules', 'out', 'audio-candidates', 'audio', '.env']);
const EM_DASH = String.fromCharCode(0x2014);
const problems: string[] = [];

function walk(dir: string) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP.has(entry.name)) continue;
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(p);
    else if (/\.(ts|tsx|json|md|mjs|js)$/.test(entry.name) && entry.name !== 'package-lock.json') {
      const text = fs.readFileSync(p, 'utf8');
      text.split('\n').forEach((line, i) => {
        if (line.includes(EM_DASH)) problems.push(`em dash: ${path.relative(ROOT, p)}:${i + 1}`);
      });
    }
  }
}
walk(ROOT);

const FINANCE = /[$€£¥₺]|\d|\b(usd|eur|try|tl|dolar|dollar|euro|lira|fiyat|price|cost|maliyet|yatırım|investment|invest|kâr|kar marjı|profit|revenue|gelir|ciro|valuation|değerleme)\b/iu;
for (const [lang, copy] of Object.entries({ tr, en })) {
  const strings: string[] = [];
  const collect = (v: unknown) => {
    if (typeof v === 'string') strings.push(v);
    else if (v && typeof v === 'object') Object.values(v).forEach(collect);
  };
  collect(copy);
  for (const s of strings) if (FINANCE.test(s)) problems.push(`financial term or figure in ${lang} copy: "${s}"`);
}

if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}
console.log('Copy check passed: no em dash in film/, no prices, currencies or figures in the copy.');
