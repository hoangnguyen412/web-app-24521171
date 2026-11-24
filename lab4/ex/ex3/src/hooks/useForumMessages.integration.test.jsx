import { createServer } from 'node:http'
import { renderHook, waitFor } from '@testing-library/react'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import app from '../../server/app'
import { useForumMessages } from './useForumMessages'

const channels = ['nasa', 'esports-tribunal', 'notNasa']
const server = createServer(app)
let apiBaseUrl

beforeAll(async () => {
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  apiBaseUrl = `http://127.0.0.1:${server.address().port}`
})

afterAll(async () => {
  if (server.listening) {
    await new Promise((resolve, reject) => {
      server.close((error) => error ? reject(error) : resolve())
    })
  }
})

describe('useForumMessages with the real Express API', () => {
  for (const channelId of channels) {
    it(`loads ${channelId} messages over HTTP`, async () => {
      const { result, unmount } = renderHook(() => useForumMessages(channelId, apiBaseUrl))

      await waitFor(() => expect(result.current.loading).toBe(false))
      expect(result.current.error).toBeNull()
      expect(result.current.messages).toHaveLength(2)
      expect(result.current.messages.every((message) => message.channelId === channelId)).toBe(true)
      unmount()
    })
  }

  it('converts an API 404 into a visible hook error', async () => {
    const { result, unmount } = renderHook(() => useForumMessages('unknown', apiBaseUrl))

    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.messages).toEqual([])
    expect(result.current.error).toBe('Unknown channel: unknown.')
    unmount()
  })
})
