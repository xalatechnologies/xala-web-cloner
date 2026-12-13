import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  CHUNK_RELOAD_KEY,
  clearChunkReloadFlag,
  isChunkLoadError,
  tryReloadForStaleChunk,
} from '../chunk-reload';

const reload = vi.fn();

beforeEach(() => {
  clearChunkReloadFlag();
  reload.mockClear();
  Object.defineProperty(window, 'location', {
    configurable: true,
    value: { ...window.location, reload },
  });
});

afterEach(() => {
  clearChunkReloadFlag();
});

describe('isChunkLoadError', () => {
  it('matches a failed dynamic import (404 on the chunk)', () => {
    expect(
      isChunkLoadError(
        new TypeError(
          'Failed to fetch dynamically imported module: https://xala.no/assets/CaserPage-BJrlDSWZ.js'
        )
      )
    ).toBe(true);
  });

  it('matches HTML served as JavaScript when SPA fallback masks a missing asset', () => {
    expect(
      isChunkLoadError(new SyntaxError("Unexpected token '<'"))
    ).toBe(true);
  });

  it('matches ChunkLoadError by name', () => {
    const err = new Error('Loading chunk 42 failed');
    err.name = 'ChunkLoadError';
    expect(isChunkLoadError(err)).toBe(true);
  });

  it('does not match ordinary render failures', () => {
    expect(isChunkLoadError(new TypeError("Cannot read properties of undefined (reading 'map')"))).toBe(
      false
    );
  });
});

describe('tryReloadForStaleChunk', () => {
  it('reloads once for a chunk load failure', () => {
    expect(
      tryReloadForStaleChunk(
        new TypeError('Failed to fetch dynamically imported module: https://xala.no/assets/x.js')
      )
    ).toBe(true);
    expect(reload).toHaveBeenCalledTimes(1);
    expect(window.sessionStorage.getItem(CHUNK_RELOAD_KEY)).toBe('1');
  });

  it('does not reload again in the same tab', () => {
    tryReloadForStaleChunk(new TypeError('Failed to fetch dynamically imported module: /a.js'));
    reload.mockClear();
    expect(tryReloadForStaleChunk(new TypeError('Failed to fetch dynamically imported module: /a.js'))).toBe(
      false
    );
    expect(reload).not.toHaveBeenCalled();
  });

  it('rethrows real errors by not reloading', () => {
    expect(tryReloadForStaleChunk(new Error('Cannot read properties of undefined'))).toBe(false);
    expect(reload).not.toHaveBeenCalled();
  });
});