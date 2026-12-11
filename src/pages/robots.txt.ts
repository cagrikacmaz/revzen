import type { APIRoute } from 'astro';
import { product } from '../content/product';
import { absoluteUrl } from '../lib/paths';

export const GET: APIRoute = () =>
  new Response(
    product.indexable
      ? `User-agent: *\nAllow: /\n\nSitemap: ${absoluteUrl('sitemap.xml')}\n`
      : 'User-agent: *\nDisallow: /\n',
    { headers: { 'Content-Type': 'text/plain; charset=utf-8' } },
  );
