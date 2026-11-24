import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { MemoryRouter } from 'react-router'
import App from './App'

afterEach(cleanup)

describe('people layout navigation', () => {
  it('renders the nested page and highlights the active link', () => {
    render(<MemoryRouter initialEntries={['/people']}><App /></MemoryRouter>)

    expect(screen.getByRole('navigation')).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'People' })).toBeTruthy()
    expect(screen.getByRole('link', { name: 'People' }).className).toContain('active')
    expect(screen.getByRole('link', { name: 'Home' }).className).not.toContain('active')
  })

  it('shows a people master list beside the nested detail region', () => {
    render(<MemoryRouter initialEntries={['/people']}><App /></MemoryRouter>)

    expect(screen.getByRole('list', { name: 'People' })).toBeTruthy()
    expect(screen.getByRole('link', { name: /Ada Lovelace/ })).toBeTruthy()
    const grid = document.querySelector('.people-grid')
    expect(grid).not.toBeNull()
    expect(getComputedStyle(grid).display).toBe('grid')
    expect(getComputedStyle(grid).gridTemplateColumns).toBe('minmax(280px, 1fr) 2fr')
  })
})
