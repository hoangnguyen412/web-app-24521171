import { describe, expect, it } from 'vitest'
import { deriveDeck, gestureDirection } from './deck.js'

describe('HW1 contracts', () => {
  const profiles = [{ _id: 'a' }, { _id: 'b' }, { _id: 'c' }]
  it('consumes FIFO and restores in LIFO order; score is purely derived', () => {
    const history = [{ profileId: 'a', type: 'LIKE' }, { profileId: 'b', type: 'SUPER_LIKE' }]
    expect(deriveDeck(profiles, history)).toMatchObject({ queue: [{ _id: 'c' }], score: 5 })
    expect(deriveDeck(profiles, history.slice(0, -1))).toMatchObject({ queue: [{ _id: 'b' }, { _id: 'c' }], score: 10 })
    expect(deriveDeck(profiles, [])).toMatchObject({ queue: profiles, score: 0 })
    expect(history).toHaveLength(2)
  })
  it('uses the slide asymmetric formula for every action', () => {
    expect(deriveDeck(profiles, [{ profileId: 'a', type: 'PASS' }]).score).toBe(-5)
  })
  it('supports horizontal/up gestures, ignores taps and downward gestures', () => {
    expect(gestureDirection(51, 3)).toBe('right')
    expect(gestureDirection(-51, 3)).toBe('left')
    expect(gestureDirection(10, -70)).toBe('up')
    expect(gestureDirection(50, 0)).toBe(null)
    expect(gestureDirection(0, 90)).toBe(null)
  })
})
