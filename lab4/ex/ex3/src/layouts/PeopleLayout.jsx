import { Link, NavLink, Outlet } from 'react-router'
import { people } from '../data/people'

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
          <NavLink to="/form" className={({ isActive }) => isActive ? 'active' : ''}>Form</NavLink>
          <NavLink to="/forum" className={({ isActive }) => isActive ? 'active' : ''}>Forum</NavLink>
        </nav>
      </header>
      <main className="app-content">
        <div className="people-grid">
          <aside className="master-panel">
            <h2>People</h2>
            <ul aria-label="People">
              {people.map((person) => (
                <li key={person.id}>
                  <NavLink className={({ isActive }) => isActive ? 'person-link active' : 'person-link'} to={`/people/${person.id}`}>
                    <span className="person-name">{person.name}</span>
                    <span className="person-role">{person.role}</span>
                  </NavLink>
                </li>
              ))}
            </ul>
          </aside>
          <section className="detail-panel"><Outlet /></section>
        </div>
      </main>
      <footer className="app-footer">
        <span>Declarative routes &amp; master–detail</span>
        <span>React + JavaScript</span>
      </footer>
    </div>
  )
}
