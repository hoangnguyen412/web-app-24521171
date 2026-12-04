import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import ReelCard from './ReelCard'

afterEach(() => { cleanup(); vi.unstubAllGlobals() })

describe('ReelCard autoplay lifecycle', () => {
  it('plays at 75 percent visibility, pauses offscreen, and disconnects on unmount', () => {
    let callback
    const observe = vi.fn()
    const disconnect = vi.fn()
    class ObserverMock {
      constructor(cb, options) { callback = cb; this.options = options }
      observe = observe
      disconnect = disconnect
    }
    vi.stubGlobal('IntersectionObserver', ObserverMock)
    const reel = { _id: 'test', player: 'Himass', title: 'Test reel', caption: 'Demo', map: 'Taego', round: 'Round 1', tint: 'sand', video: '/demo.mp4' }
    const { unmount, container } = render(<ReelCard reel={reel} root={null} />)
    const video = container.querySelector('video')
    video.play = vi.fn().mockResolvedValue(undefined)
    video.pause = vi.fn()
    expect(observe).toHaveBeenCalledOnce()
    callback([{ isIntersecting: true, intersectionRatio: 0.75 }])
    expect(video.play).toHaveBeenCalledOnce()
    callback([{ isIntersecting: false, intersectionRatio: 0.1 }])
    expect(video.pause).toHaveBeenCalledOnce()
    unmount()
    expect(disconnect).toHaveBeenCalledOnce()
  })

  it('renders semantic, labeled actions and a video element', () => {
    const reel = { _id: 'test', player: 'TanVuu', title: 'A reel', caption: 'Demo', map: 'Erangel', round: 'Round 2', tint: 'blue', video: '/demo.mp4' }
    render(<ReelCard reel={reel} root={null} />)
    expect(screen.getByRole('article')).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Endorse A reel' })).toBeTruthy()
    expect(document.querySelector('video').getAttribute('playsinline')).not.toBeNull()
  })

  it('updates endorsements from the database API response', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => ({ endorsements: 8 }) }))
    const reel = { _id: '65c2d8d2a7b8494f6e7a1234', player: 'Himass', title: 'Endorse me', caption: 'Demo', map: 'Taego', round: 'Round 1', tint: 'sand', video: '/demo.mp4', endorsements: 7 }
    render(<ReelCard reel={reel} root={null} />)
    fireEvent.click(screen.getByRole('button', { name: 'Endorse Endorse me' }))
    await waitFor(() => expect(screen.getByText('8 ENDORSEMENTS')).toBeTruthy())
    expect(fetch).toHaveBeenCalledWith(`/api/v2/reels/${reel._id}/endorse`, { method: 'PATCH' })
  })

  it('announces endorsement API errors', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, json: async () => ({ error: { message: 'Reel not found.' } }) }))
    const reel = { _id: 'bad', player: 'Himass', title: 'Missing reel', caption: 'Demo', map: 'Taego', round: 'Round 1', tint: 'sand', video: '/demo.mp4' }
    render(<ReelCard reel={reel} root={null} />)
    fireEvent.click(screen.getByRole('button', { name: 'Endorse Missing reel' }))
    expect((await screen.findByRole('alert')).textContent).toContain('Reel not found.')
  })
})
