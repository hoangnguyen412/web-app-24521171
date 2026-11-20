import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

vi.mock('./pages/PersonDetail', async (importOriginal) => {
  await new Promise((resolve) => setTimeout(resolve, 100))
  return importOriginal()
})

import App from './App'

afterEach(() => {
  cleanup()
  window.history.pushState({}, '', '/')
})

describe('person detail loading layout', () => {
  it('reserves the same responsive panel geometry before and after loading', async () => {
    window.history.pushState({}, '', '/person/1')
    render(<App />)

    const skeletonPanel = screen.getByText('Loading person detail...').closest('main')
    expect(skeletonPanel).not.toBeNull()
    expect(skeletonPanel?.classList.contains('detail-panel')).toBe(true)
    const skeletonStyle = getComputedStyle(skeletonPanel!)
    expect(skeletonStyle.boxSizing).toBe('border-box')
    expect(skeletonStyle.width).toBe('100%')
    expect(skeletonStyle.maxWidth).toBe('42rem')
    expect(skeletonStyle.minHeight).toBe('12rem')
    expect(skeletonStyle.padding).toBe('1rem')

    await screen.findByRole('heading', { name: 'Person Detail' })
    const detailPanel = screen.getByRole('heading', { name: 'Person Detail' }).closest('main')
    expect(detailPanel?.classList.contains('detail-panel')).toBe(true)
    const detailStyle = getComputedStyle(detailPanel!)
    expect(detailStyle.boxSizing).toBe(skeletonStyle.boxSizing)
    expect(detailStyle.width).toBe(skeletonStyle.width)
    expect(detailStyle.maxWidth).toBe(skeletonStyle.maxWidth)
    expect(detailStyle.minHeight).toBe(skeletonStyle.minHeight)
    expect(detailStyle.padding).toBe(skeletonStyle.padding)
  })
})
