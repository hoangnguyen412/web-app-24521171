import { Route, Routes } from 'react-router'
import PeopleLayout from './layouts/PeopleLayout'
import { people } from './data/people'
import PersonDetail from './pages/PersonDetail'
import FormPage from './form/FormPage'
import ChannelSwitcher from './forum/ChannelSwitcher'
import './App.css'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<PeopleLayout />}>
        <Route index element={<HomePage />} />
        <Route path="people" element={<PeoplePage />} />
        <Route path="people/:personId" element={<PersonDetail people={people} />} />
        <Route path="form" element={<FormPage />} />
        <Route path="forum" element={<ChannelSwitcher />} />
      </Route>
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}

function HomePage() {
  return <Page title="People directory">Select a person from the list to view their details.</Page>
}

function PeoplePage() {
  return <Page title="Choose a person">Select someone from the master list.</Page>
}

function NotFoundPage() {
  return <Page title="Page not found">This route does not exist.</Page>
}

function Page({ title, children }) {
  return (
    <section className="home-panel">
      <p className="eyebrow">REACT ROUTER V7</p>
      <h1>{title}</h1>
      <p>{children}</p>
    </section>
  )
}
