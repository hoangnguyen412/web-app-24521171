import { reels } from './data/reels'
import ReelCard from './components/ReelCard'

export default function App() {
  return (
    <div className="reels-app" id="top">
      <header className="desktop-header"><a href="#top" className="wordmark"><span>S3</span> FIELDNOTES</a><p>INDEPENDENT COMMUNITY EVIDENCE ARCHIVE</p><span className="header-index">REELS / 01</span></header>
      <main className="reel-feed" aria-label="Vertical evidence reels">
        {reels.map((reel) => <ReelCard key={reel._id} reel={reel} root={null} />)}
      </main>
      <div className="feed-hint" aria-hidden="true">SCROLL TO EXPLORE <span>↓</span></div>
    </div>
  )
}
