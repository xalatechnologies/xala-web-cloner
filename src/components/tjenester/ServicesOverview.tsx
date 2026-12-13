import { ArrowRight } from 'lucide-react';
import { Link, useLocale } from '@/lib/localized-router';
import { resolveIcon } from '@/lib/icons';
import { tjenesterOverview } from '@/data/tjenester-overview';

/**
 * "What we do": the six services as cards, then who they were delivered to.
 * The page used to open on case management alone, so the other five services
 * were reachable only through the footer and the navigation.
 */
export default function ServicesOverview() {
  const locale = useLocale();
  const o = tjenesterOverview(locale);

  return (
    <section aria-labelledby="tjenester-oversikt" className="container mx-auto px-4 pb-16 pt-12 md:pb-24 md:pt-16">
      <p className="eyebrow mb-4">{o.eyebrow}</p>
      <h2 id="tjenester-oversikt" className="section-heading max-w-4xl text-balance">
        {o.heading}
      </h2>
      <p className="section-lead mt-5 max-w-reading">{o.lead}</p>

      <ul className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {o.services.map((service) => {
          const Icon = resolveIcon(service.icon, 'Boxes');
          return (
            <li key={service.slug}>
              <Link
                to={`/tjenester/${service.slug}`}
                className="group flex h-full flex-col rounded-2xl border border-border bg-card p-6 transition-colors hover:border-primary/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:ring-offset-2 focus-visible:ring-offset-background md:p-8"
              >
                <div className="flex items-center gap-3">
                  <span className="card-icon group-hover:bg-primary/20">
                    <Icon aria-hidden="true" />
                  </span>
                  <h3 className="card-heading min-w-0">{service.title}</h3>
                </div>
                <p className="mt-4 flex-1 leading-relaxed text-muted-foreground">{service.description}</p>
                <span className="mt-6 inline-flex items-center gap-2 border-t border-border pt-4 text-sm font-semibold text-primary">
                  {o.open}
                  <ArrowRight
                    className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </span>
              </Link>
            </li>
          );
        })}
      </ul>

      <div className="mt-14 rounded-2xl border border-border bg-muted/40 p-6 md:p-10">
        <h3 className="subsection-heading">{o.clientsHeading}</h3>
        <p className="mt-3 max-w-reading text-muted-foreground">{o.clientsLead}</p>
        <dl className="mt-8 grid gap-x-10 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
          {o.sectors.map(([sector, names]) => (
            <div key={sector}>
              <dt className="text-sm font-semibold uppercase tracking-[0.12em] text-foreground">{sector}</dt>
              <dd className="mt-1 text-muted-foreground">{names}</dd>
            </div>
          ))}
        </dl>
        <Link
          to="/caser"
          className="mt-8 inline-flex min-h-control items-center gap-2 text-sm font-semibold text-primary hover:underline underline-offset-4"
        >
          {o.clientsAll}
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
