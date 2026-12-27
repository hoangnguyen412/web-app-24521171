import { afterEach, expect, it, vi } from 'vitest';
import { apiFeed } from '../../apps/web/src/lib/api';

afterEach(() => { vi.unstubAllGlobals(); });

it('uses native FormData for storage and sends only metadata to Express', async () => {
  const uploadId = '95d91c9c-75aa-44de-8d30-08454db1218b';
  const upload = {
    uploadId, cloudName: 'test-cloud', apiKey: 'test-key', folder: 'evidence-feed',
    timestamp: Math.floor(Date.now() / 1000), ttl: 3600, signature: 'a'.repeat(40),
    publicId: 'evidence-feed/' + uploadId, allowedFormats: 'webp',
  };
  const post = {
    _id: 'post-1', authorUid: 'demo-author', username: 'Demo author', caption: 'Sample photo',
    createdAt: '2026-05-18T12:00:00.000Z', mediaUrl: 'https://res.cloudinary.com/test-cloud/image/upload/sample.webp',
  };
  const fetchJson = vi.fn()
    .mockResolvedValueOnce(Response.json(upload, { status: 201 }))
    .mockResolvedValueOnce(Response.json(post, { status: 201 }));
  const open = vi.fn();
  const sentForms: FormData[] = [];
  class RequestDouble {
    open = open;
    status = 200;
    upload: { onprogress?: (event: Pick<ProgressEvent, 'lengthComputable' | 'loaded' | 'total'>) => void } = {};
    onload?: () => void;
    send(body: FormData) {
      sentForms.push(body);
      this.upload.onprogress?.({ lengthComputable: true, loaded: 5, total: 10 });
      this.onload?.();
    }
  }
  vi.stubGlobal('fetch', fetchJson);
  vi.stubGlobal('XMLHttpRequest', RequestDouble);
  const file = new File(['image-placeholder'], 'sample.webp', { type: 'image/webp' });
  const progress = vi.fn();
  const published = await apiFeed.publish(
    { name: 'Demo author', token: async () => 'test-token' },
    { file, caption: 'Sample photo' },
    progress,
  );
  expect(published).toEqual(post);
  expect(open).toHaveBeenCalledExactlyOnceWith('POST', 'https://api.cloudinary.com/v1_1/test-cloud/image/upload');
  expect(sentForms[0]).toBeInstanceOf(FormData);
  expect(sentForms[0]?.get('file')).toBe(file);
  expect(sentForms[0]?.get('public_id')).toBe(upload.uploadId);
  expect(sentForms[0]?.get('folder')).toBe(upload.folder);
  expect(sentForms[0]?.get('timestamp')).toBe(String(upload.timestamp));
  expect(sentForms[0]?.get('overwrite')).toBe('false');
  expect(sentForms[0]?.get('allowed_formats')).toBe('webp');
  expect(progress.mock.calls).toEqual([[50], [100]]);
  const headers = { 'Content-Type': 'application/json', Authorization: 'Bearer test-token' };
  expect(fetchJson.mock.calls).toEqual([
    ['/api/v2/media/sign', { method: 'POST', headers, body: JSON.stringify({ mime: file.type, bytes: file.size }) }],
    ['/api/v2/posts', { method: 'POST', headers, body: JSON.stringify({ uploadId, caption: 'Sample photo' }) }],
  ]);
});

it('never starts XHR or posts metadata after an expired signature', async () => {
  const uploadId = '95d91c9c-75aa-44de-8d30-08454db1218b';
  const sign = vi.fn().mockResolvedValue(Response.json({
    uploadId, cloudName: 'test-cloud', apiKey: 'test-key', folder: 'evidence-feed',
    timestamp: Math.floor(Date.now() / 1000) - 3600, ttl: 3600, signature: 'a'.repeat(40),
    publicId: 'evidence-feed/' + uploadId, allowedFormats: 'webp',
  }));
  const xhr = vi.fn();
  vi.stubGlobal('fetch', sign);
  vi.stubGlobal('XMLHttpRequest', xhr);
  await expect(apiFeed.publish({ name: 'Demo', token: async () => 'test-token' },
    { file: new File(['image'], 'sample.webp', { type: 'image/webp' }), caption: 'Fixture' }, vi.fn()))
    .rejects.toThrow('signature expired');
  expect(xhr).not.toHaveBeenCalled();
  expect(sign).toHaveBeenCalledOnce();
});


it.each([
  ['http', 'Cloudinary rejected'],
  ['network', 'connection failed'],
  ['timeout', 'timed out'],
  ['abort', 'interrupted'],
] as const)('rejects %s upload failures without sending post metadata', async (kind, message) => {
  const uploadId = '95d91c9c-75aa-44de-8d30-08454db1218b';
  const fetchJson = vi.fn().mockResolvedValue(Response.json({
    uploadId, cloudName: 'test-cloud', apiKey: 'test-key', folder: 'evidence-feed',
    timestamp: Math.floor(Date.now() / 1000), ttl: 3600, signature: 'a'.repeat(40),
    publicId: 'evidence-feed/' + uploadId, allowedFormats: 'webp',
  }));
  class FailingRequest {
    open = vi.fn();
    status = 503;
    upload: { onprogress?: (event: Pick<ProgressEvent, 'lengthComputable' | 'loaded' | 'total'>) => void } = {};
    onload?: () => void;
    onerror?: () => void;
    ontimeout?: () => void;
    onabort?: () => void;
    send() {
      this.upload.onprogress?.({ lengthComputable: true, loaded: 3, total: 10 });
      if (kind === 'http') this.onload?.();
      if (kind === 'network') this.onerror?.();
      if (kind === 'timeout') this.ontimeout?.();
      if (kind === 'abort') this.onabort?.();
    }
  }
  vi.stubGlobal('fetch', fetchJson);
  vi.stubGlobal('XMLHttpRequest', FailingRequest);
  const progress = vi.fn();
  await expect(apiFeed.publish({ name: 'Demo', token: async () => 'test-token' },
    { file: new File(['image'], 'sample.webp', { type: 'image/webp' }), caption: 'Fixture' }, progress))
    .rejects.toThrow(message);
  expect(progress.mock.calls).toEqual([[30]]);
  expect(fetchJson).toHaveBeenCalledOnce();
}, 1000);
