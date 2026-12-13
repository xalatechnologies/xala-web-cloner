import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi, describe, it, expect } from 'vitest';
import Navbar from '../Navbar';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, fallback?: string) => fallback ?? key,
    i18n: { language: 'en', changeLanguage: vi.fn() },
  }),
}));

vi.mock('next-themes', () => ({
  useTheme: () => ({ theme: 'light', setTheme: vi.fn() }),
}));

describe('Navbar (English)', () => {
  it('labels the Blog nav link as Norwegian-only in desktop and mobile drawer', () => {
    render(
      <MemoryRouter initialEntries={['/en']}>
        <Navbar />
      </MemoryRouter>,
    );

    const blogLinks = screen.getAllByRole('link', { name: /Blog \(in Norwegian\)/i });
    expect(blogLinks.length).toBeGreaterThanOrEqual(1);
    for (const link of blogLinks) {
      expect(link).toHaveAttribute('href', '/blogg');
    }

    fireEvent.click(screen.getByLabelText('Åpne meny'));
    expect(screen.getAllByRole('link', { name: /Blog \(in Norwegian\)/i }).length).toBeGreaterThanOrEqual(2);
  });
});
