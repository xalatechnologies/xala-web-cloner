import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import BlogTeaser from '../BlogTeaser';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (_key: string, fallback?: string) => fallback ?? _key,
    i18n: { language: 'no', changeLanguage: vi.fn() },
  }),
}));

vi.mock('next-themes', () => ({
  useTheme: () => ({ theme: 'light', setTheme: vi.fn() }),
}));

describe('BlogTeaser (Norwegian)', () => {
  it('does not add (in Norwegian) to blog links', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <BlogTeaser />
      </MemoryRouter>,
    );

    expect(screen.queryByText('(in Norwegian)')).not.toBeInTheDocument();
    const viewAll = screen.getByRole('link', { name: /Se alle fagartikler/i });
    expect(viewAll).toHaveAttribute('href', '/blogg');
  });
});