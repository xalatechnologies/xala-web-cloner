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
  it('sends English visitors on /blogg to /en, not a removed /en/search', () => {
    renderAt('/blogg');
    expect(screen.getByRole('link', { name: 'English' })).toHaveAttribute('href', '/en');
  });

  it('carries ?q= from /blogg when switching to English', () => {
    renderAt('/blogg', '?q=licensing');
    expect(screen.getByRole('link', { name: 'English' })).toHaveAttribute('href', '/en?q=licensing');
  });

  it('maps a legacy /search path to /blogg for Norwegian', () => {
    renderAt('/search', '?q=altinn');
    expect(screen.getByRole('link', { name: 'Norsk' })).toHaveAttribute('href', '/blogg?q=altinn');
  });

  it('maps bare /search to /en for English instead of /en/search', () => {
    renderAt('/search', '?q=contact');
    expect(screen.getByRole('link', { name: 'English' })).toHaveAttribute('href', '/en?q=contact');
    expect(screen.getByRole('link', { name: 'Norsk' })).toHaveAttribute('href', '/blogg?q=contact');
  });
});