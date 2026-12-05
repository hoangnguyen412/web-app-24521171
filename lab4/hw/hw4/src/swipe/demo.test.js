import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { createDemoClient } from './demo.js'
import { getSessionId, request } from './api.js'
import { getAppMode } from './mode.js'

const sessionId = 'f00b0000-0000-4000-8000-000000000000'
const operation = (id, profileId, type = 'LIKE') => ({
  method: 'POST', body: JSON.stringify({ id, sessionId, profileId, type }),
})

beforeEach(() => { localStorage.clear(); window.history.replaceState({}, '', '/?mode=demo') })
afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); window.history.replaceState({}, '', '/') })

it('opens sample profiles without HTTP and persists swipe/undo across client instances', async () => {
  const fetchMock = vi.fn()
  vi.stubGlobal('fetch', fetchMock)
  const profiles = await request('/profiles')
  expect(profiles).toHaveLength(5)
  await request('/swipe', operation('first', 'mai'))
  await request('/swipe', operation('second', 'minh', 'SUPER_LIKE'))
  const reloaded = createDemoClient(localStorage)
  expect(await reloaded(`/swipes?sessionId=${sessionId}`)).toHaveLength(2)
  await expect(reloaded(`/swipe/first?sessionId=${sessionId}`, { method: 'DELETE' })).rejects.toThrow('lượt demo cuối')
  await reloaded(`/swipe/second?sessionId=${sessionId}`, { method: 'DELETE' })
  expect((await reloaded(`/swipes?sessionId=${sessionId}`)).map(item => item.profileId)).toEqual(['mai'])
  expect(fetchMock).not.toHaveBeenCalled()
})

it('keeps demo/session data isolated and resets only demo history', async () => {
  const client = createDemoClient(localStorage)
  localStorage.setItem('database-sentinel', 'keep')
  await client('/swipe', operation('first', 'mai'))
  await client('/swipe', operation('first', 'mai'))
  expect(await client(`/swipes?sessionId=${sessionId}`)).toHaveLength(1)
  expect(await client('/swipes?sessionId=another')).toEqual([])
  await expect(client('/swipe', operation('conflict', 'linh'))).rejects.toThrow('thay đổi')
  await client(`/demo-history?sessionId=${sessionId}`, { method: 'DELETE' })
  expect(await client(`/swipes?sessionId=${sessionId}`)).toEqual([])
  expect(localStorage.getItem('database-sentinel')).toBe('keep')
})

it('reports corrupted or unavailable storage and respects abort', async () => {
  const client = createDemoClient(localStorage)
  localStorage.setItem(`lab4-hw4-swipe-demo-history:${sessionId}`, '{')
  await expect(client(`/swipes?sessionId=${sessionId}`)).rejects.toThrow('bị lỗi')
  await client(`/demo-history?sessionId=${sessionId}`, { method: 'DELETE' })
  const controller = new AbortController()
  controller.abort()
  await expect(client('/profiles', { signal: controller.signal })).rejects.toMatchObject({ name: 'AbortError' })
  vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new DOMException('Blocked', 'SecurityError') })
  expect(getSessionId()).toBe(getSessionId())
  await expect(request(`/swipes?sessionId=${sessionId}`)).rejects.toThrow('Không thể lưu demo')
})

it('explicit database mode still calls the real API and never silently falls back', async () => {
  window.history.replaceState({}, '', '/?mode=database')
  expect(getAppMode()).toBe('database')
  const fetchMock = vi.fn().mockResolvedValue({ ok: true, status: 200, json: async () => [{ _id: 'database-profile' }] })
  vi.stubGlobal('fetch', fetchMock)
  expect(await request('/profiles')).toEqual([{ _id: 'database-profile' }])
  expect(fetchMock.mock.calls[0][0]).toBe('/api/profiles')
  fetchMock.mockRejectedValueOnce(new Error('API offline'))
  await expect(request('/profiles')).rejects.toThrow('API offline')
})
