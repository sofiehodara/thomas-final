import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useProfile } from '../state/ProfileContext.jsx'
import './guess.css'
import './quiz.css'

export default function Profile() {
  const { profiles, profile, answers, createProfile, switchTo, signOut } = useProfile()
  const navigate = useNavigate()
  const from = useLocation().state?.from || '/'
  const [adding, setAdding] = useState(false)
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [err, setErr] = useState(null)
  const [copied, setCopied] = useState(false)

  const submit = (e) => {
    e.preventDefault()
    const res = createProfile({ username, email })
    if (res.error) { setErr(res); return }
    setErr(null); setUsername(''); setEmail(''); setAdding(false)
    if (!profile) navigate(from, { replace: true })
  }

  const showForm = !profile || adding

  const mine = profile ? answers.filter((a) => a.profileId === profile.id) : []
  const correct = mine.filter((a) => a.correct).length
  const copyLink = async () => {
    try { await navigator.clipboard.writeText(window.location.origin + window.location.pathname) } catch { /* ignore */ }
    setCopied(true); setTimeout(() => setCopied(false), 1800)
  }

  return (
    <main className="g-page">
      <Link to="/" className="corner-btn top-left">Exit</Link>
      {showForm ? (
        <form className="know-panel q-panel" onSubmit={submit} noValidate>
          <h1>{profile ? 'Add another profile' : 'Create your profile'}</h1>
          <p>Your profile saves your answers and Card Deck, and lets friends invite you to a 1v1.</p>
          <label className="field">Username
            <input className={err?.error === 'username' ? 'bad' : ''} value={username} onChange={(e) => setUsername(e.target.value)} autoFocus autoComplete="username" required maxLength={20} placeholder="e.g. snackscholar" />
          </label>
          <label className="field">Email
            <input className={err?.error === 'email' ? 'bad' : ''} type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required placeholder="you@northeastern.edu" />
          </label>
          {err && <p className="form-error" role="alert">{err.message}</p>}
          <div className="btn-row">
            <button className="btn" disabled={!username.trim() || !email.trim()}>Create profile</button>
            {profile && <button type="button" className="btn ghost" onClick={() => { setAdding(false); setErr(null) }}>Cancel</button>}
          </div>
          <p className="fine">Saved on this device only. Your email is never shown to other players, only your username.</p>
        </form>
      ) : (
        <section className="know-panel q-panel">
          <h1>{profile.username}</h1>
          <p>{profile.email}</p>
          <div className="stat-row">
            <div><b>{mine.length}</b><small>Answers saved</small></div>
            <div><b>{mine.length ? Math.round((correct / mine.length) * 100) : 0}%</b><small>Correct</small></div>
          </div>
          <div className="btn-row">
            <button className="btn" onClick={copyLink}>{copied ? 'Link copied!' : 'Copy invite link'}</button>
            <button className="btn ghost" onClick={() => setAdding(true)}>Add another profile</button>
          </div>
          {profiles.length > 1 && (
            <label className="field">Switch profile
              <select value={profile.id} onChange={(e) => switchTo(e.target.value)}>
                {profiles.map((p) => <option key={p.id} value={p.id}>{p.username}</option>)}
              </select>
            </label>
          )}
          <button className="btn ghost" onClick={() => { signOut(); }}>Sign out</button>
        </section>
      )}
    </main>
  )
}
