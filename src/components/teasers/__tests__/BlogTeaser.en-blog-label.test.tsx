import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import BlogTeaser from '../BlogTeaser';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, fallback?: string) => {
      const en: Record<string, string> = {
        'teasers.blog.eyebrow': 'Articles',
        'teasers.blog.viewAll': 'See all articles',
      };
      return en[key] ?? fallback ?? key;
    },
    i18n: { language: 'en', changeLanguage: vi.fn() },
  }),
}));

vi.mock('next-themes', () => ({
  useTheme: () => ({ theme: 'light', setTheme: vi.fn() }),
}));

describe('BlogTeaser (English)', () => {
  it('labels article card links and See all articles for /blogg', () => {
    render(
      <MemoryRouter initialEntries={['/en']}>
        <BlogTeaser />
      </MemoryRouter>,
    );

    const viewAll = screen.getByRole('link', { name: /See all articles \(in Norwegian\)/i });
    expect(viewAll).toHaveAttribute('href', '/blogg');

    const labelled = screen.getAllByRole('link', { name: /\(in Norwegian\)/i });
    expect(labelled.length).toBeGreaterThan(1);
    const postLinks = labelled.filter((link) => link.getAttribute('href')?.startsWith('/blogg/'));
    expect(postLinks.length).toBeGreaterThanOrEqual(1);
  });
});