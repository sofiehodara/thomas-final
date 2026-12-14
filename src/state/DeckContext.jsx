import { createContext, useContext, useState, useCallback, useEffect } from 'react'
import { supabase, configured } from '../lib/supabase.js'

const DeckContext = createContext(null)

// The signed-in player's Card Deck, stored in their account so it follows them to any computer.
// The provider is re-created per profile (see main.jsx), so each person gets a fresh load.
export function DeckProvider({ profileId, children }) {
  const [cards, setCards] = useState([])
  const [loaded, setLoaded] = useState(!profileId)

  useEffect(() => {
    if (!configured || !profileId) return
    let cancelled = false
    supabase.from('deck_cards').select('card_id, guess, saved_at').eq('profile_id', profileId).then(({ data }) => {
      if (cancelled) return
      setCards((data || []).map((r) => ({ id: r.card_id, guess: Number(r.guess), savedAt: Date.parse(r.saved_at) })))
      setLoaded(true)
    })
    return () => { cancelled = true }
  }, [profileId])

  const has = useCallback((id) => cards.some((c) => c.id === id), [cards])
  const addCard = useCallback((card) => {
    setCards((cs) => (cs.some((c) => c.id === card.id) ? cs : [...cs, card]))
    if (configured && profileId) {
      supabase.from('deck_cards')
        .upsert({ profile_id: profileId, card_id: card.id, guess: card.guess }, { onConflict: 'profile_id,card_id', ignoreDuplicates: true })
        .then(() => {})
    }
  }, [profileId])

  return <DeckContext.Provider value={{ cards, has, addCard, loaded }}>{children}</DeckContext.Provider>
}

export const useDeck = () => useContext(DeckContext)
