import { useLayoutEffect, useState } from 'react';

/** Lower-priority bar links that may move into the Mer/More menu when space is tight. */
export const NAV_OVERFLOW_HREFS = ['/om-oss', '/karriere'] as const;

const MIN_CLEARANCE_PX = 8;
const MER_BUTTON_RESERVE_PX = 44;

type MenuItem = { href: string };

function sameHrefs(a: string[], b: string[]) {
  return a.length === b.length && a.every((href, i) => href === b[i]);
}

function firstVisibleControlLeft(controls: HTMLElement): number | null {
  let left = Infinity;
  for (const node of controls.children) {
    if (!(node instanceof HTMLElement)) continue;
    const style = window.getComputedStyle(node);
    if (style.display === 'none' || style.visibility === 'hidden') continue;
    const rect = node.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) continue;
    left = Math.min(left, rect.left);
  }
  return Number.isFinite(left) ? left : null;
}

function lastBarContentRight(center: HTMLElement): number | null {
  const nodes = center.querySelectorAll<HTMLElement>(
    '[data-nav-desktop-link], [data-nav-more-button]',
  );
  let right = -Infinity;
  for (const node of nodes) {
    const style = window.getComputedStyle(node);
    if (style.display === 'none' || style.visibility === 'hidden') continue;
    const rect = node.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) continue;
    right = Math.max(right, rect.right);
  }
  return Number.isFinite(right) ? right : null;
}

/**
 * Picks how many trailing overflow-eligible links sit in Mer vs the bar.
 * Uses the left edge of the first visible control (children can spill left of the flex box).
 */
export function useDesktopNavOverflow(
  navItems: MenuItem[],
  layoutKey: string,
) {
  const [overflowedHrefs, setOverflowedHrefs] = useState<string[]>([]);

  useLayoutEffect(() => {
    const lg = 1024;

    const setIfChanged = (next: string[]) => {
      setOverflowedHrefs((prev) => (sameHrefs(prev, next) ? prev : next));
    };

    const setOverflowReady = (header: HTMLElement | null, ready: boolean) => {
      if (!header) return;
      if (ready) header.setAttribute('data-nav-overflow-ready', 'true');
      else header.removeAttribute('data-nav-overflow-ready');
    };

    const measure = () => {
      const header = document.querySelector<HTMLElement>('[data-site-header]');
      if (window.innerWidth < lg) {
        setOverflowReady(header, false);
        setIfChanged([]);
        return;
      }

      setOverflowReady(header, false);
      const logo = header?.querySelector<HTMLElement>('a[aria-label="Xala Technologies"]');
      const controls = header?.querySelector<HTMLElement>('[data-testid="nav-controls"]');
      const grid = header?.querySelector<HTMLElement>('[data-nav-grid]');
      const center = header?.querySelector<HTMLElement>('[data-testid="nav-center-links"]');
      const row = header?.querySelector<HTMLElement>('[data-nav-measure-row]');
      if (!header || !logo || !controls || !grid || !row || !center) {
        setOverflowReady(header, false);
        return;
      }

      const eligible = NAV_OVERFLOW_HREFS.filter((href) => navItems.some((i) => i.href === href));
      if (eligible.length === 0) {
        setIfChanged([]);
        setOverflowReady(header, true);
        return;
      }

      const primary = navItems.filter(
        (i) => !NAV_OVERFLOW_HREFS.includes(i.href as (typeof NAV_OVERFLOW_HREFS)[number]),
      );

      const widthFor = (href: string) => {
        const probe = row.querySelector<HTMLElement>(`[data-nav-measure-link="${href}"]`);
        return probe?.getBoundingClientRect().width ?? 0;
      };

      const merWidth =
        row.querySelector<HTMLElement>('[data-nav-measure-mer]')?.getBoundingClientRect().width ??
        MER_BUTTON_RESERVE_PX;

      const primaryWidth = primary.reduce((sum, item) => sum + widthFor(item.href), 0);
      if (primaryWidth === 0) {
        setIfChanged([]);
        setOverflowReady(header, true);
        return;
      }

      const gridRect = grid.getBoundingClientRect();
      const gapPx = Number.parseFloat(window.getComputedStyle(grid).columnGap || window.getComputedStyle(grid).gap) || 16;
      const logoRight = logo.getBoundingClientRect().right;
      const controlsLeft = firstVisibleControlLeft(controls);
      if (controlsLeft === null) return;

      const flexGap = 4;

      const contentWidthFor = (moved: readonly string[]) => {
        const inlineEligible = eligible.filter((href) => !moved.includes(href));
        let total = primaryWidth;
        for (const href of inlineEligible) total += widthFor(href);
        const slots = primary.length + inlineEligible.length + (moved.length > 0 ? 1 : 0);
        if (slots > 1) total += (slots - 1) * flexGap;
        if (moved.length > 0) total += merWidth;
        return total;
      };

      const clearanceFor = (moved: readonly string[]) => {
        const contentW = contentWidthFor(moved);
        const fr = (gridRect.width - contentW - 2 * gapPx) / 2;
        const contentLeft = gridRect.left + fr + gapPx;
        const contentRight = contentLeft + contentW;
        const beforeControls = controlsLeft - contentRight;
        const afterLogo = contentLeft - logoRight;
        return Math.min(beforeControls, afterLogo);
      };

      const allInMer = [...eligible];
      let chosen = allInMer;
      for (let n = 0; n <= eligible.length; n++) {
        const moved = eligible.slice(eligible.length - n);
        if (clearanceFor(moved) >= MIN_CLEARANCE_PX) {
          chosen = [...moved];
          break;
        }
      }

      const finishMeasure = () => {
        setOverflowReady(header, true);
      };

      setIfChanged(chosen);
      finishMeasure();

      requestAnimationFrame(() => {
        const liveControlsLeft = firstVisibleControlLeft(controls);
        const liveLastRight = lastBarContentRight(center);
        if (liveControlsLeft === null || liveLastRight === null) {
          finishMeasure();
          return;
        }
        const liveGap = liveControlsLeft - liveLastRight;
        if (liveGap >= MIN_CLEARANCE_PX) {
          finishMeasure();
          return;
        }
        setIfChanged(allInMer);
        finishMeasure();
      });
    };

    measure();
    window.addEventListener('resize', measure);

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(measure);
      const header = document.querySelector('[data-site-header]');
      if (header) ro.observe(header);
    }

    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [layoutKey]);

  return overflowedHrefs;
}