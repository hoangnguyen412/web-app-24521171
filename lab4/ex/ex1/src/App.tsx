import { lazy, Suspense } from 'react'
import Skeleton from './components/Skeleton'

const PersonDetail = lazy(() => import('./pages/PersonDetail'))

export default function App() {
  const path = window.location.pathname

  if (path === '/person/1') {
    return (
      <Suspense fallback={<Skeleton />}>
        <PersonDetail />
      </Suspense>
    )
  }

  if (path === '/') {
    return (
      <main>
        <h1>Exercise 1.1</h1>
        <p>Performance and resiliency demo</p>
        <a href="/person/1">Open person detail</a>
      </main>
    )
  }

  return (
    <main>
      <h1>Route not found</h1>
      <a href="/">Return home</a>
    </main>
  )
}
