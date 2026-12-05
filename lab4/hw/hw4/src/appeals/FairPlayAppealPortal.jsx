import { useState } from 'react'
import { Link, Navigate, NavLink, Route, Routes, useLocation, useParams } from 'react-router'
import DossierView from './components/DossierView.jsx'
import { api, mode } from './api/client.js'

function RoutedDossier() {
  const { playerID } = useParams()
  return <DossierView key={playerID} playerId={playerID} />
}

export default function FairPlayAppealPortal() {
  const location = useLocation()
  const [resetting, setResetting] = useState(false)
  const [resetError, setResetError] = useState('')
  const isDemo = mode === 'demo'
  async function resetDemo() {
    if (resetting || !isDemo) return
    setResetting(true)
    try { await api.resetDemo(); window.location.reload() } catch (error) { setResetError(error.message); setResetting(false) }
  }
  return <div className="portal">
    <a className="skip-link" href="#main-content">Đến nội dung chính</a>
    <header className="topbar"><Link className="brand" to={`/dossier/himass${location.search}`}><span className="brand-mark">F</span><span>FAIR<span className="brand-accent">PLAY</span><small>APPEAL TRIBUNAL</small></span></Link><span className="header-label">LAB 04 <span>/</span> HOMEWORK 04 / SLIDE 33</span><span className="portal-status"><i /> Cổng xem xét kháng nghị</span></header>
    <section className="mode-banner" aria-label="Chế độ dữ liệu"><div><strong>{isDemo ? 'DEMO · Dữ liệu mô phỏng' : 'MONGODB · API thật / Nội dung mô phỏng'}</strong><p>{isDemo ? 'Không cần backend. Hồ sơ và đơn mẫu lưu trong trình duyệt; không gửi đến tổ chức nào.' : 'Dữ liệu lưu qua Express và MongoDB của bạn. Đây vẫn là tình huống học tập, không phải cổng giải đấu thật.'}</p></div><nav aria-label="Chuyển chế độ"><a aria-current={isDemo ? 'page' : undefined} href={`${location.pathname}?mode=demo`}>Bản demo</a><a aria-current={!isDemo ? 'page' : undefined} href={`${location.pathname}?mode=database`}>MongoDB thật</a>{isDemo && <button onClick={resetDemo} disabled={resetting}>{resetting ? 'Đang làm mới…' : 'Làm mới demo'}</button>}</nav>{resetError && <p role="alert">{resetError}</p>}</section>
    <div className="workspace"><aside className="sidebar"><p className="eyebrow">WORKSPACE</p><h2>Hồ sơ xem xét</h2><nav aria-label="Hồ sơ tuyển thủ">{[{ id: 'himass', name: 'Himass', code: 'HIM-001', initials: 'HM' }, { id: 'tanvuu', name: 'TanVuu', code: 'TAN-002', initials: 'TV' }].map(player => <NavLink aria-label={`Mở hồ sơ ${player.name}`} key={player.id} to={`/dossier/${player.id}${location.search}`} className={({ isActive }) => `dossier-link ${isActive ? 'active' : ''}`}><span className={`avatar small ${player.id}`}>{player.initials}</span><span><b>{player.name}</b><small>SIM-{player.code}</small></span><span className="nav-arrow">↗</span></NavLink>)}</nav><div className="sidebar-note"><span>◇</span><h3>Minh bạch từ dữ liệu</h3><p>Đọc hồ sơ, đối chiếu mức xử lý và gửi ý kiến trước hạn SLA.</p><p>Mọi chi tiết vụ việc và mức phạt trên trang đều là giả định. Không phải cáo buộc hoặc phán quyết thật.</p></div></aside>
      <main id="main-content" tabIndex={-1}><Routes><Route path="/" element={<Navigate to={`/dossier/himass${location.search}`} replace />} /><Route path="/dossier/:playerID" element={<RoutedDossier />} /><Route path="*" element={<div className="state-panel"><p className="eyebrow">404 / ROUTE</p><h1>Trang không tồn tại</h1><Link to={`/dossier/himass${location.search}`}>Mở hồ sơ Himass</Link></div>} /></Routes></main>
    </div><footer><span>FAIRPLAY / MÔ PHỎNG HỌC TẬP · KHÔNG PHẢI CỔNG GIẢI ĐẤU THẬT</span><span>React · Context · Absolute-clock SLA</span></footer>
  </div>
}
