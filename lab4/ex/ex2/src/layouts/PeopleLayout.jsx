import { Link, NavLink, Outlet } from 'react-router'

export default function PeopleLayout() {
  return (
    <div className="app-shell">
      <header className="app-header">
        <Link className="brand" to="/">
          <span className="brand-mark" aria-hidden="true">W</span>
          <span className="brand-copy">
            <span>Web Application Development</span>
            <span className="brand-lab">LAB 4</span>
          </span>
        </Link>
        <nav className="main-nav" aria-label="Main navigation">
          <NavLink to="/" end className={({ isActive }) => isActive ? 'active' : ''}>Home</NavLink>
          <NavLink to="/people" className={({ isActive }) => isActive ? 'active' : ''}>People</NavLink>
        </nav>
      </header>
      <main className="app-content"><Outlet /></main>
      <footer className="app-footer">
        <span>Declarative routes &amp; master–detail</span>
        <span>React + JavaScript</span>
      </footer>
    </div>
  )
}
