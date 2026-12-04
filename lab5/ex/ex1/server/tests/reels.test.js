import assert from 'node:assert/strict'
import { after, before, describe, it } from 'node:test'
import { createServer } from 'node:http'
import { createApp } from '../app.js'
import { createReelRouter } from '../routes/reels.js'

const validId = '65c2d8d2a7b8494f6e7a1234'
let server
let baseUrl
let updateCall

before(async () => {
  const fakeModel = {
    find: () => ({ sort: () => ({ lean: async () => [{ _id: validId, title: 'Demo', endorsements: 0 }] }) }),
    findByIdAndUpdate: async (...args) => {
      updateCall = args
      return { _id: validId, endorsements: 1 }
    },
  }
  server = createServer(createApp(createReelRouter(fakeModel)))
  await new Promise((resolve, reject) => server.listen(0, '127.0.0.1', (error) => error ? reject(error) : resolve()))
  baseUrl = `http://127.0.0.1:${server.address().port}`
})

after(async () => {
  if (server?.listening) await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()))
})

describe('reels API', () => {
  it('lists reels from the model', async () => {
    const response = await fetch(`${baseUrl}/api/v2/reels`)
    assert.equal(response.status, 200)
    assert.equal((await response.json())[0].title, 'Demo')
  })

  it('atomically increments endorsements and returns the saved counter', async () => {
    const response = await fetch(`${baseUrl}/api/v2/reels/${validId}/endorse`, { method: 'PATCH' })
    assert.equal(response.status, 200)
    assert.equal((await response.json()).endorsements, 1)
    assert.equal(updateCall[0], validId)
    assert.deepEqual(updateCall[1], { $inc: { endorsements: 1 } })
    assert.deepEqual(updateCall[2], { new: true, runValidators: true })
  })

  it('rejects invalid IDs and returns 404 for a missing reel', async () => {
    const invalid = await fetch(`${baseUrl}/api/v2/reels/nope/endorse`, { method: 'PATCH' })
    assert.equal(invalid.status, 400)
    const missingModel = { findByIdAndUpdate: async () => null }
    const missingServer = createServer(createApp(createReelRouter(missingModel)))
    await new Promise((resolve) => missingServer.listen(0, '127.0.0.1', resolve))
    try {
      const missing = await fetch(`http://127.0.0.1:${missingServer.address().port}/api/v2/reels/${validId}/endorse`, { method: 'PATCH' })
      assert.equal(missing.status, 404)
    } finally {
      await new Promise((resolve, reject) => missingServer.close((error) => error ? reject(error) : resolve()))
    }
  })
})
