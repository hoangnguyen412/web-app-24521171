import { randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { v2 as cloudinary } from 'cloudinary';
import { expect, it } from 'vitest';
import { cloudinaryMedia } from '../../apps/api/src/lib/cloudinary';

it.skipIf(process.env.HW4_RUN_CLOUDINARY_LIVE !== '1')('Cloudinary rejects a stale signed upload and accepts a fresh one', async () => {
  const { CLOUDINARY_CLOUD_NAME: cloudName, CLOUDINARY_API_KEY: apiKey, CLOUDINARY_API_SECRET: apiSecret } = process.env;
  if (!cloudName || !apiKey || !apiSecret) throw new Error('Set test account Cloudinary credentials before opting in.');
  const bytes = await readFile('apps/web/src/assets/bridge.webp');
  const now = Math.floor(Date.now() / 1000);
  const media = cloudinaryMedia({ cloudName, apiKey, apiSecret });
  const ticket = { uploadId: randomUUID(), authorUid: 'hw4-test',
    mime: 'image/webp' as const, bytes: bytes.length, expiresAt: new Date((now + 3600) * 1000) };
  const endpoint = 'https://api.cloudinary.com/v1_1/' + cloudName + '/image/upload';
  const send = (timestamp: number, target: typeof ticket) => {
    const signed = media.sign(target, timestamp);
    const body = new FormData();
    body.set('file', new Blob([new Uint8Array(bytes)], { type: target.mime }), 'fixture.webp');
    body.set('folder', signed.folder);
    body.set('public_id', signed.uploadId);
    body.set('allowed_formats', signed.allowedFormats);
    body.set('overwrite', 'false');
    body.set('timestamp', String(signed.timestamp));
    body.set('api_key', signed.apiKey);
    body.set('signature', signed.signature);
    return fetch(endpoint, { method: 'POST', body, signal: AbortSignal.timeout(15_000) });
  };
  const staleTicket = { ...ticket, uploadId: randomUUID() };
  const created: string[] = [];
  try {
    const stale = await send(now - 3700, staleTicket);
    if (stale.ok) created.push('evidence-feed/' + staleTicket.uploadId);
    expect(stale.status).toBe(401);
    const rejected: { error?: { message?: string } } = await stale.json();
    expect(/stale|timestamp|expired/i.test(rejected.error?.message ?? '')).toBe(true);
    const fresh = await send(now, ticket);
    if (fresh.ok) created.push('evidence-feed/' + ticket.uploadId);
    expect(fresh.ok).toBe(true);
    expect(await media.verify(ticket)).toMatch(/^https:\/\/res\.cloudinary\.com\//);
  } finally {
    await Promise.all(created.map((id) => cloudinary.uploader.destroy(id, { resource_type: 'image' })));
  }
}, 40_000);
