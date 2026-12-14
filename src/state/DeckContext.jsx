import { createContext, useContext, useState, useCallback, useEffect } from 'react'

const KEY = 'nutrition-showdown-deck'
const DeckContext = createContext(null)

function load() {
  try { return JSON.parse(localStorage.getItem(KEY)) || [] } catch { return [] }
}

// Holds the saved cards and keeps them in localStorage so they survive a refresh.
export function DeckProvider({ children }) {
  const [cards, setCards] = useState(load)
  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(cards)) }, [cards])
  const has = useCallback((id) => cards.some((c) => c.id === id), [cards])
  const addCard = useCallback((card) => setCards((cs) => (cs.some((c) => c.id === card.id) ? cs : [...cs, card])), [])
  return <DeckContext.Provider value={{ cards, has, addCard }}>{children}</DeckContext.Provider>
}

export const useDeck = () => useContext(DeckContext)
