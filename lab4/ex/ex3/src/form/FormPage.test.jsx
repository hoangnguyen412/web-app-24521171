import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { MemoryRouter } from 'react-router'
import App from '../App'

afterEach(cleanup)

function renderFormPage() {
  return render(
    <MemoryRouter initialEntries={['/form']}>
      <App />
    </MemoryRouter>,
  )
}

describe('valid form submission inspector', () => {
  it('does not show submitted JSON after an invalid submission', () => {
    renderFormPage()

    fireEvent.click(screen.getByRole('button', { name: 'Submit form' }))

    expect(screen.queryByRole('heading', { name: 'Submitted form data' })).toBeNull()
  })

  it('shows the exact values that passed validation as readable JSON', () => {
    renderFormPage()

    fireEvent.change(screen.getByRole('textbox', { name: 'Name' }), {
      target: { value: 'Ada Lovelace' },
    })
    fireEvent.change(screen.getByRole('textbox', { name: 'Email' }), {
      target: { value: 'ada@example.com' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Submit form' }))

    expect(screen.getByRole('heading', { name: 'Submitted form data' })).toBeTruthy()
    expect(document.querySelector('.show-data pre').textContent).toBe(
      JSON.stringify({ name: 'Ada Lovelace', email: 'ada@example.com' }, null, 2),
    )
  })
})
