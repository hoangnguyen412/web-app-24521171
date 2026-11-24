import { useParams } from 'react-router'
import NotFoundState from '../components/NotFoundState'

export default function PersonDetail({ people }) {
  const { personId } = useParams()
  const person = people.find((entry) => entry.id === personId)

  if (!person) {
    return <NotFoundState />
  }

  return (
    <article className="person-detail">
      <p className="eyebrow">PERSON PROFILE</p>
      <h1>{person.name}</h1>
      <dl className="person-details">
        <dt>Name:</dt>
        <dd>{person.name}</dd>
        <dt>Role:</dt>
        <dd>{person.role}</dd>
      </dl>
    </article>
  )
}
