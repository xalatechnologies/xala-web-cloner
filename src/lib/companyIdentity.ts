import { ORGANIZATION } from '@/lib/blog/seo';

export { ORGANIZATION };

/** As on the About facts strip and in index.html Organization schema. */
export const COMPANY_ORG_NUMBER = '920 972 454';

/** Digits only — RSS/llms feeds use this compact form. */
export const COMPANY_ORG_NUMBER_DIGITS = COMPANY_ORG_NUMBER.replace(/\s/g, '');

/** Same contact fields as Footer and ContactInfo. */
export const COMPANY_CONTACT = {
  phone: '+47 966 65 001',
  email: 'info@xala.no',
  address: 'Olav Brunborgs vei 6, 1396 Billingstad',
} as const;
