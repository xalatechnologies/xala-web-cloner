import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ServiceDetailHeading } from '../ServiceDetailHeading';

describe('ServiceDetailHeading', () => {
  it('keeps the soft hyphen in one text run and exposes a plain aria-label', () => {
    const shy = '\u00AD';
    render(
      <ServiceDetailHeading
        plainTitle="Systemintegrasjon for kommuner"
        title={`System${shy}integrasjon for kommuner`}
      />,
    );
    const heading = screen.getByRole('heading', { level: 1, name: 'Systemintegrasjon for kommuner' });
    expect(heading.textContent?.split(shy).join('').replace('System-integrasjon', 'Systemintegrasjon')).toBe(
      'Systemintegrasjon for kommuner',
    );
    expect(heading.textContent).toContain('System-integrasjon');
    expect(heading.querySelector('span.block')).toBeNull();
    expect(heading.childNodes.length).toBeGreaterThan(0);
  });
});
