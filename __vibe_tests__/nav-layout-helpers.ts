import type { Locator, Page } from '@playwright/test';

export type Box = { x: number; y: number; width: number; height: number };

export function edges(box: Box) {
  return { left: box.x, right: box.x + box.width, top: box.y, bottom: box.y + box.height };
}

/** Client rect of visible text inside a link, not the padded hit target. */
export async function textContentBox(locator: Locator): Promise<Box | null> {
  return locator.evaluate((el) => {
    const range = document.createRange();
    range.selectNodeContents(el);
    const rects = [...range.getClientRects()].filter((r) => r.width > 0 && r.height > 0);
    if (rects.length === 0) return null;
    let left = Infinity;
    let right = -Infinity;
    let top = Infinity;
    let bottom = -Infinity;
    for (const r of rects) {
      left = Math.min(left, r.left);
      right = Math.max(right, r.right);
      top = Math.min(top, r.top);
      bottom = Math.max(bottom, r.bottom);
    }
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

export async function measureDesktopNavGaps(page: Page) {
  const logoImg = page.locator('nav a[aria-label="Xala Technologies"] img').first();
  const controls = page.locator('[data-testid="nav-controls"]').first();
  const links = page.locator('[data-nav-desktop-link]:visible');
  const firstLink = links.first();
  const lastLink = links.last();

  const logoBox = await logoImg.boundingBox();
  const controlsBox = await controls.boundingBox();
  const firstText = await textContentBox(firstLink);
  const lastText = await textContentBox(lastLink);

  if (!logoBox || !controlsBox || !firstText || !lastText) {
    return null;
  }

  const logoRight = logoBox.x + logoBox.width;
  const controlsLeft = controlsBox.x;

  return {
    logoRight,
    controlsLeft,
    firstLinkLeft: firstText.x,
    lastLinkRight: firstText.x + firstText.width,
    lastLinkRightActual: lastText.x + lastText.width,
    gapAfterLogo: firstText.x - logoRight,
    gapBeforeControls: controlsLeft - (lastText.x + lastText.width),
    firstText,
    lastText,
    logoBox,
    controlsBox,
  };
}