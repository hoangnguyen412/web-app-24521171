export default function ShowData({ data }) {
  if (!data) {
    return null
  }

  return (
    <section className="show-data" aria-labelledby="submitted-data-title">
      <h2 id="submitted-data-title">Submitted form data</h2>
      <pre>{JSON.stringify(data, null, 2)}</pre>
    </section>
  )
}
