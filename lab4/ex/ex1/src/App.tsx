import { lazy, Suspense } from 'react'
import Skeleton from './components/Skeleton'
import './App.css'

const PersonDetail = lazy(() => import('./pages/PersonDetail'))

export default function App() {
  const path = window.location.pathname

  if (path === '/person/1') {
    return (
      <div className="app-shell">
        <AppHeader />
        <div className="app-content">
          <Suspense fallback={<Skeleton />}>
            <PersonDetail />
          </Suspense>
        </div>
        <AppFooter />
      </div>
    )
  }

  if (path === '/') {
    return (
      <div className="app-shell">
        <AppHeader />
        <main className="home-panel">
          <p className="eyebrow">PERFORMANCE &amp; RESILIENCY</p>
          <h1>Exercise 1.1</h1>
          <p>Explore route-level code splitting and resilient loading in React.</p>
          <a className="primary-link" href="/person/1">Open person detail <span aria-hidden="true">→</span></a>
        </main>
        <AppFooter />
      </div>
    )
  }

  return (
    <div className="app-shell">
      <AppHeader />
      <main className="home-panel">
        <p className="eyebrow">404</p>
        <h1>Route not found</h1>
        <a className="primary-link" href="/">Return home</a>
      </main>
      <AppFooter />
    </div>
  )
}

function AppHeader() {
  return (
    <header className="app-header">
      <a className="brand" href="/">
        <span className="brand-mark" aria-hidden="true">W</span>
        <span className="brand-copy">
          <span>Web Application Development</span>
          <span className="brand-lab">LAB 4</span>
        </span>
      </a>
      <span className="header-caption">EXERCISE 1.1</span>
    </header>
  )
}

function AppFooter() {
  return (
    <footer className="app-footer">
      <span>Performance &amp; Resiliency Architectural Upgrades</span>
      <span>React + TypeScript</span>
    </footer>
  )
}
