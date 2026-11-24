import assert from 'node:assert/strict'
import { after, before, describe, it } from 'node:test'
import { createServer } from 'node:http'
import app from '../app.js'

const channelIds = ['nasa', 'esports-tribunal', 'notNasa']
let server
let baseUrl

before(async () => {
  server = createServer(app)
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  baseUrl = `http://127.0.0.1:${server.address().port}`
})

after(async () => {
  if (server?.listening) {
    await new Promise((resolve, reject) => {
      server.close((error) => error ? reject(error) : resolve())
    })
  }
})

describe('channel messages GET API', () => {
  for (const channelId of channelIds) {
    it(`returns JSON messages belonging to ${channelId}`, async () => {
      const response = await fetch(`${baseUrl}/api/channels/${channelId}/messages`)
      const messages = await response.json()

      assert.equal(response.status, 200)
      assert.ok(Array.isArray(messages))
      assert.ok(messages.length > 0)
      for (const message of messages) {
        assert.equal(message.channelId, channelId)
        assert.equal(typeof message.id, 'string')
        assert.equal(typeof message.author, 'string')
        assert.equal(typeof message.text, 'string')
      }
    })
  }

  it('returns a clear 404 JSON error for an unknown channel', async () => {
    const response = await fetch(`${baseUrl}/api/channels/unknown/messages`)

    assert.equal(response.status, 404)
    assert.deepEqual(await response.json(), {
      error: { code: 'CHANNEL_NOT_FOUND', message: 'Unknown channel: unknown.' },
    })
  })

  for (const channelId of ['constructor', 'toString', '__proto__']) {
    it(`does not treat the object property ${channelId} as a channel`, async () => {
      const response = await fetch(`${baseUrl}/api/channels/${channelId}/messages`)

      assert.equal(response.status, 404)
    })
  }
})
