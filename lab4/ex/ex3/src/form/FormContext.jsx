import { createContext, useContext, useState } from 'react'
import { evaluateErrors } from './validation'

const FormContext = createContext(null)

export function FormProvider({ initialValues, rules, children }) {
  const [values, setValues] = useState(initialValues)
  const errors = evaluateErrors(values, rules)
  const isValid = Object.keys(errors).length === 0

  function updateField(name, value) {
    setValues((currentValues) => ({ ...currentValues, [name]: value }))
  }

  return (
    <FormContext.Provider value={{ values, rules, errors, isValid, updateField }}>
      {children}
    </FormContext.Provider>
  )
}

export function useFormContext() {
  const context = useContext(FormContext)

  if (!context) {
    throw new Error('useFormContext must be used inside a FormProvider.')
  }

  return context
}
