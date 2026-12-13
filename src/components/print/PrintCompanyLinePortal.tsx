import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { createPortal } from 'react-dom';
import { PrintCompanyLine } from './PrintCompanyLine';

/**
 * Renders the print company line at the end of the page main column so it
 * shares the last content page instead of spawning a trailing sheet.
 */
export function PrintCompanyLinePortal() {
  const location = useLocation();
  const [mainEl, setMainEl] = useState<HTMLElement | null>(null);

  useEffect(() => {
    const root = document.getElementById('root');
    if (!root) return;

    const syncMain = () => {
      const el = document.querySelector('main');
      setMainEl((prev) => (prev === el ? prev : el));
    };

    syncMain();
    const observer = new MutationObserver(syncMain);
    observer.observe(root, { childList: true, subtree: true });

    return () => observer.disconnect();
  }, [location.pathname, location.search]);

  if (!mainEl) return null;
  return createPortal(<PrintCompanyLine />, mainEl);
}