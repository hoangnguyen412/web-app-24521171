import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import App from './App'

afterEach(cleanup)

describe('Exercise 2 project shell', () => {
  it('identifies the JavaScript Exercise 2 setup', () => {
    render(<App />)

    expect(screen.getByRole('heading', { name: 'Exercise 2' })).toBeTruthy()
  })
})
