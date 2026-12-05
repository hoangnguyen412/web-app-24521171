export const actionTypes = { left: 'PASS', right: 'LIKE', up: 'SUPER_LIKE' }

export function deriveDeck(profiles, history) {
  const used = new Set(history.map(action => action.profileId))
  return {
    queue: profiles.filter(profile => !used.has(profile._id)),
    score: history.reduce((total, action) => total + (action.type === 'LIKE' ? 10 : -5), 0),
    likes: history.filter(action => action.type === 'LIKE').length,
  }
}

export function gestureDirection(dx, dy) {
  if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 50) return dx > 0 ? 'right' : 'left'
  if (dy < -50 && Math.abs(dy) > Math.abs(dx)) return 'up'
  return null
}
