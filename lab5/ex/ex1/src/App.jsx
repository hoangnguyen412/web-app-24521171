import { useEffect, useState } from 'react'
import ReelCard from './components/ReelCard'

export default function App() {
  const [reels, setReels] = useState([])
  const [status, setStatus] = useState('loading')

  useEffect(() => {
    const controller = new AbortController()
    fetch('/api/v2/reels', { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error('Could not load reels from the API.')
        return response.json()
      })
      .then((items) => { setReels(items); setStatus('ready') })
      .catch((error) => {
        if (error.name !== 'AbortError') setStatus(error.message || 'Could not connect to the reels API.')
      })
    return () => controller.abort()
  }, [])

  return (
    <div className="reels-app" id="top">
      <header className="desktop-header"><a href="#top" className="wordmark"><span>S3</span> FIELDNOTES</a><p>INDEPENDENT COMMUNITY EVIDENCE ARCHIVE</p><span className="header-index">REELS / 01</span></header>
      <main className="reel-feed" aria-label="Vertical evidence reels">
        {status === 'loading' && <p className="api-message" role="status">Loading reels from the archive…</p>}
        {status !== 'loading' && status !== 'ready' && <p className="api-message" role="alert">{status}. Start the API and MongoDB, then reload.</p>}
        {status === 'ready' && reels.length === 0 && <p className="api-message" role="status">No reels yet. Run the seed command.</p>}
        {reels.map((reel) => <ReelCard key={reel._id} reel={reel} root={null} />)}
      </main>
      <div className="feed-hint" aria-hidden="true">SCROLL TO EXPLORE <span>↓</span></div>
    </div>
  )
}
