import { createContext, useContext, useState, useCallback, useEffect } from 'react'

const KEY = 'nutrition-showdown-deck'
const DeckContext = createContext(null)

function load(key) {
  try { return JSON.parse(localStorage.getItem(key)) || [] } catch { return [] }
}

// Holds the saved cards and keeps them in localStorage so they survive a refresh.
export function DeckProvider({ profileId, children }) {
  const key = `${KEY}-${profileId}`
  const [cards, setCards] = useState(() => load(key))
  useEffect(() => { localStorage.setItem(key, JSON.stringify(cards)) }, [cards, key])
  const has = useCallback((id) => cards.some((c) => c.id === id), [cards])
  const addCard = useCallback((card) => setCards((cs) => (cs.some((c) => c.id === card.id) ? cs : [...cs, card])), [])
  return <DeckContext.Provider value={{ cards, has, addCard }}>{children}</DeckContext.Provider>
}

export const useDeck = () => useContext(DeckContext)

