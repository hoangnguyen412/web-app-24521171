import { useCallback, useEffect, useRef, useState } from 'react'
import { api } from '../api/client.js'

export function useAppealSlaTimer(deadlineEpochMs, readTime = api.getTime) {
  const offset = useRef(0)
  const alive = useRef(false)
  const request = useRef(null)
  const [clock, setClock] = useState(() => ({ remainingMs: Math.max(0, deadlineEpochMs - Date.now()), syncStatus: 'syncing', lastSyncedAt: null }))

  const resync = useCallback(async () => {
    request.current?.abort()
    const controller = new AbortController()
    request.current = controller
    if (alive.current) setClock(previous => ({ ...previous, remainingMs: Math.max(0, deadlineEpochMs - (Date.now() + offset.current)), syncStatus: 'syncing' }))
    const startedAt = Date.now()
    try {
      const { serverNowMs } = await readTime({ signal: controller.signal })
      if (controller.signal.aborted || !alive.current) return
      if (!Number.isFinite(serverNowMs)) throw new Error('Invalid server clock')
      offset.current = serverNowMs - (startedAt + Date.now()) / 2
      setClock({ remainingMs: Math.max(0, deadlineEpochMs - (Date.now() + offset.current)), syncStatus: 'synced', lastSyncedAt: Date.now() })
    } catch {
      if (!controller.signal.aborted && alive.current) setClock(previous => ({ ...previous, syncStatus: 'error' }))
    }
  }, [deadlineEpochMs, readTime])

  useEffect(() => {
    alive.current = true
    const tick = () => setClock(previous => ({ ...previous, remainingMs: Math.max(0, deadlineEpochMs - (Date.now() + offset.current)) }))
    resync()
    const interval = window.setInterval(tick, 250)
    const onVisible = () => { if (document.visibilityState === 'visible') { tick(); resync() } }
    document.addEventListener('visibilitychange', onVisible)
    return () => { alive.current = false; window.clearInterval(interval); document.removeEventListener('visibilitychange', onVisible); request.current?.abort() }
  }, [deadlineEpochMs, resync])

  return { ...clock, expired: clock.remainingMs === 0, resync }
}
