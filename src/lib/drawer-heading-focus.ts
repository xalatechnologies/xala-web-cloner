import { stripLocale } from '@/lib/locale-path';

const SESSION_KEY = 'xala-nav-drawer-focus-main-h1';
const PENDING_MAX_MS = 4000;

function storage() {
  try {
    return sessionStorage;
  } catch {
    return null;
  }
}

/** Drop stale flags on full loads and when leaving the page. */
export function clearDrawerHeadingFocusPending() {
  storage()?.removeItem(SESSION_KEY);
}

if (typeof window !== 'undefined') {
  clearDrawerHeadingFocusPending();
  window.addEventListener('pagehide', clearDrawerHeadingFocusPending);
}

/** Survives route changes that remount the page-level Navbar. */
export function markDrawerHeadingFocusPending() {
  storage()?.setItem(SESSION_KEY, String(Date.now()));
}

/** Read once; always removes the key. Honours only a fresh timestamp. */
export function consumeDrawerHeadingFocusPending(): boolean {
  const store = storage();
  if (!store) return false;
  const raw = store.getItem(SESSION_KEY);
  store.removeItem(SESSION_KEY);
  if (!raw) return false;
  const markedAt = Number(raw);
  if (!Number.isFinite(markedAt) || Date.now() - markedAt > PENDING_MAX_MS) return false;
  return true;
}

export function isSameDrawerDestination(href: string, pathname: string): boolean {
  const target = stripLocale(href.split(/[?#]/)[0]);
  const current = stripLocale(pathname.split(/[?#]/)[0]);
  return target === current;
}

export function focusMainHeading(): boolean {
  const heading = document.querySelector<HTMLElement>('main h1');
  if (!heading) return false;
  heading.setAttribute('tabindex', '-1');
  heading.focus({ preventScroll: true });
  return document.activeElement === heading;
}

export function scheduleMainHeadingFocus(fallback?: () => void) {
  const started = performance.now();
  const tryFocus = () => {
    if (focusMainHeading()) return;
    if (performance.now() - started < 2500) {
      requestAnimationFrame(tryFocus);
      return;
    }
    fallback?.();
  };
  requestAnimationFrame(tryFocus);
}