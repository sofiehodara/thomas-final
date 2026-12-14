import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { PHOTOS } from '../data/photos.js'
import './about.css'

const POINTS = [
  'The restaurants are on-campus dining options.',
  'During school it is hard for students to find time to cook, so they often eat at these places.',
  'It is a fun way to share nutrition facts with friends and play a guessing game about the environment you are in.',
]
const COLORS = ['#F7CF57', '#E8896A', '#9CCB78', '#EFA7B8', '#D9A96F', '#8FC4A0', '#F2B05E']
const CLIPS = ['polygon(6% 0, 100% 4%, 94% 100%, 0 96%)', 'polygon(0 4%, 94% 0, 100% 96%, 6% 100%)']

export default function About() {
  const [open, setOpen] = useState(false)
  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <main className="about-page">
      <div className={`about-body${open ? ' blurred' : ''}`}>
        <Link to="/" className="corner-btn top-left">Exit</Link>
        <h1>Why Nutrition Showdown?</h1>
        <ol className="points">
          {POINTS.map((p, i) => (
            <li key={i}><span className="num">{i + 1}</span><p>{p}</p></li>
          ))}
        </ol>
        <div className="collage" aria-hidden="true">
          {PHOTOS.slice(0, 7).map((p, i) => (
            <div key={p.id} className="ctile" style={{ background: COLORS[i % COLORS.length], clipPath: CLIPS[i % 2] }}>
              <img src={p.src} alt="" />
            </div>
          ))}
        </div>
        <button className="btn" onClick={() => setOpen(true)}>Learn about the creator</button>
      </div>

      {open && (
        <div className="creator-scrim" onClick={() => setOpen(false)}>
          <article className="creator-card" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label="About the creator">
            <button className="x-btn" onClick={() => setOpen(false)} aria-label="Close">✕</button>
            <div className="creator-photo">
              <img
                src={import.meta.env.BASE_URL + 'images/creator.png'} alt="Tommy Malvar"
                onError={(e) => { e.currentTarget.style.display = 'none' }}
              />
              <span>Your photo here<br /><small>images/creator.png</small></span>
            </div>
            <div className="creator-text">
              <h2>Tommy Malvar</h2>
              <p className="line">Data Science &amp; Business Administration</p>
              <p className="line">Northeastern University</p>
              <p className="line">New Wilmington, Pennsylvania</p>
              <hr />
              <h3>My definition of play</h3>
              <p>Play at Northeastern is a choice to give extra effort or time to a mostly unplanned, unproductive activity. It begins with a spark from a simple accident or the shared experience of being swept up by others already playing. It often involves bodily movement and is more prevalent late at night.</p>
              <h3>Why I made this game</h3>
              <p>Most people in the US never learn to read a food label, and the apps that exist mostly track what you eat instead of teaching you about it. I wanted nutrition to feel like something you do with friends, not homework. This game uses the foods students actually grab on campus, so every guess is about something real.</p>
            </div>
          </article>
        </div>
      )}
    </main>
  )
}
