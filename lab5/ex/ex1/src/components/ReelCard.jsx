import { useRef, useState } from 'react'
import { useReelAutoplay } from '../hooks/useReelAutoplay'

export default function ReelCard({ reel, root }) {
  const videoRef = useRef(null)
  const cardRef = useRef(null)
  const [endorsements, setEndorsements] = useState(reel.endorsements ?? 0)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  useReelAutoplay(videoRef, cardRef, root)

  async function endorse() {
    if (pending) return
    setPending(true)
    setError('')
    try {
      const response = await fetch(`/api/v2/reels/${reel._id}/endorse`, { method: 'PATCH' })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error?.message || 'Could not endorse this reel.')
      setEndorsements(result.endorsements)
    } catch (requestError) {
      setError(requestError.message || 'The API is unavailable.')
    } finally {
      setPending(false)
    }
  }

  return (
    <article className={`reel-card tint-${reel.tint}`} ref={cardRef} aria-label={`${reel.player}: ${reel.title}`}>
      <video ref={videoRef} className="reel-video" src={reel.video} muted loop playsInline preload="metadata" aria-label={`Demo video for ${reel.title}`} />
      <div className="video-shade" aria-hidden="true" />
      <div className="reel-topline"><a className="reel-brand" href="#top"><span className="brand-mark">S3</span> FIELDNOTES</a><span className="reel-counter">{reel.map} <i /> {reel.round}</span></div>
      <div className="reel-copy"><span className="player-label">POV / {reel.player.toUpperCase()}</span><h2>{reel.title}</h2><p>{reel.caption}</p><div className="reel-tags"><span>COMMUNITY RECORD</span><span>·</span><span>DEMO CLIP</span></div></div>
      <div className="reel-actions" aria-label="Clip actions">
        <button type="button" aria-label={`Endorse ${reel.title}`} onClick={endorse} disabled={pending}><span aria-hidden="true">♡</span><small>{endorsements} ENDORSEMENTS</small></button>
        <button type="button" aria-label={`Share ${reel.title}`} onClick={() => navigator.clipboard?.writeText(window.location.href).catch(() => {})}><span aria-hidden="true">↗</span><small>SHARE</small></button>
        <button type="button" aria-label="More clip information"><span aria-hidden="true">•••</span><small>DETAILS</small></button>
      </div>
      {error && <p className="endorse-error" role="alert">{error}</p>}
      <div className="reel-progress" aria-hidden="true"><span /></div>
    </article>
  )
}
