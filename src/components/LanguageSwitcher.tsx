import { Link, useLocation } from 'react-router-dom';
import { hasEnglishTwin, localeFromPath, stripLocale, switchLocalePath } from '@/lib/locale-path';
import type { SiteLocale } from '@/lib/locale-path';

/**
 * Where a language link goes. Searches carry their query across — /blogg?q=x
 * and /en/search?q=x are the same search in two languages — and a page with no
 * twin (a blog article) sends English visitors to the English home.
 */
function targetFor(pathname: string, locale: SiteLocale): string {
  const bare = stripLocale(pathname);
  if (bare === '/search') return locale === 'no' ? '/blogg' : pathname;
  if (bare === '/blogg' && locale === 'en') return '/en/search';
  if (hasEnglishTwin(pathname)) return switchLocalePath(pathname, locale);
  return locale === 'en' ? '/en' : pathname;
}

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
  const isSearch = ['/search', '/blogg'].includes(stripLocale(pathname));
  const query = new URLSearchParams(search).get('q') ?? '';

  return (
    <nav aria-label="Language" data-lang-exempt className={`inline-flex items-center gap-0.5 rounded-full border border-border/70 bg-background/60 p-0.5 ${className}`}>
      {OPTIONS.map(({ locale, label, name }) => {
        const active = locale === current;
        const target = targetFor(pathname, locale);
        // The active link keeps the page as it is; a search carries only its query across.
        const carried = active ? search : isSearch && query ? `?q=${encodeURIComponent(query)}` : '';
        return (
          <Link
            key={locale}
            to={`${target}${carried}`}
            lang={locale === 'no' ? 'nb' : 'en'}
            hrefLang={locale === 'no' ? 'nb' : 'en'}
            aria-label={name}
            aria-current={active ? 'true' : undefined}
            className={`relative inline-flex h-7 min-w-10 items-center justify-center rounded-full px-3 text-[11px] font-semibold uppercase leading-none tracking-[0.12em] transition-colors after:absolute after:-inset-y-2 after:inset-x-0 after:content-[''] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
              active
                ? 'bg-primary text-primary-foreground shadow-sm'
                : 'text-muted-foreground hover:bg-accent hover:text-foreground'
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
