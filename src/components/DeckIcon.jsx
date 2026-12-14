import { forwardRef } from 'react'
import { Link } from 'react-router-dom'

// Small stack of 3 sharp cards with a count badge. `hidden` slides it off the right edge.
const DeckIcon = forwardRef(function DeckIcon({ count, hidden, bump }, ref) {
  return (
    <Link to="/deck" ref={ref} className={`deck-icon${hidden ? ' hidden' : ''}${bump ? ' bump' : ''}`} aria-label={`My Card Deck, ${count} cards`}>
      <span className="dk dk3" /><span className="dk dk2" /><span className="dk dk1" />
      <span className="deck-count">{count}</span>
    </Link>
  )
})
export default DeckIcon
