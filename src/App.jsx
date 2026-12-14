import { Routes, Route } from 'react-router-dom'
import Home from './pages/Home.jsx'
import Guess from './pages/Guess.jsx'
import Deck from './pages/Deck.jsx'
import About from './pages/About.jsx'
import ComingSoon from './pages/ComingSoon.jsx'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/guess" element={<Guess />} />
      <Route path="/quiz" element={<ComingSoon title="1v1 Quiz" />} />
      <Route path="/deck" element={<Deck />} />
      <Route path="/about" element={<About />} />
    </Routes>
  )
}



