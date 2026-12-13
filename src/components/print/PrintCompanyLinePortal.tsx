import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { createPortal } from 'react-dom';
import { PrintCompanyLine } from './PrintCompanyLine';

function findPrintAnchor(): HTMLElement | null {
  const main = document.querySelector('main');
  if (!main) return null;
  const tails = main.querySelectorAll('[data-print-page-tail]');
  if (tails.length > 0) return tails[tails.length - 1] as HTMLElement;
  return main;
}

/**
 * Renders the print company line at the end of the page main column so it
 * shares the last content page instead of spawning a trailing sheet.
 */
export function PrintCompanyLinePortal() {
  const location = useLocation();
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);

  useEffect(() => {
    let mainObserver: MutationObserver | undefined;

    const syncAnchor = () => {
      const next = findPrintAnchor();
      setAnchorEl((prev) => (prev === next ? prev : next));
    };

    const bindMain = (main: HTMLElement) => {
      syncAnchor();
      mainObserver?.disconnect();
      mainObserver = new MutationObserver(syncAnchor);
      mainObserver.observe(main, { childList: true });
    };

    const main = document.querySelector('main');
    if (main) {
      bindMain(main);
      return () => mainObserver?.disconnect();
    }

    const root = document.getElementById('root');
    if (!root) return undefined;

    const rootObserver = new MutationObserver(() => {
      const nextMain = document.querySelector('main');
      if (nextMain) {
        rootObserver.disconnect();
        bindMain(nextMain);
      }
    });
    rootObserver.observe(root, { childList: true, subtree: true });

    return () => {
      rootObserver.disconnect();
      mainObserver?.disconnect();
    };
  }, [location.pathname, location.search]);

  if (!anchorEl) return null;
  return createPortal(<PrintCompanyLine />, anchorEl);
}
