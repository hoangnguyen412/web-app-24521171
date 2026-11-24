import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { FormProvider, useFormContext } from './FormContext'
import { evaluateErrors } from './validation'

afterEach(cleanup)

const rules = {
  name: { required: true },
  email: { required: true, email: true },
}

function FormStateProbe() {
  const { values, errors, isValid, updateField } = useFormContext()

  return (
    <div>
      <output aria-label="Current values">{JSON.stringify(values)}</output>
      <output aria-label="Current errors">{JSON.stringify(errors)}</output>
      <output aria-label="Form validity">{String(isValid)}</output>
      <button type="button" onClick={() => updateField('name', 'Ada')}>Set name</button>
      <button type="button" onClick={() => updateField('email', 'ada@example.com')}>Set email</button>
    </div>
  )
}

describe('synchronous form validation contract', () => {
  it('calculates required and email errors from values and rules', () => {
    expect(evaluateErrors({ name: '', email: 'not-an-email' }, rules)).toEqual({
      name: 'This field is required.',
      email: 'Enter a valid email address.',
    })
  })

  it('updates values, errors, and validity together when a field changes', () => {
    render(
      <FormProvider initialValues={{ name: '', email: '' }} rules={rules}>
        <FormStateProbe />
      </FormProvider>,
    )

    expect(screen.getByLabelText('Form validity').textContent).toBe('false')
    fireEvent.click(screen.getByRole('button', { name: 'Set name' }))
    expect(screen.getByLabelText('Current errors').textContent).toBe(
      JSON.stringify({ email: 'This field is required.' }),
    )
    fireEvent.click(screen.getByRole('button', { name: 'Set email' }))
    expect(screen.getByLabelText('Form validity').textContent).toBe('true')
    expect(screen.getByLabelText('Current errors').textContent).toBe('{}')
  })
})
