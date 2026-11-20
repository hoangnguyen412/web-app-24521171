import { Route, Routes } from 'react-router'
import './App.css'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/people" element={<PeoplePage />} />
      <Route path="/people/:personId" element={<PersonRoutePlaceholder />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}

function HomePage() {
  return <Page title="People directory">Choose the people route to browse the directory.</Page>
}

function PeoplePage() {
  return <Page title="People">The people list will be added in a later task.</Page>
}

function PersonRoutePlaceholder() {
  return <Page title="Person detail">Route matched. Person data comes in a later task.</Page>
}

function NotFoundPage() {
  return <Page title="Page not found">This route does not exist.</Page>
}

function Page({ title, children }) {
  return (
    <div className="app-shell">
      <header className="app-header"><strong>LAB 4 · EXERCISE 2</strong></header>
      <main className="home-panel">
        <p className="eyebrow">REACT ROUTER V7</p>
        <h1>{title}</h1>
        <p>{children}</p>
      </main>
      <footer className="app-footer">React + JavaScript</footer>
    </div>
  )
}
