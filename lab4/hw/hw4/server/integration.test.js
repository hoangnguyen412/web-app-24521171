// @vitest-environment node
import { randomUUID } from 'node:crypto'
import { afterAll, beforeAll, expect, it } from 'vitest'
import mongoose from 'mongoose'
import { MongoMemoryServer } from 'mongodb-memory-server'
import supertest from 'supertest'
import { app } from './app.js'
import { Profile, Swipe } from './swipe/models.js'
import { Dossier, Appeal } from './appeals/models.js'
import { profiles } from '../shared/swipe/profiles.js'
import { createDossiers } from '../shared/appeals/dossiers.js'

let mongo
const api = supertest(app)
beforeAll(async () => {
  mongo = await MongoMemoryServer.create({ binary: { downloadDir: '.verification/mongodb-binaries' } })
  await mongoose.connect(mongo.getUri())
  await Promise.all([Profile.init(), Swipe.init(), Dossier.init(), Appeal.init()])
  await Promise.all([Profile.insertMany(profiles), Dossier.insertMany(createDossiers())])
}, 180000)
afterAll(async () => { await mongoose.disconnect(); await mongo?.stop() })

it('serves slide32 and slide33 APIs from one Express app and one isolated MongoDB database', async () => {
  const sessionId = randomUUID()
  await api.get('/api/profiles').expect(200)
  await api.get('/api/dossiers/himass').expect(200)
  await api.get('/api/time').expect(200)
  await api.post('/api/swipe').send({ id: randomUUID(), sessionId, profileId: 'mai', type: 'LIKE' }).expect(201)
  await api.post('/api/appeals').send({ id: randomUUID(), sessionId, playerId: 'himass', appellantName: 'Demo User', email: 'demo@example.com', grounds: 'PROPORTIONALITY', statement: 'Đây là nội dung kháng nghị mô phỏng cho kiểm tra tích hợp cả hai nhóm endpoint trên cùng một ứng dụng Express.', evidenceUrl: '', consent: true }).expect(201)
  expect(await Swipe.countDocuments({ sessionId })).toBe(1)
  expect(await Appeal.countDocuments({ sessionId })).toBe(1)
  const swipes = await api.get(`/api/swipes?sessionId=${sessionId}`).expect(200)
  const appeals = await api.get(`/api/dossiers/himass/appeals?sessionId=${sessionId}`).expect(200)
  expect(swipes.body[0].profileId).toBe('mai')
  expect(appeals.body[0].playerId).toBe('himass')
})
