import { cleanup, renderHook } from '@testing-library/react'
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest'

const pusherMocks = vi.hoisted(() => ({ clients: [] }))
vi.mock('pusher-js', () => ({
  default: class PusherMock {
    constructor(key, options) {
      this.key = key
      this.options = options
      this.handlers = new Map()
      this.channel = { bind: vi.fn((event, handler) => this.handlers.set(event, handler)), unbind: vi.fn((event) => this.handlers.delete(event)) }
      this.connection = { bind: vi.fn(), unbind: vi.fn() }
      this.subscribe = vi.fn(() => this.channel)
      this.unsubscribe = vi.fn()
      this.disconnect = vi.fn()
      pusherMocks.clients.push(this)
    }
  },
}))

let useRealtimeRoom

beforeAll(async () => {
  vi.stubEnv('VITE_PUSHER_KEY', 'test-key')
  vi.stubEnv('VITE_PUSHER_CLUSTER', 'test-cluster')
  ;({ useRealtimeRoom } = await import('./useRealtimeRoom'))
})

afterAll(() => vi.unstubAllEnvs())

afterEach(() => { cleanup(); pusherMocks.clients.length = 0 })

describe('useRealtimeRoom connection lifecycle', () => {
  it('keeps one connection across callback changes and cleans up on room change/unmount', () => {
    const firstCallback = vi.fn()
    const nextCallback = vi.fn()
    const { rerender, unmount } = renderHook(({ roomId, callback }) => useRealtimeRoom(roomId, callback), {
      initialProps: { roomId: 'general', callback: firstCallback },
    })
    expect(pusherMocks.clients).toHaveLength(1)
    const firstClient = pusherMocks.clients[0]

    rerender({ roomId: 'general', callback: nextCallback })
    expect(pusherMocks.clients).toHaveLength(1)
    firstClient.handlers.get('chat-message')({ _id: 'm1' })
    expect(nextCallback).toHaveBeenCalledWith({ _id: 'm1' })

    rerender({ roomId: 'support', callback: nextCallback })
    expect(firstClient.channel.unbind).toHaveBeenCalledWith('chat-message', expect.any(Function))
    expect(firstClient.unsubscribe).toHaveBeenCalledWith('room-general')
    expect(firstClient.disconnect).toHaveBeenCalledOnce()
    expect(pusherMocks.clients).toHaveLength(2)

    unmount()
    expect(pusherMocks.clients[1].unsubscribe).toHaveBeenCalledWith('room-support')
    expect(pusherMocks.clients[1].disconnect).toHaveBeenCalledOnce()
  })
})
