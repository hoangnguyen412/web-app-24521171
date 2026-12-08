import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MongoMemoryReplSet } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
import { app } from '../app.js';
import { EvidenceReel } from '../models.js';

test('browser reads MongoDB, plays video, signs, and retains counter after refresh', async () => {
  const mongo = await MongoMemoryReplSet.create({ replSet: { count: 1 } });
  let api, vite, browser;
  try {
    await mongoose.connect(mongo.getUri());
    await EvidenceReel.create({ _id: 'demo-fullstack', player: 'Himass', stage: 'Finals', title: 'Persistent demo', videoSrc: '/media/demo-60fps.mp4', sourceFps: 60, telemetry: { fps: 60, verticalRecoilDeg: 14.2, syncOffsetMs: 0 }, provenance: { kind: 'demo', video: 'Generated test signal', telemetry: 'Synthetic fixture' }, endorsements: 0 });
    process.env.DEMO_AUTH_TOKEN = 'fullstack-test-token';
    process.env.DEMO_USER_UID = 'browser-test-user';
    process.env.VITE_DATA_MODE = 'api';
    process.env.VITE_DEMO_AUTH_TOKEN = 'fullstack-test-token';
    api = app.listen(3001, '127.0.0.1');
    await new Promise(resolve => api.once('listening', resolve));
    vite = await createServer({ root: new URL('../../', import.meta.url).pathname.replace(/^\/(\w:)/, '$1'), configFile: new URL('../../vite.config.js', import.meta.url).pathname.replace(/^\/(\w:)/, '$1'), server: { host: '127.0.0.1', port: 0 } });
    await vite.listen();
    browser = await chromium.launch();
    const page = await browser.newPage();
    await page.goto(`http://127.0.0.1:${vite.httpServer.address().port}`);
    await page.getByRole('heading', { name: 'Persistent demo' }).waitFor();
    assert.equal(await page.getByText('NOMINAL', { exact: true }).isVisible(), true);
    assert.equal(await page.getByText('DEMO · NOT EVIDENCE').isVisible(), true);
    await page.waitForFunction(() => !document.querySelector('video').paused);
    await page.getByRole('button', { name: 'TanVuu', exact: true }).click();
    await page.getByRole('heading', { name: 'No clips here yet.' }).waitFor();
    await page.getByRole('button', { name: 'Reset filters' }).click();
    await page.getByRole('heading', { name: 'Persistent demo' }).waitFor();
    assert.match(await page.getByRole('main').innerText(), /0 signatures/);
    await page.getByRole('button', { name: 'Sign this reel' }).click();
    await page.waitForTimeout(500);
    assert.match(await page.getByRole('main').innerText(), /Signature saved in MongoDB\./);
    await page.reload();
    await page.getByRole('heading', { name: 'Persistent demo' }).waitFor();
    assert.match(await page.getByRole('main').innerText(), /1 signatures/);
    await page.getByRole('button', { name: 'Sign this reel' }).click();
    await page.getByText('Already signed from this demo identity.').waitFor();
    assert.equal((await EvidenceReel.findById('demo-fullstack')).endorsements, 1);
  } finally {
    await browser?.close();
    await vite?.close();
    if (api) await new Promise(resolve => api.close(resolve));
    await mongoose.disconnect();
    await mongo.stop();
  }
});
