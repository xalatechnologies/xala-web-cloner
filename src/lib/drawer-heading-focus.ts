const SESSION_KEY = 'xala-nav-drawer-focus-main-h1';

/** Survives route changes that remount the page-level Navbar. */
export function markDrawerHeadingFocusPending() {
  try {
    sessionStorage.setItem(SESSION_KEY, '1');
  } catch {
    // Private mode or disabled storage — caller may fall back to ref.
  }
}

export function consumeDrawerHeadingFocusPending(): boolean {
  try {
    if (sessionStorage.getItem(SESSION_KEY) !== '1') return false;
    sessionStorage.removeItem(SESSION_KEY);
    return true;
  } catch {
    return false;
  }
}