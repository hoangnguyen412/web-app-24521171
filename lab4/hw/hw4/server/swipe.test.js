// @vitest-environment node
import { randomUUID } from 'node:crypto'
import { afterAll, beforeAll, beforeEach, expect, it } from 'vitest'
import mongoose from 'mongoose'
import { MongoMemoryServer } from 'mongodb-memory-server'
import supertest from 'supertest'
import { app } from './app.js'
import { Profile, Swipe } from './swipe/models.js'
import { profiles } from '../shared/swipe/profiles.js'
import { connectDatabase } from './connect.js'

let mongo
const api = supertest(app)
let sessionId
beforeAll(async () => {
  mongo = await MongoMemoryServer.create({ binary: { downloadDir: '.verification/mongodb-binaries' } })
  await mongoose.connect(mongo.getUri())
  await Promise.all([Profile.init(), Swipe.init()])
  await Profile.insertMany(profiles)
}, 180000)
beforeEach(async () => { sessionId = randomUUID(); await Swipe.deleteMany({}) })
afterAll(async () => { await mongoose.disconnect(); await mongo?.stop() })
const swipe = (profileId, type = 'LIKE', id = randomUUID()) => api.post('/api/swipe').send({ id, sessionId, profileId, type })

it('fails fast when URI is missing', async () => {
  const previous = process.env.MONGODB_URI
  delete process.env.MONGODB_URI
  try { await expect(connectDatabase()).rejects.toThrow('MONGODB_URI missing') }
  finally { if (previous !== undefined) process.env.MONGODB_URI = previous }
})

it('reads seeded profiles, persists swipes and restores LIFO history', async () => {
  const response = await api.get('/api/profiles').expect(200)
  expect(response.body.map(profile => profile._id)).toEqual(profiles.map(profile => profile._id))
  const first = await swipe('mai').expect(201)
  const second = await swipe('minh', 'SUPER_LIKE').expect(201)
  expect(await Swipe.countDocuments({ sessionId })).toBe(2)
  await api.delete(`/api/swipe/${first.body._id}?sessionId=${sessionId}`).expect(409)
  await api.delete(`/api/swipe/${second.body._id}?sessionId=${sessionId}`).expect(204)
  const history = await api.get(`/api/swipes?sessionId=${sessionId}`).expect(200)
  expect(history.body.map(action => action.profileId)).toEqual(['mai'])
  await swipe('minh', 'PASS').expect(201)
})

it('isolates sessions and serializes conflicting writes; retry is idempotent', async () => {
  const id = randomUUID()
  await swipe('mai', 'LIKE', id).expect(201)
  await swipe('mai', 'LIKE', id).expect(200)
  await swipe('mai', 'PASS', id).expect(409)
  const responses = await Promise.all([swipe('minh'), swipe('minh')])
  expect(responses.map(response => response.status).sort()).toEqual([201, 409])
  const other = randomUUID()
  const otherHistory = await api.get(`/api/swipes?sessionId=${other}`).expect(200)
  expect(otherHistory.body).toEqual([])
  await api.delete(`/api/swipe/${id}?sessionId=${other}`).expect(409)
  expect(await Swipe.countDocuments({ sessionId })).toBe(2)
})

it('rejects malformed, unsupported and out-of-order input', async () => {
  await api.post('/api/swipe').send({}).expect(400)
  await api.post('/api/swipe').send({ id: [randomUUID()], sessionId, profileId: 'mai', type: 'LIKE' }).expect(400)
  await swipe('mai', 'INVALID').expect(400)
  await swipe('unknown').expect(400)
  await swipe('minh').expect(409)
  await api.get('/api/swipes?sessionId=bad').expect(400)
  await api.delete('/api/swipe/bad?sessionId=bad').expect(400)
  await api.post('/api/swipe').set('Content-Type', 'application/json').send('{').expect(400)
  await api.post('/api/swipe').send({ text: 'x'.repeat(9000) }).expect(413)
  await api.get('/api/unknown').expect(404)
})
