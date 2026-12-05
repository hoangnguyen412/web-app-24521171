import { createDemoClient } from './demo.js'
import { isUuid } from '../../../shared/appeals/contracts.js'

export function getMode() {
  const query = new URLSearchParams(window.location.search).get('mode')
  return query === 'demo' || query === 'database' ? query : import.meta.env.MODE === 'demo' ? 'demo' : 'database'
}
export const mode = getMode()
let temporarySession
export function getSessionId() {
  try {
    const key = 'lab4-hw4-appeals-session'
    const stored = localStorage.getItem(key)
    if (isUuid(stored)) return stored
    const id = crypto.randomUUID()
    localStorage.setItem(key, id)
    return id
  } catch { return temporarySession ??= crypto.randomUUID() }
}
export async function request(path, options = {}) {
  if (mode === 'demo') {
    try { return await createDemoClient(localStorage)(path, options) } catch (error) {
      if (['SecurityError', 'QuotaExceededError'].includes(error.name)) throw new Error('Không thể lưu demo. Cho phép bộ nhớ trình duyệt rồi thử lại.')
      throw error
    }
  }
  const response = await fetch(`/api${path}`, { ...options, cache: 'no-store', headers: { 'Content-Type': 'application/json', ...options.headers } })
  const body = await response.json().catch(() => ({}))
  if (!response.ok) throw Object.assign(new Error(body.error || `API error ${response.status}`), { status: response.status, errors: body.errors })
  return body
}
export const api = {
  getDossier: (playerId, options) => request(`/dossiers/${encodeURIComponent(playerId)}`, options),
  getAppeals: (playerId, sessionId, options) => request(`/dossiers/${encodeURIComponent(playerId)}/appeals?sessionId=${sessionId}`, options),
  getTime: options => request('/time', options),
  submit: (payload, options) => request('/appeals', { ...options, method: 'POST', body: JSON.stringify(payload) }),
  resetDemo: () => request('/demo/reset', { method: 'POST' }),
}
