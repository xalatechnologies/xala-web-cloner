import { useTranslation } from 'react-i18next';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { ContactForm } from '../components/contact/ContactForm';

export default function BookDemoPage() {
  const { t } = useTranslation();

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main id="main" className="pt-20 flex-1">
        <section className="relative overflow-hidden bg-background hero-gradient pb-24 pt-14 md:pt-20">
          <div className="relative container mx-auto px-4">
            <div className="mb-12 animate-fade-in">
              <p className="eyebrow mb-5">{t('bookDemo.eyebrow', 'Kom i gang')}</p>
              <h1 className="page-heading">{t('bookDemo.title')}</h1>
              <p className="mt-6 max-w-2xl section-lead">{t('bookDemo.description')}</p>
            </div>
            <div className="max-w-3xl">
              <ContactForm defaultSubject="Book en demo" />
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
