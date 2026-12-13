import { Fragment, type ReactNode } from 'react';
import { ArrowRight, ArrowUpRight, Check, FileStack, Inbox, Plus } from 'lucide-react';
import { Link, useLocale } from '@/lib/localized-router';
import { HubRichInline } from '@/components/tjenester/HubRichInline';
import { tjenesterHub, type HubSection } from '@/data/tjenester-hub-content';

/**
 * The /tjenester hub, designed.
 *
 * The words are the copy in tjenester-hub-content.ts, the same source the static
 * prerender writes for crawlers: this file only decides how they are laid out.
 * Sections are addressed by position (HUB), and a test pins the order, so a
 * reshuffle of the content file fails loudly instead of putting the FAQ in the
 * integrations grid.
 */
export const HUB = { intake: 0, portals: 1, case: 2, integrations: 3, ai: 4, faq: 5 } as const;

const UI = {
  no: {
    book: 'Book en demo',
    beatsLabel: 'Saksbehandling i praksis',
    cases: 'Se kundecaser',
    proof: [['3', 'portaler i drift'], ['5', 'integrasjoner'], ['Noark 5', 'fra start']],
    pile: 'Slik er det i dag',
    pileHint: 'Haugen',
    caseLabel: 'Slik blir det',
    caseHint: 'Saken',
    product: 'Se løsningen',
    readCase: 'Les casen',
    systems: ['ID-porten', 'Maskinporten', 'Altinn', 'Folkeregisteret', 'Noark 5'],
    askTitle: 'Tre spørsmål, hver gang',
    onPage: 'På denne siden',
    pileItems: ['søknad.pdf', 'søknad.pdf', 'søknad.pdf', 'Re: Re: Videresendt'],
    caseItems: ['Hva det gjelder', 'Hvem som sendte', 'Når'],
  },
  en: {
    book: 'Book a demo',
    beatsLabel: 'Case management in practice',
    cases: 'See client cases',
    proof: [['3', 'portals in production'], ['5', 'integrations'], ['Noark 5', 'from the start']],
    pile: 'How it is today',
    pileHint: 'The pile',
    caseLabel: 'How it becomes',
    caseHint: 'The case',
    product: 'See the solution',
    readCase: 'Read the case',
    systems: ['ID-porten', 'Maskinporten', 'Altinn', 'National Population Register', 'Noark 5'],
    askTitle: 'Three questions, every time',
    onPage: 'On this page',
    pileItems: ['application.pdf', 'application.pdf', 'application.pdf', 'Re: Re: Fwd:'],
    caseItems: ['What it concerns', 'Who sent it', 'When'],
  },
} as const;

type Ui = (typeof UI)['no'] | (typeof UI)['en'];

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
  index: number;
  title: string;
  onMuted?: boolean;
}) {
  return (
    <div className="mb-10 max-w-3xl md:mb-14">
      <p className={`eyebrow mb-4 ${onMuted ? '!text-foreground' : ''}`} aria-hidden="true">
        {String(index).padStart(2, '0')}
      </p>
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

/** The four beats of the lead sentence, set as a flow instead of a paragraph. */
export function HubHero({ lead }: { lead: string }) {
  const locale = useLocale();
  const { sections } = tjenesterHub(locale);
  const ids = ['hub-intake', 'hub-portals', 'hub-case', 'hub-integrations', 'hub-ai', 'hub-faq'];
  const toc = ids.map((id, i) => [id, sections[i].heading] as const);
  const ui = UI[locale];
  const beats = lead.split(/(?<=\.)\s+/).filter(Boolean);

  return (
    <div className="container mx-auto px-4 pb-16 pt-10 md:pb-24">
      <div className="flex flex-wrap items-center gap-3">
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

      <p className="eyebrow mt-14">{ui.beatsLabel}</p>
      <ol className="mt-5 grid gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
        {beats.map((beat, i) => (
          <li key={beat} className="flex flex-col gap-6 bg-card p-6 md:p-8">
            <span className="text-sm font-semibold tabular-nums text-primary" aria-hidden="true">
              {String(i + 1).padStart(2, '0')}
            </span>
            <span className="text-balance text-xl font-semibold leading-snug tracking-tight text-foreground md:text-2xl">
              {beat}
            </span>
          </li>
        ))}
      </ol>

      <dl className="mt-12 grid gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-3">
        {ui.proof.map(([figure, label]) => (
          <div key={label} className="flex items-baseline gap-3 bg-background px-6 py-5">
            <dd className="order-first text-4xl font-bold tabular-nums tracking-tight text-foreground md:text-5xl">
              {figure}
            </dd>
            <dt className="text-base text-muted-foreground md:text-lg">{label}</dt>
          </div>
        ))}
      </dl>

      <nav aria-label={ui.onPage} className="mt-8">
        <ul className="flex flex-wrap gap-2">
          {toc.map(([id, title]) => (
            <li key={id}>
              <a
                href={`#${id}`}
                className="inline-flex min-h-control items-center rounded-full border border-border px-4 text-sm font-medium text-muted-foreground transition-colors duration-short hover:border-primary hover:text-primary"
              >
                {title}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}

/* ── 01 Intake: the pile vs the case ─────────────────────────────────── */

function Intake({ section, ui }: { section: HubSection; ui: Ui }) {
  const [pile, slogan, solution, svarut, result] = section.paragraphs ?? [];
  return (
    <Band id="hub-intake">
      <SectionHead id="hub-intake" index={1} title={section.heading} />
      <div className="grid gap-6 lg:grid-cols-2">
        <article className="flex flex-col gap-5 rounded-2xl border border-dashed border-border bg-muted/30 p-6 md:p-10">
          <p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-widest text-muted-foreground">
            <Inbox className="h-4 w-4" aria-hidden="true" />
            {ui.pileHint}
          </p>
          <p className="text-lg leading-relaxed text-foreground md:text-xl">{pile}</p>
          <ul className="flex flex-wrap gap-2" aria-hidden="true">
            {ui.pileItems.map((name, i) => (
              <li
                key={`${name}-${i}`}
                className="rounded-md border border-border bg-background px-3 py-1.5 text-sm text-muted-foreground"
                style={{ transform: `rotate(${[-2, 1.5, -1, 2][i % 4]}deg)` }}
              >
                {name}
              </li>
            ))}
          </ul>
          <p className="mt-auto border-t border-border pt-5 text-xl font-semibold text-muted-foreground md:text-2xl">
            {slogan}
          </p>
        </article>
        <article className="flex flex-col gap-5 rounded-2xl border border-primary/40 bg-card p-6 shadow-card md:p-10">
          <p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-widest text-primary">
            <FileStack className="h-4 w-4" aria-hidden="true" />
            {ui.caseHint}
          </p>
          <p className="text-lg leading-relaxed text-foreground md:text-xl">{solution}</p>
          <ul className="flex flex-wrap gap-2" aria-hidden="true">
            {ui.caseItems.map((name) => (
              <li
                key={name}
                className="inline-flex items-center gap-1.5 rounded-md bg-primary/10 px-3 py-1.5 text-sm font-medium text-primary"
              >
                <Check className="h-3.5 w-3.5" />
                {name}
              </li>
            ))}
          </ul>
          <p className="mt-auto border-t border-border pt-5 text-xl font-semibold text-foreground md:text-2xl">
            {result}
          </p>
        </article>
      </div>
      <Prose text={svarut} className="mt-8 md:text-xl" />
    </Band>
  );
}

/* ── 02 Portals ──────────────────────────────────────────────────────── */

const PORTAL = /^\[(.+?)\]\((.+?)\)\.\s*([\s\S]*)$/;

function Portals({ section, ui }: { section: HubSection; ui: Ui }) {
  const [intro, ...rest] = section.paragraphs ?? [];
  const cards = rest.map((p) => p.match(PORTAL)).filter((m): m is RegExpMatchArray => m !== null);
  const other = rest.filter((p) => !PORTAL.test(p));
  return (
    <Band id="hub-portals" tone="muted">
      <SectionHead id="hub-portals" index={2} title={section.heading} onMuted />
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

/* ── 03 Nordre Follo ─────────────────────────────────────────────────── */

function CaseSpotlight({ section, ui }: { section: HubSection; ui: Ui }) {
  const [story, flow, stand, more] = section.paragraphs ?? [];
  return (
    <Band id="hub-case">
      <div className="grid gap-10 rounded-3xl bg-secondary p-8 text-secondary-foreground md:p-14 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
        <div>
          <p className="eyebrow mb-4 !text-secondary-foreground" aria-hidden="true">
            03
          </p>
          <h2 id="hub-case" className="section-heading !text-secondary-foreground">
            {section.heading}
          </h2>
          <p className="mt-8 flex items-start gap-3 text-lg font-medium leading-relaxed md:text-xl">
            <Check className="mt-1.5 h-5 w-5 shrink-0" aria-hidden="true" />
            {stand}
          </p>
          <Link
            to="/caser/nordre-follo-tilskuddsportal-bevillingsportal"
            className="mt-8 inline-flex min-h-control items-center gap-2 rounded-full bg-background px-6 text-sm font-semibold text-foreground transition-opacity duration-short hover:opacity-90"
          >
            {ui.readCase}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
        <div className="flex flex-col gap-6 text-base leading-relaxed text-secondary-foreground/90 md:text-lg [&_a]:font-semibold [&_a]:text-secondary-foreground [&_a]:underline [&_a]:underline-offset-4">
          <p>{story}</p>
          <p>{flow}</p>
          <p className="border-t border-secondary-foreground/20 pt-6 text-base">
            <HubRichInline text={more} />
          </p>
        </div>
      </div>
    </Band>
  );
}

/* ── 04 Integrations ─────────────────────────────────────────────────── */

function Integrations({ section, ui }: { section: HubSection; ui: Ui }) {
  const [, only, owner, principles] = section.paragraphs ?? [];
  return (
    <Band id="hub-integrations" tone="muted">
      <SectionHead id="hub-integrations" index={4} title={section.heading} onMuted />
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-5">
        {ui.systems.map((name) => (
          <li
            key={name}
            className="flex min-h-24 items-center justify-center rounded-2xl border border-border bg-card px-4 py-6 text-center text-base font-semibold text-foreground"
          >
            {name}
          </li>
        ))}
      </ul>
      <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_1.4fr]">
        <div className="flex flex-col gap-3">
          <p className="text-xl font-semibold text-foreground md:text-2xl">{only}</p>
          <p className="text-base text-muted-foreground md:text-lg">{owner}</p>
        </div>
        <Prose text={principles} className="text-base md:text-base" />
      </div>
    </Band>
  );
}

/* ── 05 AI ───────────────────────────────────────────────────────────── */

function Ai({ section, ui }: { section: HubSection; ui: Ui }) {
  const [claim, ask] = section.paragraphs ?? [];
  return (
    <Band id="hub-ai">
      <SectionHead id="hub-ai" index={5} title={section.heading} />
      <p className="max-w-3xl text-2xl font-semibold leading-snug tracking-tight text-foreground md:text-3xl">
        {claim}
      </p>
      <p className="mt-10 text-sm font-semibold uppercase tracking-widest text-primary">
        {ui.askTitle}
      </p>
      <p className="sr-only">{ask}</p>
      <ol className="mt-5 grid gap-5 md:grid-cols-3">
        {(section.definitionList ?? []).map((item, i) => (
          <li key={item.question} className="rounded-2xl border border-border bg-card p-6 md:p-8">
            <span className="text-sm font-semibold tabular-nums text-primary" aria-hidden="true">
              {String(i + 1).padStart(2, '0')}
            </span>
            <h3 className="card-heading mt-4">{item.question}</h3>
            <p className="mt-3 text-base leading-relaxed text-muted-foreground">{item.answer}</p>
          </li>
        ))}
      </ol>
    </Band>
  );
}

/* ── 06 FAQ ──────────────────────────────────────────────────────────── */

function Faq({ section }: { section: HubSection }) {
  return (
    <Band id="hub-faq" tone="muted">
      <div className="grid gap-10 lg:grid-cols-[1fr_2fr] lg:gap-16">
        <div>
          <p className="eyebrow mb-4" aria-hidden="true">
            06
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

/** Everything below the page header. */
export default function TjenesterHub() {
  const locale = useLocale();
  const { sections } = tjenesterHub(locale);
  const ui = UI[locale];
  const at = (i: number) => sections[i];

  return (
    <Fragment>
      <Intake section={at(HUB.intake)} ui={ui} />
      <Portals section={at(HUB.portals)} ui={ui} />
      <CaseSpotlight section={at(HUB.case)} ui={ui} />
      <Integrations section={at(HUB.integrations)} ui={ui} />
      <Ai section={at(HUB.ai)} ui={ui} />
      <Faq section={at(HUB.faq)} />
    </Fragment>
  );
}
