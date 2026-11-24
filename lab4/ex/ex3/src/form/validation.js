export function evaluateErrors(values, rules) {
  const errors = {}

  Object.entries(rules).forEach(([fieldName, fieldRules]) => {
    const value = values[fieldName] ?? ''

    if (fieldRules.required && !value.trim()) {
      errors[fieldName] = 'This field is required.'
      return
    }

    if (fieldRules.email && value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      errors[fieldName] = 'Enter a valid email address.'
    }
  })

  return errors
}
