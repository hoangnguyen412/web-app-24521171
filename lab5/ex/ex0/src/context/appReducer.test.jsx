import { describe, expect, it } from 'vitest'
import { appReducer, initialAppState } from './appReducer'

describe('appReducer', () => {
  it('toggles theme and selects a tab immutably', () => {
    expect(appReducer(initialAppState, { type: 'TOGGLE_THEME' })).toEqual({ theme: 'light', activeTab: 'reels' })
    expect(appReducer(initialAppState, { type: 'SET_ACTIVE_TAB', tab: 'Himass' })).toEqual({ theme: 'dark', activeTab: 'Himass' })
    expect(initialAppState).toEqual({ theme: 'dark', activeTab: 'reels' })
  })
  it('returns the same state for unknown or unchanged actions', () => {
    expect(appReducer(initialAppState, { type: 'UNKNOWN' })).toBe(initialAppState)
    expect(appReducer(initialAppState, { type: 'SET_ACTIVE_TAB', tab: 'reels' })).toBe(initialAppState)
  })
})
