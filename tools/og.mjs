// Renders the share images (wordmark and hero headline) into public/og-tr.png and public/og-en.png.
// Headlines are read from the built pages: npm run build && npm run og
import { chromium } from 'playwright';
import fs from 'node:fs';

const font = (subset) =>
  fs.readFileSync(`node_modules/@fontsource-variable/manrope/files/manrope-${subset}-wght-normal.woff2`).toString('base64');

const html = (lang, line) => `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><style>
@font-face{font-family:M;src:url(data:font/woff2;base64,${font('latin')}) format('woff2');font-weight:200 800;unicode-range:U+0000-00FF}
@font-face{font-family:M;src:url(data:font/woff2;base64,${font('latin-ext')}) format('woff2');font-weight:200 800;unicode-range:U+0100-02FF}
html,body{margin:0;width:1200px;height:630px;background:#0B1220;font-family:M,sans-serif;color:#EEF2F8;overflow:hidden}
.beam{position:absolute;left:980px;top:-40px;width:300px;height:760px;background:linear-gradient(180deg,rgba(255,214,160,.34),rgba(255,214,160,.02));transform:skewX(-18deg);transform-origin:top;filter:blur(6px)}
.wm{position:absolute;left:96px;top:208px;font-weight:300;font-size:96px;line-height:1;letter-spacing:.42em}
.line{position:absolute;left:100px;top:352px;font-size:42px;font-weight:400;letter-spacing:-.015em;color:#C9D4E4}
svg{position:absolute;right:-40px;top:-40px;opacity:.14;-webkit-mask-image:linear-gradient(90deg,transparent,#000 70%)}
</style></head><body><div class="beam"></div>
<svg width="560" height="720" viewBox="0 0 264 352"><defs><pattern id="p" width="88" height="88" patternUnits="userSpaceOnUse"><g fill="none" stroke="#FFB65C" stroke-width="1.2"><rect x="22" y="22" width="44" height="44"/><path d="M44 12.9 L75.1 44 L44 75.1 L12.9 44 Z"/><path d="M44 0 V12.9 M44 75.1 V88 M0 44 H12.9 M75.1 44 H88"/><path d="M22 22 L0 0 M66 22 L88 0 M66 66 L88 88 M22 66 L0 88"/><circle cx="44" cy="44" r="7"/></g></pattern></defs><rect width="264" height="352" fill="url(#p)"/></svg>
<div class="wm">REVZEN</div><div class="line">${line}</div></body></html>`;

const browser = await chromium.launch({ channel: 'chrome' });
for (const lang of ['tr', 'en']) {
  const built = fs.readFileSync(`dist/${lang}/index.html`, 'utf8');
  const line = built.match(/<h1[^>]*>([^<]+)<\/h1>/)[1];
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await page.setContent(html(lang, line));
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: `public/og-${lang}.png` });
  await page.close();
  console.log(`public/og-${lang}.png: ${line}`);
}
await browser.close();
