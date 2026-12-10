const API_BASE = import.meta.env.VITE_API_BASE_URL || ''

export async function apiRequest(path, user, options = {}) {
  if (!user) throw new Error('Sign in before using chat.')
  const token = await user.getIdToken()
  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: { Authorization: `Bearer ${token}`, ...(options.body ? { 'Content-Type': 'application/json' } : {}), ...options.headers },
  })
  const body = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(body.error?.message || `Request failed (${response.status}).`)
  return body
}
