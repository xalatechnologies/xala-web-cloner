import { render, screen } from '@testing-library/react';
import { HelmetProvider } from 'react-helmet-async';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import CaserPage from '../CaserPage';
import { caserEntries } from '@/data/caser-page-entries';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, fallback?: string) => fallback ?? key,
    i18n: { language: 'no', changeLanguage: vi.fn() },
  }),
}));

vi.mock('next-themes', () => ({
  useTheme: () => ({ theme: 'light', setTheme: vi.fn() }),
}));

describe('CaserPage hero count', () => {
  it('shows the number of cases the page renders, not a stale 15+', () => {
    render(
      <HelmetProvider>
        <MemoryRouter initialEntries={['/caser']}>
          <CaserPage />
        </MemoryRouter>
      </HelmetProvider>,
    );
    expect(caserEntries.length).toBeGreaterThan(15);
    const hero = document.querySelector('.text-4xl');
    expect(hero?.textContent).toBe(String(caserEntries.length));
    expect(screen.queryByText('15+')).not.toBeInTheDocument();
  });
});
