import type { APIRoute, GetStaticPaths } from 'astro';
import { product } from '../content/product';
import { absoluteUrl, pages } from '../lib/paths';

/** sitemap.xml, built only when the site may be indexed. */
export const getStaticPaths: GetStaticPaths = () => (product.indexable ? [{ params: { sitemap: 'sitemap' } }] : []);

export const GET: APIRoute = () => {
  const urls = Object.values(pages).flatMap((pair) => {
    const links = (['tr', 'en'] as const)
      .map((l) => `    <xhtml:link rel="alternate" hreflang="${l}" href="${absoluteUrl(pair[l])}"/>`)
      .join('\n');
    return (['tr', 'en'] as const).map((l) => `  <url>\n    <loc>${absoluteUrl(pair[l])}</loc>\n${links}\n  </url>`);
  });
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join('\n')}
</urlset>
`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
