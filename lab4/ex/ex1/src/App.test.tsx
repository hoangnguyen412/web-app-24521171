import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import App from './App'

describe('Exercise 1.1 app shell', () => {
  it('shows the exercise title', () => {
    render(<App />)

    expect(screen.getByRole('heading', { name: 'Exercise 1.1' })).toBeTruthy()
  })
})
