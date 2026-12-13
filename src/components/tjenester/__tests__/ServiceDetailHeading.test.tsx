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
    expect(heading.textContent).toBe(`System${shy}integrasjon for kommuner`);
    expect(heading.textContent).not.toContain('-');
    expect(heading.querySelector('span.block')).toBeNull();
    expect(heading.childNodes.length).toBeGreaterThan(0);
  });
});
