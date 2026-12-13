import { lazy, type ComponentType, type LazyExoticComponent } from 'react';
import { isReloadInFlight, tryReloadForStaleChunk } from './chunk-reload';

/**
 * `React.lazy` for a route chunk, with the stale-deploy case handled.
 *
 * Every route in App.tsx is code-split, so the chunk filename a visitor's tab
 * knows about — `assets/CaserPage-BJrlDSWZ.js` — is the one that was current
 * when their copy of index.html was served. deploy.sh ships each build into a
 * fresh `releases/rel-<ts>/` and flips a symlink, so the moment a new release
 * goes live the old filenames are no longer under the served root unless they
 * were carried forward from a previous release. A tab that was open across the
 * flip asks for a chunk that may be gone.
 *
 * tryReloadForStaleChunk() reloads once per tab so the browser refetches
 * index.html and the current hashed chunk names.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function lazyRoute<T extends ComponentType<any>>(
  load: () => Promise<{ default: T }>
): LazyExoticComponent<T> {
  return lazy(() =>
    load().catch((error: unknown) => {
      if (tryReloadForStaleChunk(error) || isReloadInFlight()) {
        // The document is on its way out. Resolving would flash a route into a
        // dying tree; rejecting would hit the error boundary. Hold Suspense.
        return new Promise<{ default: T }>(() => {});
      }
      throw error;
    })
  );
}

export { clearChunkReloadFlag } from './chunk-reload';