import { createContext, useContext, useState, useEffect, useCallback } from 'react'

// Profiles and saved answers live in this browser's localStorage (there is no server yet).
// Everything the pages need goes through this one context, so a hosted database
// can replace the storage later without touching the pages.
const PROFILES = 'nutrition-showdown-profiles'
const CURRENT = 'nutrition-showdown-current-profile'
const ANSWERS = 'nutrition-showdown-answers'
const LEGACY_DECK = 'nutrition-showdown-deck'

const read = (key, fallback) => {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback } catch { return fallback }
}
const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7)

const ProfileContext = createContext(null)

export function ProfileProvider({ children }) {
  const [profiles, setProfiles] = useState(() => read(PROFILES, []))
  const [currentId, setCurrentId] = useState(() => localStorage.getItem(CURRENT))
  const [answers, setAnswers] = useState(() => read(ANSWERS, []))

  useEffect(() => { localStorage.setItem(PROFILES, JSON.stringify(profiles)) }, [profiles])
  useEffect(() => { localStorage.setItem(ANSWERS, JSON.stringify(answers)) }, [answers])
  useEffect(() => {
    if (currentId) localStorage.setItem(CURRENT, currentId)
    else localStorage.removeItem(CURRENT)
  }, [currentId])

  const profile = profiles.find((p) => p.id === currentId) || null

  // Returns { error } or { profile }. Username and email are both required and must be unique.
  const createProfile = useCallback(({ username, email }) => {
    const u = username.trim(), e = email.trim()
    if (!/^[A-Za-z0-9_.-]{3,20}$/.test(u)) return { error: 'username', message: 'Username must be 3–20 characters: letters, numbers, _ . or -' }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e)) return { error: 'email', message: 'Please enter a valid email address.' }
    if (profiles.some((p) => p.username.toLowerCase() === u.toLowerCase())) return { error: 'username', message: 'That username is taken.' }
    if (profiles.some((p) => p.email.toLowerCase() === e.toLowerCase())) return { error: 'email', message: 'That email already has a profile.' }
    const created = { id: newId(), username: u, email: e, createdAt: Date.now() }
    // The very first profile adopts any deck saved before profiles existed.
    const legacy = localStorage.getItem(LEGACY_DECK)
    if (profiles.length === 0 && legacy) {
      localStorage.setItem(`${LEGACY_DECK}-${created.id}`, legacy)
      localStorage.removeItem(LEGACY_DECK)
    }
    setProfiles((ps) => [...ps, created])
    setCurrentId(created.id)
    return { profile: created }
  }, [profiles])

  const switchTo = useCallback((id) => setCurrentId(id), [])
  const signOut = useCallback(() => setCurrentId(null), [])

  // Save one real guess. `source` is 'solo' or '1v1'.
  const recordAnswer = useCallback(({ cardId, guess, correct, source }) => {
    if (!currentId) return
    setAnswers((as) => [...as, { id: newId(), profileId: currentId, cardId, guess, correct, source, at: Date.now() }])
  }, [currentId])

  return (
    <ProfileContext.Provider value={{ profiles, profile, answers, createProfile, switchTo, signOut, recordAnswer }}>
      {children}
    </ProfileContext.Provider>
  )
}

export const useProfile = () => useContext(ProfileContext)
