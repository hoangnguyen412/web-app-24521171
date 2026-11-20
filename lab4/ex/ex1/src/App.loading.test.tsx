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

describe('person detail loading fallback', () => {
  it('shows a skeleton while loading and the detail after loading', async () => {
    window.history.pushState({}, '', '/person/1')
    render(<App />)

    expect(screen.getByText('Loading person detail...')).toBeTruthy()
    expect(screen.queryByRole('heading', { name: 'Person Detail' })).toBeNull()

    expect(await screen.findByRole('heading', { name: 'Person Detail' })).toBeTruthy()
    expect(screen.queryByText('Loading person detail...')).toBeNull()
  })
})
