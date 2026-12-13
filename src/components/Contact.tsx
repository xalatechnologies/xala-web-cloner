import { useTranslation } from 'react-i18next';
import { useSection } from '@/hooks/use-section';
import { ContactInfo } from './contact/ContactInfo';
import { SocialLinks } from './contact/SocialLinks';
import { ContactForm } from './contact/ContactForm';

const Contact = () => {
  const { t } = useTranslation();
  const { data: section } = useSection('contact');

  // Head tags come from RouteSEO; analytics is mounted once, app-wide, in
  // App.tsx — this component used to be the site's only analytics mount point.
  // The dark: gradient stops referenced undefined xala-* colours and rendered
  // transparent, so they are dropped rather than re-coloured.
  return (
    <>
      <section
        id="contact"
        data-print-page-tail
        className="relative pb-24 pt-14 md:pt-20 overflow-hidden bg-background hero-gradient"
      >
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -left-1/4 -top-1/4 w-1/2 h-1/2 bg-primary/10 rounded-full blur-3xl animate-float-1"></div>
          <div className="absolute -right-1/4 -bottom-1/4 w-1/2 h-1/2 bg-primary/10 rounded-full blur-3xl animate-float-2"></div>
        </div>

        <div className="relative container mx-auto px-4">
          <div className="mb-12 animate-fade-in md:mb-16">
            <p className="eyebrow mb-5">{t('contact.eyebrow', 'Kontakt')}</p>
            <h1 className="page-heading">
              {section?.title || t('contact.title')}
            </h1>
            <p className="mt-6 max-w-2xl section-lead">
              {section?.description || t('contact.description')}
            </p>
          </div>

          <div className="flex flex-col lg:flex-row gap-6 lg:gap-12 overflow-hidden">
            <div className="w-full lg:w-[400px] lg:shrink-0 space-y-4 lg:space-y-8">
              {/* Both columns need a heading of their own. Demoting the contact
                  detail labels to h3 — which is what they are, items inside a
                  group rather than sections — left the page going h1 straight
                  to h3, and a skipped level is a real navigation problem for
                  anyone moving through the page by heading. */}
              <h2 className="sr-only">{t('contact.detailsHeading', 'Kontaktinformasjon')}</h2>
              <ContactInfo />
              <SocialLinks />
            </div>
            <div className="flex-1 min-w-0 overflow-hidden">
              <h2 className="sr-only">{t('contact.formHeading', 'Send oss en melding')}</h2>
              <ContactForm />
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default Contact;