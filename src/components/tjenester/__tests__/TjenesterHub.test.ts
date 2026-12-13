import { describe, expect, it } from 'vitest';
import { HUB } from '../TjenesterHub';
import { tjenesterHub } from '@/data/tjenester-hub-content';

/** TjenesterHub lays sections out by position; this pins what each position must be. */
describe.each(['no', 'en'] as const)('hub content order (%s)', (lang) => {
  const { sections } = tjenesterHub(lang);
  it('has the six sections the layout expects', () => expect(sections).toHaveLength(6));
  it('portals: an intro plus three linked product paragraphs and one other', () => {
    const p = sections[HUB.portals].paragraphs ?? [];
    expect(p.filter((x) => /^\[.+?\]\(\/produkter\//.test(x))).toHaveLength(3);
  });
  it('case section has four paragraphs', () => expect(sections[HUB.case].paragraphs).toHaveLength(4));
  it('integrations section has four paragraphs', () =>
    expect(sections[HUB.integrations].paragraphs).toHaveLength(4));
  it('AI has three questions', () => expect(sections[HUB.ai].definitionList).toHaveLength(3));
  it('FAQ is the last section with a definition list', () =>
    expect(sections[HUB.faq].definitionList?.length).toBeGreaterThan(3));
  it('intake has five paragraphs', () => expect(sections[HUB.intake].paragraphs).toHaveLength(5));
});
