import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { MemoryRouter } from 'react-router'
import App from './App'

afterEach(cleanup)

describe('Exercise 2 project shell', () => {
  it('identifies the JavaScript Exercise 2 setup', () => {
    render(<MemoryRouter initialEntries={['/']}><App /></MemoryRouter>)

    expect(screen.getByRole('heading', { name: 'People directory' })).toBeTruthy()
  })

  it('renders the people route and a not-found page', () => {
    const { unmount } = render(<MemoryRouter initialEntries={['/people']}><App /></MemoryRouter>)
    expect(screen.getByRole('heading', { name: 'People' })).toBeTruthy()
    unmount()

    render(<MemoryRouter initialEntries={['/missing']}><App /></MemoryRouter>)
    expect(screen.getByRole('heading', { name: 'Page not found' })).toBeTruthy()
  })
})
