import { Fragment, type ReactNode } from 'react';
import { ArrowRight, ArrowUpRight, Plus } from 'lucide-react';
import { Link, useLocale } from '@/lib/localized-router';
import { HubRichInline } from '@/components/tjenester/HubRichInline';
import { tjenesterHub, type HubSection } from '@/data/tjenester-hub-content';
import { caserEntries } from '@/data/caser-page-entries';
import productsData from '@/data/products.json';

/**
 * The /tjenester hub below the services overview: proof, the portals and
 * products, and a short FAQ.
 *
 * The page used to carry the whole case-management story here (intake, Nordre
 * Follo, integrations, AI). That belongs on the service pages, where someone
 * buying a case system will look; the hub now sells all six services. The
 * words are tjenester-hub-content.ts, the same source the static prerender
 * writes. Sections are addressed by position (HUB), pinned by a test.
 */
export const HUB = { portals: 0, faq: 1 } as const;

const UI = {
  no: {
    book: 'Book en demo',
    cases: 'Se kundecaser',
    product: 'Se løsningen',
    proof: ['kundecaser', 'bransjer', 'produkter i drift'],
  },
  en: {
    book: 'Book a demo',
    cases: 'See client cases',
    product: 'See the solution',
    proof: ['client cases', 'sectors', 'products in production'],
  },
} as const;

type Ui = (typeof UI)['no'] | (typeof UI)['en'];

/** Numbers read from the same data the cases and products pages render. */
function proofFigures(): number[] {
  const live = productsData.no.filter((p) => p.status === 'live' && p.listed !== false).length;
  return [caserEntries.length, new Set(caserEntries.map((c) => c.sector)).size, live];
}

function Band({
  id,
  tone = 'plain',
  children,
}: {
  id: string;
  tone?: 'plain' | 'muted';
  children: ReactNode;
}) {
  return (
    <section
      aria-labelledby={id}
      className={`py-16 md:py-24 ${tone === 'muted' ? 'border-y border-border bg-muted/40' : ''}`}
    >
      <div className="container mx-auto px-4">{children}</div>
    </section>
  );
}

function SectionHead({
  id,
  index,
  title,
  onMuted = false,
}: {
  id: string;
  index?: number;
  title: string;
  onMuted?: boolean;
}) {
  return (
    <div className="mb-10 max-w-3xl md:mb-14">
      {index !== undefined && (
        <p className={`eyebrow mb-4 ${onMuted ? '!text-foreground' : ''}`} aria-hidden="true">
          {String(index).padStart(2, '0')}
        </p>
      )}
      <h2 id={id} className="section-heading">
        {title}
      </h2>
    </div>
  );
}

function Prose({ text, className = '' }: { text: string; className?: string }) {
  return (
    <p
      className={`max-w-reading text-base leading-relaxed text-muted-foreground md:text-lg [&_a]:font-medium [&_a]:text-primary [&_a]:underline [&_a]:underline-offset-4 ${className}`}
    >
      <HubRichInline text={text} />
    </p>
  );
}

/* ── Hero extras ─────────────────────────────────────────────────────── */

/** Calls to action and three numbers that come straight from the data. */
export function HubHero() {
  const locale = useLocale();
  const ui = UI[locale];
  const figures = proofFigures();

  return (
    <div className="container mx-auto px-4 pb-16 md:pb-24">
      <dl className="grid gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-3">
        {ui.proof.map((label, i) => (
          <div key={label} className="flex items-baseline gap-3 bg-background px-6 py-5">
            <dd className="order-first text-4xl font-bold tabular-nums tracking-tight text-foreground md:text-5xl">
              {figures[i]}
            </dd>
            <dt className="text-base text-muted-foreground md:text-lg">{label}</dt>
          </div>
        ))}
      </dl>

      <div className="mt-8 flex flex-wrap items-center gap-3">
        <Link
          to="/kontakt"
          className="inline-flex min-h-control items-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground transition-colors duration-short hover:bg-primary/90"
        >
          {ui.book}
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
        <Link
          to="/caser"
          className="inline-flex min-h-control items-center gap-2 rounded-full border border-input px-6 text-sm font-semibold text-foreground transition-colors duration-short hover:border-primary hover:text-primary"
        >
          {ui.cases}
        </Link>
      </div>
    </div>
  );
}

/* ── Portals and products ────────────────────────────────────────────── */

const PORTAL = /^\[(.+?)\]\((.+?)\)\.\s*([\s\S]*)$/;

function Portals({ section, ui }: { section: HubSection; ui: Ui }) {
  const [intro, ...rest] = section.paragraphs ?? [];
  const cards = rest.map((p) => p.match(PORTAL)).filter((m): m is RegExpMatchArray => m !== null);
  const other = rest.filter((p) => !PORTAL.test(p));
  return (
    <Band id="hub-portals" tone="muted">
      <SectionHead id="hub-portals" title={section.heading} onMuted />
      <Prose text={intro} className="-mt-6 mb-10 md:-mt-8" />
      <ul className="grid gap-5 lg:grid-cols-3">
        {cards.map(([, title, href, body]) => (
          <li key={href}>
            <Link
              to={href}
              className="group flex h-full flex-col rounded-2xl border border-border bg-card p-6 transition-colors duration-short hover:border-primary/60 md:p-8"
            >
              <span className="flex items-start justify-between gap-4">
                <span className="card-heading">{title}</span>
                <ArrowUpRight
                  className="mt-1 h-5 w-5 shrink-0 text-primary transition-transform duration-short group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </span>
              <span className="mt-4 text-base leading-relaxed text-muted-foreground">{body}</span>
              <span className="mt-auto pt-6 text-sm font-semibold text-primary">{ui.product}</span>
            </Link>
          </li>
        ))}
      </ul>
      {other.map((p) => (
        <Prose key={p.slice(0, 32)} text={p} className="mt-8 border-t border-border pt-6" />
      ))}
    </Band>
  );
}

/* ── FAQ ─────────────────────────────────────────────────────────────── */

function Faq({ section }: { section: HubSection }) {
  return (
    <Band id="hub-faq" tone="muted">
      <div className="grid gap-10 lg:grid-cols-[1fr_2fr] lg:gap-16">
        <div>
          <p className="eyebrow mb-4 !text-foreground" aria-hidden="true">
            03
          </p>
          <h2 id="hub-faq" className="section-heading">
            {section.heading}
          </h2>
        </div>
        <div className="divide-y divide-border border-y border-border">
          {(section.definitionList ?? []).map((item) => (
            <details key={item.question} className="group py-1">
              <summary className="flex min-h-control cursor-pointer list-none items-center justify-between gap-6 py-4 text-lg font-semibold text-foreground [&::-webkit-details-marker]:hidden">
                {item.question}
                <Plus
                  className="h-5 w-5 shrink-0 text-primary transition-transform duration-short group-open:rotate-45"
                  aria-hidden="true"
                />
              </summary>
              <Prose text={item.answer} className="pb-5 text-base md:text-base" />
            </details>
          ))}
        </div>
      </div>
    </Band>
  );
}


/** Everything below the services overview. */
export default function TjenesterHub() {
  const locale = useLocale();
  const { sections } = tjenesterHub(locale);
  const ui = UI[locale];

  return (
    <Fragment>
      <Portals section={sections[HUB.portals]} ui={ui} />
      <Faq section={sections[HUB.faq]} />
    </Fragment>
  );
}
