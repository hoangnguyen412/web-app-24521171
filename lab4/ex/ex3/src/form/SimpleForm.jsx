import { FormProvider, useFormContext } from './FormContext'

function FormContents({ children, onValidSubmit }) {
  const { values, isValid } = useFormContext()

  function handleSubmit(event) {
    event.preventDefault()

    if (isValid) {
      onValidSubmit?.({ ...values })
    }
  }

  return <form className="simple-form" onSubmit={handleSubmit}>{children}</form>
}

export default function SimpleForm({ initialValues, rules, onValidSubmit, children }) {
  return (
    <FormProvider initialValues={initialValues} rules={rules}>
      <FormContents onValidSubmit={onValidSubmit}>{children}</FormContents>
    </FormProvider>
  )
}
