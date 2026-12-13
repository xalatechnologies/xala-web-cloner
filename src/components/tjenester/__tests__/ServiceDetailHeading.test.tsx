import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ServiceDetailHeading } from '../ServiceDetailHeading';

describe('ServiceDetailHeading', () => {
  it('keeps words inline and exposes a plain aria-label', () => {
    const shy = '\u00AD';
    render(
      <ServiceDetailHeading
        plainTitle="Systemintegrasjon for kommuner"
        title={`System${shy}integrasjon for kommuner`}
      />,
    );
    const heading = screen.getByRole('heading', { level: 1, name: 'Systemintegrasjon for kommuner' });
    expect(heading.textContent?.split(shy).join('')).toBe('Systemintegrasjon for kommuner');
    expect(heading.querySelectorAll('[class*="inline-block"]').length).toBeGreaterThanOrEqual(2);
    expect(heading.querySelector('span.block')).toBeNull();
  });
});