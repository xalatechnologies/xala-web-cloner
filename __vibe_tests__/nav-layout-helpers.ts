import type { Locator, Page } from '@playwright/test';

export type Box = { x: number; y: number; width: number; height: number };

export const MIN_CLEARANCE_PX = 8;

export function edges(box: Box) {
  return { left: box.x, right: box.x + box.width, top: box.y, bottom: box.y + box.height };
}

/** Visible text inside a link, excluding sr-only helper copy such as “(in Norwegian)”. */
export async function textContentBox(locator: Locator): Promise<Box | null> {
  return locator.evaluate((el) => {
    const acceptText = (node: Node) => {
      if (node.nodeType !== Node.TEXT_NODE) return false;
      const parent = node.parentElement;
      if (!parent) return false;
      if (parent.closest('.sr-only, [hidden]')) return false;
      const style = window.getComputedStyle(parent);
      if (style.display === 'none' || style.visibility === 'hidden') return false;
      const text = node.textContent?.trim();
      return Boolean(text);
    };

    const textNodes: Text[] = [];
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    let current = walker.nextNode();
    while (current) {
      if (acceptText(current)) textNodes.push(current as Text);
      current = walker.nextNode();
    }
    if (textNodes.length === 0) return null;

    let left = Infinity;
    let right = -Infinity;
    let top = Infinity;
    let bottom = -Infinity;
    for (const node of textNodes) {
      const range = document.createRange();
      range.selectNodeContents(node);
      for (const r of range.getClientRects()) {
        if (r.width <= 0 || r.height <= 0) continue;
        left = Math.min(left, r.left);
        right = Math.max(right, r.right);
        top = Math.min(top, r.top);
        bottom = Math.max(bottom, r.bottom);
      }
    }
    if (!Number.isFinite(left)) return null;
    return {
      x: left,
      y: top,
      width: right - left,
      height: bottom - top,
    };
  });
}

export function gapAfterLogo(logoRight: number, firstLinkLeft: number) {
  return firstLinkLeft - logoRight;
}

export function gapBeforeControls(lastLinkRight: number, controlsLeft: number) {
  return controlsLeft - lastLinkRight;
}

/** Left edge of the first visible control (search, language, theme, CTA), not the shrink-wrapped flex box. */
export async function firstVisibleControlLeftEdge(controls: Locator): Promise<number | null> {
  return controls.evaluate((el) => {
    let left = Infinity;
    for (const node of el.children) {
      if (!(node instanceof HTMLElement)) continue;
      const style = window.getComputedStyle(node);
      if (style.display === 'none' || style.visibility === 'hidden') continue;
      const rect = node.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) continue;
      left = Math.min(left, rect.left);
    }
    return Number.isFinite(left) ? left : null;
  });
}

export async function measureDesktopNavGaps(page: Page) {
  const logoImg = page.locator('nav[data-site-header] a[aria-label="Xala Technologies"] img').first();
  const controls = page.locator('[data-testid="nav-controls"]').first();
  const center = page.locator('[data-testid="nav-center-links"]');
  const firstLink = center.locator('[data-nav-desktop-link]:visible').first();
  const lastInBar = center.locator('[data-nav-desktop-link]:visible, [data-nav-more-button]:visible').last();

  const logoBox = await logoImg.boundingBox();
  const controlsBox = await controls.boundingBox();
  const firstLinkBox = await firstLink.boundingBox();
  const firstText = await textContentBox(firstLink);
  let lastText = await textContentBox(lastInBar);
  if (!lastText) {
    const lastBox = await lastInBar.boundingBox();
    if (lastBox) {
      lastText = { x: lastBox.x, y: lastBox.y, width: lastBox.width, height: lastBox.height };
    }
  }
  const controlsLeft = await firstVisibleControlLeftEdge(controls);

  if (!logoBox || !controlsBox || !firstText || !lastText || !firstLinkBox || controlsLeft === null) {
    return null;
  }

  const logoRight = logoBox.x + logoBox.width;
  const lastLinkRightActual = lastText.x + lastText.width;

  return {
    logoRight,
    controlsLeft,
    firstLinkLeft: firstText.x,
    firstLinkBoxRight: firstLinkBox.x + firstLinkBox.width,
    lastLinkRight: lastLinkRightActual,
    lastLinkRightActual,
    gapAfterLogo: firstText.x - logoRight,
    gapBeforeControls: controlsLeft - lastLinkRightActual,
    gapLogoToFirstLinkBox: firstLinkBox.x - logoRight,
    firstText,
    lastText,
    firstLinkBox,
    logoBox,
    controlsBox,
  };
}