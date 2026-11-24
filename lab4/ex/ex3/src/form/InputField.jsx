import { useId } from 'react'
import { useFormContext } from './FormContext'

export default function InputField({ name, label, type = 'text', autoComplete }) {
  const id = useId()
  const errorId = `${id}-error`
  const { values, errors, updateField } = useFormContext()
  const error = errors[name]

  return (
    <div className="form-field">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        name={name}
        type={type}
        autoComplete={autoComplete}
        value={values[name] ?? ''}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        onChange={(event) => updateField(name, event.target.value)}
      />
      {error && <p className="field-error" id={errorId} role="alert">{error}</p>}
    </div>
  )
}
