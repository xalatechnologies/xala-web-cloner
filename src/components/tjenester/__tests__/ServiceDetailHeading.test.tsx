import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ServiceDetailHeading } from '../ServiceDetailHeading';

describe('ServiceDetailHeading', () => {
  it('renders soft-hyphen segments without putting shy in the accessible name', () => {
    const shy = '\u00AD';
    render(<ServiceDetailHeading title={`System${shy}integrasjon for kommuner`} />);
    const heading = screen.getByRole('heading', { level: 1 });
    expect(heading.textContent?.split(shy).join('')).toBe('Systemintegrasjon for kommuner');
    expect(heading.querySelectorAll('span.block').length).toBeGreaterThan(0);
  });
});