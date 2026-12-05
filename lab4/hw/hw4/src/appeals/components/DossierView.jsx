import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { api, getSessionId, mode } from '../api/client.js'
import { computeMatrix } from '../../../shared/appeals/contracts.js'
import { useAppealSlaTimer } from '../hooks/useAppealSlaTimer.js'
import { AppealProvider } from '../form/AppealContext.jsx'
import AppealForm from '../form/AppealForm.jsx'

const levels = { HIGH: 'Chênh lệch cao', ELEVATED: 'Cao hơn tham chiếu', WITHIN: 'Trong mức tham chiếu', UNKNOWN: 'Chưa đủ dữ liệu' }
function duration(ms) {
  const seconds = Math.ceil(ms / 1000)
  return [Math.floor(seconds / 86400), Math.floor(seconds / 3600) % 24, Math.floor(seconds / 60) % 60, seconds % 60].map(value => String(value).padStart(2, '0'))
}

function DossierContent({ dossier, sessionId, appeals, onReload }) {
  const matrix = useMemo(() => computeMatrix(dossier), [dossier])
  const clock = useAppealSlaTimer(dossier.deadlineEpochMs)
  const [days, hours, minutes, seconds] = duration(clock.remainingMs)
  const deadline = new Date(dossier.deadlineEpochMs).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', hour12: false })
  return <>
    <div className="page-heading"><div><p className="eyebrow">TRIBUNAL / HỒ SƠ CÁ NHÂN</p><h1>Quyền được <span>xem xét lại.</span></h1></div><span className="case-code">{dossier.caseId}</span></div>
    <section className="case-hero" aria-label={`Hồ sơ ${dossier.playerName}`}><div className={`avatar large ${dossier._id}`}>{dossier.initials}</div><div className="hero-copy"><p className="eyebrow">PLAYER DOSSIER · TÌNH HUỐNG MẪU</p><h2>{dossier.playerName}<span>{dossier.teamLabel}</span></h2><p>{dossier.summary}</p></div><div className="sanction"><span>MỨC XỬ LÝ GIẢ ĐỊNH</span><strong>{dossier.sanctionDays}<small>ngày</small></strong><span>{dossier.ruleRef}</span></div></section>
    <div className="content-grid"><div className="case-details">
      <section className="panel"><div className="section-heading"><div><p className="eyebrow">01 / DISPROPORTIONALITY</p><h2>Ma trận tương xứng</h2></div><span className="subtle-badge">DERIVED DATA</span></div><p className="section-description">So sánh mức giả định với các mốc minh họa. Kết quả chỉ hỗ trợ đọc dữ liệu, không thay thế quyết định xem xét.</p><div className="table-scroll" tabIndex={0} role="region" aria-label="Bảng so sánh tính tương xứng"><table><caption className="sr-only">Ma trận so sánh mức xử lý mẫu với khung tham chiếu</caption><thead><tr><th scope="col">Khung tham chiếu</th><th scope="col">Số ngày</th><th scope="col">Tỷ lệ</th><th scope="col">Đánh giá mẫu</th></tr></thead><tbody>{matrix.map(row => <tr key={row.id}><th scope="row"><span>{row.label}</span><small>{row.rationale}</small></th><td>{row.referenceDays}</td><td className="ratio">{row.ratio === null ? 'N/A' : `${row.ratio.toFixed(2)}×`}<small>{row.deltaDays > 0 ? '+' : ''}{row.deltaDays} ngày</small></td><td><span className={`level ${row.level.toLowerCase()}`}>{levels[row.level]}</span></td></tr>)}</tbody></table></div><p className="formula">Tỷ lệ = mức xử lý / mốc tham chiếu · ≥2×: chênh lệch cao · &gt;1×: cao hơn · ≤1×: trong mức. Công thức do bài triển khai lựa chọn.</p></section>
      <section className="panel"><div className="section-heading"><div><p className="eyebrow">02 / CASE MATERIALS</p><h2>Tài liệu & trình tự</h2></div><span className="subtle-badge">MÔ PHỎNG</span></div><div className="evidence-grid">{dossier.evidence.map(item => <article className="evidence-card" key={item.id}><span className="file-icon">▤</span><small>{item.kind}</small><h3>{item.title}</h3><p>{item.description}</p></article>)}</div><ol className="timeline">{dossier.timeline.map((item, index) => <li key={item.id}><span>{String(index + 1).padStart(2, '0')}</span><div><h3>{item.title}</h3><p>{item.detail}</p></div></li>)}</ol></section>
      <section className="panel appeal-panel" aria-labelledby="appeal-title"><div className="section-heading"><div><p className="eyebrow">03 / YOUR APPEAL</p><h2 id="appeal-title">Đề nghị xem xét lại</h2></div><span className="subtle-badge">CONTEXT FORM</span></div><p className="section-description">Trình bày lý do và thông tin bổ sung. Không sử dụng dữ liệu nhạy cảm trong bài demo.</p>{clock.expired && !appeals.length && <p className="deadline-warning" role="status">Hồ sơ đã hết hạn tiếp nhận. Bạn có thể đọc hồ sơ, nhưng không gửi đơn mới.</p>}<AppealProvider dossier={dossier} sessionId={sessionId} existingAppeal={appeals[0]} clock={clock} onReload={onReload}><AppealForm /></AppealProvider></section>
    </div><aside className="case-aside"><section className={`sla-panel ${clock.expired ? 'expired' : ''}`} aria-labelledby="sla-heading"><p className="eyebrow">APPEAL WINDOW</p><h2 id="sla-heading">{clock.expired ? 'Đã đóng tiếp nhận' : 'Thời gian còn lại'}</h2><div className="countdown" aria-label={`${days} ngày ${hours} giờ ${minutes} phút ${seconds} giây`}>{[[days, 'NGÀY'], [hours, 'GIỜ'], [minutes, 'PHÚT'], [seconds, 'GIÂY']].map(([value, label]) => <div key={label}><strong>{value}</strong><small>{label}</small></div>)}</div><p className="deadline-label">Hạn: <time dateTime={new Date(dossier.deadlineEpochMs).toISOString()}>{deadline}</time><br />Giờ Việt Nam (UTC+7)</p><div className={`clock-state ${clock.syncStatus}`} role="status">{clock.syncStatus === 'synced' ? `● Đã đồng bộ ${mode === 'demo' ? 'đồng hồ demo' : 'đồng hồ server'}` : clock.syncStatus === 'syncing' ? '◌ Đang đồng bộ đồng hồ…' : '○ Chưa thể đồng bộ. Tạm khóa gửi đơn.'}</div><button className="sync-button" onClick={clock.resync} disabled={clock.syncStatus === 'syncing'}>↻ Đồng bộ lại</button><p className="timer-note">Tính từ timestamp tuyệt đối. Tự đồng bộ lại khi quay về tab; không đếm bằng số tick.</p></section><section className="aside-note"><span>↗</span><h3>Một quy trình, ba bước</h3><ol><li>Đọc dữ liệu và mốc tham chiếu.</li><li>Giải trình cụ thể, có căn cứ.</li><li>Gửi trước hạn và lưu biên nhận.</li></ol><p>Trạng thái RECEIVED chỉ xác nhận tiếp nhận. Ứng dụng không tự xử thắng/thua kháng nghị.</p></section></aside></div>
  </>
}

export default function DossierView({ playerId }) {
  const [sessionId] = useState(getSessionId)
  const [data, setData] = useState(null)
  const [error, setError] = useState(null)
  const [revision, setRevision] = useState(0)
  const location = useLocation()
  const reload = useCallback(() => setRevision(value => value + 1), [])
  useEffect(() => {
    const controller = new AbortController()
    setData(null)
    setError(null)
    Promise.all([api.getDossier(playerId, { signal: controller.signal }), api.getAppeals(playerId, sessionId, { signal: controller.signal })])
      .then(([dossier, appeals]) => { if (!controller.signal.aborted) setData({ dossier, appeals }) })
      .catch(err => { if (!controller.signal.aborted) setError(err) })
    return () => controller.abort()
  }, [playerId, sessionId, revision])
  if (error) return <section className="state-panel"><p className="eyebrow">{error.status === 404 ? '404 / DOSSIER' : 'CONNECTION'}</p><h1>{error.status === 404 ? 'Không tìm thấy hồ sơ' : 'Chưa thể tải dữ liệu'}</h1><p role="alert">{error.message}</p>{error.status === 404 ? <><p>Nếu dùng MongoDB, hãy chạy seed trước. Chọn một hồ sơ có sẵn.</p><Link to={`/dossier/himass${location.search}`}>Hồ sơ Himass</Link></> : <button className="primary" onClick={reload}>Thử tải lại</button>}{mode !== 'demo' && <a className="open-demo" href={`${location.pathname}?mode=demo`}>Chưa cấu hình dịch vụ? Mở bản demo</a>}</section>
  if (!data) return <div className="state-panel loading" role="status"><span className="loading-symbol">◌</span><h1>Đang mở hồ sơ…</h1><p>Đọc dữ liệu {mode === 'demo' ? 'mô phỏng trong trình duyệt' : 'từ API Express'}.</p></div>
  return <DossierContent key={`${playerId}:${revision}`} dossier={data.dossier} appeals={data.appeals} sessionId={sessionId} onReload={reload} />
}
