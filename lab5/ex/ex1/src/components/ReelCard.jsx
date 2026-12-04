import { useRef } from 'react'
import { useReelAutoplay } from '../hooks/useReelAutoplay'

export default function ReelCard({ reel, root }) {
  const videoRef = useRef(null)
  const cardRef = useRef(null)
  useReelAutoplay(videoRef, cardRef, root)

  return (
    <article className={`reel-card tint-${reel.tint}`} ref={cardRef} aria-label={`${reel.player}: ${reel.title}`}>
      <video ref={videoRef} className="reel-video" src={reel.video} muted loop playsInline preload="metadata" aria-label={`Demo video for ${reel.title}`} />
      <div className="video-shade" aria-hidden="true" />
      <div className="reel-topline"><a className="reel-brand" href="#top"><span className="brand-mark">S3</span> FIELDNOTES</a><span className="reel-counter">{reel.map} <i /> {reel.round}</span></div>
      <div className="reel-copy"><span className="player-label">POV / {reel.player.toUpperCase()}</span><h2>{reel.title}</h2><p>{reel.caption}</p><div className="reel-tags"><span>COMMUNITY RECORD</span><span>·</span><span>DEMO CLIP</span></div></div>
      <div className="reel-actions" aria-label="Clip actions">
        <button type="button" aria-label={`Like ${reel.title}`}><span aria-hidden="true">♡</span><small>APPRECIATE</small></button>
        <button type="button" aria-label={`Share ${reel.title}`} onClick={() => navigator.clipboard?.writeText(window.location.href).catch(() => {})}><span aria-hidden="true">↗</span><small>SHARE</small></button>
        <button type="button" aria-label="More clip information"><span aria-hidden="true">•••</span><small>DETAILS</small></button>
      </div>
      <div className="reel-progress" aria-hidden="true"><span /></div>
    </article>
  )
}
