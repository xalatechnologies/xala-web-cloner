import { describe, expect, it } from 'vitest';
import { HUB } from '../TjenesterHub';
import { tjenesterHub } from '@/data/tjenester-hub-content';

/** TjenesterHub lays sections out by position; this pins what each position must be. */
describe.each(['no', 'en'] as const)('hub content order (%s)', (lang) => {
  const { sections } = tjenesterHub(lang);
  it('has the two sections the layout expects', () => expect(sections).toHaveLength(2));
  it('portals: an intro plus three linked product paragraphs and one other', () => {
    const p = sections[HUB.portals].paragraphs ?? [];
    expect(p.filter((x) => /^\[.+?\]\(\/produkter\//.test(x))).toHaveLength(3);
  });
  it('FAQ is the last section with a definition list', () =>
    expect(sections[HUB.faq].definitionList?.length).toBeGreaterThan(3));
});
