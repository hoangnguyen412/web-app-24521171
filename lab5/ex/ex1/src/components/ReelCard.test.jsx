import { cleanup, render, screen } from '@testing-library/react'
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
    expect(screen.getByRole('button', { name: 'Like A reel' })).toBeTruthy()
    expect(document.querySelector('video').getAttribute('playsinline')).not.toBeNull()
  })
})
