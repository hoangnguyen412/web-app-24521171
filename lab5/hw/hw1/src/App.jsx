import reels from '../public/fixtures/reels.json';
import { ReelCard } from './components/ReelCard.jsx';
import { ContextPanel } from './components/ContextPanel.jsx';

export default function App() {
  const zone = { label: 'Demo Asia', baselineRecoilDeg: 12 };
  return <div className="app-shell">
    <aside className="sidebar" aria-label="Archive controls">
      <div><div className="brand"><span className="brand-mark">⌗</span> frame<span className="muted">.</span><small>REELS</small></div><div className="project-name">The telemetry archive</div></div>
      <div className="sidebar-footer"><span className="mode-label">● DEMO ARCHIVE</span><p>Synthetic footage & telemetry.<br />No verified handcam evidence.</p></div>
    </aside>
    <main className="feed" id="reels-feed" tabIndex={0} aria-label="Vertical telemetry reels">{reels.map((reel, index) => <ReelCard key={reel._id} reel={reel} index={index} total={reels.length} zone={zone} />)}</main>
    <ContextPanel />
  </div>;
}
