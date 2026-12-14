import { useRef, useState, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { CARDS, DIFFICULTY, RANGES, cardById } from '../data/quizPool.js'
import { useDeck } from '../state/DeckContext.jsx'
import DeckIcon from '../components/DeckIcon.jsx'
import './guess.css'

const KNOWLEDGE = [
  'Calories',
  'Macronutrients (fat, carbs, protein)',
  'Micronutrients (sodium, cholesterol, fiber)',
  'Added sugars',
  'Trans fat',
  'Not much yet',
]
const NAMES = ['Maya R.', 'Jordan K.', 'Sam T.', 'Priya N.', 'Alex M.', 'Devon L.', 'Chloe W.', 'Marcus B.', 'Ines P.']

const fmt = (n) => Number(n).toLocaleString()
const withUnit = (c, n) => `${fmt(n)}${c.unit ? ' ' + c.unit : ''}`
const pick = (list) => list[Math.floor(Math.random() * list.length)]

// Random card, preferring ones not already in the deck (falls back to the whole pool).
function pickCard(has, avoidId) {
  const fresh = CARDS.filter((c) => !has(c.id) && c.id !== avoidId)
  const pool = fresh.length ? fresh : CARDS.filter((c) => c.id !== avoidId)
  return pick(pool)
}

// Three made-up "closest answers today", sorted from closest to furthest.
function fakeClosest(card) {
  const names = [...NAMES].sort(() => Math.random() - 0.5).slice(0, 3)
  const pct = RANGES[card.difficulty]
  return names
    .map((name) => {
      const off = (Math.random() * 0.9 + 0.1) * pct * (Math.random() < 0.5 ? -1 : 1)
      return { name, value: Math.max(0, Math.round(card.answer * (1 + off))) }
    })
    .sort((a, b) => Math.abs(a.value - card.answer) - Math.abs(b.value - card.answer))
}

function Pips({ level }) {
  return (
    <span className="pips" aria-hidden="true">
      {[1, 2, 3].map((i) => <i key={i} className={i <= level ? 'on' : ''} />)}
    </span>
  )
}

export default function Guess() {
  const { cards, has, addCard } = useDeck()
  const navigate = useNavigate()
  const replayCard = cardById(useLocation().state?.cardId) // set when coming from the Card Deck
  const [step, setStep] = useState(replayCard ? 'play' : 'know') // know -> play
  const [checked, setChecked] = useState([])
  const [card, setCard] = useState(replayCard || null)
  const [text, setText] = useState('')
  const [result, setResult] = useState(null) // null while guessing
  const [slide, setSlide] = useState('') // '', 'out', 'in'
  const [deckHidden, setDeckHidden] = useState(false)
  const [bump, setBump] = useState(false)
  const [holdBack, setHoldBack] = useState(0) // delays the count until the card arrives
  const imgRef = useRef(null)
  const deckRef = useRef(null)
  const timers = useRef([])
  const later = (fn, ms) => timers.current.push(setTimeout(fn, ms))
  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  const toggle = (label) =>
    setChecked((cs) => {
      if (label === 'Not much yet') return cs.includes(label) ? [] : [label]
      const without = cs.filter((c) => c !== 'Not much yet')
      return without.includes(label) ? without.filter((c) => c !== label) : [...without, label]
    })

  const start = () => { setCard(pickCard(has)); setStep('play') }

  const guessNumber = parseFloat(text.replace(/,/g, ''))
  const canSubmit = !result && Number.isFinite(guessNumber) && guessNumber >= 0

  const submit = (e) => {
    e.preventDefault()
    if (!canSubmit) return
    const correct = Math.abs(guessNumber - card.answer) <= card.answer * RANGES[card.difficulty]
    const status = !correct ? 'wrong' : has(card.id) ? 'dup' : 'added'
    setResult({ guess: guessNumber, correct, status, closest: fakeClosest(card) })
    if (status === 'added') {
      addCard({ id: card.id, guess: guessNumber, savedAt: Date.now() })
      setHoldBack(1)
      later(() => celebrate(), 800) // wait for the card flip to finish
    }
  }

  // Save-animation: slide the deck in if hidden, fly the photo in a curve, bump, then slide the deck away.
  function celebrate() {
    const wasHidden = deckHidden
    if (wasHidden) setDeckHidden(false)
    later(() => {
      const img = imgRef.current, deck = deckRef.current
      if (!img || !deck) { setHoldBack(0); return }
      const a = img.getBoundingClientRect(), b = deck.getBoundingClientRect()
      const fly = img.cloneNode()
      Object.assign(fly.style, { position: 'fixed', left: a.left + 'px', top: a.top + 'px', width: a.width + 'px', height: a.height + 'px', margin: 0, zIndex: 50, pointerEvents: 'none', objectFit: 'contain' })
      document.body.appendChild(fly)
      img.style.visibility = 'hidden'
      // Quadratic Bezier from the photo to the deck centre, bowing upward.
      const sx = a.left + a.width / 2, sy = a.top + a.height / 2
      const ex = b.left + b.width / 2, ey = b.top + b.height / 2
      const cx = (sx + ex) / 2 - 120, cy = Math.min(sy, ey) - 160
      const frames = []
      for (let i = 0; i <= 20; i++) {
        const t = i / 20, u = 1 - t
        const x = u * u * sx + 2 * u * t * cx + t * t * ex
        const y = u * u * sy + 2 * u * t * cy + t * t * ey
        frames.push({ transform: `translate(${x - sx}px, ${y - sy}px) scale(${1 - 0.8 * t})`, opacity: t > 0.92 ? 0.4 : 1 })
      }
      const anim = fly.animate(frames, { duration: 800, easing: 'ease-in', fill: 'forwards' })
      anim.onfinish = () => {
        fly.remove()
        setHoldBack(0); setBump(true)
        later(() => setBump(false), 400)
        later(() => setDeckHidden(true), 400) // then slides right (0.5s) and stays hidden
      }
    }, wasHidden ? 400 : 0)
  }

  const next = () => {
    setSlide('out')
    later(() => {
      setCard(pickCard(has, card.id)); setText(''); setResult(null); setSlide('in')
      later(() => setSlide(''), 450)
    }, 420)
  }

  if (step === 'know') {
    return (
      <main className="g-page">
        <Link to="/" className="corner-btn top-left">Exit</Link>
        <section className="know-panel">
          <h1>What do you know about nutrition so far?</h1>
          <p>Check everything that sounds familiar.</p>
          <ul className="checks">
            {KNOWLEDGE.map((k) => (
              <li key={k}>
                <label>
                  <input type="checkbox" checked={checked.includes(k)} onChange={() => toggle(k)} />
                  <span className="box" />
                  <span>{k}</span>
                </label>
              </li>
            ))}
          </ul>
          <button className="btn" onClick={start}>Next</button>
        </section>
      </main>
    )
  }

  const d = DIFFICULTY[card.difficulty]
  const vars = { '--c': d.color, '--d': d.dark }
  const count = cards.length - holdBack

  return (
    <main className="g-page">
      <div className={`qwrap ${slide}`}>
        <div className={`flipper${result ? ' flipped' : ''}`} style={vars}>
          {/* FRONT: the question */}
          <form className="face front" onSubmit={submit}>
            <div className="banner">{d.label}<Pips level={d.pips} /></div>
            <p className="question">{card.question}</p>
            <div className="photo-box"><img src={card.image} alt={card.food} /></div>
            <div className="answer-row">
              <input
                autoFocus inputMode="decimal" placeholder={`Your guess${card.unit ? ` (${card.unit})` : ''}`}
                value={text} onChange={(e) => setText(e.target.value)} aria-label="Your guess"
              />
              <button className="btn dark" disabled={!canSubmit}>Guess</button>
            </div>
          </form>

          {/* BACK: the result */}
          <div className="face back">
            <div className="banner">{d.label}<Pips level={d.pips} /></div>
            {result && (
              <div className="result">
                <h2 className={result.correct ? 'yes' : 'no'}>{result.correct ? 'Great answer!' : 'Not so close...'}</h2>
                <div className="real">
                  <img ref={imgRef} src={card.image} alt="" />
                  <div>
                    <small>Real answer · {card.phrase}</small>
                    <strong>{withUnit(card, card.answer)}</strong>
                  </div>
                </div>
                <p className="yours">Your guess: <b>{withUnit(card, result.guess)}</b></p>
                <p className="within">You needed to be within {RANGES[card.difficulty] * 100}%</p>
                {result.status === 'added' && <div className="status added">Added to your Card Deck!</div>}
                {result.status === 'dup' && <div className="status dup">Already in your Card Deck</div>}
                <div className="closest">
                  <small>Closest answers today</small>
                  {result.closest.map((c, i) => (
                    <div key={c.name}><span>{i + 1}. {c.name}</span><b>{withUnit(card, c.value)}</b></div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {result && (
        <div className="result-btns">
          <button className="btn" onClick={next} disabled={!!slide}>Try another one</button>
          <button className="btn ghost" onClick={() => navigate('/')}>Quit game</button>
        </div>
      )}
      {!result && <Link to="/" className="corner-btn top-left">Quit game</Link>}

      {result && <DeckIcon ref={deckRef} count={count} hidden={deckHidden} bump={bump} />}
    </main>
  )
}

