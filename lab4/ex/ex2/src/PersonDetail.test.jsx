import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { MemoryRouter } from 'react-router'
import App from './App'

afterEach(cleanup)

describe('person detail route', () => {
  it('shows semantic details for a valid URL id', () => {
    render(<MemoryRouter initialEntries={['/people/ada']}><App /></MemoryRouter>)

    expect(screen.getByRole('heading', { name: 'Ada Lovelace' })).toBeTruthy()
    expect(document.querySelector('dl dt').textContent).toBe('Name:')
    expect(document.querySelectorAll('dl dt')).toHaveLength(2)
    expect(within(screen.getByRole('article')).getByText('Mathematician')).toBeTruthy()
  })

  it('shows a not-found state for an unknown id', () => {
    render(<MemoryRouter initialEntries={['/people/unknown']}><App /></MemoryRouter>)

    expect(screen.getByRole('heading', { name: 'Person not found' })).toBeTruthy()
  })

  it('navigates to details when a person is selected', () => {
    render(<MemoryRouter initialEntries={['/people']}><App /></MemoryRouter>)

    fireEvent.click(screen.getByRole('link', { name: /Grace Hopper/ }))

    expect(screen.getByRole('heading', { name: 'Grace Hopper' })).toBeTruthy()
    expect(within(screen.getByRole('article')).getByText('Computer scientist')).toBeTruthy()
  })
})
