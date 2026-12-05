import { afterEach, beforeEach, expect, it, vi } from 'vitest'

beforeEach(() => { vi.resetModules(); localStorage.clear() })
afterEach(() => { vi.unstubAllGlobals(); window.history.replaceState({}, '', '/') })

it('wires demo mode to local data without HTTP', async () => {
  window.history.replaceState({}, '', '/?mode=demo')
  const fetchMock = vi.fn()
  vi.stubGlobal('fetch', fetchMock)
  const { api, mode } = await import('./client.js')
  expect(mode).toBe('demo')
  expect((await api.getDossier('himass')).playerName).toBe('Himass')
  expect(fetchMock).not.toHaveBeenCalled()
})

it('wires database mode to the API and propagates errors without demo fallback', async () => {
  window.history.replaceState({}, '', '/?mode=database')
  const fetchMock = vi.fn().mockRejectedValue(new Error('API offline'))
  vi.stubGlobal('fetch', fetchMock)
  const { api, mode } = await import('./client.js')
  expect(mode).toBe('database')
  await expect(api.getDossier('himass')).rejects.toThrow('API offline')
  expect(fetchMock.mock.calls[0][0]).toBe('/api/dossiers/himass')
  expect(localStorage.getItem('lab4-hw4-appeals-demo-v1')).toBe(null)
})
