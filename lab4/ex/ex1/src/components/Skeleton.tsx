import './DetailPanel.css'

export default function Skeleton() {
  return (
    <main className="detail-panel skeleton" aria-busy="true" aria-live="polite">
      <h1>Loading person detail...</h1>
      <p className="skeleton__line" />
    </main>
  )
}
