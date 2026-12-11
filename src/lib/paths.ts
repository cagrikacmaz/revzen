const rawBase = import.meta.env.BASE_URL;
const base = rawBase.endsWith('/') ? rawBase : `${rawBase}/`;

/** Prefixes a site-relative path with the configured base. */
export function url(path = ''): string {
  return base + path.replace(/^\//, '');
}

/** Full address of a site-relative path, for canonical links, share images and the sitemap. */
export function absoluteUrl(path = ''): string {
  return new URL(url(path), import.meta.env.SITE).href;
}

export interface LangPaths {
  tr: string;
  en: string;
}

/** Every page, as Turkish and English pairs. */
export const pages = {
  home: { tr: 'tr/', en: 'en/' },
  privacy: { tr: 'tr/kvkk/', en: 'en/privacy/' },
  cookies: { tr: 'tr/cerez/', en: 'en/cookies/' },
} satisfies Record<string, LangPaths>;
