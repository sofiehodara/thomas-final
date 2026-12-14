import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { PHOTOS } from '../data/photos.js'
import { useProfile } from '../state/ProfileContext.jsx'

const TILE_COLORS = ['#F7CF57', '#E8896A', '#D9A96F', '#EFA7B8', '#9CCB78', '#E9BB7A', '#C97B66', '#F2B05E', '#D6A27C', '#8FC4A0']

// Two mirrored slanted shapes (clip-path) + matching inner outline points for the SVG stroke.
const SHAPES = [
  { clip: 'polygon(5% 0, 100% 3%, 95% 100%, 0 97%)', line: '8,3.4 97,6 92,96.6 3,94' },
  { clip: 'polygon(0 3%, 95% 0, 100% 97%, 5% 100%)', line: '3,6 92,3.4 97,94 8,96.6' },
]

function shuffle(list) {
  const a = [...list]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

// Shuffle once, then deal photos into 3 columns. Each photo lives in exactly ONE column,
// so the same food can never appear in two neighbouring columns.
function dealColumns() {
  const cols = [[], [], []]
  shuffle(PHOTOS).forEach((p, i) => cols[i % 3].push(p))
  return cols
}

function Column({ photos, colIndex, direction }) {
  // Show the set twice so the loop is seamless (we scroll exactly one set's height).
  const tiles = [...photos, ...photos]
  return (
    <div className="home-col">
      <div
        className={`home-track ${direction}`}
        style={{ animationDuration: `${photos.length * 14}s` }}
      >
        {tiles.map((p, i) => {
          const idx = i % photos.length
          const shape = SHAPES[(colIndex + idx) % 2]
          return (
            <div
              className="tile"
              key={i}
              style={{ background: TILE_COLORS[(colIndex * 4 + idx) % TILE_COLORS.length], clipPath: shape.clip }}
            >
              <svg className="tile-line" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                <polygon points={shape.line} fill="none" stroke="rgba(255,251,224,.65)" strokeWidth="2" vectorEffect="non-scaling-stroke" />
              </svg>
              <img src={p.src} alt="" draggable="false" />
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default function Home() {
  const cols = useMemo(dealColumns, [])
  const { profile } = useProfile()
  return (
    <main className="home">
      <div className="home-cols" aria-hidden="true">
        <Column photos={cols[0]} colIndex={0} direction="down" />
        <Column photos={cols[1]} colIndex={1} direction="up" />
        <Column photos={cols[2]} colIndex={2} direction="down" />
      </div>

      <Link to="/profile" className="corner-btn top-left">{profile ? `☺ ${profile.username}` : 'Create profile'}</Link>

      <Link to="/about" className="corner-btn top-right">What is this?</Link>
      <Link to="/deck" className="corner-btn bottom-right"><span className="heart">♥</span> My Card Deck</Link>

      <section className="home-panel">
        <h1 className="home-title">
          <span className="t-small">Nutrition</span>
          <span className="t-big">Showdown!</span>
        </h1>
        <p className="home-sub">Think you know your campus eats?</p>
        <div className="mode-row">
          <Link to="/guess" className="mode-card blue">
            <span className="mode-badge">?</span>
            <span className="mode-kicker">Solo challenge</span>
            <span className="mode-name">Guess that nutritional fact</span>
            <span className="mode-foot"><span>Let's play</span><span>→</span></span>
          </Link>
          <Link to="/quiz" className="mode-card orange">
            <span className="mode-badge">VS</span>
            <span className="mode-kicker">Friendly battle</span>
            <span className="mode-name">Play a 1v1 Quiz</span>
            <span className="mode-foot"><span>Challenge a friend</span><span>→</span></span>
          </Link>
        </div>
      </section>
    </main>
  )
}

