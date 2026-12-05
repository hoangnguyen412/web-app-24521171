export function getAppMode() {
  const requested = new URLSearchParams(window.location.search).get('mode')
  if (requested === 'demo' || requested === 'database') return requested
  return import.meta.env.MODE === 'demo' ? 'demo' : 'database'
}
