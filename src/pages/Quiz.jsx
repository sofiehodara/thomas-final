import { useState, useEffect, useCallback } from 'react'
import { Link, useNavigate, useParams, useLocation } from 'react-router-dom'
import { supabase, siteUrl } from '../lib/supabase.js'
import { CARDS, DIFFICULTY, cardById } from '../data/quizPool.js'
import { useProfile } from '../state/ProfileContext.jsx'
import './guess.css'
import './quiz.css'

const ROUNDS = 5
const POLL_MS = 1500
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

const fmt = (n) => Number(n).toLocaleString()
const withUnit = (c, n) => `${fmt(n)}${c.unit ? ' ' + c.unit : ''}`

// 5 questions, each about a different food where possible. Stored on the game so both players see the same ones.
function pickQuestionIds() {
  const shuffled = [...CARDS].sort(() => Math.random() - 0.5)
  const seen = new Set(), out = []
  for (const c of shuffled) if (!seen.has(c.foodId)) { seen.add(c.foodId); out.push(c.id) }
  return out.slice(0, ROUNDS)
}

async function loadNames(ids) {
  const wanted = [...new Set(ids.filter(Boolean))]
  if (!wanted.length) return {}
  const { data } = await supabase.from('profiles').select('id, username').in('id', wanted)
  return Object.fromEntries((data || []).map((p) => [p.id, p.username]))
}

// The invite email is Supabase's sign-in link; its redirect carries the game id.
async function sendInviteEmail(email, gameId) {
  const { error } = await supabase.auth.signInWithOtp({ email, options: { emailRedirectTo: `${siteUrl()}?join=${gameId}` } })
  return error ? error.message : null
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

/* ============================ landing ============================ */
function Landing() {
  const { profile, user, claimPrize } = useProfile()
  const navigate = useNavigate()
  const [games, setGames] = useState([])
  const [names, setNames] = useState({})
  const [email, setEmail] = useState('')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState(null)
  const [prizeOpen, setPrizeOpen] = useState(false)

  const load = useCallback(async () => {
    const { data } = await supabase.from('games').select('*').order('created_at', { ascending: false }).limit(60)
    const list = data || []
    setGames(list)
    setNames(await loadNames(list.flatMap((g) => [g.host_id, g.guest_id])))
  }, [])
  useEffect(() => { load(); const t = setInterval(load, 4000); return () => clearInterval(t) }, [load])

  const invite = async (e) => {
    e.preventDefault()
    const to = email.trim().toLowerCase()
    if (!EMAIL_RE.test(to)) { setErr('Enter your friend’s email address.'); return }
    if (to === user.email.toLowerCase()) { setErr('That is your own email. Invite a friend!'); return }
    setBusy(true); setErr(null)
    const { data, error } = await supabase.from('games').insert({ host_id: profile.id, guest_email: to, question_ids: pickQuestionIds() }).select().single()
    if (error) { setBusy(false); setErr(error.message); return }
    const mailError = await sendInviteEmail(to, data.id)
    setBusy(false)
    navigate(`/quiz/${data.id}`, { state: { invitedEmail: to, mailError } })
  }

  const open = games.filter((g) => g.status !== 'done')
  const invites = open.filter((g) => g.host_id !== profile.id)
  const hosting = open.filter((g) => g.host_id === profile.id)
  const done = games.filter((g) => g.status === 'done')
  const wins = done.filter((g) => g.winner_id === profile.id).length
  const losses = done.filter((g) => g.winner_id && g.winner_id !== profile.id).length
  const prizes = Math.max(0, wins - (profile.prizes_claimed || 0))

  const closePrize = async () => { setPrizeOpen(false); await claimPrize() }

  return (
    <main className="g-page">
      <Link to="/" className="corner-btn top-left">Exit</Link>
      <section className="know-panel q-panel">
        <h1>1v1 Quiz</h1>
        <p>Challenge a friend on their own computer. 5 rounds, closest guess wins each round.</p>
        <form className="invite-form" onSubmit={invite} noValidate>
          <label className="field">Invite a friend by email
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="friend@northeastern.edu" disabled={busy} />
          </label>
          <button className="btn" disabled={busy || !email.trim()}>{busy ? 'Sending…' : 'Invite'}</button>
        </form>
        {err && <p className="form-error" role="alert">{err}</p>}

        {invites.length > 0 && (
          <div className="rowlist">
            <small>Invites for you</small>
            {invites.map((g) => (
              <div key={g.id}><span>{names[g.host_id] || 'A friend'} invited you</span><Link className="btn" to={`/quiz/${g.id}`}>Join</Link></div>
            ))}
          </div>
        )}
        {hosting.length > 0 && (
          <div className="rowlist">
            <small>Your open games</small>
            {hosting.map((g) => (
              <div key={g.id}><span>vs {names[g.guest_id] || g.guest_email || 'friend'}</span><Link className="btn ghost" to={`/quiz/${g.id}`}>Open</Link></div>
            ))}
          </div>
        )}
      </section>
      {prizes > 0 && (
        <button className="prize-tile" onClick={() => setPrizeOpen(true)}>
          <span className="mini-gift" />Open prize{prizes > 1 ? ` (${prizes})` : ''}
        </button>
      )}
      <div className="record">Your record <b>{wins}</b> Wins – <b>{losses}</b> Losses</div>
      {prizeOpen && <Prize onClose={closePrize} />}
    </main>
  )
}

/* ============================ one game ============================ */
function GameRoom({ gameId }) {
  const { profile } = useProfile()
  const navigate = useNavigate()
  const navState = useLocation().state
  const [game, setGame] = useState(null)
  const [guesses, setGuesses] = useState([])
  const [names, setNames] = useState({})
  const [loaded, setLoaded] = useState(false)
  const [cursor, setCursor] = useState(null) // which round this player is looking at
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState(null)
  const [mailNote, setMailNote] = useState(null)
  const me = profile.id

  const load = useCallback(async () => {
    let { data: g } = await supabase.from('games').select('*').eq('id', gameId).maybeSingle()
    if (!g) { setGame(null); setLoaded(true); return }
    // An invited friend takes the open seat the first time they arrive.
    if (!g.guest_id && g.host_id !== me) {
      const { data: claimed } = await supabase.from('games').update({ guest_id: me }).eq('id', gameId).is('guest_id', null).select().maybeSingle()
      if (claimed) g = claimed
    }
    const { data: gs } = await supabase.from('game_guesses').select('*').eq('game_id', gameId)
    const nm = await loadNames([g.host_id, g.guest_id])
    setNames(nm); setGuesses(gs || []); setGame(g); setLoaded(true)
  }, [gameId, me])

  useEffect(() => { load(); const t = setInterval(load, POLL_MS); return () => clearInterval(t) }, [load])

  const patch = async (fields) => {
    const { data } = await supabase.from('games').update(fields).eq('id', gameId).select().single()
    if (data) setGame(data)
  }

  /* ---- derived state ---- */
  const isHost = game?.host_id === me
  const oppId = game ? (isHost ? game.guest_id : game.host_id) : null
  const oppName = (oppId && names[oppId]) || (isHost && game?.guest_email) || 'Your friend'
  const questions = game ? game.question_ids.map(cardById).filter(Boolean) : []
  const mine = {}, theirs = {}
  guesses.forEach((g) => { (g.profile_id === me ? mine : theirs)[g.round] = Number(g.guess) })

  const winnerOf = (r) => {
    const a = questions[r].answer
    const dy = Math.abs(mine[r] - a), dt = Math.abs(theirs[r] - a)
    return dy < dt ? 'you' : dt < dy ? 'them' : 'tie'
  }
  const score = { you: 0, them: 0 }
  for (let r = 0; r < ROUNDS; r++) if (mine[r] !== undefined && theirs[r] !== undefined && questions[r]) {
    const w = winnerOf(r); if (w !== 'tie') score[w === 'you' ? 'you' : 'them']++
  }
  const allDone = questions.length === ROUNDS && [...Array(ROUNDS).keys()].every((r) => mine[r] !== undefined && theirs[r] !== undefined)
  const outcome = !allDone ? null : score.you > score.them ? 'win' : score.you < score.them ? 'loss' : 'tie'

  // Start each player on their first unanswered question (and then they move at their own pace).
  useEffect(() => {
    if (cursor === null && game && game.status !== 'lobby' && game.guest_id) {
      let first = 0
      while (first < ROUNDS && mine[first] !== undefined) first++
      setCursor(first)
    }
  }, [game, guesses]) // eslint-disable-line react-hooks/exhaustive-deps

  // Whoever first sees the finished game records the result.
  useEffect(() => {
    if (cursor === ROUNDS && allDone && game.status !== 'done') {
      patch({ status: 'done', winner_id: outcome === 'win' ? me : outcome === 'loss' ? oppId : null })
    }
  }, [cursor, allDone, game?.status]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { if (navState?.mailError) setMailNote(navState.mailError) }, []) // eslint-disable-line react-hooks/exhaustive-deps

  /* ---- actions ---- */
  const submit = async (e) => {
    e.preventDefault()
    const n = parseFloat(text.replace(/,/g, ''))
    if (!Number.isFinite(n) || n < 0 || busy) return
    setBusy(true)
    const { error } = await supabase.from('game_guesses').insert({ game_id: gameId, round: cursor, profile_id: me, guess: n })
    if (error && error.code !== '23505') setNote(error.message)
    setBusy(false); setText('')
    await load()
  }
  const next = () => { setText(''); setCursor(cursor + 1) }
  const resend = async () => {
    const err = await sendInviteEmail(game.guest_email, gameId)
    setMailNote(err); setNote(err ? null : 'Invite email sent again.')
  }
  const copyLink = async () => {
    try { await navigator.clipboard.writeText(`${siteUrl()}#/quiz/${gameId}`) } catch { /* ignore */ }
    setNote('Link copied. It works for friends who are already signed in.')
  }
  const rematch = async () => {
    const { data, error } = await supabase.from('games').insert({ host_id: me, guest_id: oppId, question_ids: pickQuestionIds() }).select().single()
    if (error || !data) { setNote(error?.message || 'Could not start a rematch.'); return }
    await patch({ rematch_id: data.id })
    navigate(`/quiz/${data.id}`)
  }

  /* ---- screens ---- */
  if (!loaded) return <main className="g-page"><p className="note">Loading game…</p></main>
  if (!game) {
    return (
      <main className="g-page">
        <Link to="/quiz" className="corner-btn top-left">Back</Link>
        <section className="know-panel q-panel">
          <h1>Game not found</h1>
          <p>This invite may have been sent to a different email address than the one you are signed in with.</p>
          <Link className="btn" to="/quiz">Back to landing</Link>
        </section>
      </main>
    )
  }

  const backBtn = <Link to="/quiz" className="corner-btn top-left">Back</Link>

  if (!game.guest_id) {
    return (
      <main className="g-page">
        {backBtn}
        <section className="know-panel q-panel">
          <h1>Invite sent</h1>
          <p>Waiting for <b>{game.guest_email}</b> to open the link in their email…</p>
          {mailNote && <p className="form-error">The email could not be sent: {mailNote}</p>}
          {note && <p className="note">{note}</p>}
          <div className="btn-row">
            <button className="btn" onClick={resend}>Resend email</button>
            <button className="btn ghost" onClick={copyLink}>Copy link</button>
          </div>
          <p className="fine">This page updates by itself when your friend arrives.</p>
        </section>
      </main>
    )
  }

  if (game.status === 'lobby') {
    const myReady = isHost ? game.host_ready : game.guest_ready
    const theirReady = isHost ? game.guest_ready : game.host_ready
    return (
      <main className="g-page">
        {backBtn}
        <section className="know-panel q-panel">
          <h1>You vs {oppName}</h1>
          <div className="players">
            <div className={`pl${myReady ? ' ok' : ''}`}><b>You</b><span>{myReady ? 'Ready ✓' : 'Not ready'}</span></div>
            <div className="vsmark">VS</div>
            <div className={`pl${theirReady ? ' ok' : ''}`}><b>{oppName}</b><span>{theirReady ? 'Ready ✓' : 'Not ready'}</span></div>
          </div>
          <div className="btn-row">
            <button className="btn ghost" onClick={() => patch({ [isHost ? 'host_ready' : 'guest_ready']: true })} disabled={myReady}>Ready</button>
            {isHost && <button className="btn" onClick={() => patch({ status: 'playing' })} disabled={!(myReady && theirReady)}>Start game</button>}
          </div>
          <p className="note">
            {!myReady ? 'Press Ready when you are set.'
              : !theirReady ? `Waiting for ${oppName}…`
              : isHost ? 'Everyone is ready. You are the host, so start when you like!' : 'Everyone is ready. Waiting for the host to start…'}
          </p>
        </section>
      </main>
    )
  }

  if (cursor === null) return <main className="g-page"><p className="note">Loading game…</p></main>

  if (cursor >= ROUNDS) {
    if (!allDone) {
      return (
        <main className="g-page">
          <section className="know-panel q-panel">
            <h1>Nice! You finished</h1>
            <p>Waiting for {oppName} to answer the rest…</p>
            <div className="big-score"><b>{score.you}</b> – <b>{score.them}</b></div>
          </section>
        </main>
      )
    }
    return (
      <main className="g-page">
        <section className="know-panel q-panel end">
          <h1>{outcome === 'win' ? 'You win!' : outcome === 'loss' ? `${oppName} wins!` : "It's a tie!"}</h1>
          <div className="big-score"><b>{score.you}</b> – <b>{score.them}</b></div>
          <p>{outcome === 'win' ? 'A prize is waiting on the landing page.' : outcome === 'loss' ? 'Better luck next round.' : 'Evenly matched. No record change.'}</p>
          {note && <p className="form-error">{note}</p>}
          <div className="btn-row">
            {game.rematch_id
              ? <button className="btn" onClick={() => navigate(`/quiz/${game.rematch_id}`)}>Join rematch</button>
              : <button className="btn" onClick={rematch}>Rematch</button>}
            <button className="btn ghost" onClick={() => navigate('/quiz')}>Back to landing</button>
          </div>
        </section>
      </main>
    )
  }

  const card = questions[cursor]
  const d = DIFFICULTY[card.difficulty]
  const locked = mine[cursor] !== undefined
  const reveal = locked && theirs[cursor] !== undefined ? { you: mine[cursor], them: theirs[cursor], winner: winnerOf(cursor) } : null
  const canSubmit = !locked && !busy && Number.isFinite(parseFloat(text.replace(/,/g, '')))

  return (
    <main className="g-page">
      <button className="corner-btn top-left" onClick={() => navigate('/quiz')}>Leave game</button>
      <div className="scoreboard">
        <span>Round {cursor + 1} / {ROUNDS}</span>
        <b>You {score.you} – {score.them} {oppName}</b>
      </div>
      <div className="qwrap" key={cursor}>
        <div className={`flipper${reveal ? ' flipped' : ''}`} style={{ '--c': d.color, '--d': d.dark }}>
          <form className="face front" onSubmit={submit}>
            <div className="banner">{d.label}</div>
            <p className="question">{card.question}</p>
            <div className="photo-box"><img src={card.image} alt={card.food} /></div>
            {locked ? (
              <p className="locked">Locked in: <b>{withUnit(card, mine[cursor])}</b>. Waiting for {oppName}…</p>
            ) : (
              <div className="answer-row">
                <input autoFocus inputMode="decimal" placeholder={`Your guess${card.unit ? ` (${card.unit})` : ''}`} value={text} onChange={(e) => setText(e.target.value)} aria-label="Your guess" />
                <button className="btn dark" disabled={!canSubmit}>Lock in</button>
              </div>
            )}
          </form>
          <div className="face back">
            <div className="banner">{d.label}</div>
            {reveal && (
              <div className="result">
                <h2>{reveal.winner === 'you' ? 'You win this round!' : reveal.winner === 'them' ? `${oppName} wins this round` : 'Dead heat!'}</h2>
                <div className="real">
                  <img src={card.image} alt="" />
                  <div><small>Real answer · {card.phrase}</small><strong>{withUnit(card, card.answer)}</strong></div>
                </div>
                <div className="duel">
                  <div className={reveal.winner === 'you' ? 'win' : ''}><small>You</small><b>{withUnit(card, reveal.you)}</b></div>
                  <div className={reveal.winner === 'them' ? 'win' : ''}><small>{oppName}</small><b>{withUnit(card, reveal.them)}</b></div>
                </div>
                <p className="within">Closest guess takes the point.</p>
              </div>
            )}
          </div>
        </div>
      </div>
      {note && <p className="form-error">{note}</p>}
      {reveal && <button className="btn" onClick={next}>{cursor + 1 < ROUNDS ? 'Next question' : 'See results'}</button>}
    </main>
  )
}

export default function Quiz() {
  const { gameId } = useParams()
  return gameId ? <GameRoom key={gameId} gameId={gameId} /> : <Landing />
}
