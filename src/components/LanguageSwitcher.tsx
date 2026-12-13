import { Link, useLocation } from 'react-router-dom';
import { hasEnglishTwin, localeFromPath, switchLocalePath } from '@/lib/locale-path';
import type { SiteLocale } from '@/lib/locale-path';

const OPTIONS: { locale: SiteLocale; label: string; name: string }[] = [
  { locale: 'no', label: 'NO', name: 'Norsk' },
  { locale: 'en', label: 'EN', name: 'English' },
];

/**
 * Plain links, one per language, to the same page in that language. Links
 * rather than a button or select so crawlers follow them, middle-click and
 * "copy link" work, and no script is needed to change language.
 */
const LanguageSwitcher = ({ className = '' }: { className?: string }) => {
  const { pathname, search } = useLocation();
  const current = localeFromPath(pathname);

  return (
    <nav aria-label="Language" data-lang-exempt className={`inline-flex items-center ${className}`}>
      {OPTIONS.map(({ locale, label, name }) => {
        const active = locale === current;
        // A page without a twin (the blog) sends English visitors to the English home.
        const target = hasEnglishTwin(pathname) ? switchLocalePath(pathname, locale) : locale === 'en' ? '/en' : pathname;
        return (
          <Link
            key={locale}
            to={`${target}${active ? search : ''}`}
            lang={locale === 'no' ? 'nb' : 'en'}
            hrefLang={locale === 'no' ? 'nb' : 'en'}
            aria-label={name}
            aria-current={active ? 'true' : undefined}
            className={`inline-flex items-center justify-center min-h-11 min-w-9 px-2 text-[12px] font-semibold tracking-[0.1em] rounded-md transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
              active ? 'text-foreground' : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
};

export default LanguageSwitcher;
