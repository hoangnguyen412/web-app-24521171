import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { AppProvider } from './context/AppProvider'
import App from './App'

afterEach(cleanup)

describe('evidence dashboard', () => {
  it('filters evidence and paginates without losing the selected filter', () => {
    render(<AppProvider><App /></AppProvider>)
    expect(screen.getAllByRole('article')).toHaveLength(6)
    fireEvent.click(screen.getByRole('button', { name: 'Next page' }))
    expect(screen.getAllByRole('article')).toHaveLength(6)
    expect(screen.getByText('Page', { exact: false }).parentElement.textContent).toContain('2 of 2')
    fireEvent.click(screen.getByRole('button', { name: 'Himass' }))
    expect(screen.getAllByRole('article')).toHaveLength(6)
    expect(screen.getByText('Page', { exact: false }).parentElement.textContent).toContain('of 1')
  })

  it('toggles theme and synchronizes the document dataset', () => {
    render(<AppProvider><App /></AppProvider>)
    const toggle = screen.getByRole('button', { name: /Switch theme/ })
    fireEvent.click(toggle)
    expect(document.documentElement.dataset.theme).toBe('light')
    fireEvent.click(toggle)
    expect(document.documentElement.dataset.theme).toBe('dark')
  })
})
