// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, expect, it, vi } from 'vitest';
import { apiFeed } from '../../apps/web/src/lib/api';
import { useSocialFeed } from '../../apps/web/src/hooks/useSocialFeed';

let root: Root | undefined;
afterEach(async () => {
  if (root) await act(async () => root?.unmount());
  root = undefined;
  document.body.replaceChildren();
  vi.unstubAllGlobals();
});

it.each(['http', 'network', 'timeout', 'abort'] as const)(
  'rolls back the optimistic post and releases resources after %s failure', async (kind) => {
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
    const revoke = vi.fn();
    vi.stubGlobal('URL', class extends URL {
      static createObjectURL = vi.fn(() => 'blob:upload-fixture');
      static revokeObjectURL = revoke;
    });
    const uploadId = '95d91c9c-75aa-44de-8d30-08454db1218b';
    const fetchJson = vi.fn(async (url: string) => Response.json(url === '/api/v2/posts' ? [] : {
      uploadId, cloudName: 'test-cloud', apiKey: 'test-key', folder: 'evidence-feed',
      timestamp: Math.floor(Date.now() / 1000), ttl: 3600, signature: 'a'.repeat(40),
      publicId: 'evidence-feed/' + uploadId, allowedFormats: 'webp',
    }));
    const instances: ControlledRequest[] = [];
    class ControlledRequest {
      constructor() { instances.push(this); }
      open = vi.fn();
      send = vi.fn();
      status = 503;
      upload = {};
      onload?: () => void;
      onerror?: () => void;
      ontimeout?: () => void;
      onabort?: () => void;
    }
    vi.stubGlobal('fetch', fetchJson);
    vi.stubGlobal('XMLHttpRequest', ControlledRequest);
    let state!: ReturnType<typeof useSocialFeed>;
    function Harness() { state = useSocialFeed(apiFeed); return null; }
    const mount = document.createElement('div');
    document.body.append(mount);
    root = createRoot(mount);
    await act(async () => root?.render(createElement(Harness)));
    expect(state.loading).toBe(false);
    let flight!: Promise<void>;
    await act(async () => {
      flight = state.publish({ name: 'Fixture', token: async () => 'test-token' },
        new File(['image'], 'sample.webp', { type: 'image/webp' }), 'Pending fixture');
    });
    expect(state.pending?.caption).toBe('Pending fixture');
    expect(state.progress).toBe(0);
    expect(instances.at(-1)?.send).toHaveBeenCalledOnce();
    await act(async () => {
      if (kind === 'http') instances.at(-1)?.onload?.();
      if (kind === 'network') instances.at(-1)?.onerror?.();
      if (kind === 'timeout') instances.at(-1)?.ontimeout?.();
      if (kind === 'abort') instances.at(-1)?.onabort?.();
      await expect(flight).rejects.toThrow();
    });
    expect(state.pending).toBeNull();
    expect(state.progress).toBeNull();
    expect(state.posts).toEqual([]);
    expect(revoke).toHaveBeenCalledExactlyOnceWith('blob:upload-fixture');
    expect(fetchJson.mock.calls.map(([url]) => url)).toEqual(['/api/v2/posts', '/api/v2/media/sign']);
    // A second attempt proves the in-flight guard was released after rollback.
    await act(async () => {
      flight = state.publish({ name: 'Fixture', token: async () => 'test-token' },
        new File(['image'], 'sample.webp', { type: 'image/webp' }), 'Retry fixture');
    });
    expect(state.pending?.caption).toBe('Retry fixture');
    await act(async () => { instances.at(-1)?.onerror?.(); await expect(flight).rejects.toThrow('connection failed'); });
    expect(state.pending).toBeNull();
    expect(revoke).toHaveBeenCalledTimes(2);
  },
);
