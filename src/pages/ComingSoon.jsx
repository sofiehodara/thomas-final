import { Link } from 'react-router-dom'

// Temporary stand-in until each page is built.
export default function ComingSoon({ title }) {
  return (
    <main className="coming-soon">
      <h1>{title}</h1>
      <p>Coming soon.</p>
      <Link className="corner-btn" style={{ position: 'static' }} to="/">Home</Link>
    </main>
  )
}
