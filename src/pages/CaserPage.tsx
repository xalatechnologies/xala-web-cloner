import React, { useState, useMemo, useRef } from 'react';
import { Link, useLocale } from '@/lib/localized-router';
import { withLocale } from '@/lib/locale-path';
import { useTranslation } from 'react-i18next';
import { Helmet } from 'react-helmet-async';
import {
  ArrowRight,
  X,
  Search,
  ChevronDown,
  ChevronUp,
  SlidersHorizontal,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { cn } from '@/lib/utils';
import { localizedCardExcerpt, localizedCardTitle } from '@/data/case-studies/localized';
import { SITE_ORIGIN } from '@/lib/blog/seo';
import {
  caserEntries,
  ALL_SECTORS,
  ALL_TAGS,
  type CaserEntry,
} from '@/data/caser-page-entries';

// ─── Sector color map ─────────────────────────────────────────────────────────
/**
 * Sector badges stay categorical: nine sectors need nine tellable-apart hues,
 * and an all-warm ramp would collapse them into one another. They are pulled
 * toward the warm end of the wheel where the palette allows, and each entry
 * uses a single hue for text, fill and border so a badge reads as one thing.
 */
const SECTOR_COLORS: Record<string, string> = {
  'Public Sector':       'text-amber-800 dark:text-amber-300 bg-amber-500/10 border-amber-500/30',
  'Aviation':            'text-sky-700 dark:text-sky-300 bg-sky-500/10 border-sky-500/30',
  'Finance':             'text-emerald-700 dark:text-emerald-300 bg-emerald-500/10 border-emerald-500/30',
  'Healthcare':          'text-rose-700 dark:text-rose-300 bg-rose-500/10 border-rose-500/30',
  'Legal / Tech':        'text-violet-700 dark:text-violet-300 bg-violet-500/10 border-violet-500/30',
  'Public Transport':    'text-orange-700 dark:text-orange-300 bg-orange-500/10 border-orange-500/30',
  // yellow-700 measured 4.48:1 on its own tint — under 4.5 by a hair. 800 clears it.
  'Energy':              'text-yellow-800 dark:text-yellow-300 bg-yellow-500/10 border-yellow-500/30',
  'NGO / International': 'text-teal-700 dark:text-teal-300 bg-teal-500/10 border-teal-500/30',
  'Telecom':             'text-fuchsia-700 dark:text-fuchsia-300 bg-fuchsia-500/10 border-fuchsia-500/30',
};

const SECTOR_DOT: Record<string, string> = {
  'Public Sector':       'bg-amber-400',
  'Aviation':            'bg-sky-400',
  'Finance':             'bg-emerald-400',
  'Healthcare':          'bg-rose-400',
  'Legal / Tech':        'bg-violet-400',
  'Public Transport':    'bg-orange-400',
  'Energy':              'bg-yellow-400',
  'NGO / International': 'bg-teal-400',
  'Telecom':             'bg-fuchsia-400',
};

/**
 * Sector is a closed taxonomy used as the filter key, the colour-map key and
 * the visible label. Only the label is translated — keeping the raw English
 * value as the key means filtering, colours and the data file all stay in sync.
 */
const sectorKey = (sector: string) =>
  `caserPage.sectors.${sector.toLowerCase().replace(' / ', '_').replace(/ /g, '_')}`;

/** Count pill in the sector list — foreground on muted, bronze fill when selected. */
const sectorCountBadge = (active: boolean) =>
  cn(
    'text-xs font-bold px-2 py-0.5 rounded-lg',
    active ? 'bg-primary text-primary-foreground' : 'bg-muted text-foreground',
  );

/**
 * Same arrangement for tags, for the same reason: the raw English string is the
 * filter key, the colour-map key and the value in the data file, so only the
 * label is translated.
 *
 * Technology names and proper nouns — Azure, React, SharePoint, ID-porten —
 * deliberately have no entry. i18next falls back to the key's own text, which
 * is already what they should read in every language.
 */
const tagKey = (tag: string) =>
  `caserPage.tags.${tag.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '')}`;

// ─── Case Card ─────────────────────────────────────────────────────────────────
function CaseCard({ entry, index }: { entry: CaserEntry; index: number }) {
  const { t, i18n } = useTranslation();
  const isLinked = Boolean(entry.slug);
  // The Norwegian and Arabic blurbs live on the case study itself and were
  // already written; this list's own `description` is English only. Prefer the
  // translated one, and keep the entry's text for the rare card with no study
  // behind it.
  const description = localizedCardExcerpt(entry.slug, i18n.language) ?? entry.description;
  const title = localizedCardTitle(entry.slug, entry.title, i18n.language);
  const sectorColor = SECTOR_COLORS[entry.sector] ?? 'text-primary bg-primary/10 border-primary/20';

  const inner = (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: index * 0.04 }}
      className={cn(
        'group h-full flex flex-col rounded-2xl border overflow-hidden transition-all duration-300',
        isLinked
          ? 'bg-card border-border hover:border-primary/50 hover:shadow-2xl hover:shadow-primary/8 hover:-translate-y-2 cursor-pointer'
          : 'bg-card border-border opacity-75'
      )}
    >
      {/* Logo area */}
      <div className="relative h-44 bg-muted/30 flex items-center justify-center px-10 overflow-hidden border-b border-border/50">
        {/* Sector badge: the one thing in the corner, so a long name
            ("Kollektivtransport", "NGO og internasjonalt") always fits whole. */}
        <span className={cn(
          'absolute left-4 top-4 max-w-[calc(100%-2rem)] text-xs font-bold uppercase tracking-wider px-3 py-1.5 rounded-full border',
          sectorColor
        )}>
          {t(sectorKey(entry.sector), entry.sector)}
        </span>

        {entry.imageUrl && (
          <img
            src={entry.imageUrl}
            alt={title}
            className={cn(
              'object-contain max-h-16 max-w-[65%] transition-all duration-500',
              'brightness-0 invert opacity-60',
              isLinked && 'group-hover:opacity-100 group-hover:scale-105'
            )}
          />
        )}

        {isLinked && (
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-400" />
        )}
      </div>

      {/* Content */}
      <div className="p-6 flex flex-col flex-1">
        <h3 className={cn(
          'card-heading mb-3 leading-tight transition-colors duration-200',
          isLinked ? 'text-foreground group-hover:text-primary' : 'text-muted-foreground'
        )}>
          {title}
        </h3>

        <p className="text-sm leading-relaxed text-muted-foreground flex-1 line-clamp-3 mb-5">
          {description}
        </p>

        {/* Tags */}
        <div className="flex flex-wrap gap-2 mb-5">
          {entry.tags.slice(0, 3).map((tag) => (
            <span
              key={tag}
              className="text-sm font-medium px-2.5 py-1 rounded-lg bg-muted border border-border/60 text-muted-foreground"
            >
              {t(tagKey(tag), tag)}
            </span>
          ))}
          {entry.tags.length > 3 && (
            <span className="text-sm font-medium px-2.5 py-1 rounded-lg bg-muted border border-border/60 text-muted-foreground">
              +{entry.tags.length - 3}
            </span>
          )}
        </div>

        {/* CTA */}
        <div className="flex items-center justify-between gap-3 pt-4 border-t border-border/60">
          {isLinked ? (
            <>
              <span className="inline-flex items-center gap-2 text-base font-bold text-primary group-hover:gap-3 transition-all duration-200">
                {t('caseStudy.readMore')}
                <ArrowRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
              </span>
              {/* Full-case marker lives with the action it describes. */}
              <span className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
                <span className="h-1.5 w-1.5 rounded-full bg-primary" aria-hidden="true" />
                {t('caserPage.fullCase')}
              </span>
            </>
          ) : (
            <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground/40">
              {t('caseStudy.comingSoon')}
            </span>
          )}
        </div>
      </div>
    </motion.div>
  );

  if (isLinked) {
    return (
      <Link to={`/caser/${entry.slug}`} className="block h-full">
        {inner}
      </Link>
    );
  }
  return inner;
}

// ─── Filter Sidebar ──────────────────────────────────────────────────────────
function FilterSidebar({
  activeSector,
  setActiveSector,
  activeTags,
  toggleTag,
  clearAll,
  hasFilters,
  resultCount,
  totalCount,
}: {
  activeSector: string | null;
  setActiveSector: (s: string | null) => void;
  activeTags: Set<string>;
  toggleTag: (t: string) => void;
  clearAll: () => void;
  hasFilters: boolean;
  resultCount: number;
  totalCount: number;
}) {
  const { t } = useTranslation();
  const [techOpen, setTechOpen] = useState(true);

  return (
    <aside className="w-72 shrink-0 hidden lg:block">
      <div className="sticky top-24 space-y-8">

        {/* Active state summary */}
        <div className="flex items-center justify-between">
          <p className="text-sm font-bold text-foreground">
            {hasFilters ? (
              <><span className="text-primary">{resultCount}</span> <span className="text-muted-foreground font-normal">/ {totalCount} {t('caserPage.cases')}</span></>
            ) : (
              <><span className="text-primary">{totalCount}</span> <span className="text-muted-foreground font-normal">{t('caserPage.casesTotal')}</span></>
            )}
          </p>
          {hasFilters && (
            <button
              onClick={clearAll}
              className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors font-semibold"
            >
              <X className="h-3.5 w-3.5" />
              {t('caserPage.clearAll')}
            </button>
          )}
        </div>

        {/* Sector */}
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-4">
            {t('caserPage.sector')}
          </p>
          <div className="space-y-1">
            <button
              onClick={() => setActiveSector(null)}
              className={cn(
                'w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-semibold transition-all',
                activeSector === null
                  ? 'bg-primary/10 text-primary'
                  : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
              )}
            >
              <span>{t('caserPage.allSectors')}</span>
              <span className={sectorCountBadge(activeSector === null)}>
                {totalCount}
              </span>
            </button>

            {/*
              Only sectors that have cases. 'Juss og teknologi' rendered with a
              count of 0 — a filter offering to show nothing, which is a dead
              control dressed up as a choice.
            */}
            {ALL_SECTORS.filter((sector) =>
              caserEntries.some((entry) => entry.sector === sector)
            ).map((sector) => {
              const count = caserEntries.filter(e => e.sector === sector).length;
              const dot = SECTOR_DOT[sector] ?? 'bg-primary';
              return (
                <button
                  key={sector}
                  onClick={() => setActiveSector(activeSector === sector ? null : sector)}
                  className={cn(
                    'w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-semibold transition-all',
                    activeSector === sector
                      ? 'bg-primary/10 text-primary'
                      : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
                  )}
                >
                  <span className="flex items-center gap-2.5">
                    <span className={cn('h-2 w-2 rounded-full shrink-0', dot)} />
                    {t(sectorKey(sector), sector)}
                  </span>
                  <span className={sectorCountBadge(activeSector === sector)}>
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Divider */}
        <div className="h-px bg-border" />

        {/* Technology */}
        <div>
          <button
            onClick={() => setTechOpen(v => !v)}
            className="w-full flex items-center justify-between mb-4"
          >
            <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
              {t('caserPage.technology')}
              {activeTags.size > 0 && (
                <span className="ml-2 bg-primary text-primary-foreground text-xs font-bold px-1.5 py-0.5 rounded-full">
                  {activeTags.size}
                </span>
              )}
            </p>
            {techOpen
              ? <ChevronUp className="h-4 w-4 text-muted-foreground" />
              : <ChevronDown className="h-4 w-4 text-muted-foreground" />
            }
          </button>
          <AnimatePresence>
            {techOpen && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.18 }}
                className="overflow-hidden"
              >
                <div className="flex flex-wrap gap-2">
                  {ALL_TAGS.map((tag) => (
                    <button
                      key={tag}
                      onClick={() => toggleTag(tag)}
                      className={cn(
                        'text-sm font-semibold px-3 py-1.5 rounded-xl border transition-all',
                        activeTags.has(tag)
                          ? 'bg-primary text-primary-foreground border-primary shadow-sm shadow-primary/20'
                          : 'bg-muted/50 text-muted-foreground border-border/60 hover:border-primary/40 hover:text-foreground'
                      )}
                    >
                      {t(tagKey(tag), tag)}
                    </button>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </aside>
  );
}

// ─── Mobile Filter Bar ────────────────────────────────────────────────────────
function MobileFilterBar({
  activeSector,
  setActiveSector,
  activeTags,
  toggleTag,
  clearAll,
  hasFilters,
}: {
  activeSector: string | null;
  setActiveSector: (s: string | null) => void;
  activeTags: Set<string>;
  toggleTag: (t: string) => void;
  clearAll: () => void;
  hasFilters: boolean;
}) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);

  return (
    <div className="lg:hidden">
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-hide">
        <button
          onClick={() => setOpen(v => !v)}
          className={cn(
            'shrink-0 flex items-center gap-2 text-sm font-bold px-4 py-3 rounded-xl border transition-all',
            open || hasFilters
              ? 'bg-primary text-primary-foreground border-primary'
              : 'bg-card border-border text-foreground'
          )}
        >
          <SlidersHorizontal className="h-4 w-4" />
          {t('caserPage.filters')}
          {hasFilters && (
            <span className="bg-primary-foreground/20 text-primary-foreground text-xs font-bold px-1.5 py-0.5 rounded-full leading-none">
              {(activeSector ? 1 : 0) + activeTags.size}
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveSector(null)}
          className={cn(
            'shrink-0 text-sm font-bold px-4 py-3 rounded-xl border transition-all',
            activeSector === null
              ? 'bg-primary text-primary-foreground border-primary'
              : 'bg-card border-border text-muted-foreground hover:text-foreground'
          )}
        >
          {t('caserPage.allSectors')}
        </button>
        {ALL_SECTORS.map(sector => (
          <button
            key={sector}
            onClick={() => setActiveSector(activeSector === sector ? null : sector)}
            className={cn(
              'shrink-0 text-sm font-bold px-4 py-3 rounded-xl border transition-all whitespace-nowrap',
              activeSector === sector
                ? 'bg-primary text-primary-foreground border-primary'
                : 'bg-card border-border text-muted-foreground hover:text-foreground'
            )}
          >
            {t(sectorKey(sector), sector)}
          </button>
        ))}
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden mt-3"
          >
            <div className="bg-card border border-border rounded-2xl p-5">
              <div className="flex items-center justify-between mb-4">
                <p className="text-sm font-bold uppercase tracking-widest text-muted-foreground">{t('caserPage.technology')}</p>
                {hasFilters && (
                  <button onClick={clearAll} className="text-sm text-primary font-bold">{t('caserPage.clearAll')}</button>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                {ALL_TAGS.map(tag => (
                  <button
                    key={tag}
                    onClick={() => toggleTag(tag)}
                    className={cn(
                      'text-sm font-semibold px-3 py-1.5 rounded-xl border transition-all',
                      activeTags.has(tag)
                        ? 'bg-primary text-primary-foreground border-primary'
                        : 'bg-muted text-muted-foreground border-border hover:border-primary/40 hover:text-foreground'
                    )}
                  >
                    {t(tagKey(tag), tag)}
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function CaserPage() {
  const caserUrl = `${SITE_ORIGIN}${withLocale('/caser', useLocale())}`;
  const { t, i18n } = useTranslation();
  const [search, setSearch] = useState('');
  const [activeSector, setActiveSector] = useState<string | null>(null);
  const [activeTags, setActiveTags] = useState<Set<string>>(new Set());
  const searchRef = useRef<HTMLInputElement>(null);

  const toggleTag = (tag: string) => {
    setActiveTags(prev => {
      const next = new Set(prev);
      if (next.has(tag)) {
        next.delete(tag);
      } else {
        next.add(tag);
      }
      return next;
    });
  };

  const clearAll = () => {
    setActiveSector(null);
    setActiveTags(new Set());
    setSearch('');
  };

  const hasFilters = activeSector !== null || activeTags.size > 0 || search.trim() !== '';

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return caserEntries.filter(e => {
      if (activeSector && e.sector !== activeSector) return false;
      if (activeTags.size > 0 && !e.tags.some(t => activeTags.has(t))) return false;
      if (!q) return true;

      // Search what the reader can see, not only the English source text.
      // The cards render a translated blurb, so matching solely on
      // e.description meant a Norwegian visitor could type a word visible on a
      // card and be told there were no results.
      const haystack = [
        e.title,
        localizedCardTitle(e.slug, e.title, i18n.language),
        e.description,
        localizedCardExcerpt(e.slug, i18n.language) ?? '',
        e.sector,
        t(sectorKey(e.sector), e.sector),
        ...e.tags,
        // Both forms: the raw tag is the filter key, but the chip on the card
        // shows the translated label, and typing what you can see has to work.
        ...e.tags.map((tag) => t(tagKey(tag), tag)),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [activeSector, activeTags, search, i18n.language, t]);

  const linkedCount = caserEntries.filter(e => e.slug).length;

  return (
    <>
      {/* This route is `selfManaged` in ROUTE_RULES, so RouteSEO deliberately
          stays out of its way — which means the canonical has to be here.
          Without it the page inherited index.html's homepage canonical and told
          Google it was a duplicate of the front page. */}
      <Helmet>
        <title>{t('caserPage.title')} – Xala</title>
        <meta name="description" content={t('caserPage.description')} />
        <link rel="canonical" href={caserUrl} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={caserUrl} />
        <meta property="og:title" content={`${t('caserPage.title')} – Xala`} />
        <meta property="og:description" content={t('caserPage.description')} />
      </Helmet>

      <div className="min-h-screen flex flex-col bg-background">
        <Navbar />

        <main id="main" className="flex-1">

        {/* ── Hero ─────────────────────────────────────────────────────── */}
        <section className="relative overflow-hidden border-b border-border pb-16 pt-28 md:pb-20">
          <div className="absolute inset-0 pointer-events-none">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[500px] bg-primary/5 rounded-full blur-[120px]" />
            <div className="absolute top-20 left-1/4 w-80 h-80 bg-primary/3 rounded-full blur-3xl" />
            <div className="absolute top-10 right-1/4 w-60 h-60 bg-primary/3 rounded-full blur-3xl" />
            <div className="absolute inset-0 opacity-[0.025]"
              style={{
                backgroundImage: 'linear-gradient(currentColor 1px,transparent 1px),linear-gradient(90deg,currentColor 1px,transparent 1px)',
                backgroundSize: '60px 60px',
              }}
            />
          </div>

          {/*
            Left-aligned, at the same type scale as every other page heading on
            the site. This hero ran to text-8xl font-bold and centred, which
            made /caser look like a different site from /tjenester and
            /slik-vi-jobber — and pushed the first case card below the fold on
            a laptop.
          */}
          <div className="container relative mx-auto px-4">
            <div className="max-w-3xl">
              <p className="mb-5 eyebrow">
                {t('caserPage.eyebrow')}
              </p>

              <h1 className="mb-6 page-heading">
                {t('caserPage.title')}
              </h1>
              <p className="max-w-2xl section-lead">
                {t('caserPage.description')}
              </p>
            </div>

            {/* Stats */}
            <dl className="mt-12 grid max-w-3xl grid-cols-1 gap-4 sm:grid-cols-3">
              {[
                { value: String(caserEntries.length), key: 'caserPage.stats.projects' },
                { value: '10+', key: 'caserPage.stats.experience' },
                { value: '5M+', key: 'caserPage.stats.users' },
              ].map((stat, i) => (
                <motion.div
                  key={stat.key}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 + i * 0.1 }}
                  className="rounded-2xl border border-border bg-card p-6 text-center transition-colors hover:border-primary/30"
                >
                  <dt className="sr-only">{t(stat.key)}</dt>
                  <dd>
                    <span className="block text-4xl font-bold leading-none tracking-tight text-primary md:text-5xl">
                      {stat.value}
                    </span>
                    <span className="mt-2 block text-sm text-muted-foreground">{t(stat.key)}</span>
                  </dd>
                </motion.div>
              ))}
            </dl>
          </div>

          <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent" />
        </section>

        {/* ── Body ─────────────────────────────────────────────────────── */}
        <div className="container mx-auto flex-1 px-4 py-12">

          {/* Search bar */}
          <div className="relative mb-10 max-w-2xl">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground/60 pointer-events-none" />
            <input
              ref={searchRef}
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder={t('caserPage.searchPlaceholder')}
              aria-label={t('caserPage.searchPlaceholder')}
              className="w-full h-14 pl-12 pr-12 bg-card border border-border rounded-2xl text-base text-foreground placeholder:text-muted-foreground/40 focus:outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/10 transition-all font-medium"
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            )}
          </div>

          {/* Mobile filters */}
          <div className="mb-8">
            <MobileFilterBar
              activeSector={activeSector}
              setActiveSector={setActiveSector}
              activeTags={activeTags}
              toggleTag={toggleTag}
              clearAll={clearAll}
              hasFilters={hasFilters}
            />
          </div>

          {/* Desktop: sidebar + grid */}
          <div className="flex gap-12 items-start">
            <FilterSidebar
              activeSector={activeSector}
              setActiveSector={setActiveSector}
              activeTags={activeTags}
              toggleTag={toggleTag}
              clearAll={clearAll}
              hasFilters={hasFilters}
              resultCount={filtered.length}
              totalCount={caserEntries.length}
            />

            {/* Grid area */}
            <div className="flex-1 min-w-0">
              {/* Card titles are h3; without this the outline jumps h1 -> h3.
                  Hidden because the hero above already names these. */}
              <h2 className="sr-only">{t('caserPage.resultsHeading', 'Alle kundecaser')}</h2>

              {/* Result / active filter bar */}
              <div className="flex items-start justify-between gap-4 mb-8">
                <p className="text-base text-muted-foreground leading-tight">
                  {hasFilters ? (
                    <>
                      <span className="font-bold text-foreground text-lg">{filtered.length}</span>
                      <span className="text-muted-foreground"> {t('caserPage.casesMatch', { count: caserEntries.length })}</span>
                    </>
                  ) : (
                    <>
                      <span className="font-bold text-foreground text-lg">{caserEntries.length}</span>
                      <span className="text-muted-foreground"> {t('caserPage.cases')}</span>
                      <span className="mx-2 text-border">·</span>
                      <span className="font-bold text-primary">{linkedCount} {t('caserPage.withFullCase')}</span>
                    </>
                  )}
                </p>

                {/* Active chip pills */}
                {hasFilters && (
                  <div className="hidden sm:flex items-center gap-2 flex-wrap justify-end">
                    {activeSector && (
                      <button
                        onClick={() => setActiveSector(null)}
                        className="flex items-center gap-1.5 text-sm font-bold bg-primary/10 text-primary border border-primary/25 px-3 py-1.5 rounded-xl hover:bg-primary/15 transition-colors"
                      >
                        {t(sectorKey(activeSector), activeSector)}
                        <X className="h-3.5 w-3.5" />
                      </button>
                    )}
                    {Array.from(activeTags).map(tag => (
                      <button
                        key={tag}
                        onClick={() => toggleTag(tag)}
                        className="flex items-center gap-1.5 text-sm font-semibold bg-muted text-muted-foreground border border-border px-3 py-1.5 rounded-xl hover:border-primary/40 transition-colors"
                      >
                        {t(tagKey(tag), tag)}
                        <X className="h-3.5 w-3.5" />
                      </button>
                    ))}
                    <button
                      onClick={clearAll}
                      className="text-sm font-bold text-muted-foreground hover:text-foreground transition-colors px-2"
                    >
                      {t('caserPage.clearAll')}
                    </button>
                  </div>
                )}
              </div>

              {/* Grid */}
              <AnimatePresence mode="wait">
                {filtered.length === 0 ? (
                  <motion.div
                    key="empty"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="text-center py-32 bg-card border border-border rounded-2xl"
                  >
                    <div className="text-5xl mb-5">🔍</div>
                    <p className="text-2xl font-bold text-foreground mb-2">{t('caserPage.noResultsTitle')}</p>
                    <p className="text-base text-muted-foreground mb-8">{t('caserPage.noResultsBody')}</p>
                    <button
                      onClick={clearAll}
                      className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-7 py-3 rounded-xl font-bold text-base hover:bg-primary/90 transition-colors"
                    >
                      <X className="h-4 w-4" />
                      {t('caserPage.clearAllFilters')}
                    </button>
                  </motion.div>
                ) : (
                  <motion.div
                    key="grid"
                    layout
                    className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6"
                  >
                    <AnimatePresence>
                      {filtered.map((entry, i) => (
                        <motion.div
                          key={entry.id}
                          layout
                          initial={{ opacity: 0, scale: 0.97 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.95 }}
                          transition={{ duration: 0.25, delay: i * 0.03 }}
                        >
                          <CaseCard entry={entry} index={i} />
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>

        <section
          aria-labelledby="caser-cta"
          className="border-t border-border bg-muted/40 py-14 md:py-20"
        >
          <div className="container mx-auto grid gap-8 px-4 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <p className="eyebrow">
                {t('caserPage.ctaEyebrow', 'Neste steg')}
              </p>
              <h2 id="caser-cta" className="mt-3 subsection-heading">
                {t('caserPage.ctaTitle', 'Har dere en lignende oppgave?')}
              </h2>
              <p className="mt-4 max-w-2xl section-lead">
                {t(
                  'caserPage.ctaDescription',
                  'Fortell oss hva dere står i, så sier vi hva vi ville gjort først — og hva vi ville ventet med.'
                )}
              </p>
            </div>
            <div className="flex flex-wrap gap-3 lg:col-span-4 lg:justify-end">
              <Link
                to="/kontakt"
                className="inline-flex min-h-12 items-center rounded-xl bg-primary px-6 py-3 text-sm font-semibold uppercase tracking-[0.1em] text-primary-foreground transition-all hover:shadow-[0_0_32px_hsl(var(--primary)/0.35)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                {t('caserPage.ctaContact', 'Kontakt oss')}
              </Link>
              <Link
                to="/slik-vi-jobber"
                className="inline-flex min-h-12 items-center rounded-xl border border-border bg-card px-6 py-3 text-sm font-semibold uppercase tracking-[0.1em] text-foreground transition-colors hover:border-primary/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                {t('caserPage.ctaProcess', 'Slik vi jobber')}
              </Link>
            </div>
          </div>
        </section>

        </main>

        <Footer />
      </div>
    </>
  );
}
