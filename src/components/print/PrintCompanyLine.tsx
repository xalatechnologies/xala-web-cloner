import { useTranslation } from 'react-i18next';
import {
  COMPANY_CONTACT,
  COMPANY_ORG_NUMBER,
  ORGANIZATION,
} from '@/lib/companyIdentity';

/**
 * Legal identity for print when the site footer is hidden.
 * Screen readers skip it on screen; it prints once at the end of the document.
 */
export function PrintCompanyLine() {
  const { t } = useTranslation();
  const orgLabel = t('about.facts.orgnr', 'Organisasjonsnummer');

  return (
    <p
      data-print-company
      className="hidden px-4 pb-2 pt-1 text-center text-sm text-muted-foreground print:block"
    >
      {ORGANIZATION} · {orgLabel} {COMPANY_ORG_NUMBER} · {COMPANY_CONTACT.email} ·{' '}
      <span dir="ltr">{COMPANY_CONTACT.phone}</span> · {COMPANY_CONTACT.address}
    </p>
  );
}
