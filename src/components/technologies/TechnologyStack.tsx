import { ArrowRight } from 'lucide-react';
import { Link, useLocale } from '@/lib/localized-router';
import technologiesData from '@/data/technologies.json';

/**
 * The stack, grouped by what each piece is for, and the reasons behind it.
 *
 * The page promises "choices we must be able to defend in five years". It used
 * to answer with six logo cards and a "show more" button, which named the tools
 * and defended nothing. Every technology is now visible, grouped, and the four
 * principles that decide what goes in the stack follow. The statements are the
 * ones already made elsewhere on the site (priser, tjenester, transparens).
 */
const COPY = {
  no: {
    eyebrow: 'Stakken',
    heading: 'Det vi bygger med',
    lead: 'Ti teknologier, valgt fordi de er kjent, støttet og lette å forvalte.',
    groups: {
      frontend: 'Frontend',
      language: 'Språk',
      backend: 'Backend',
      cloud: 'Sky',
      devops: 'Drift',
      database: 'Database',
    },
    whyEyebrow: 'Hvorfor',
    whyHeading: 'Slik velger vi',
    principles: [
      ['Kjent og forvaltbart', 'Vi bruker teknologi mange kan, og som det finnes folk til å forvalte om fem år.'],
      ['Standarder foran egne løsninger', 'ID-porten, Maskinporten, Altinn og Noark 5 for det som er felles, og universell utforming etter WCAG 2.2 AA fra start.'],
      ['Drift er et designvalg', 'Containere og Kubernetes på Azure gir drift som kan overvåkes og oppgraderes i steg.'],
      ['Dere kan overta', 'Dokumentasjon dere kan overta følger leveransen, og løsningen kan forvaltes av oss eller av deres eget team.'],
    ],
    cases: 'Se hvor det er brukt',
  },
  en: {
    eyebrow: 'The stack',
    heading: 'What we build with',
    lead: 'Ten technologies, chosen because they are well known, supported and easy to maintain.',
    groups: {
      frontend: 'Frontend',
      language: 'Languages',
      backend: 'Backend',
      cloud: 'Cloud',
      devops: 'Operations',
      database: 'Database',
    },
    whyEyebrow: 'Why',
    whyHeading: 'How we choose',
    principles: [
      ['Known and maintainable', 'We use technology many people know, and that there will be people to maintain in five years.'],
      ['Standards before bespoke', 'ID-porten, Maskinporten, Altinn and Noark 5 for what is shared, and universal design to WCAG 2.2 AA from the start.'],
      ['Operations is a design choice', 'Containers and Kubernetes on Azure give operations that can be monitored and upgraded in steps.'],
      ['You can take over', 'Documentation you can take over comes with the delivery, and the solution can be run by us or by your own team.'],
    ],
    cases: 'See where it is used',
  },
} as const;

type Group = keyof (typeof COPY)['no']['groups'];
const ORDER: Group[] = ['frontend', 'language', 'backend', 'cloud', 'devops', 'database'];

export default function TechnologyStack() {
  const locale = useLocale();
  const c = COPY[locale];

  return (
    <>
      <section aria-labelledby="stack-heading" className="container mx-auto px-4 py-16 md:py-24">
        <p className="eyebrow mb-5">{c.eyebrow}</p>
        <h2 id="stack-heading" className="section-heading">
          {c.heading}
        </h2>
        <p className="section-lead mt-5 max-w-reading">{c.lead}</p>

        <dl className="mt-14 border-t border-border">
          {ORDER.map((group) => {
            const items = technologiesData.filter((t) => t.category === group);
            if (!items.length) return null;
            return (
              <div
                key={group}
                className="grid gap-4 border-b border-border py-6 md:grid-cols-12 md:gap-8 md:py-8"
              >
                <dt className="text-sm font-semibold uppercase tracking-[0.12em] text-muted-foreground md:col-span-3">
                  {c.groups[group]}
                </dt>
                <dd className="md:col-span-9">
                  <ul className="flex flex-wrap gap-3">
                    {items.map((tech) => (
                      <li
                        key={tech.id}
                        className="flex min-h-11 items-center gap-3 rounded-xl border border-border bg-card px-4 py-2"
                      >
                        <img src={tech.icon} alt="" width={24} height={24} className="h-6 w-6 object-contain" />
                        <span className="text-base font-medium text-foreground">{tech.name}</span>
                      </li>
                    ))}
                  </ul>
                </dd>
              </div>
            );
          })}
        </dl>
      </section>

      <section aria-labelledby="stack-why" className="border-y border-border bg-muted/40 py-16 md:py-24">
        <div className="container mx-auto px-4">
          <p className="eyebrow mb-5 !text-foreground">{c.whyEyebrow}</p>
          <h2 id="stack-why" className="section-heading">
            {c.whyHeading}
          </h2>
          <ul className="mt-12 grid gap-5 md:grid-cols-2">
            {c.principles.map(([title, body]) => (
              <li key={title} className="rounded-2xl border border-border bg-card p-6 md:p-8">
                <h3 className="card-heading">{title}</h3>
                <p className="mt-3 text-base leading-relaxed text-muted-foreground md:text-lg">{body}</p>
              </li>
            ))}
          </ul>
          <Link
            to="/caser"
            className="mt-10 inline-flex min-h-control items-center gap-2 text-sm font-semibold text-primary underline-offset-4 hover:underline"
          >
            {c.cases}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </>
  );
}
