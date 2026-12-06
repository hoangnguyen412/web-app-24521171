import { RecoilTelemetryHud } from './RecoilTelemetryHud.jsx';
import { ReelVideo } from './ReelVideo.jsx';

export function ReelCard({ reel, index, total, zone }) {
  return <article className="reel" aria-label={`${reel.player}: ${reel.title}`}>
    <ReelVideo src={reel.videoSrc} title={reel.title} />
    <div className="reel-shade" />
    <header className="reel-top">
      <span className="eyebrow">FRAME ARCHIVE <span className="live-dot" /></span>
      <span className="clip-count">{String(index + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}</span>
    </header>
    <div className="viewfinder" aria-hidden="true"><span>+ </span><div className="reticle" /><span> SYNTHETIC SIGNAL</span></div>
    <div className="reel-content">
      <div className="tags"><span className="demo-tag">DEMO · NOT EVIDENCE</span><span className="source-tag">SOURCE {reel.sourceFps} FPS</span></div>
      <p className="clip-category">{reel.stage} <span> / </span> UI test sequence</p>
      <h2>{reel.title}</h2>
      <p className="player"><span className="avatar">{reel.player.slice(0, 1)}</span> {reel.player} <span className="muted">· fixture tag</span></p>
      <RecoilTelemetryHud telemetry={reel.telemetry} zone={zone} />
      <details className="provenance"><summary>Clip provenance & limitations</summary><p>{reel.provenance.video} {reel.provenance.telemetry} Player and stage tags are fictional associations for filter testing. No handcam, gameplay or audio evidence.</p></details>
      <p className="scroll-hint">↓ SCROLL TO NEXT CLIP <span>LAB 05 / HW 01</span></p>
    </div>
  </article>;
}
