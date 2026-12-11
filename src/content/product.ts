/**
 * Single source of truth for everything that depends on the final product.
 * A value that is `null` is simply not shown on the site. Never write a spec into copy.
 */

export type Mount = 'ceiling' | 'wall';

export interface Product {
  launchState: 'prelaunch' | 'live';
  /** false: noindex on every page and Disallow in robots.txt. true: sitemap and JSON-LD. */
  indexable: boolean;
  contact: {
    whatsapp: string | null;
    email: string | null;
    /** Handle without the @ sign. */
    instagram: string | null;
    company: {
      legalName: string | null;
      address: string | null;
      mersis: string | null;
      taxOffice: string | null;
    };
  };
  mounts: Mount[];
  /** Width and height pairs, e.g. [[60, 60], [60, 120]]. */
  sizesCm: Array<[number, number]> | null;
  ceilingDepthMm: number | null;
  wallDepthMm: number | null;
  powerW: number | null;
  lumen: number | null;
  /** e.g. [1800, 8000] */
  cctRangeK: [number, number] | null;
  cri: number | null;
  /** e.g. ['remote', 'app', 'wall switch'] */
  control: string[] | null;
  warrantyYears: number | null;
  installHours: number | null;
  /**
   * URL of a form service that accepts a POST (Formspree, Web3Forms...). When null, the form
   * opens WhatsApp with the request written out. Query parameters are sent as form fields, so
   * a Web3Forms key goes in as `https://api.web3forms.com/submit?access_key=...`.
   */
  formEndpoint: string | null;
}

export const product: Product = {
  launchState: 'prelaunch',
  indexable: false,
  contact: {
    whatsapp: '905422176687', // confirm before launch
    email: null,
    instagram: null,
    company: { legalName: null, address: null, mersis: null, taxOffice: null },
  },
  mounts: ['ceiling', 'wall'],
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
  formEndpoint: null,
};
