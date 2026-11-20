import './App.css'

export default function App() {
  return (
    <div className="app-shell">
      <AppHeader />
      <main className="home-panel">
        <p className="eyebrow">REACT ROUTER V7</p>
        <h1>Exercise 2</h1>
        <p>JavaScript setup for declarative routes and master–detail views.</p>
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
      <span className="header-caption">EXERCISES 1.2.1 &amp; 1.2.2</span>
    </header>
  )
}

function AppFooter() {
  return (
    <footer className="app-footer">
      <span>Declarative routes &amp; master–detail</span>
      <span>React + JavaScript</span>
    </footer>
  )
}
