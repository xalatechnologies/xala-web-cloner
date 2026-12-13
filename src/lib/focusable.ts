const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

function isShownInLayout(el: HTMLElement): boolean {
  let node: HTMLElement | null = el;
  while (node) {
    const style = window.getComputedStyle(node);
    if (style.display === 'none' || style.visibility === 'hidden') return false;
    if (node.hasAttribute('hidden')) return false;
    node = node.parentElement;
  }
  return true;
}

/** Whether an element can receive focus in the tab order and is painted. */
export function isFocusableVisible(el: HTMLElement): boolean {
  if (el.hasAttribute('disabled') || el.getAttribute('aria-hidden') === 'true') return false;
  if (el.tabIndex === -1 && !el.matches('a[href], button, input, textarea, select')) return false;
  if (!isShownInLayout(el)) return false;
  if (el.getClientRects().length > 0) return true;
  if (el.offsetWidth > 0 || el.offsetHeight > 0) return true;
  return true;
}

export function focusableElementsIn(root: ParentNode): HTMLElement[] {
  return [...root.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)].filter(isFocusableVisible);
}
