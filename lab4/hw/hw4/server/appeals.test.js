// @vitest-environment node
import { randomUUID } from 'node:crypto'
import { afterAll, beforeAll, beforeEach, expect, it } from 'vitest'
import mongoose from 'mongoose'
import { MongoMemoryServer } from 'mongodb-memory-server'
import supertest from 'supertest'
import { app } from './app.js'
import { Appeal, Dossier } from './appeals/models.js'
import { connectDatabase } from './connect.js'
import { createDossiers } from '../shared/appeals/dossiers.js'

let mongo
let sessionId
const api = supertest(app)
const values = { appellantName: 'Demo User', email: 'demo@example.com', grounds: 'PROPORTIONALITY', statement: 'Đây là nội dung kháng nghị mô phỏng có đầy đủ thông tin để kiểm tra luồng gửi đơn qua API và MongoDB.', evidenceUrl: '', consent: true }
const submit = (extra = {}) => api.post('/api/appeals').send({ id: randomUUID(), sessionId, playerId: 'himass', ...values, ...extra })
beforeAll(async () => {
  mongo = await MongoMemoryServer.create({ binary: { downloadDir: '.verification/mongodb-binaries' } })
  await mongoose.connect(mongo.getUri())
  await Promise.all([Appeal.init(), Dossier.init()])
}, 180000)
beforeEach(async () => {
  sessionId = randomUUID()
  await Promise.all([Appeal.deleteMany({}), Dossier.deleteMany({})])
  await Dossier.insertMany(createDossiers())
})
afterAll(async () => { await mongoose.disconnect(); await mongo?.stop() })

it('exposes dossier routes and an uncached server clock', async () => {
  const list = await api.get('/api/dossiers').expect(200)
  expect(list.body).toHaveLength(2)
  const dossier = await api.get('/api/dossiers/himass').expect(200)
  expect(dossier.body.playerName).toBe('Himass')
  await api.get('/api/dossiers/missing').expect(404)
  const time = await api.get('/api/time').expect(200)
  expect(time.headers['cache-control']).toBe('no-store')
  expect(Math.abs(time.body.serverNowMs - Date.now())).toBeLessThan(5000)
})

it('persists one appeal per session/player, supports exact retry and isolates sessions', async () => {
  const id = randomUUID()
  const first = await submit({ id }).expect(201)
  expect(first.body.status).toBe('RECEIVED')
  await submit({ id }).expect(200)
  await submit({ id, appellantName: 'Other Name' }).expect(409)
  await submit().expect(409)
  await submit({ playerId: 'tanvuu' }).expect(201)
  const history = await api.get(`/api/dossiers/himass/appeals?sessionId=${sessionId}`).expect(200)
  expect(history.body).toHaveLength(1)
  expect(await Appeal.countDocuments({ sessionId })).toBe(2)
  const other = await api.get(`/api/dossiers/himass/appeals?sessionId=${randomUUID()}`).expect(200)
  expect(other.body).toEqual([])
})

it('enforces the server deadline and validates payload, fields and input types', async () => {
  await Dossier.updateOne({ _id: 'himass' }, { $set: { deadlineEpochMs: Date.now() - 1 } })
  await submit().expect(410)
  await submit({ playerId: 'missing' }).expect(404)
  const invalid = await submit({ statement: 'short' }).expect(400)
  expect(invalid.body.errors.statement).toBeTruthy()
  await submit({ evidenceUrl: 'http://example.com' }).expect(400)
  await submit({ id: [randomUUID()] }).expect(400)
  await api.get('/api/dossiers/himass/appeals?sessionId=bad').expect(400)
  await api.post('/api/appeals').set('Content-Type', 'application/json').send('{').expect(400)
  await api.post('/api/appeals').send({ text: 'x'.repeat(17000) }).expect(413)
})

it('prevents concurrent duplicates and fails fast without a MongoDB URI', async () => {
  const responses = await Promise.all([submit(), submit()])
  expect(responses.map(response => response.status).sort()).toEqual([201, 409])
  const previous = process.env.MONGODB_URI
  delete process.env.MONGODB_URI
  try { await expect(connectDatabase()).rejects.toThrow('MONGODB_URI missing') }
  finally { if (previous !== undefined) process.env.MONGODB_URI = previous }
})
