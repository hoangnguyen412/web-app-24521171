import { Link, Navigate, Route, Routes, useLocation } from 'react-router'
import SwipeDeck from './swipe/SwipeDeck.jsx'
import FairPlayAppealPortal from './appeals/FairPlayAppealPortal.jsx'
import './swipe/styles.css'
import './appeals/styles.css'
import './shell.css'

export default function App() {
  const location = useLocation()
  return <>
    <header className="hw4-shell"><div><strong>LAB 04 / HW 04</strong><p>Bản độc lập đối chiếu code contracts slide 31–33 · tái sử dụng HW1/HW2</p></div><nav aria-label="Chuyển contract HW4"><Link to={`/swipe${location.search}`} aria-current={location.pathname === '/swipe' ? 'page' : undefined}>SwipeDeck · 31–32</Link><Link to={`/dossier/himass${location.search}`} aria-current={location.pathname.startsWith('/dossier/') ? 'page' : undefined}>FairPlay · 33</Link></nav></header>
    <Routes>
      <Route path="/" element={<Navigate to={`/swipe${location.search}`} replace />} />
      <Route path="/swipe" element={<div className="hw4-swipe"><SwipeDeck /></div>} />
      <Route path="*" element={<div className="hw4-appeals"><FairPlayAppealPortal /></div>} />
    </Routes>
  </>
}
