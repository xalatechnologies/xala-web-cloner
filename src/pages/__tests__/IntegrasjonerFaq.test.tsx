import { render, screen, waitFor } from '@testing-library/react';
import { HelmetProvider } from 'react-helmet-async';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import TjenesteDetaljPage from '../TjenesteDetaljPage';
import { faqAnswerPlain } from '@/lib/faqAnswerPlain';
import servicePages from '@/data/service-pages.json';

let language = 'no';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, fallback?: string) => fallback ?? key,
    i18n: { language, changeLanguage: vi.fn() },
  }),
}));

vi.mock('next-themes', () => ({
  useTheme: () => ({ theme: 'light', setTheme: vi.fn() }),
}));

function renderAt(path: string, lang: string) {
  language = lang;
  return render(
    <HelmetProvider>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/tjenester/:slug" element={<TjenesteDetaljPage />} />
          <Route path="/en/tjenester/:slug" element={<TjenesteDetaljPage />} />
        </Routes>
      </MemoryRouter>
    </HelmetProvider>,
  );
}

describe('integrasjoner Digdir FAQ', () => {
  it('links /transparens in Norwegian and keeps the path out of JSON-LD', async () => {
    renderAt('/tjenester/integrasjoner', 'no');
    const link = screen.getByRole('link', { name: 'åpenhetssiden' });
    expect(link).toHaveAttribute('href', '/transparens');
    await waitFor(() => {
      const jsonLd = [...document.head.querySelectorAll('script[type="application/ld+json"]')]
        .map((node) => node.textContent || '')
        .join('\n');
      expect(jsonLd).not.toContain('/transparens');
      expect(jsonLd).toContain(faqAnswerPlain(servicePages.integrasjoner.no.faq.at(-1)!.answer));
    });
  });

  it('links /en/transparens in English and keeps the path out of JSON-LD', async () => {
    renderAt('/en/tjenester/integrasjoner', 'en');
    const link = screen.getByRole('link', { name: 'transparency page' });
    expect(link).toHaveAttribute('href', '/en/transparens');
    await waitFor(() => {
      const jsonLd = [...document.head.querySelectorAll('script[type="application/ld+json"]')]
        .map((node) => node.textContent || '')
        .join('\n');
      expect(jsonLd).not.toContain('/transparens');
    });
  });
});
