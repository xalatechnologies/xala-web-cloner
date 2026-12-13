import { Component, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import PageLoader from '../PageLoader';
import { CHUNK_RELOAD_KEY, isChunkLoadError, tryReloadForStaleChunk } from '@/lib/chunk-reload';

/**
 * Keeps a failed route from taking the document down with it.
 *
 * Code-split routes fail when chunk names in a stale index.html no longer exist
 * after a deploy. tryReloadForStaleChunk() recovers with one hard reload; anything
 * else renders a real page with a way onward instead of an empty <div id="root">.
 */

function RouteErrorFallback() {
  const { t } = useTranslation();

  return (
    <main id="main" className="flex min-h-screen items-center justify-center bg-background px-4 py-32">
      <div className="space-y-8 text-center">
        <h1 className="text-4xl font-semibold text-foreground">{t('error.oops', 'Ops!')}</h1>
        <p className="mx-auto max-w-md text-muted-foreground">
          {t('error.somethingWentWrong', 'Noe gikk galt. Prøv igjen, eller gå til forsiden.')}
        </p>
        <nav className="flex flex-wrap items-center justify-center gap-3">
          <a
            href={typeof window === 'undefined' ? '/' : window.location.pathname}
            className="inline-flex min-h-12 items-center rounded-xl border border-border bg-card px-5 py-3 text-sm font-semibold uppercase tracking-[0.1em] text-foreground transition-colors hover:border-primary/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            {t('common.tryAgain', 'Prøv igjen')}
          </a>
          <a
            href="/"
            className="inline-flex min-h-12 items-center rounded-xl border border-border bg-card px-5 py-3 text-sm font-semibold uppercase tracking-[0.1em] text-foreground transition-colors hover:border-primary/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            {t('common.goHome', 'Til forsiden')}
          </a>
        </nav>
      </div>
    </main>
  );
}

type Props = { children: ReactNode };
type State = { failed: boolean; recovering: boolean };

export default class RouteErrorBoundary extends Component<Props, State> {
  state: State = { failed: false, recovering: false };

  static getDerivedStateFromError(error: unknown): State {
    if (isChunkLoadError(error)) {
      let already = true;
      try {
        already = window.sessionStorage.getItem(CHUNK_RELOAD_KEY) != null;
      } catch {
        already = true;
      }
      if (!already) {
        // Render the loader, not «Ops!», while we reload for a stale chunk.
        return { failed: false, recovering: true };
      }
    }
    return { failed: true, recovering: false };
  }

  componentDidCatch(error: Error) {
    if (this.state.recovering) {
      tryReloadForStaleChunk(error);
    }
  }

  render() {
    if (this.state.recovering) return <PageLoader />;
    if (this.state.failed) return <RouteErrorFallback />;
    return this.props.children;
  }
}

/** @deprecated Use CHUNK_RELOAD_KEY from @/lib/chunk-reload */
export const RELOAD_KEY = CHUNK_RELOAD_KEY;