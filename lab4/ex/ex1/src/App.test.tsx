import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import App from './App'

afterEach(() => {
  cleanup()
  window.history.pushState({}, '', '/')
})

describe('Exercise 1.1 app shell', () => {
  it('shows the exercise title', () => {
    render(<App />)

    expect(screen.getByRole('heading', { name: 'Exercise 1.1' })).toBeTruthy()
  })

  it('renders the person detail for the /person/1 route', async () => {
    window.history.pushState({}, '', '/person/1')

    render(<App />)

    expect(await screen.findByRole('heading', { name: 'Person Detail' })).toBeTruthy()
  })

  it('shows a Lab 4 banner on the home page', () => {
    window.history.pushState({}, '', '/')
    render(<App />)

    expect(screen.getByRole('banner')).toBeTruthy()
    expect(screen.getByText('LAB 4')).toBeTruthy()
  })
})
