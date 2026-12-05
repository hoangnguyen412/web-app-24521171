import { demoRequest } from './demo.js'
import { getAppMode } from './mode.js'

export async function request(path, options = {}) {
  if (getAppMode() === 'demo') return demoRequest(path, options)
  const response = await fetch(`/api${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...options.headers },
  })
  if (!response.ok) {
    const body = await response.json().catch(() => ({}))
    throw new Error(body.error || `Request failed (${response.status})`)
  }
  return response.status === 204 ? null : response.json()
}

let temporarySessionId

export function getSessionId() {
  const key = 'lab4-hw4-swipe-session'
  try {
    const stored = localStorage.getItem(key)
    if (/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(stored)) return stored
    const id = crypto.randomUUID()
    localStorage.setItem(key, id)
    return id
  } catch {
    // Database mode can still work for this page when browser storage is blocked.
    return temporarySessionId ??= crypto.randomUUID()
  }
}
