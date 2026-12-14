import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useDeck } from '../state/DeckContext.jsx'
import { cardById, DIFFICULTY } from '../data/quizPool.js'
import './deck.css'

const fmt = (n) => Number(n).toLocaleString()
const withUnit = (c, n) => `${fmt(n)}${c.unit ? ' ' + c.unit : ''}`

// "Total fat (g)" -> { label: "Total fat", unit: "g" }
function splitColumn(col) {
  const m = col.match(/^(.*?)\s*\((.*)\)$/)
  return m ? { label: m[1], unit: m[2] } : { label: col, unit: '' }
}

function Facts({ row }) {
  const skip = ['Item', 'Category']
  return (
    <ul className="facts">
      {Object.entries(row).filter(([k]) => !skip.includes(k)).map(([k, v]) => {
        const { label, unit } = splitColumn(k)
        return (
          <li key={k}>
            <span>{label}</span>
            <b>{typeof v === 'number' ? fmt(v) : v}{unit ? ' ' + unit : ''}</b>
          </li>
        )
      })}
    </ul>
  )
}

export default function Deck() {
  const { cards } = useDeck()
  const navigate = useNavigate()
  const [openId, setOpenId] = useState(null)
  const [shown, setShown] = useState(false) // drives the slide-in
  const saved = cards.map((s) => ({ ...cardById(s.id), saved: s })).filter((c) => c.id)
  const open = saved.find((c) => c.id === openId)

  useEffect(() => {
    if (!openId) return
    const t = requestAnimationFrame(() => setShown(true))
    const onKey = (e) => e.key === 'Escape' && close()
    window.addEventListener('keydown', onKey)
    return () => { cancelAnimationFrame(t); window.removeEventListener('keydown', onKey) }
  }, [openId])

  function close() {
    setShown(false)
    setTimeout(() => setOpenId(null), 350)
  }

  return (
    <main className="deck-page">
      <Link to="/" className="corner-btn top-left">Exit</Link>
      <header className="deck-head">
        <h1>My Card Deck</h1>
        <p>{saved.length ? `${saved.length} card${saved.length === 1 ? '' : 's'} collected. Click one to see the facts.` : ''}</p>
      </header>

      {saved.length === 0 ? (
        <div className="deck-empty">
          <p>No cards yet. Make a correct guess and the card lands here.</p>
          <Link to="/guess" className="btn">Guess that nutritional fact</Link>
        </div>
      ) : (
        <div className="deck-grid">
          {saved.map((c, i) => {
            const d = DIFFICULTY[c.difficulty]
            return (
              <button
                key={c.id} className="mini-card"
                style={{ '--c': d.color, '--d': d.dark, '--tilt': `${((i * 7) % 5) - 2}deg` }}
                onClick={() => setOpenId(c.id)}
              >
                <span className="mini-banner">{d.label}</span>
                <span className="mini-photo"><img src={c.image} alt={c.food} /></span>
                <span className="mini-name">{c.food}</span>
                <span className="mini-fact">{c.phrase.replace('grams of ', '').replace('milligrams of ', '')}: {withUnit(c, c.answer)}</span>
              </button>
            )
          })}
        </div>
      )}

      {open && (
        <>
          <div className={`scrim${shown ? ' on' : ''}`} onClick={close} />
          <aside className={`side-panel${shown ? ' on' : ''}`} style={{ '--c': DIFFICULTY[open.difficulty].color, '--d': DIFFICULTY[open.difficulty].dark }}>
            <div className="hero">
              <img src={open.image} alt={open.food} />
              <button className="x-btn" onClick={close} aria-label="Close">✕</button>
            </div>
            <div className="panel-scroll">
              <section className="info-card">
                <span className="badge">{DIFFICULTY[open.difficulty].label}</span>
                <h2>{open.food}</h2>
                <p className="portion">{open.row['Portion Size']} · {open.row.Item}</p>
                <p className="q">{open.question}</p>
                <div className="vs">
                  <div><small>Your guess</small><b>{withUnit(open, open.saved.guess)}</b></div>
                  <div><small>Real answer</small><b>{withUnit(open, open.answer)}</b></div>
                </div>
              </section>
              <h3>Facts about this food</h3>
              <Facts row={open.row} />
            </div>
            <button className="btn play-again" onClick={() => navigate('/guess', { state: { cardId: open.id } })}>Play this fact again</button>
          </aside>
        </>
      )}
    </main>
  )
}
