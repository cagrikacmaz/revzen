# Revzen site

Customer site for Revzen in Turkish and English, built with Astro as a static site and
published on GitHub Pages.

- Turkish: `/tr/`, with `/tr/kvkk/` and `/tr/cerez/`
- English: `/en/`, with `/en/privacy/` and `/en/cookies/`
- The root redirects based on the browser language (Turkish by default)

## Development

```bash
npm install
npm run dev      # local dev server
npm test         # form and specification tests (Vitest)
npm run check    # type check
npm run build    # static build into dist/
npm run og       # share images, from the headlines in dist/
```

## Where things are

| What | Where |
| --- | --- |
| Product facts, contact details, launch switches | `src/content/product.ts` |
| Finished installations (the section appears with the first entry) | `src/content/projects.ts` |
| Photos that replace illustrations | `src/content/visuals.ts`, files in `public/images/` |
| All copy | `src/i18n/tr.ts` and `src/i18n/en.ts` |
| Legal pages | `src/pages/tr/kvkk.astro`, `src/pages/tr/cerez.astro`, `src/pages/en/privacy.astro`, `src/pages/en/cookies.astro` |
| Public address | `site.config.mjs` |
| Product film | `film/`, see `film/README.md` |

## Product facts

`src/content/product.ts` is the only place for values that depend on the final product.
A value that is `null` is not shown anywhere. Never write a spec into the copy.

- `launchState`: `'prelaunch'` or `'live'`. Changes the main button, the hero eyebrow and the
  contact heading.
- `indexable`: `false` keeps `noindex, nofollow` on every page and `Disallow: /` in robots.txt.
  `true` removes both, adds `sitemap.xml` and the Organization and Product structured data.
- `formEndpoint`: when set, the form is posted there (Formspree, Web3Forms and similar). Query
  parameters of the address are sent as form fields, which is how a Web3Forms `access_key` goes
  in. When `null`, the form opens WhatsApp with the request written out.

## Before launch

1. Confirm the WhatsApp number and fill in the company details in `product.ts`.
2. Have the four legal pages reviewed by a lawyer and fill in the bracketed placeholders.
3. Set `launchState: 'live'` and `indexable: true`.

## Custom domain

1. Change `siteUrl` in `site.config.mjs`, for example to `https://revzen.com.tr`. Astro's `site`
   and `base`, canonical links, the sitemap and share image addresses all follow from it.
2. Add `public/CNAME` holding only the domain name, for example `revzen.com.tr`.
3. Point the domain at GitHub Pages and set it in the repository's Pages settings.

Until then the site lives under `/revzen/`, where search engines do not read `robots.txt`;
the `noindex` tag on each page is what keeps it out of results.

## Deployment

Every push to `main` runs `.github/workflows/deploy.yml`: tests, Astro build, GitHub Pages.

The site sets no cookies and loads nothing from other hosts.
