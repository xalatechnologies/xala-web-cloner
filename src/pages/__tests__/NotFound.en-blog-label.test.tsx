import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, it, expect, vi } from 'vitest';
import NotFound from '../NotFound';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, fallback?: string) => fallback ?? key,
    i18n: { language: 'en', changeLanguage: vi.fn() },
  }),
}));

vi.mock('next-themes', () => ({
  useTheme: () => ({ theme: 'light', setTheme: vi.fn() }),
}));

describe('NotFound (English)', () => {
  it('labels the articles shortcut to /blogg', () => {
    render(
      <MemoryRouter initialEntries={['/en/does-not-exist']}>
        <NotFound />
      </MemoryRouter>,
    );

    const articles = screen.getByRole('link', { name: /Fagartikler \(in Norwegian\)/i });
    expect(articles).toHaveAttribute('href', '/blogg');
  });
});