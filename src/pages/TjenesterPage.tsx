import { Helmet } from 'react-helmet-async';
import { useTranslation } from 'react-i18next';
import { Link } from '@/lib/localized-router';
import { ArrowRight } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { PageHeader } from '../components/layouts/PageFrame';
import TjenesterHub, { HubHero } from '@/components/tjenester/TjenesterHub';
import ServicesOverview from '@/components/tjenester/ServicesOverview';
import { tjenesterHub, TJENESTER_HUB_NEXT_STEPS } from '@/data/tjenester-hub-content';
import { useLocale } from '@/lib/localized-router';
import { SERVICES_PAGE_HEADING } from '@/lib/staticRouteHeading';

export default function TjenesterPage() {
  const { t } = useTranslation();
  const locale = useLocale();
  const hub = tjenesterHub(locale);
  const TJENESTER_HUB_CTA = hub.cta;

  return (
    <div className="flex min-h-screen flex-col">
      <Helmet />

      <Navbar />

      <main id="main" className="flex-1 pt-20">
        <div className="[&_.section-lead]:[hyphens:manual] [&_.section-lead]:text-pretty">
        <PageHeader
          eyebrow={t('servicesPage.eyebrow', 'Tjenester')}
          title={t('servicesPage.title', SERVICES_PAGE_HEADING)}
          description={t(
            'servicesPage.description',
            'Saksbehandling, SaaS-utvikling, integrasjon, modernisering, automatisering og drift. For offentlig sektor og næringsliv, levert og forvaltet av samme team.'
          )}
        />

        <ServicesOverview />

        <HubHero />
        </div>

        <TjenesterHub />

        <section
          aria-labelledby="tjenester-neste"
          className="border-t border-border bg-muted/40 py-14 md:py-20"
        >
          <div className="container mx-auto px-4">
            <h2
              id="tjenester-neste"
              className="subsection-heading"
            >
              {TJENESTER_HUB_CTA.title}
            </h2>
            <Link
              to={TJENESTER_HUB_CTA.contactPath}
              className="mt-8 inline-flex min-h-control items-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground transition-colors duration-short hover:bg-primary/90"
            >
              {locale === 'en' ? 'Book a demo' : 'Book en demo'}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <ul className="mt-12 grid gap-4 md:grid-cols-3">
              {TJENESTER_HUB_NEXT_STEPS.map((step) => (
                <li key={step.to}>
                  <Link
                    to={step.to}
                    className="group flex h-full flex-col rounded-2xl border border-border bg-card p-6 transition-colors hover:border-primary/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                  >
                    <span className="flex items-center gap-2 card-heading">
                      {t(`${step.titleKey}`, step.fallbackTitle)}
                      <ArrowRight
                        className="h-4 w-4 text-primary transition-transform group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </span>
                    <span className="mt-3 card-body">
                      {t(`${step.blurbKey}`, step.fallbackBlurb)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
