import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import LanguageSwitcher from '../LanguageSwitcher';

function renderAt(pathname: string, search = '') {
  return render(
    <MemoryRouter initialEntries={[{ pathname, search }]}>
      <LanguageSwitcher />
    </MemoryRouter>,
  );
}

describe('LanguageSwitcher search targets (XWEB-226 follow-up)', () => {
  it('sends English visitors on /blogg to plain /en', () => {
    renderAt('/blogg');
    expect(screen.getByRole('link', { name: 'English' })).toHaveAttribute('href', '/en');
  });

  it('does not carry ?q= to /en when /blogg has an active search', () => {
    renderAt('/blogg', '?q=licensing');
    expect(screen.getByRole('link', { name: 'English' })).toHaveAttribute('href', '/en');
  });

  it('sends Norwegian visitors on removed /en/search to /blogg', () => {
    renderAt('/en/search');
    expect(screen.getByRole('link', { name: 'Norsk' })).toHaveAttribute('href', '/blogg');
  });

  it('sends English visitors on legacy /search to plain /en', () => {
    renderAt('/search');
    expect(screen.getByRole('link', { name: 'English' })).toHaveAttribute('href', '/en');
  });

  it('does not carry ?q= to /en from legacy /search', () => {
    renderAt('/search', '?q=licensing');
    expect(screen.getByRole('link', { name: 'English' })).toHaveAttribute('href', '/en');
  });
});
