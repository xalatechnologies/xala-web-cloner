import { useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { ArrowUpRight, Search, X } from 'lucide-react';
import { Link, useSearchParams } from '@/lib/localized-router';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { searchSite, suggestedResults, type SearchKind, type SearchResult } from '@/lib/search/siteIndex';
import { InNorwegianLabel } from '@/components/InNorwegianLabel';

/**
 * Search results for the English site.
 *
 * English-only by design: Norwegian searches at /blogg, which also covers the
 * articles. The query lives in ?q= so a result list is a link, and the page is
 * noindex — search results are not content worth ranking.
 */
const GROUPS: { kind: SearchKind; heading: string }[] = [
  { kind: 'product', heading: 'Products' },
  { kind: 'service', heading: 'Services' },
  { kind: 'case', heading: 'Case studies' },
  { kind: 'page', heading: 'Pages' },
];

function ResultList({ id, heading, results }: { id: string; heading: string; results: SearchResult[] }) {
  return (
    <section aria-labelledby={id} className="pt-10">
      <h2 id={id} className="text-xs font-bold uppercase tracking-[0.18em] text-muted-foreground">
        {heading} <span className="font-medium">({results.length})</span>
      </h2>
      <ul className="mt-4 border-t border-border">
        {results.map((result) => (
          <li key={result.path} className="border-b border-border">
            <Link to={result.path} className="group block px-2 py-5 transition-colors hover:bg-muted/40 md:px-5">
              <h3 className="text-lg font-semibold tracking-tight transition-transform duration-300 group-hover:translate-x-1">
                {result.title}
                <ArrowUpRight
                  className="ml-2 inline-block h-4 w-4 -translate-x-2 align-baseline text-primary opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100"
                  aria-hidden="true"
                />
              </h3>
              <p className="mt-2 max-w-[60ch] text-sm leading-relaxed text-muted-foreground">{result.description}</p>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const urlQuery = searchParams.get('q') ?? '';
  const [query, setQuery] = useState(urlQuery);

  // A new ?q= from the navbar replaces what is typed here.
  const [seen, setSeen] = useState(urlQuery);
  if (seen !== urlQuery) {
    setSeen(urlQuery);
    setQuery(urlQuery);
  }

  const update = (value: string) => {
    setQuery(value);
    setSeen(value.trim() ? value : '');
    setSearchParams(value.trim() ? { q: value } : {}, { replace: true });
  };

  const results = useMemo(() => searchSite(query, 'en'), [query]);
  const suggestions = useMemo(() => suggestedResults('en'), []);
  const searched = query.trim().length > 0;

  return (
    <div className="flex min-h-screen flex-col">
      <Helmet>
        <title>Search | Xala Technologies</title>
        <meta name="description" content="Search Xala's products, services, case studies and pages." />
        <meta name="robots" content="noindex, follow" />
      </Helmet>

      <Navbar />

      <main id="main" className="flex-1 pt-20">
        <header className="container mx-auto px-4 py-12 md:py-16">
          <p className="mb-5 eyebrow">Search</p>
          <h1 className="page-heading">Search the site</h1>
          <p className="mt-6 max-w-2xl section-lead">Products, services, case studies and pages.</p>
        </header>

        <div className="container mx-auto px-4 pb-20">
          <form role="search" onSubmit={(event) => event.preventDefault()} className="border-y border-border py-5 md:py-6">
            <label htmlFor="site-search" className="sr-only">
              Search products, services, case studies and pages
            </label>
            <div className="relative max-w-xl">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <input
                id="site-search"
                type="search"
                value={query}
                autoFocus
                onChange={(event) => update(event.target.value)}
                placeholder="Try: licensing, Altinn, integrations …"
                className="min-h-11 w-full rounded-xl border border-border bg-card py-2.5 pl-9 pr-10 text-base [&::-webkit-search-cancel-button]:appearance-none text-foreground placeholder:text-muted-foreground focus:border-primary/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => update('')}
                  aria-label="Clear search"
                  className="absolute right-2 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>
          </form>

          <p className="sr-only" role="status" aria-live="polite">
            {searched ? `${results.length} ${results.length === 1 ? 'result' : 'results'}` : ''}
          </p>

          {searched && results.length > 0 &&
            GROUPS.map(({ kind, heading }) => {
              const group = results.filter((result) => result.kind === kind);
              return group.length ? <ResultList key={kind} id={`results-${kind}`} heading={heading} results={group} /> : null;
            })}

          {(!searched || results.length === 0) && (
            <div className="max-w-3xl">
              {searched && (
                <div className="pt-10">
                  <h2 className="text-2xl font-semibold tracking-tight">No results for “{query.trim()}”</h2>
                  <p className="mt-3 text-muted-foreground">Try another word, or start from one of these pages.</p>
                </div>
              )}
              <ResultList id="results-suggested" heading={searched ? 'Try one of these' : 'Start here'} results={suggestions} />
              <p className="mt-10 text-sm text-muted-foreground">
                Our articles are written in Norwegian.{' '}
                <Link
                  to="/blogg"
                  className="inline-flex flex-wrap items-baseline gap-x-1 text-primary underline underline-offset-4"
                >
                  Search the articles
                  <InNorwegianLabel />
                </Link>
                .
              </p>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
