import { useState, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useProfile } from '../state/ProfileContext.jsx'
import NotConnected from '../components/NotConnected.jsx'
import './guess.css'
import './quiz.css'

export default function Profile() {
  const { configured, ready, user, profile, signIn, createProfile, signOut, fetchMyAnswers } = useProfile()
  const navigate = useNavigate()
  const from = useLocation().state?.from || '/'
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [err, setErr] = useState(null)
  const [busy, setBusy] = useState(false)
  const [sent, setSent] = useState(null) // email the link was sent to
  const [stats, setStats] = useState(null)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!profile) return
    fetchMyAnswers().then((rows) => setStats({ total: rows.length, correct: rows.filter((r) => r.correct).length }))
  }, [profile, fetchMyAnswers])

  if (!configured) return <NotConnected />
  if (!ready) return <main className="g-page"><p className="note">Loading…</p></main>

  const sendLink = async (e) => {
    e.preventDefault()
    setBusy(true); setErr(null)
    const res = await signIn({ email, username })
    setBusy(false)
    if (res.error) setErr(res)
    else setSent(email.trim())
  }

  const makeProfile = async (e) => {
    e.preventDefault()
    setBusy(true); setErr(null)
    const res = await createProfile(username)
    setBusy(false)
    if (res.error) setErr(res)
    else navigate(from, { replace: true })
  }

  const copyLink = async () => {
    try { await navigator.clipboard.writeText(window.location.origin + window.location.pathname) } catch { /* ignore */ }
    setCopied(true); setTimeout(() => setCopied(false), 1800)
  }

  let body
  if (profile) {
    body = (
      <section className="know-panel q-panel">
        <h1>{profile.username}</h1>
        <p>{user?.email}</p>
        <div className="stat-row">
          <div><b>{stats ? stats.total : '–'}</b><small>Answers saved</small></div>
          <div><b>{stats && stats.total ? Math.round((stats.correct / stats.total) * 100) : 0}%</b><small>Correct</small></div>
        </div>
        <div className="btn-row">
          <button className="btn" onClick={copyLink}>{copied ? 'Link copied!' : 'Copy site link'}</button>
          <Link to="/quiz" className="btn ghost">Invite to a 1v1</Link>
        </div>
        <button className="btn ghost" onClick={signOut}>Sign out</button>
      </section>
    )
  } else if (user) {
    // Signed in (e.g. from an invite email) but no username yet.
    body = (
      <form className="know-panel q-panel" onSubmit={makeProfile} noValidate>
        <h1>Pick a username</h1>
        <p>You're signed in as {user.email}. Choose the name other players will see.</p>
        <label className="field">Username
          <input className={err?.error === 'username' ? 'bad' : ''} value={username} onChange={(e) => setUsername(e.target.value)} autoFocus maxLength={20} placeholder="e.g. snackscholar" />
        </label>
        {err && <p className="form-error" role="alert">{err.message}</p>}
        <div className="btn-row">
          <button className="btn" disabled={busy || !username.trim()}>Create profile</button>
          <button type="button" className="btn ghost" onClick={signOut}>Use a different email</button>
        </div>
      </form>
    )
  } else if (sent) {
    body = (
      <section className="know-panel q-panel">
        <h1>Check your email</h1>
        <p>We sent a sign-in link to <b>{sent}</b>. Open it on this computer to finish creating your profile.</p>
        <p className="fine">No email? Check spam, or wait a minute and try again.</p>
        <button className="btn ghost" onClick={() => setSent(null)}>Use a different email</button>
      </section>
    )
  } else {
    body = (
      <form className="know-panel q-panel" onSubmit={sendLink} noValidate>
        <h1>Create your profile</h1>
        <p>Your profile saves your answers and Card Deck, and lets friends invite you to a 1v1.</p>
        <label className="field">Username
          <input className={err?.error === 'username' ? 'bad' : ''} value={username} onChange={(e) => setUsername(e.target.value)} autoFocus autoComplete="username" maxLength={20} placeholder="e.g. snackscholar" />
        </label>
        <label className="field">Email
          <input className={err?.error === 'email' ? 'bad' : ''} type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" placeholder="you@northeastern.edu" />
        </label>
        {err && <p className="form-error" role="alert">{err.message}</p>}
        <button className="btn" disabled={busy || !username.trim() || !email.trim()}>{busy ? 'Sending…' : 'Email me a sign-in link'}</button>
        <p className="fine">No password. We email a link to confirm it's you. Already have a profile? Use the same email. Other players only ever see your username.</p>
      </form>
    )
  }

  return (
    <main className="g-page">
      <Link to="/" className="corner-btn top-left">Exit</Link>
      {body}
    </main>
  )
}
