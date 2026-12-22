import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <main className="page nothing">
      <h1>Nothing grows here</h1>
      <p>This page was never written.</p>
      <Link className="btn btn-main" to="/archive">Back to the verses</Link>
    </main>
  )
}
