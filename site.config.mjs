/**
 * Public address of the site. Everything that depends on it (Astro `site` and `base`,
 * canonical links, sitemap, share images) is derived from this one value.
 * For a custom domain set it to e.g. 'https://revzen.com.tr' and add public/CNAME.
 */
export const siteUrl = 'https://cagrikacmaz.github.io/revzen';

const parsed = new URL(siteUrl);
export const site = parsed.origin;
export const base = parsed.pathname;
