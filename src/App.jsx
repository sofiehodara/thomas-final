import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import Home from './pages/Home.jsx'
import Guess from './pages/Guess.jsx'
import Quiz from './pages/Quiz.jsx'
import Deck from './pages/Deck.jsx'
import About from './pages/About.jsx'
import Profile from './pages/Profile.jsx'
import NotConnected from './components/NotConnected.jsx'
import { useProfile } from './state/ProfileContext.jsx'

// Playing and the deck need a signed-in profile; anyone without one is sent to sign in first.
function RequireProfile({ children }) {
  const { configured, ready, profile } = useProfile()
  const { pathname } = useLocation()
  if (!configured) return <NotConnected />
  if (!ready) return <main className="g-page"><p className="note">Loading…</p></main>
  return profile ? children : <Navigate to="/profile" replace state={{ from: pathname }} />
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/guess" element={<RequireProfile><Guess /></RequireProfile>} />
      <Route path="/quiz" element={<RequireProfile><Quiz /></RequireProfile>} />
      <Route path="/quiz/:gameId" element={<RequireProfile><Quiz /></RequireProfile>} />
      <Route path="/deck" element={<RequireProfile><Deck /></RequireProfile>} />
      <Route path="/about" element={<About />} />
      <Route path="/profile" element={<Profile />} />
    </Routes>
  )
}
