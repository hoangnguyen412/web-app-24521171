import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdtemp } from 'node:fs/promises';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import mongoose from 'mongoose';
import { expect, it } from 'vitest';
import { openStore } from '../../apps/api/src/models/store';

const binary = process.env.HW4_TEST_MONGOD;
it.skipIf(!binary)('persists metadata and indexes in a disposable MongoDB database', async () => {
  if (!binary) throw new Error('Missing mongod path.');
  const socket = createServer().listen(0, '127.0.0.1');
  await once(socket, 'listening');
  const address = socket.address();
  if (!address || typeof address === 'string') throw new Error('Missing loopback address.');
  await new Promise<void>((resolve) => socket.close(() => resolve()));
  const folder = await mkdtemp(join(tmpdir(), 'hw4-mongo-'));
  const child = spawn(binary, ['--bind_ip', '127.0.0.1', '--port', String(address.port), '--dbpath', folder],
    { windowsHide: true, stdio: ['ignore', 'pipe', 'ignore'] });
  const closed = once(child, 'close');
  try {
    const uri = 'mongodb://127.0.0.1:' + address.port + '/hw4_test';
    const store = await openStore(uri);
    const expiresAt = new Date(Date.now() + 3600_000);
    const uploadId = 'test-upload';
    await store.saveTicket({ uploadId, authorUid: 'fixture', mime: 'image/webp', bytes: 100, expiresAt });
    expect(await store.findTicket(uploadId)).toMatchObject({ expiresAt, authorUid: 'fixture' });
    const input = { uploadId, authorUid: 'fixture', username: 'Fixture', caption: 'Example',
      mediaUrl: 'https://res.cloudinary.com/fixture/image/upload/evidence-feed/test.webp' };
    const claims = await Promise.all([store.createPost(input), store.createPost(input)]);
    expect(claims.filter(({ created }) => created)).toHaveLength(1);
    expect(claims[0]?.post._id).toBe(claims[1]?.post._id);
    const db = mongoose.connection.db;
    expect(await db?.collection('posts').indexes()).toEqual(expect.arrayContaining([
      expect.objectContaining({ key: { createdAt: -1 } }),
      expect.objectContaining({ key: { createdAt: -1, _id: -1 } }),
    ]));
    expect(await db?.collection('posts').findOne({ uploadId })).toMatchObject(input);
    await mongoose.disconnect();
    expect(await (await openStore(uri)).list()).toEqual([claims[0]?.post]);
  } finally {
    try { await mongoose.connection.db?.dropDatabase(); }
    finally {
      await mongoose.disconnect();
      child.kill();
      await closed;
    }
  }
}, 20_000);
