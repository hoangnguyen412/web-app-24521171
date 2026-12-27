import { once } from 'node:events';
import type { Server } from 'node:http';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createApp } from '../../apps/api/src/app';
import { HttpError } from '../../apps/api/src/lib/errors';
import type { FeedDependencies } from '../../apps/api/src/routes/feed';
import type { Ticket } from '../../apps/api/src/lib/ports';
import { maxImageBytes, signedUploadSchema, uploadTtl, type Post } from '../../shared/contracts';

const mediaUrl = 'https://res.cloudinary.com/sample/image/upload/image.jpg';
const metadata = { mime: 'image/jpeg', bytes: 110 };
let server: Server;
let endpoint: string;
let tickets: Map<string, Ticket>;
let published: Map<string, Post>;
let mediaVerify: ReturnType<typeof vi.fn<FeedDependencies['media']['verify']>>;
let notify: ReturnType<typeof vi.fn<FeedDependencies['notify']>>;

beforeEach(async () => {
  tickets = new Map();
  published = new Map();
  mediaVerify = vi.fn(async () => mediaUrl);
  notify = vi.fn(async () => {});
  const app = createApp({
    verify: async (token) => {
      if (token !== 'fixture-alice' && token !== 'fixture-bob') throw new Error('Rejected');
      return { uid: token, name: 'Sample member' };
    },
    media: {
      sign: ({ uploadId }, timestamp) => ({
        uploadId, timestamp, cloudName: 'sample', apiKey: 'sample', folder: 'evidence-feed',
        publicId: 'evidence-feed/' + uploadId, signature: 'a'.repeat(40), ttl: uploadTtl,
        allowedFormats: 'jpg',
      }),
      verify: mediaVerify,
    },
    store: {
      list: async () => Array.from(published.values()),
      async saveTicket(ticket) { tickets.set(ticket.uploadId, ticket); },
      findTicket: async (id) => tickets.get(id) ?? null,
      findPost: async (id) => published.get(id) ?? null,
      async createPost({ uploadId, ...data }) {
        const existing = published.get(uploadId);
        if (existing) return { post: existing, created: false };
        const post = { ...data, _id: 'row-1', createdAt: new Date().toISOString() };
        published.set(uploadId, post);
        return { post, created: true };
      },
    },
    notify,
  });
  server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const address = server.address();
  if (!address || typeof address === 'string') throw new Error('Expected loopback address');
  endpoint = 'http://127.0.0.1:' + address.port + '/api/v2';
});

afterEach(async () => {
  await new Promise<void>((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
});

function write(route: string, value: unknown, token?: string) {
  const headers = new Headers({ 'Content-Type': 'application/json' });
  if (token) headers.set('Authorization', 'Bearer ' + token);
  return fetch(endpoint + route, {
    method: 'POST', headers, body: typeof value === 'string' ? value : JSON.stringify(value),
  });
}

async function sign() {
  const response = await write('/media/sign', metadata, 'fixture-alice');
  expect(response.status).toBe(201);
  return signedUploadSchema.parse(await response.json());
}

describe('signed media API on loopback', () => {
  it('requires an authenticated bearer even before parsing malformed input', async () => {
    for (const route of ['/media/sign', '/posts']) {
      expect((await write(route, '{')).status).toBe(401);
      expect((await write(route, {}, 'wrong-token')).status).toBe(401);
    }
    expect((await fetch(endpoint + '/posts')).status).toBe(200);
  });

  it('rejects unsupported MIME, invalid file sizes, and unknown fields', async () => {
    for (const input of [
      { mime: 'image/svg+xml', bytes: 110 }, { ...metadata, bytes: maxImageBytes + 1 },
      { ...metadata, bytes: 0 }, { ...metadata, authorUid: 'fake' },
    ]) {
      expect((await write('/media/sign', input, 'fixture-alice')).status).toBe(400);
    }
    expect(tickets.size).toBe(0);
  });

  it('binds the ticket to its owner and a one-hour expiration', async () => {
    const ticket = await sign();
    expect(ticket.ttl).toBe(3600);
    const record = tickets.get(ticket.uploadId);
    expect(record?.expiresAt.getTime()).toBe((ticket.timestamp + 3600) * 1000);
    expect(record?.authorUid).toBe('fixture-alice');
    const input = { uploadId: ticket.uploadId, caption: 'Sample' };
    expect((await write('/posts', input, 'fixture-bob')).status).toBe(403);
    if (!record) throw new Error('Missing stored ticket');
    record.expiresAt = new Date(0);
    expect((await write('/posts', input, 'fixture-alice')).status).toBe(422);
    expect(mediaVerify).not.toHaveBeenCalled();
  });

  it('requires authoritative provider metadata before storing a post', async () => {
    const ticket = await sign();
    const input = { uploadId: ticket.uploadId, caption: 'Sample' };
    expect((await write('/posts', { ...input, mediaUrl }, 'fixture-alice')).status).toBe(400);
    mediaVerify.mockRejectedValueOnce(new HttpError(422, 'Mismatched metadata'));
    expect((await write('/posts', input, 'fixture-alice')).status).toBe(422);
    expect(published.size).toBe(0);
    expect(notify).not.toHaveBeenCalled();
  });

  it('publishes only metadata, retries without duplicates, and emits one delta', async () => {
    const ticket = await sign();
    const input = { uploadId: ticket.uploadId, caption: '  Sample  ' };
    const first = await write('/posts', input, 'fixture-alice');
    expect(first.status).toBe(201);
    const post: unknown = await first.json();
    expect(post).toMatchObject({ mediaUrl, caption: 'Sample', authorUid: 'fixture-alice' });
    expect(post).not.toHaveProperty('uploadId');
    const retry = await write('/posts', input, 'fixture-alice');
    expect(retry.status).toBe(200);
    expect(await retry.json()).toEqual(post);
    expect(notify).toHaveBeenCalledExactlyOnceWith(post);
    expect(await (await fetch(endpoint + '/posts')).json()).toEqual([post]);
  });
});

it('serves both signing aliases with the same authentication and validation', async () => {
  for (const path of ['/api/v2/sign-cloudinary', '/sign-cloudinary']) {
    const url = new URL(path, endpoint);
    const send = (body: unknown, token?: string) => fetch(url, {
      method: 'POST', body: JSON.stringify(body),
      headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) },
    });
    expect((await send(metadata)).status).toBe(401);
    expect((await send(metadata, 'invalid')).status).toBe(401);
    expect((await send({ ...metadata, folder: 'user-controlled' }, 'fixture-alice')).status).toBe(400);
    const response = await send(metadata, 'fixture-alice');
    expect(response.status).toBe(201);
    expect(response.headers.get('cache-control')).toBe('no-store');
    const signed = signedUploadSchema.parse(await response.json());
    expect(signed.folder).toBe('evidence-feed');
    expect(tickets.get(signed.uploadId)?.expiresAt.getTime()).toBe((signed.timestamp + 3600) * 1000);
  }
});

it('provides a cache-free health response without exposing configuration', async () => {
  const response = await fetch(endpoint + '/health');
  expect(response.status).toBe(200);
  expect(response.headers.get('cache-control')).toBe('no-store');
  expect(await response.json()).toEqual({ status: 'ok' });
});
