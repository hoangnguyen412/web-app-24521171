import { act, renderHook, cleanup } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { useAppealSlaTimer } from './useAppealSlaTimer.js'

afterEach(() => { cleanup(); vi.useRealTimers(); vi.restoreAllMocks() })

it('uses absolute time and server delta, re-syncs on visible, cleans up on unmount', async () => {
  vi.useFakeTimers()
  vi.setSystemTime(100000)
  const getTime = vi.fn(async () => ({ serverNowMs: Date.now() + 5000 }))
  const remove = vi.spyOn(document, 'removeEventListener')
  const { result, unmount } = renderHook(() => useAppealSlaTimer(120000, getTime))
  await act(async () => {})
  expect(result.current.remainingMs).toBe(15000)
  expect(result.current.syncStatus).toBe('synced')
  vi.setSystemTime(112000)
  act(() => vi.advanceTimersByTime(250))
  expect(result.current.remainingMs).toBe(2750)
  vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('visible')
  await act(async () => { document.dispatchEvent(new Event('visibilitychange')) })
  expect(getTime).toHaveBeenCalledTimes(2)
  vi.setSystemTime(200000)
  act(() => vi.advanceTimersByTime(250))
  expect(result.current.remainingMs).toBe(0)
  unmount()
  expect(vi.getTimerCount()).toBe(0)
  expect(remove).toHaveBeenCalledWith('visibilitychange', expect.any(Function))
})

it('exposes clock sync failures and allows retry without ticking negative', async () => {
  const getTime = vi.fn().mockRejectedValueOnce(new Error('offline')).mockResolvedValue({ serverNowMs: Date.now() })
  const deadline = Date.now() - 1000
  const { result } = renderHook(() => useAppealSlaTimer(deadline, getTime))
  await act(async () => {})
  expect(result.current.syncStatus).toBe('error')
  expect(result.current.remainingMs).toBe(0)
  await act(async () => { await result.current.resync() })
  expect(result.current.syncStatus).toBe('synced')
})
