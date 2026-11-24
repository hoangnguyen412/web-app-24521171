import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import InputField from './InputField'
import SimpleForm from './SimpleForm'

afterEach(cleanup)

const initialValues = { name: '', email: '' }
const rules = {
  name: { required: true },
  email: { required: true, email: true },
}

function TestForm({ onValidSubmit = vi.fn() }) {
  return (
    <SimpleForm initialValues={initialValues} rules={rules} onValidSubmit={onValidSubmit}>
      <InputField name="name" label="Name" />
      <InputField name="email" label="Email" type="email" />
      <button type="submit">Submit</button>
    </SimpleForm>
  )
}

describe('accessible form fields', () => {
  it('connects visible labels to their inputs and uses unique IDs', () => {
    render(<TestForm />)

    const nameInput = screen.getByRole('textbox', { name: 'Name' })
    const emailInput = screen.getByRole('textbox', { name: 'Email' })

    expect(nameInput.id).not.toBe('')
    expect(emailInput.id).not.toBe(nameInput.id)
  })

  it('announces validation feedback through invalid and described-by attributes', () => {
    render(<TestForm />)

    const nameInput = screen.getByRole('textbox', { name: 'Name' })
    const errorId = nameInput.getAttribute('aria-describedby')

    expect(nameInput.getAttribute('aria-invalid')).toBe('true')
    expect(errorId).not.toBeNull()
    expect(document.getElementById(errorId).textContent).toBe('This field is required.')
  })

  it('does not call the successful submit handler when values are invalid', () => {
    const onValidSubmit = vi.fn()
    render(<TestForm onValidSubmit={onValidSubmit} />)

    fireEvent.click(screen.getByRole('button', { name: 'Submit' }))

    expect(onValidSubmit).not.toHaveBeenCalled()
  })
})
