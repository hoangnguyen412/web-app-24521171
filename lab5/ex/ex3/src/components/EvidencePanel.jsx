import { useState } from 'react'
import { Search, ShieldCheck, Video } from 'lucide-react'
import { queryEvidenceClips } from '../data/evidenceClips'
import styles from './EvidencePanel.module.css'

export default function EvidencePanel({ clips }) {
  const [player, setPlayer] = useState('')
  const results = queryEvidenceClips(clips, player)
  return <aside className={styles.panel} aria-label="Evidence clips and FPS telemetry">
    <div className={styles.heading}><span className={styles.icon}><Video size={17} /></span><div><p>AGENT SEARCH</p><h2>Evidence index</h2></div><span className={styles.readonly}><ShieldCheck size={13} /> READ ONLY</span></div>
    <label className={styles.search}><Search size={16} /><span className="sr-only">Search by player</span><input value={player} onChange={(event) => setPlayer(event.target.value)} placeholder="Try Himass or TanVuu" /></label>
    <p className={styles.hint}>Handcam clips and FPS telemetry by player</p>
    <div className={styles.results} aria-live="polite" aria-relevant="additions text">
      {!player.trim() && <p className={styles.empty}>Enter a player name to explore evidence.</p>}
      {player.trim() && results.length === 0 && <p className={styles.empty}>No matching evidence found.</p>}
      {results.map((clip) => <article className={styles.clip} key={clip._id}>
        <div className={styles.clipTop}><span>{clip.source === 'handcam' ? 'HANDCAM' : 'FPS TELEMETRY'}</span><small>{clip.map} · R{clip.round}</small></div>
        <h3>{clip.title}</h3><p>{clip.player}</p>
        <div className={styles.metrics}><span><b>{clip.fps.average}</b> avg FPS</span><span><b>{clip.fps.minimum}</b> min</span><span><b>{clip.fps.droppedFrames}</b> drops</span></div>
      </article>)}
    </div>
    <p className={styles.footnote}>Sample index for the lab. Search never changes data.</p>
  </aside>
}
