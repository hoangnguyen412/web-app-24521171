import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { MongoMemoryReplSet } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import { app } from '../app.js';
import { AppealSignature, EvidenceReel } from '../models.js';

let mongo, server, origin;
const reel = { _id: 'demo-test', title: 'Synthetic clip', player: 'Himass', stage: 'Finals', videoSrc: '/media/demo-60fps.mp4', sourceFps: 60, telemetry: { fps: 60, verticalRecoilDeg: 14.2, syncOffsetMs: 0 }, provenance: { kind: 'demo', video: 'Synthetic', telemetry: 'Synthetic' } };
before(async () => {
  mongo = await MongoMemoryReplSet.create({ replSet: { count: 1 }, instanceOpts: [{ storageEngine: 'wiredTiger' }] });
  await mongoose.connect(mongo.getUri());
  await AppealSignature.init();
  await EvidenceReel.create(reel);
  process.env.DEMO_AUTH_TOKEN = 'local-test-secret';
  process.env.DEMO_USER_UID = 'trusted-test-user';
  server = app.listen(0, '127.0.0.1');
  await new Promise(resolve => server.once('listening', resolve));
  origin = `http://127.0.0.1:${server.address().port}`;
});
after(async () => { await new Promise(resolve => server?.close(resolve)); await mongoose.disconnect(); await mongo?.stop(); });
const call = (path, method = 'GET', token = 'local-test-secret') => fetch(origin + path, { method, headers: { Authorization: `Bearer ${token}` } });

test('real GET returns persisted reel and telemetry', async () => {
  const response = await call('/api/v2/reels');
  assert.equal(response.status, 200);
  assert.equal((await response.json())[0].endorsements, 0);
  const telemetry = await call('/api/v2/reels/demo-test/telemetry');
  assert.equal((await telemetry.json()).telemetry.fps, 60);
});
test('server rejects client-chosen UID and invalid credentials', async () => {
  assert.equal((await call('/api/v2/reels/demo-test/signatures', 'POST', 'wrong')).status, 401);
  const response = await fetch(origin + '/api/v2/reels/demo-test/signatures', { method: 'POST', headers: { Authorization: 'Bearer local-test-secret', 'Content-Type': 'application/json' }, body: JSON.stringify({ uid: 'attacker' }) });
  assert.equal(response.status, 201);
  assert.equal(await AppealSignature.countDocuments({ reelId: 'demo-test' }), 1);
  assert.equal((await EvidenceReel.findById('demo-test')).endorsements, 1);
  assert.equal((await call('/api/v2/reels/demo-test/endorse', 'PATCH')).status, 409);
  assert.equal((await EvidenceReel.findById('demo-test')).endorsements, 1);
});
test('concurrent requests across both endpoints increment exactly once per trusted identity', async () => {
  process.env.DEMO_USER_UID = 'second-user';
  const results = await Promise.all(Array.from({ length: 8 }, (_, i) => call(i % 2 ? '/api/v2/reels/demo-test/endorse' : '/api/v2/reels/demo-test/signatures', i % 2 ? 'PATCH' : 'POST')));
  assert.equal(results.filter(r => r.status === 201).length, 1);
  assert.equal(results.filter(r => r.status === 409).length, 7);
  assert.equal((await EvidenceReel.findById('demo-test')).endorsements, 2);
  assert.equal(await AppealSignature.countDocuments({ reelId: 'demo-test' }), 2);
});
test('missing reel rolls back signature; database error does not report success', async () => {
  process.env.DEMO_USER_UID = 'third-user';
  assert.equal((await call('/api/v2/reels/missing/signatures', 'POST')).status, 404);
  assert.equal(await AppealSignature.countDocuments({ reelId: 'missing' }), 0);
  await mongoose.disconnect();
  const result = await call('/api/v2/reels');
  assert.equal(result.status, 503);
  await mongoose.connect(mongo.getUri());
  assert.equal((await call('/api/v2/reels')).status, 200);
  assert.equal((await EvidenceReel.findById('demo-test')).endorsements, 2);
});
