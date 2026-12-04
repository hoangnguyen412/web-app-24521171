import { useAppDispatch, useAppState } from './context/AppProvider'
import ThemeToggle from './components/ThemeToggle'
import EvidencePage from './pages/EvidencePage'

export default function App() {
  const { activeTab } = useAppState()
  const dispatch = useAppDispatch()

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="#top" aria-label="Open evidence archive home"><span className="brand-symbol">S<span>3</span></span><span>FIELDNOTES<small>INDEPENDENT EVIDENCE ARCHIVE</small></span></a>
        <nav className="main-nav" aria-label="Main navigation">
          <button className={activeTab === 'reels' ? 'active' : ''} onClick={() => dispatch({ type: 'SET_ACTIVE_TAB', tab: 'reels' })}>All evidence</button>
          <button className={activeTab === 'Himass' ? 'active' : ''} onClick={() => dispatch({ type: 'SET_ACTIVE_TAB', tab: 'Himass' })}>Himass</button>
          <button className={activeTab === 'TanVuu' ? 'active' : ''} onClick={() => dispatch({ type: 'SET_ACTIVE_TAB', tab: 'TanVuu' })}>TanVuu</button>
        </nav>
        <ThemeToggle />
      </header>
      <EvidencePage />
    </div>
  )
}
