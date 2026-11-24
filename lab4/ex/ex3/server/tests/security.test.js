import assert from 'node:assert/strict'
import { after, before, describe, it } from 'node:test'
import { createServer } from 'node:http'
import app from '../app.js'

const frontendOrigin = 'http://localhost:5173'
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

async function postMessage(payload, channelId = 'nasa') {
  return fetch(`${baseUrl}/api/channels/${channelId}/messages`, {
    method: 'POST',
    headers: {
      Origin: frontendOrigin,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  })
}

describe('CORS policy', () => {
  it('allows the frontend origin to make a JSON POST preflight request', async () => {
    const response = await fetch(`${baseUrl}/api/channels/nasa/messages`, {
      method: 'OPTIONS',
      headers: {
        Origin: frontendOrigin,
        'Access-Control-Request-Method': 'POST',
        'Access-Control-Request-Headers': 'content-type',
      },
    })

    assert.equal(response.status, 204)
    assert.equal(response.headers.get('access-control-allow-origin'), frontendOrigin)
    assert.match(response.headers.get('access-control-allow-methods'), /POST/)
  })

  it('does not grant browser access to an unrelated origin', async () => {
    const response = await fetch(`${baseUrl}/api/channels/nasa/messages`, {
      headers: { Origin: 'https://unrelated.example' },
    })

    assert.equal(response.status, 200)
    assert.equal(response.headers.get('access-control-allow-origin'), null)
  })
})

describe('strict channel message POST API', () => {
  it('accepts the documented payload and returns the created message', async () => {
    const response = await postMessage({ author: ' Ada ', text: ' Hello channel. ' })
    const message = await response.json()

    assert.equal(response.status, 201)
    assert.equal(response.headers.get('access-control-allow-origin'), frontendOrigin)
    assert.match(message.id, /^nasa-/)
    assert.equal(message.channelId, 'nasa')
    assert.equal(message.author, 'Ada')
    assert.equal(message.text, 'Hello channel.')
  })

  const invalidPayloads = [
    ['missing author', { text: 'Hello' }],
    ['non-string author', { author: 42, text: 'Hello' }],
    ['blank author', { author: '   ', text: 'Hello' }],
    ['blank text', { author: 'Ada', text: '   ' }],
    ['author over 40 characters', { author: 'a'.repeat(41), text: 'Hello' }],
    ['text over 500 characters', { author: 'Ada', text: 'a'.repeat(501) }],
    ['unexpected property', { author: 'Ada', text: 'Hello', admin: true }],
    ['array instead of object', [{ author: 'Ada', text: 'Hello' }]],
    ['null instead of object', null],
  ]

  for (const [label, payload] of invalidPayloads) {
    it(`rejects ${label}`, async () => {
      const response = await postMessage(payload)
      const body = await response.json()

      assert.equal(response.status, 400)
      assert.equal(body.error.code, 'INVALID_PAYLOAD')
      assert.equal(typeof body.error.message, 'string')
    })
  }

  it('returns a clear error for an invalid channel ID', async () => {
    const response = await postMessage({ author: 'Ada', text: 'Hello' }, 'unknown')

    assert.equal(response.status, 404)
    assert.equal((await response.json()).error.code, 'CHANNEL_NOT_FOUND')
  })

  it('returns a JSON client error instead of crashing on malformed JSON', async () => {
    const response = await fetch(`${baseUrl}/api/channels/nasa/messages`, {
      method: 'POST',
      headers: {
        Origin: frontendOrigin,
        'Content-Type': 'application/json',
      },
      body: '{"author":',
    })
    const body = await response.json()

    assert.equal(response.status, 400)
    assert.equal(body.error.code, 'INVALID_JSON')
  })
})
