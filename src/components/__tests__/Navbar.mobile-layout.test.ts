import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, it, expect } from 'vitest';

/**
 * jsdom does not apply Tailwind or lay out at 320px. This pins the mobile
 * header contract that keeps the menu button inside the viewport (XWEB-225).
 */
describe('Navbar mobile header layout (XWEB-225)', () => {
  const source = readFileSync(resolve(__dirname, '../Navbar.tsx'), 'utf8');

  it('shrinks padding and flex gap on narrow viewports without changing lg spacing', () => {
    expect(source).toContain('px-4 sm:px-6 lg:px-10');
    expect(source).toMatch(/gap-2 sm:gap-4 lg:gap-6/);
  });

  it('lets the logo shrink and caps its height below sm', () => {
    expect(source).toMatch(/min-w-0 shrink group/);
    expect(source).toMatch(/max-w-full/);
    expect(source).toMatch(/h-9 sm:h-11/);
    expect(source).toMatch(/h-10 sm:h-14/);
  });

  it('keeps the control cluster from shrinking and preserves a 44px menu target', () => {
    expect(source).toMatch(/flex shrink-0 items-center gap-1 sm:gap-2/);
    expect(source).toMatch(/min-h-11 min-w-11/);
  });
});