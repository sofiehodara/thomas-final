import { Link } from 'react-router-dom'

export default function NotConnected() {
  return (
    <main className="g-page">
      <Link to="/" className="corner-btn top-left">Exit</Link>
      <section className="know-panel q-panel">
        <h1>Online play isn't connected yet</h1>
        <p>This site needs its Supabase keys to save profiles and run live games. See SETUP.md in the project folder.</p>
      </section>
    </main>
  )
}
