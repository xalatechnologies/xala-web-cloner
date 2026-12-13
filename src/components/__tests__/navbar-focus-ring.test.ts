import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

describe('Navbar keyboard focus ring', () => {
  it('uses full-strength ring token, not a low-contrast primary tint', () => {
    const source = readFileSync(resolve(__dirname, '../Navbar.tsx'), 'utf8');
    expect(source).toContain('focus-visible:ring-ring');
    expect(source).not.toMatch(/focus-visible:ring-primary\/60/);
  });
});