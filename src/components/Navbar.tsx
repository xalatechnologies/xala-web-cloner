import { useState, useEffect, useRef, useCallback, useMemo, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from '@/lib/localized-router';
import { Menu, X, Moon, Sun, ArrowRight, Search } from 'lucide-react';
import { useMenuItems } from '@/hooks/use-menu-items';
import { useTranslation } from 'react-i18next';
import LanguageSwitcher from './LanguageSwitcher';
import { localeFromPath, stripLocale } from '@/lib/locale-path';
import { isNorwegianBlogHref } from '@/lib/norwegianBlogHref';
import { InNorwegianLabel } from '@/components/InNorwegianLabel';
import { useTheme } from 'next-themes';
import { focusableElementsIn } from '@/lib/focusable';
import { COMPANY_CONTACT } from '@/lib/companyIdentity';
import {
  clearDrawerHeadingFocusPending,
  consumeDrawerHeadingFocusPending,
  isSameDrawerDestination,
  markDrawerHeadingFocusPending,
  scheduleMainHeadingFocus,
} from '@/lib/drawer-heading-focus';
import { useDesktopNavOverflow } from '@/hooks/use-desktop-nav-overflow';
import { NavMoreMenu, type NavMoreMenuItem } from '@/components/nav/NavMoreMenu';
import { NAV_FOCUS as FOCUS } from '@/components/nav/nav-focus';

/** Two-digit index, so the drawer reads like a parts list rather than a list. */

// Location, not a second copy of the listing field. On /blogg both stay in
// the tree from md up; a shared name fails the accessible-name bar.
const SEARCH_LABEL = 'Søk på nettstedet i navigasjonen';
const SEARCH_PLACEHOLDER = 'Søk på nettstedet';
const DRAWER_SEARCH_LABEL = 'Søk på nettstedet i menyen';
const MOBILE_DRAWER_ID = 'nav-mobile-drawer';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isMoreOpen, setIsMoreOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const drawerPanelRef = useRef<HTMLDivElement>(null);
  const [scrolled, setScrolled] = useState(false);
  const [progress, setProgress] = useState(0);
  const [query, setQuery] = useState('');
  const { t } = useTranslation();
  const { theme, setTheme } = useTheme();
  const location = useLocation();
  const isEnglish = localeFromPath(location.pathname) === 'en';
  // English pages ship without nav search (#283); Norwegian hands off to /blogg.
  const showNavSearch = !isEnglish;
  const navigate = useNavigate();
  const { data: menuItems } = useMenuItems();

  const navItems = (menuItems || []).filter(
    (item) => item.href !== '/' && item.href !== '/kontakt'
  );
  const contactItem = (menuItems || []).find((item) => item.href === '/kontakt');

  const overflowLayoutKey = useMemo(
    () => `${navItems.map((i) => i.href).join(',')}|${scrolled}|${showNavSearch}|${isEnglish}`,
    [navItems, scrolled, showNavSearch, isEnglish],
  );
  const overflowedHrefs = useDesktopNavOverflow(navItems, overflowLayoutKey);
  const overflowedSet = new Set(overflowedHrefs);
  const inlineNavItems = navItems.filter((item) => !overflowedSet.has(item.href));
  const moreNavItems = navItems.filter((item) => overflowedSet.has(item.href));

  const desktopLinkClass = (_href: string) =>
    `group relative whitespace-nowrap px-1 py-2 lg:px-1.5 min-[1536px]:px-2 xl:px-2.5 min-[1440px]:px-4 min-[1440px]:py-2.5 text-[11px] min-[1440px]:text-[13px] font-semibold uppercase tracking-[0.06em] min-[1536px]:tracking-[0.08em] min-[1440px]:tracking-[0.12em] rounded-md transition-colors duration-200 ${FOCUS}`;

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 10);
      // Reading position, shown as a hairline under the bar. Cheap to compute
      // and it makes long case-study pages legible at a glance.
      const span = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(span > 0 ? Math.min(1, y / span) : 0);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  const onDrawerLinkActivate = useCallback(
    (href: string) => {
      setIsOpen(false);
      if (isSameDrawerDestination(href, location.pathname)) {
        clearDrawerHeadingFocusPending();
        scheduleMainHeadingFocus(() => menuButtonRef.current?.focus());
        return;
      }
      markDrawerHeadingFocusPending();
    },
    [location.pathname],
  );

  useEffect(() => {
    setIsMoreOpen(false);
    setIsOpen(false);

    if (!consumeDrawerHeadingFocusPending()) return;

    scheduleMainHeadingFocus(() => menuButtonRef.current?.focus());
  }, [location.pathname]);

  const closeMenu = useCallback(() => {
    setIsOpen(false);
    requestAnimationFrame(() => menuButtonRef.current?.focus());
  }, []);

  const toggleMenu = useCallback(() => {
    setIsOpen((open) => !open);
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const panel = drawerPanelRef.current;
    if (!panel) return;

    const focusables = () => focusableElementsIn(panel);

    const focusFirst = () => {
      const nodes = focusables();
      const target = nodes[0] ?? menuButtonRef.current;
      target?.focus();
    };
    focusFirst();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeMenu();
        return;
      }
      if (event.key !== 'Tab') return;
      const nodes = focusables();
      if (nodes.length === 0) return;
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      const active = document.activeElement;
      if (event.shiftKey && active === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isOpen, closeMenu]);

  // Vector rather than the 6x PNGs: crisp at any size, a fraction of the
  // bytes, and the mark is a single fill so it can carry the palette. One
  // bronze per scheme, each contrast-checked against its own background.
  const logoSrc = theme === 'dark' ? '/logo-xala-dark.svg' : '/logo-xala-light.svg';

  // The site had no search box anywhere outside /blogg and /caser, so a reader
  // landing on the front page had no way to look anything up. The bar hands off
  // to /blogg, which already filters on ?q= and renders the result as a
  // shareable URL rather than transient state — and now answers with the site's
  // own pages as well as its articles, so a query naming a product or the price
  // page has a result to open instead of "Ingen treff.".
  const submitSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const needle = query.trim();
    closeMenu();
    navigate(needle ? `/blogg?q=${encodeURIComponent(needle)}` : '/blogg');
  };

  const searchForm = (id: string, className: string, label: string, placeholder = label) => (
    <form role="search" action="/blogg" method="get" onSubmit={submitSearch} className={className}>
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <Search
        aria-hidden
        className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
      />
      <input
        id={id}
        type="search"
        name="q"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder={placeholder}
        className={`min-h-11 w-full rounded-lg border border-border/70 bg-background/60 py-2 pl-9 pr-3 text-sm text-foreground placeholder:text-muted-foreground ${FOCUS}`}
      />
    </form>
  );

  // A section stays lit on its detail pages (/produkter/x lights Produkter),
  // and in English (/en/tjenester lights Tjenester).
  const here = stripLocale(location.pathname);
  const isActive = (href: string) =>
    href === '/' ? here === '/' : here === href || here.startsWith(`${href}/`);

  const navItemLabel = (name: string, href: string, surface: 'desktop' | 'drawer') => (
    <>
      {name}
      {isEnglish && isNorwegianBlogHref(href) ? (
        <>
          {' '}
          <span className="normal-case tracking-normal">
            {surface === 'drawer' ? (
              <InNorwegianLabel />
            ) : (
              <>
                <span className="hidden xl:inline">
                  <InNorwegianLabel />
                </span>
                <span className="inline xl:hidden">
                  <InNorwegianLabel visuallyHidden />
                </span>
              </>
            )}
          </span>
        </>
      ) : null}
    </>
  );

  return (
    <>
      <nav
        data-site-header
        className={`fixed top-0 inset-x-0 z-50 transition-all duration-500 ${
          scrolled
            ? 'py-3 bg-background/80 backdrop-blur-xl border-b border-border/50'
            : 'py-6 bg-transparent'
        }`}
      >
        {/* Instrument hairline: the accent at the very top edge, always there,
            never loud. Anchors the bar to the top of the viewport. */}
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent" />

        <div className="relative mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-10">
          {/* 1fr / auto / 1fr on lg+ keeps the link row only as wide as its labels,
              so centred links cannot paint under the logo the way flex-1 justify-center did. */}
          <div
            data-nav-grid
            className="grid w-full min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-2 sm:gap-4 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]"
          >
            <Link
              to="/"
              className={`justify-self-start flex-shrink-0 group rounded-md ${FOCUS}`}
              aria-label="Xala Technologies"
            >
              <img
                src={logoSrc}
                alt="Xala Technologies"
                className={`w-auto transition-all duration-500 group-hover:brightness-110 ${
                  scrolled ? 'h-9 sm:h-11' : 'h-10 sm:h-14'
                }`}
              />
            </Link>

            {/* Centre: nav links */}
            <div
              className="hidden lg:flex items-center justify-self-center min-w-0 max-w-full"
              data-testid="nav-center-links"
            >
              <div className="flex max-w-full items-center gap-0 min-[1536px]:gap-px xl:gap-0.5 2xl:gap-1 min-[1440px]:gap-1">
                {inlineNavItems.map((item) => (
                  <Link
                    key={item.id}
                    to={item.href}
                    aria-current={isActive(item.href) ? 'page' : undefined}
                    data-nav-desktop-link={item.href}
                    className={`${desktopLinkClass(item.href)} inline-flex ${
                      isActive(item.href)
                        ? 'text-foreground'
                        : 'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    {navItemLabel(item.name, item.href, 'desktop')}
                    <span
                      aria-hidden
                      className={`absolute bottom-1 left-1.5 right-1.5 lg:left-2 lg:right-2 min-[1440px]:left-4 min-[1440px]:right-4 h-[2px] origin-left bg-primary transition-transform duration-300 ease-out ${
                        isActive(item.href) ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
                      }`}
                    />
                  </Link>
                ))}
                <NavMoreMenu
                  isEnglish={isEnglish}
                  isOpen={isMoreOpen}
                  onOpen={() => setIsMoreOpen(true)}
                  onClose={() => setIsMoreOpen(false)}
                  items={moreNavItems.map(
                    (item): NavMoreMenuItem => ({
                      id: item.id,
                      href: item.href,
                      name: item.name,
                      label: navItemLabel(item.name, item.href, 'desktop'),
                      isActive: isActive(item.href),
                    }),
                  )}
                />
              </div>
            </div>

            {/* Width probes — same typography as the bar, kept off-screen for layout math */}
            <div
              className="pointer-events-none fixed left-[-10000px] top-0 flex opacity-0"
              aria-hidden
              data-nav-measure-row
            >
              <div className="flex items-center gap-0 min-[1536px]:gap-px xl:gap-0.5 2xl:gap-1 min-[1440px]:gap-1">
                {navItems.map((item) => (
                  <span
                    key={item.id}
                    data-nav-measure-link={item.href}
                    className={`${desktopLinkClass(item.href)} inline-flex`}
                  >
                    {navItemLabel(item.name, item.href, 'desktop')}
                  </span>
                ))}
                <span
                  data-nav-measure-mer
                  className="inline-flex min-h-11 min-w-9 min-[1536px]:min-w-11 items-center justify-center gap-0.5 px-1 min-[1536px]:px-2.5 text-[11px] font-semibold uppercase tracking-[0.08em]"
                >
                  <span className="sr-only">{isEnglish ? 'More' : 'Mer'}</span>
                  <span className="hidden min-[1536px]:inline">{isEnglish ? 'More' : 'Mer'}</span>
                </span>
              </div>
            </div>

            {/* Right: search + controls + CTA */}
            <div
              className="col-start-2 row-start-1 flex min-w-0 max-w-full shrink items-center justify-self-end justify-end gap-1 sm:gap-2 lg:col-start-3"
              data-testid="nav-controls"
            >
              {showNavSearch &&
                searchForm(
                  'nav-sok',
                  'relative hidden min-[1536px]:block min-w-0 w-32 shrink min-[1680px]:w-40 min-[1920px]:w-52',
                  SEARCH_LABEL,
                  SEARCH_PLACEHOLDER
                )}

              {/* lg–1535: icon hands off to /blogg; field from 1536px when it fits beside Mer + CTA. */}
              {showNavSearch && (
                <Link
                  to="/blogg"
                  aria-label="Søk på nettstedet"
                  className={`hidden lg:inline-flex min-[1536px]:hidden items-center justify-center min-h-11 min-w-11 rounded-lg border border-border/70 bg-background/60 text-muted-foreground hover:text-foreground hover:bg-accent transition-colors ${FOCUS}`}
                >
                  <Search aria-hidden className="h-4 w-4" />
                </Link>
              )}

              <LanguageSwitcher />

              <button
                onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                aria-label={t('nav.toggleTheme', 'Bytt tema')}
                className={`inline-flex items-center justify-center min-h-11 min-w-11 rounded-md text-muted-foreground hover:text-foreground hover:bg-accent transition-colors ${FOCUS}`}
              >
                {theme === 'dark' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
              </button>

              {contactItem && (
                <Link
                  to={contactItem.href}
                  className={`group hidden lg:inline-flex shrink-0 whitespace-nowrap items-center gap-1.5 ml-0.5 px-2.5 xl:px-3.5 min-[1440px]:gap-2 min-[1440px]:px-5 py-2.5 text-[11px] min-[1440px]:text-[13px] font-semibold uppercase tracking-[0.08em] min-[1440px]:tracking-[0.1em] rounded-lg bg-primary text-primary-foreground transition-all duration-200 hover:shadow-[0_0_28px_hsl(var(--primary)/0.35)] ${FOCUS}`}
                >
                  {contactItem.name}
                  <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                </Link>
              )}

              <button
                ref={menuButtonRef}
                type="button"
                onClick={toggleMenu}
                aria-label={t('nav.openMenu', 'Åpne meny')}
                aria-expanded={isOpen}
                aria-controls={MOBILE_DRAWER_ID}
                aria-hidden={isOpen}
                tabIndex={isOpen ? -1 : undefined}
                className={`lg:hidden ${isOpen ? 'hidden' : 'inline-flex'} items-center justify-center min-h-11 min-w-11 rounded-md text-foreground hover:bg-accent transition-colors ${FOCUS}`}
              >
                <Menu className="w-6 h-6" />
              </button>
            </div>
          </div>
        </div>

        {/* Reading progress. Only once scrolled, so it never sits at zero width
            drawing attention to itself on load. */}
        {scrolled && (
          <div
            aria-hidden
            className="absolute bottom-0 left-0 h-[2px] bg-primary/70 transition-[width] duration-150 ease-out"
            style={{ width: `${progress * 100}%` }}
          />
        )}
      </nav>

      {/* Mobile drawer */}
      {isOpen && (
        <div className="fixed inset-0 z-[60] min-h-0 lg:hidden">
          <div
            className="absolute inset-0 bg-background/95 backdrop-blur-xl"
            onClick={closeMenu}
            aria-hidden
          />
          <div
            ref={drawerPanelRef}
            id={MOBILE_DRAWER_ID}
            data-testid="nav-drawer"
            role="dialog"
            aria-modal="true"
            aria-label={isEnglish ? 'Mobile menu' : 'Mobilmeny'}
            className="relative z-10 flex h-full min-h-0 flex-col"
          >
            <div className="flex shrink-0 items-center gap-2 px-6 pb-2 pt-[max(1rem,env(safe-area-inset-top))]">
              <Link
                to="/"
                onClick={() => onDrawerLinkActivate('/')}
                className={`mr-auto rounded-md ${FOCUS}`}
                aria-label="Xala Technologies"
              >
                <img src={logoSrc} alt="" className="h-10 w-auto" />
              </Link>
              <LanguageSwitcher />
              <button
                type="button"
                onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                aria-label={t('nav.toggleTheme', 'Bytt tema')}
                className={`inline-flex items-center justify-center min-h-11 min-w-11 rounded-md text-muted-foreground hover:text-foreground hover:bg-accent transition-colors ${FOCUS}`}
              >
                {theme === 'dark' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
              </button>
              <button
                type="button"
                data-testid="nav-drawer-close"
                onClick={closeMenu}
                className={`inline-flex items-center justify-center min-h-11 min-w-11 rounded-md text-foreground hover:bg-accent transition-colors ${FOCUS}`}
                aria-label={t('nav.closeMenu', 'Lukk meny')}
              >
                <X className="w-6 h-6" aria-hidden />
              </button>
            </div>

            <div
              data-testid="nav-drawer-scroll"
              className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-8"
            >
              <div className="flex min-h-full flex-col py-4">
                {showNavSearch && searchForm('nav-sok-drawer', 'relative mb-6 w-full md:hidden', DRAWER_SEARCH_LABEL)}

                <ul className="border-t border-border/40">
                  {[{ id: 'home', href: '/', name: t('nav.home', 'Hjem') }, ...navItems].map((item) => (
                    <li key={item.id}>
                      <Link
                        to={item.href}
                        onClick={() => onDrawerLinkActivate(item.href)}
                        aria-current={isActive(item.href) ? 'page' : undefined}
                        className={`group flex min-h-14 items-center gap-4 border-b border-border/40 py-3 transition-colors ${FOCUS} ${
                          isActive(item.href) ? 'text-primary' : 'text-foreground hover:text-primary'
                        }`}
                      >
                        <span className="text-2xl font-semibold tracking-tight">
                          {navItemLabel(item.name, item.href, 'drawer')}
                        </span>
                        <ArrowRight
                          aria-hidden
                          className={`ml-auto h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 ${
                            isActive(item.href) ? 'opacity-100' : 'opacity-40 group-hover:opacity-100'
                          }`}
                        />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="shrink-0 space-y-4 px-8 pt-2 pb-[max(2.5rem,env(safe-area-inset-bottom,0px))]">
              {contactItem && (
                <Link
                  to={contactItem.href}
                  onClick={() => onDrawerLinkActivate(contactItem.href)}
                  className={`flex items-center justify-center gap-2 w-full py-4 text-sm font-semibold uppercase tracking-[0.1em] rounded-xl bg-primary text-primary-foreground ${FOCUS}`}
                >
                  {contactItem.name}
                  <ArrowRight className="w-4 h-4" />
                </Link>
              )}
              <p className="flex flex-wrap items-center justify-center gap-x-6 text-sm text-muted-foreground">
                <a href={`mailto:${COMPANY_CONTACT.email}`} className={`inline-flex min-h-11 items-center rounded-md hover:text-primary ${FOCUS}`}>
                  {COMPANY_CONTACT.email}
                </a>
                <a href={`tel:${COMPANY_CONTACT.phone.replace(/\s/g, '')}`} className={`inline-flex min-h-11 items-center rounded-md hover:text-primary ${FOCUS}`}>
                  {COMPANY_CONTACT.phone}
                </a>
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Navbar;
