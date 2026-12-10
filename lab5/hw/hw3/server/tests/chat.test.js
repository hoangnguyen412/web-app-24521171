import assert from 'node:assert/strict'
import { EventEmitter } from 'node:events'
import { after, before, describe, it } from 'node:test'
import { createServer } from 'node:http'
import { createApp } from '../app.js'
import { createRoomRouter } from '../routes/rooms.js'
import { startMessageChangeStream } from '../services/messageChangeStream.js'
import { createFirebaseAuthMiddleware } from '../middleware/verifyFirebaseToken.js'

const room = 'community-appeal'
let server
let baseUrl
let savedMessage

before(async () => {
  const Model = {
    find: () => ({ sort: () => ({ limit: () => ({ lean: async () => [] }) }) }),
    create: async (document) => { savedMessage = { _id: 'mongo-message-1', createdAt: new Date(), updatedAt: new Date(), ...document }; return savedMessage },
  }
  const verify = createFirebaseAuthMiddleware(async (token) => token === 'valid-token'
    ? { uid: 'verified-user', name: 'Verified Name' }
    : Promise.reject(new Error('bad token')))
  server = createServer(createApp({ roomsRouter: createRoomRouter({ MessageModel: Model, authMiddleware: verify }) }))
  await new Promise((resolve, reject) => server.listen(0, '127.0.0.1', (error) => error ? reject(error) : resolve()))
  baseUrl = `http://127.0.0.1:${server.address().port}`
})

after(async () => {
  if (server?.listening) await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()))
})

describe('authenticated chat API and change stream', () => {
  it('rejects missing and invalid ID tokens', async () => {
    const missing = await fetch(`${baseUrl}/api/v2/rooms/${room}/messages`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text: 'Hi' }) })
    assert.equal(missing.status, 401)
    const invalid = await fetch(`${baseUrl}/api/v2/rooms/${room}/messages`, { method: 'POST', headers: { Authorization: 'Bearer invalid', 'Content-Type': 'application/json' }, body: JSON.stringify({ text: 'Hi' }) })
    assert.equal(invalid.status, 401)
  })

  it('uses verified identity and refuses identity fields from the client', async () => {
    const headers = { Authorization: 'Bearer valid-token', 'Content-Type': 'application/json' }
    const forged = await fetch(`${baseUrl}/api/v2/rooms/${room}/messages`, { method: 'POST', headers, body: JSON.stringify({ text: 'Hello', senderUid: 'attacker', senderName: 'Fake', role: 'admin' }) })
    assert.equal(forged.status, 400)
    const response = await fetch(`${baseUrl}/api/v2/rooms/${room}/messages`, { method: 'POST', headers, body: JSON.stringify({ text: 'Hello room' }) })
    assert.equal(response.status, 201)
    const message = await response.json()
    assert.equal(message._id, 'mongo-message-1')
    assert.equal(savedMessage.senderUid, 'verified-user')
    assert.equal(savedMessage.senderName, 'Verified Name')
    assert.equal(savedMessage.role, 'user')
  })

  it('watches insert events and broadcasts a normalized message including _id', async () => {
    const stream = new EventEmitter()
    const triggers = []
    const Model = { watch: (pipeline) => { assert.deepEqual(pipeline, [{ $match: { operationType: 'insert', 'fullDocument.roomId': { $in: ['community-appeal', 'hen-ho-nhung-khong-yeu'] } } }]); return stream } }
    startMessageChangeStream({ MessageModel: Model, pusher: { trigger: async (...args) => triggers.push(args) }, logger: { warn() {}, error() {} } })
    stream.emit('change', { operationType: 'insert', fullDocument: { _id: 'id-42', roomId: room, senderUid: 'u1', senderName: 'Ada', role: 'user', text: 'Hello', createdAt: new Date() } })
    await new Promise((resolve) => setImmediate(resolve))
    assert.equal(triggers[0][0], 'private-room-community-appeal')
    assert.equal(triggers[0][1], 'chat-message')
    assert.equal(triggers[0][2]._id, 'id-42')
  })
})
