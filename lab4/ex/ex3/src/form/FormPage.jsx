import { useState } from 'react'
import InputField from './InputField'
import ShowData from './ShowData'
import SimpleForm from './SimpleForm'

const initialValues = { name: '', email: '' }
const rules = {
  name: { required: true },
  email: { required: true, email: true },
}

export default function FormPage() {
  const [submittedData, setSubmittedData] = useState(null)

  return (
    <section className="home-panel form-page">
      <p className="eyebrow">SPRINT 2 · FORM CONTEXT</p>
      <h1>Share your details</h1>
      <p>Enter a name and email address. The demo validates both fields before showing submitted data.</p>
      <SimpleForm initialValues={initialValues} rules={rules} onValidSubmit={setSubmittedData}>
        <InputField name="name" label="Name" autoComplete="name" />
        <InputField name="email" label="Email" type="email" autoComplete="email" />
        <button className="form-submit" type="submit">Submit form</button>
      </SimpleForm>
      <ShowData data={submittedData} />
    </section>
  )
}
