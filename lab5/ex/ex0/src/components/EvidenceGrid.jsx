import EvidenceCard from './EvidenceCard'

export default function EvidenceGrid({ clips, page, pageSize = 6 }) {
  const safePageSize = Number.isInteger(pageSize) && pageSize > 0 ? pageSize : 6
  const totalPages = Math.ceil(clips.length / safePageSize) || 1
  const currentPage = Math.min(Math.max(1, page), totalPages)
  const startIdx = (currentPage - 1) * safePageSize
  const visibleItems = clips.slice(startIdx, startIdx + safePageSize)

  return (
    <div className="evidence-container">
      <div className="evidence-grid" aria-live="polite" aria-label={`Evidence page ${currentPage}`}>
        {visibleItems.map((clip) => <EvidenceCard key={clip._id} clip={clip} />)}
      </div>
      {visibleItems.length === 0 && <p className="empty-state">No evidence clips are available yet.</p>}
    </div>
  )
}
