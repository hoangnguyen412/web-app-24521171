import { act, cleanup, renderHook, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useForumMessages } from './useForumMessages'

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

function jsonResponse(data, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => data,
  }
}

function deferred() {
  let resolve
  let reject
  const promise = new Promise((resolvePromise, rejectPromise) => {
    resolve = resolvePromise
    reject = rejectPromise
  })

  return { promise, resolve, reject }
}

describe('useForumMessages', () => {
  it('fetches the endpoint for the selected channel and returns its messages', async () => {
    const messages = [{ id: 'nasa-001', channelId: 'nasa', author: 'Mission Control', text: 'Ready.' }]
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse(messages))
    vi.stubGlobal('fetch', fetchMock)

    const { result } = renderHook(() => useForumMessages('nasa'))

    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(fetchMock).toHaveBeenCalledWith(
      'http://localhost:3001/api/channels/nasa/messages',
      expect.objectContaining({ signal: expect.any(AbortSignal) }),
    )
    expect(result.current.messages).toEqual(messages)
    expect(result.current.error).toBeNull()
  })

  it('aborts the previous request on channel change and on unmount', async () => {
    const fetchMock = vi.fn(() => new Promise(() => {}))
    vi.stubGlobal('fetch', fetchMock)

    const { result, rerender, unmount } = renderHook(
      ({ channelId }) => useForumMessages(channelId),
      { initialProps: { channelId: 'nasa' } },
    )
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1))
    const firstSignal = fetchMock.mock.calls[0][1].signal

    rerender({ channelId: 'esports-tribunal' })
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2))

    expect(firstSignal.aborted).toBe(true)
    expect(result.current.messages).toEqual([])
    expect(result.current.loading).toBe(true)

    const secondSignal = fetchMock.mock.calls[1][1].signal
    unmount()
    expect(secondSignal.aborted).toBe(true)
  })

  it('does not let a delayed response from the old channel replace current messages', async () => {
    const oldRequest = deferred()
    const newRequest = deferred()
    const fetchMock = vi.fn()
      .mockImplementationOnce(() => oldRequest.promise)
      .mockImplementationOnce(() => newRequest.promise)
    vi.stubGlobal('fetch', fetchMock)

    const { result, rerender } = renderHook(
      ({ channelId }) => useForumMessages(channelId),
      { initialProps: { channelId: 'nasa' } },
    )
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1))
    rerender({ channelId: 'notNasa' })
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2))

    const currentMessages = [{ id: 'not-nasa-001', channelId: 'notNasa', author: 'Guide', text: 'Current.' }]
    await act(async () => {
      newRequest.resolve(jsonResponse(currentMessages))
      await newRequest.promise
    })
    await waitFor(() => expect(result.current.messages).toEqual(currentMessages))

    await act(async () => {
      oldRequest.resolve(jsonResponse([{ id: 'nasa-old', channelId: 'nasa', author: 'Old', text: 'Stale.' }]))
      await oldRequest.promise
    })

    expect(result.current.messages).toEqual(currentMessages)
    expect(result.current.loading).toBe(false)
  })

  it('reports HTTP and network failures without treating abort as a fetch error', async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(jsonResponse({ error: { message: 'Forum API unavailable.' } }, 503))
      .mockRejectedValueOnce(new Error('Network is offline.'))
      .mockRejectedValueOnce(Object.assign(new Error('Request aborted.'), { name: 'AbortError' }))
    vi.stubGlobal('fetch', fetchMock)

    const { result, rerender } = renderHook(
      ({ channelId }) => useForumMessages(channelId),
      { initialProps: { channelId: 'nasa' } },
    )
    await waitFor(() => expect(result.current.error).toBe('Forum API unavailable.'))

    rerender({ channelId: 'esports-tribunal' })
    await waitFor(() => expect(result.current.error).toBe('Network is offline.'))

    rerender({ channelId: 'notNasa' })
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(3))
    await act(async () => Promise.resolve())
    expect(result.current.error).toBeNull()
    expect(result.current.loading).toBe(false)
  })
})
