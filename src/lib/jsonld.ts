import { product } from '../content/product';
import type { Dict, Lang } from '../i18n';
import { absoluteUrl } from './paths';
import { specRows } from './specs';

/** Organization and Product data for search engines, holding only what is filled in. */
export function structuredData(lang: Lang, t: Dict): object[] {
  if (!product.indexable) return [];
  const { whatsapp, email, instagram, company } = product.contact;
  const orgId = `${absoluteUrl()}#organization`;

  const organization = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': orgId,
    name: 'Revzen',
    url: absoluteUrl(),
    logo: absoluteUrl('favicon.svg'),
    ...(company.legalName && { legalName: company.legalName }),
    ...(company.address && { address: company.address }),
    ...(email && { email }),
    ...(whatsapp && {
      contactPoint: { '@type': 'ContactPoint', contactType: 'sales', telephone: `+${whatsapp}`, availableLanguage: ['tr', 'en'] },
    }),
    ...(instagram && { sameAs: [`https://www.instagram.com/${instagram}/`] }),
  };

  const properties = specRows(product, t).map((r) => ({
    '@type': 'PropertyValue',
    name: r.label,
    value: r.chips ? r.chips.join(', ') : r.value,
  }));
  const item = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: 'Revzen',
    description: t.meta.description,
    url: absoluteUrl(`${lang}/`),
    image: absoluteUrl(`og-${lang}.png`),
    brand: { '@type': 'Brand', name: 'Revzen' },
    ...(properties.length > 0 && { additionalProperty: properties }),
  };

  return [organization, item];
}
