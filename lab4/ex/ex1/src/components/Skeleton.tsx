import './Skeleton.css'

export default function Skeleton() {
  return (
    <main className="skeleton">
      <p>Loading person detail...</p>
      <div className="skeleton__block skeleton__block--heading" />
      <div className="skeleton__block skeleton__block--line" />
    </main>
  )
}
