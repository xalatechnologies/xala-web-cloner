import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import ServicesOverview from '../ServicesOverview';
import { tjenesterOverviewSectionHtml } from '@/lib/tjenesterHubHtml';

const SHY = '\u00AD';

const NO_NAMES = [
  'Saksbehandlingsplattform Les mer',
  'SaaS-applikasjonsutvikling Les mer',
  'Systemintegrasjon Les mer',
  'Modernisering av fagsystemer Les mer',
  'Automatisering og AI Les mer',
  'Forvaltning, drift og sikkerhet Les mer',
];

const EN_NAMES = [
  'Case management platform Read more',
  'SaaS application development Read more',
  'System integration Read more',
  'Legacy system modernisation Read more',
  'Automation and AI Read more',
  'Operations, support and security Read more',
];

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <ServicesOverview />
    </MemoryRouter>,
  );
}

function namesFrom(root: ParentNode) {
  return [...root.querySelectorAll('a[aria-labelledby]')].map((anchor) => {
    const ids = anchor.getAttribute('aria-labelledby')?.split(/\s+/) ?? [];
    return ids
      .map((id) => {
        const el = root.querySelector(`#${CSS.escape(id)}`);
        return (el?.getAttribute('aria-label') || el?.textContent || '').split(SHY).join('');
      })
      .join(' ')
      .replace(/\s+/g, ' ')
      .trim();
  });
}

function textOf(root: ParentNode) {
  return (root.textContent || '').split(SHY).join('').replace(/\s+/g, '');
}

describe('ServicesOverview', () => {
  it('renders six Norwegian cards with plain accessible names', () => {
    renderAt('/tjenester');
    expect(screen.getAllByRole('listitem')).toHaveLength(6);
    for (const name of NO_NAMES) {
      const link = screen.getByRole('link', { name });
      expect(link).toHaveAttribute('href', expect.stringMatching(/^\/tjenester\//));
    }
    const heading = screen.getByRole('heading', { name: 'Saksbehandlingsplattform' });
    expect(heading).toHaveAttribute('aria-label', 'Saksbehandlingsplattform');
    expect(heading.textContent).toBe(`Saksbehandlings${SHY}plattform`);
    expect(heading.textContent).not.toContain('-');
    expect(heading.getAttribute('aria-label')).not.toContain(SHY);
  });

  it('points English cards at /en/tjenester', () => {
    renderAt('/en/tjenester');
    expect(screen.getAllByRole('listitem')).toHaveLength(6);
    for (const name of EN_NAMES) {
      const link = screen.getByRole('link', { name });
      expect(link).toHaveAttribute('href', expect.stringMatching(/^\/en\/tjenester\//));
      expect(link.textContent).not.toContain(SHY);
    }
  });

  it.each(['no', 'en'] as const)('matches the prerendered overview (%s)', (lang) => {
    const { container } = renderAt(lang === 'en' ? '/en/tjenester' : '/tjenester');
    const live = container.querySelector('section')!;
    const host = document.createElement('div');
    host.innerHTML = tjenesterOverviewSectionHtml(lang);
    const prerender = host.querySelector('section')!;

    expect(textOf(prerender)).toBe(textOf(live));
    expect(prerender.querySelectorAll('a')).toHaveLength(live.querySelectorAll('a').length);
    expect(namesFrom(prerender)).toEqual(namesFrom(live));
    expect(prerender.querySelector('p.eyebrow')?.textContent).toBe(
      lang === 'en' ? 'What we do' : 'Hva vi gjør',
    );
    expect(prerender.innerHTML).toContain(lang === 'en' ? 'Read more' : 'Les mer');
    expect(prerender.querySelector('h3')?.className).toContain('manual-hyphen');
    if (lang === 'no') {
      expect(prerender.querySelector('h3')?.textContent).toBe(`Saksbehandlings${SHY}plattform`);
      expect(prerender.querySelector('h3')?.textContent).not.toContain('-');
    }
  });
});
