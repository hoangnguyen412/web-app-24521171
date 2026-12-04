export default function EvidenceCard({ clip }) {
  return (
    <article className={`evidence-card accent-${clip.accent}`}>
      <div className="card-visual" aria-hidden="true">
        <span className="visual-grid" />
        <span className="visual-map">{clip.map}</span>
        <span className="visual-signal">● LIVE ARCHIVE</span>
        <span className="visual-mark">{clip.player === 'Himass' ? 'H' : 'T'}</span>
        <span className="visual-round">{clip.round}</span>
      </div>
      <div className="card-copy">
        <span className="player-tag">{clip.player}</span>
        <h3>{clip.title}</h3>
        <p>{clip.description}</p>
      </div>
    </article>
  )
}
