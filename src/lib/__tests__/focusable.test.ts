import { describe, expect, it } from 'vitest';
import { isFocusableVisible } from '../focusable';

describe('isFocusableVisible', () => {
  it('ignores display:none inputs', () => {
    document.body.innerHTML = `
      <form style="display:none"><input type="search" /></form>
      <button type="button">visible</button>
    `;
    const hidden = document.querySelector<HTMLElement>('form[style] input')!;
    const visible = document.querySelector<HTMLElement>('button')!;
    expect(isFocusableVisible(hidden)).toBe(false);
    expect(isFocusableVisible(visible)).toBe(true);
  });
});
