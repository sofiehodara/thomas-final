import { useState, useRef, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { CARDS, DIFFICULTY, RANGES } from '../data/quizPool.js'
import { useProfile } from '../state/ProfileContext.jsx'
import './guess.css'
import './quiz.css'

const ROUNDS = 5
const KEY = 'nutrition-showdown-1v1' // one record per profile: KEY-<profileId>

const fmt = (n) => Number(n).toLocaleString()
const withUnit = (c, n) => `${fmt(n)}${c.unit ? ' ' + c.unit : ''}`

function loadStats(key) {
  try { return { wins: 0, losses: 0, prizes: 0, ...JSON.parse(localStorage.getItem(key)) } } catch { return { wins: 0, losses: 0, prizes: 0 } }
}

// 5 questions, each about a different food where possible.
function pickQuestions() {
  const shuffled = [...CARDS].sort(() => Math.random() - 0.5)
  const seen = new Set(), out = []
  for (const c of shuffled) if (!seen.has(c.foodId)) { seen.add(c.foodId); out.push(c) }
  return out.slice(0, ROUNDS)
}

// A plausible friend guess: usually in the right neighbourhood, sometimes way off.
function friendGuess(card) {
  const spread = Math.random() < 0.25 ? 0.7 : 0.3
  const off = (Math.random() * 2 - 1) * spread
  return Math.max(0, Math.round(card.answer * (1 + off)))
}

function Prize({ onClose }) {
  const [opened, setOpened] = useState(false)
  return (
    <div className="creator-scrim" onClick={opened ? onClose : undefined}>
      <div className="prize" onClick={(e) => e.stopPropagation()}>
        <button className={`gift${opened ? ' open' : ''}`} onClick={() => setOpened(true)} disabled={opened} aria-label="Open prize">
          <span className="lid" /><span className="box" /><span className="ribbon" />
          {opened && Array.from({ length: 14 }, (_, i) => <i key={i} className="confetti" style={{ '--a': `${i * 26}deg`, '--h': i % 3 }} />)}
          {opened && <span className="reward">★</span>}
        </button>
        {!opened ? <p>Click the box to open your prize!</p> : (
          <>
            <h2>Snack Scholar!</h2>
            <p>You out-guessed your friend. This badge is all yours.</p>
            <button className="btn" onClick={onClose}>Nice!</button>
          </>
        )}
      </div>
    </div>
  )
}

export default function Quiz() {
  const { profile, profiles, recordAnswer } = useProfile()
  const statsKey = `${KEY}-${profile.id}`
  const [stats, setStats] = useState(() => loadStats(statsKey))
  const friends = profiles.filter((p) => p.id !== profile.id).map((p) => p.username)
  const [phase, setPhase] = useState('landing') // landing | pre | game | end
  const [chosen, setChosen] = useState('')
  const friend = friends.includes(chosen) ? chosen : friends[0] || ''
  const [invited, setInvited] = useState(false)
  const [ready, setReady] = useState(false)
  const [friendReady, setFriendReady] = useState(false)
  const [questions, setQuestions] = useState([])
  const [round, setRound] = useState(0)
  const [text, setText] = useState('')
  const [reveal, setReveal] = useState(null) // { you, them, winner }
  const [score, setScore] = useState({ you: 0, them: 0 })
  const [outcome, setOutcome] = useState(null) // 'win' | 'loss' | 'tie'
  const [prizeOpen, setPrizeOpen] = useState(false)
  const timers = useRef([])
  const later = (fn, ms) => timers.current.push(setTimeout(fn, ms))
  useEffect(() => () => timers.current.forEach(clearTimeout), [])
  useEffect(() => { localStorage.setItem(statsKey, JSON.stringify(stats)) }, [stats, statsKey])

  const invite = () => {
    setInvited(true)
    later(() => { setInvited(false); setReady(false); setFriendReady(false); setPhase('pre')
      later(() => setFriendReady(true), 3000) }, 1800)
  }

  const startGame = () => {
    setQuestions(pickQuestions()); setRound(0); setText(''); setReveal(null)
    setScore({ you: 0, them: 0 }); setOutcome(null); setPhase('game')
  }

  const card = questions[round]
  const guessNumber = parseFloat(text.replace(/,/g, ''))
  const canSubmit = !reveal && Number.isFinite(guessNumber) && guessNumber >= 0

  const submit = (e) => {
    e.preventDefault()
    if (!canSubmit) return
    const them = friendGuess(card)
    const dy = Math.abs(guessNumber - card.answer), dt = Math.abs(them - card.answer)
    const winner = dy < dt ? 'you' : dt < dy ? 'them' : 'tie'
    setReveal({ you: guessNumber, them, winner })
    recordAnswer({ cardId: card.id, guess: guessNumber, correct: dy <= card.answer * RANGES[card.difficulty], source: '1v1' })
    if (winner !== 'tie') setScore((s) => ({ ...s, [winner]: s[winner] + 1 }))
  }

  const nextRound = () => {
    if (round + 1 < ROUNDS) { setRound(round + 1); setText(''); setReveal(null); return }
    const o = score.you > score.them ? 'win' : score.you < score.them ? 'loss' : 'tie'
    setOutcome(o)
    setStats((s) => o === 'win' ? { ...s, wins: s.wins + 1, prizes: s.prizes + 1 } : o === 'loss' ? { ...s, losses: s.losses + 1 } : s)
    setPhase('end')
  }

  const openPrize = () => setPrizeOpen(true)
  const closePrize = () => { setPrizeOpen(false); setStats((s) => ({ ...s, prizes: Math.max(0, s.prizes - 1) })) }

  /* ---------- landing ---------- */
  if (phase === 'landing') {
    return (
      <main className="g-page">
        <Link to="/" className="corner-btn top-left">Exit</Link>
        <section className="know-panel q-panel">
          <h1>1v1 Quiz</h1>
          <p>Challenge a classmate to 5 rounds. Closest guess wins each round.</p>
          <label className="field">Invite a friend
            <select value={friend} onChange={(e) => setChosen(e.target.value)} disabled={invited || !friends.length}>
              {friends.length ? friends.map((f) => <option key={f}>{f}</option>) : <option>No other players yet</option>}
            </select>
          </label>
          <button className="btn" onClick={invite} disabled={invited || !friends.length}>{invited ? 'Invite sent…' : 'Invite'}</button>
          {!friends.length && <p className="note">Friends show up here once they have a profile. <Link to="/profile">Add another profile</Link> or send them the invite link from your profile page.</p>}
          {invited && <p className="note">Invite sent to {friend}. Waiting for them to join…</p>}
        </section>
        {stats.prizes > 0 && (
          <button className="prize-tile" onClick={openPrize}>
            <span className="mini-gift" />Open prize{stats.prizes > 1 ? ` (${stats.prizes})` : ''}
          </button>
        )}
        <div className="record">Your record <b>{stats.wins}</b> Wins – <b>{stats.losses}</b> Losses</div>
        {prizeOpen && <Prize onClose={closePrize} />}
      </main>
    )
  }

  /* ---------- pre-game ---------- */
  if (phase === 'pre') {
    return (
      <main className="g-page">
        <button className="corner-btn top-left" onClick={() => setPhase('landing')}>Back</button>
        <section className="know-panel q-panel">
          <h1>You vs {friend}</h1>
          <div className="players">
            <div className={`pl${ready ? ' ok' : ''}`}><b>You</b><span>{ready ? 'Ready ✓' : 'Not ready'}</span></div>
            <div className="vsmark">VS</div>
            <div className={`pl${friendReady ? ' ok' : ''}`}><b>{friend}</b><span>{friendReady ? 'Ready ✓' : 'Joining…'}</span></div>
          </div>
          <div className="btn-row">
            <button className="btn ghost" onClick={() => setReady(true)} disabled={ready}>Ready</button>
            <button className="btn" onClick={startGame} disabled={!(ready && friendReady)}>Start game</button>
          </div>
          <p className="note">{!ready ? 'Press Ready when you are set.' : !friendReady ? `Waiting for ${friend}…` : 'Everyone is ready. You are the host, so start when you like!'}</p>
        </section>
      </main>
    )
  }

  /* ---------- end ---------- */
  if (phase === 'end') {
    return (
      <main className="g-page">
        <section className="know-panel q-panel end">
          <h1>{outcome === 'win' ? 'You win!' : outcome === 'loss' ? `${friend} wins!` : "It's a tie!"}</h1>
          <div className="big-score"><b>{score.you}</b> – <b>{score.them}</b></div>
          <p>{outcome === 'win' ? 'A prize is waiting on the landing page.' : outcome === 'loss' ? 'Better luck next round.' : 'Evenly matched. No record change.'}</p>
          <p className="note">Record: {stats.wins} Wins – {stats.losses} Losses</p>
          <div className="btn-row">
            <button className="btn" onClick={startGame}>Rematch</button>
            <button className="btn ghost" onClick={() => setPhase('landing')}>Back to landing</button>
          </div>
        </section>
      </main>
    )
  }

  /* ---------- game ---------- */
  const d = DIFFICULTY[card.difficulty]
  return (
    <main className="g-page">
      <button className="corner-btn top-left" onClick={() => setPhase('landing')}>Leave game</button>
      <div className="scoreboard">
        <span>Round {round + 1} / {ROUNDS}</span>
        <b>You {score.you} – {score.them} {friend}</b>
      </div>
      <div className="qwrap" key={round}>
        <div className={`flipper${reveal ? ' flipped' : ''}`} style={{ '--c': d.color, '--d': d.dark }}>
          <form className="face front" onSubmit={submit}>
            <div className="banner">{d.label}</div>
            <p className="question">{card.question}</p>
            <div className="photo-box"><img src={card.image} alt={card.food} /></div>
            <div className="answer-row">
              <input autoFocus inputMode="decimal" placeholder={`Your guess${card.unit ? ` (${card.unit})` : ''}`} value={text} onChange={(e) => setText(e.target.value)} aria-label="Your guess" />
              <button className="btn dark" disabled={!canSubmit}>Lock in</button>
            </div>
          </form>
          <div className="face back">
            <div className="banner">{d.label}</div>
            {reveal && (
              <div className="result">
                <h2>{reveal.winner === 'you' ? 'You win this round!' : reveal.winner === 'them' ? `${friend} wins this round` : 'Dead heat!'}</h2>
                <div className="real">
                  <img src={card.image} alt="" />
                  <div><small>Real answer · {card.phrase}</small><strong>{withUnit(card, card.answer)}</strong></div>
                </div>
                <div className="duel">
                  <div className={reveal.winner === 'you' ? 'win' : ''}><small>You</small><b>{withUnit(card, reveal.you)}</b></div>
                  <div className={reveal.winner === 'them' ? 'win' : ''}><small>{friend}</small><b>{withUnit(card, reveal.them)}</b></div>
                </div>
                <p className="within">Closest guess takes the point.</p>
              </div>
            )}
          </div>
        </div>
      </div>
      {reveal && <button className="btn" onClick={nextRound}>{round + 1 < ROUNDS ? 'Next question' : 'See results'}</button>}
    </main>
  )
}

