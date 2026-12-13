import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  CHUNK_RELOAD_KEY,
  CHUNK_RELOAD_WINDOW_MS,
  CHUNK_STABLE_LOAD_MS,
  clearChunkReloadFlag,
  resetChunkReloadStateForTests,
  handleVitePreloadError,
  initChunkReloadListeners,
  isChunkLoadError,
  isReloadInFlight,
  noteStableAppLoad,
  tryReloadForStaleChunk,
} from '../chunk-reload';

const reload = vi.fn();

const chunkFetchError = () =>
  new TypeError('Failed to fetch dynamically imported module: https://xala.no/assets/CaserPage-BJrlDSWZ.js');

function vitePreloadEvent(payload?: unknown): Event & { payload?: unknown } {
  const event = new Event('vite:preloadError', { cancelable: true }) as Event & { payload?: unknown };
  event.payload = payload;
  return event;
}

beforeEach(() => {
  clearChunkReloadFlag();
  resetChunkReloadStateForTests();
  reload.mockClear();
  vi.useRealTimers();
  Object.defineProperty(window, 'location', {
    configurable: true,
    value: { ...window.location, reload },
  });
});

afterEach(() => {
  clearChunkReloadFlag();
  resetChunkReloadStateForTests();
  vi.useRealTimers();
});

describe('isChunkLoadError', () => {
  it('matches a failed dynamic import (404 on the chunk)', () => {
    expect(isChunkLoadError(chunkFetchError())).toBe(true);
  });

  it('matches ChunkLoadError by name', () => {
    const err = new Error('Loading chunk 42 failed');
    err.name = 'ChunkLoadError';
    expect(isChunkLoadError(err)).toBe(true);
  });

  it('does not treat JSON parse failures as chunk load errors', () => {
    expect(isChunkLoadError(new SyntaxError("Unexpected token 'o' in JSON at position 1"))).toBe(false);
  });

  it('does not match ordinary render failures', () => {
    expect(isChunkLoadError(new TypeError("Cannot read properties of undefined (reading 'map')"))).toBe(
      false
    );
  });
});

describe('tryReloadForStaleChunk', () => {
  it('reloads once for a chunk load failure', () => {
    expect(tryReloadForStaleChunk(chunkFetchError())).toBe(true);
    expect(reload).toHaveBeenCalledTimes(1);
    expect(isReloadInFlight()).toBe(true);
    expect(Number(window.sessionStorage.getItem(CHUNK_RELOAD_KEY))).not.toBeNaN();
  });

  it('does not reload again inside the window', () => {
    tryReloadForStaleChunk(chunkFetchError());
    reload.mockClear();
    expect(tryReloadForStaleChunk(chunkFetchError())).toBe(false);
    expect(reload).not.toHaveBeenCalled();
  });

  it('allows another reload after the window expires', () => {
    const expired = Date.now() - CHUNK_RELOAD_WINDOW_MS - 1;
    window.sessionStorage.setItem(CHUNK_RELOAD_KEY, String(expired));
    expect(tryReloadForStaleChunk(chunkFetchError())).toBe(true);
    expect(reload).toHaveBeenCalledTimes(1);
  });

  it('does not clear the guard until the stable-load window elapses', () => {
    vi.useFakeTimers();
    window.sessionStorage.setItem(CHUNK_RELOAD_KEY, String(Date.now()));
    noteStableAppLoad();
    vi.advanceTimersByTime(CHUNK_STABLE_LOAD_MS - 1);
    expect(window.sessionStorage.getItem(CHUNK_RELOAD_KEY)).not.toBeNull();
    vi.advanceTimersByTime(1);
    expect(window.sessionStorage.getItem(CHUNK_RELOAD_KEY)).toBeNull();
  });

  it('allows another reload after a stable load clears the flag', () => {
    vi.useFakeTimers();
    window.sessionStorage.setItem(CHUNK_RELOAD_KEY, String(Date.now()));
    noteStableAppLoad();
    vi.advanceTimersByTime(CHUNK_STABLE_LOAD_MS);
    reload.mockClear();
    expect(tryReloadForStaleChunk(chunkFetchError())).toBe(true);
    expect(reload).toHaveBeenCalledTimes(1);
  });

  it('does not clear the guard during the stable window when a chunk error occurs', () => {
    vi.useFakeTimers();
    window.sessionStorage.setItem(CHUNK_RELOAD_KEY, String(Date.now()));
    noteStableAppLoad();
    tryReloadForStaleChunk(chunkFetchError());
    reload.mockClear();
    vi.advanceTimersByTime(CHUNK_STABLE_LOAD_MS);
    expect(tryReloadForStaleChunk(chunkFetchError())).toBe(false);
    expect(reload).not.toHaveBeenCalled();
  });

  it('does not reload for non-chunk errors', () => {
    expect(tryReloadForStaleChunk(new Error('Cannot read properties of undefined'))).toBe(false);
    expect(reload).not.toHaveBeenCalled();
  });
});

describe('handleVitePreloadError', () => {
  it('never calls preventDefault', () => {
    const event = vitePreloadEvent(chunkFetchError());
    const prevent = vi.spyOn(event, 'preventDefault');
    handleVitePreloadError(event);
    expect(prevent).not.toHaveBeenCalled();
    expect(reload).toHaveBeenCalledTimes(1);
  });

  it('does not reload when the reload window is active', () => {
    window.sessionStorage.setItem(CHUNK_RELOAD_KEY, String(Date.now()));
    const event = vitePreloadEvent(chunkFetchError());
    const prevent = vi.spyOn(event, 'preventDefault');
    handleVitePreloadError(event);
    expect(prevent).not.toHaveBeenCalled();
    expect(reload).not.toHaveBeenCalled();
  });

  it('never inserts Ops when preload fails inside the reload window', async () => {
    window.sessionStorage.setItem(CHUNK_RELOAD_KEY, String(Date.now()));
    const seen: string[] = [];
    const observer = new MutationObserver(() => {
      if (document.body?.textContent?.includes('Ops!')) seen.push('ops');
    });
    observer.observe(document.body, { childList: true, subtree: true, characterData: true });

    initChunkReloadListeners();
    window.dispatchEvent(vitePreloadEvent(chunkFetchError()));

    await new Promise((resolve) => setTimeout(resolve, 50));
    observer.disconnect();
    expect(seen).toEqual([]);
  });
});