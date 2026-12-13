import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { describe, expect, it, vi } from 'vitest';
import CaseStudyDetailPage from '../CaseStudyDetailPage';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, fallback?: string) => fallback ?? key,
    i18n: { language: 'en', changeLanguage: vi.fn() },
  }),
}));

vi.mock('next-themes', () => ({
  useTheme: () => ({ theme: 'light', setTheme: vi.fn() }),
}));

class FakeIntersectionObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}

vi.stubGlobal('IntersectionObserver', FakeIntersectionObserver);

describe('/en/caser/altinn blog link', () => {
  it('labels the inline article link as Norwegian-only', () => {
    render(
      <HelmetProvider>
        <MemoryRouter initialEntries={['/en/caser/altinn']}>
          <Routes>
            <Route path="/en/caser/:slug" element={<CaseStudyDetailPage />} />
          </Routes>
        </MemoryRouter>
      </HelmetProvider>,
    );

    const link = screen.getByRole('link', {
      name: /integrations against national shared components \(in Norwegian\)/i,
    });
    expect(link).toHaveAttribute('href', '/blogg/integrasjoner-mot-nasjonale-felleskomponenter');
  });
});
