import { useState } from 'react'
import { useAppState } from '../context/AppProvider'
import { evidenceClips } from '../data/evidenceClips'
import EvidenceGrid from '../components/EvidenceGrid'
import Pagination from '../components/Pagination'

const PAGE_SIZE = 6

export default function EvidencePage() {
  const [page, setPage] = useState(1)
  const { activeTab } = useAppState()
  const clips = activeTab === 'reels' ? evidenceClips : evidenceClips.filter((clip) => clip.player === activeTab)
  const totalPages = Math.ceil(clips.length / PAGE_SIZE) || 1
  const currentPage = Math.min(page, totalPages)

  return (
    <main className="main-content">
      <section className="intro-row" aria-labelledby="archive-title">
        <div>
          <p className="eyebrow">COMMUNITY EVIDENCE ARCHIVE <span>／ S3T LAB 5</span></p>
          <h1 id="archive-title">Every moment,<br /><em>on the record.</em></h1>
          <p className="intro-copy">An independent archive of match POV and community evidence for Himass and TanVuu.</p>
        </div>
        <aside className="archive-note"><span className="note-icon">✳</span><p>OPEN ARCHIVE<br /><strong>Evidence stays<br />in the spotlight.</strong></p><span className="note-foot">COMMUNITY LED · 2026</span></aside>
      </section>

      <section className="archive-section" aria-labelledby="evidence-heading">
        <div className="section-heading">
          <div><p className="eyebrow">THE RECORD</p><h2 id="evidence-heading">Evidence clips <span>({clips.length.toString().padStart(2, '0')})</span></h2></div>
          <span className="archive-status"><i /> ARCHIVE OPEN</span>
        </div>
        <EvidenceGrid clips={clips} page={currentPage} pageSize={PAGE_SIZE} />
        <Pagination page={currentPage} totalPages={totalPages} onPageChange={setPage} />
      </section>
      <footer className="page-footer"><span>COMMUNITY ARCHIVE · INDEPENDENTLY MAINTAINED</span><span>Match records are demo content for this lab.</span></footer>
    </main>
  )
}
