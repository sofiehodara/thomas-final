import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { supabase, configured, siteUrl } from '../lib/supabase.js'

// Sign-in is by emailed link (no passwords). A "profile" is the person's row in the
// profiles table: a unique username. The email itself stays private inside Supabase auth.
const PENDING = 'nutrition-showdown-pending-profile'
const USERNAME_RE = /^[A-Za-z0-9_.-]{3,20}$/
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const USERNAME_MSG = 'Username must be 3–20 characters: letters, numbers, _ . or -'

const ProfileContext = createContext(null)

async function insertProfile(uid, username) {
  if (!USERNAME_RE.test(username)) return { error: 'username', message: USERNAME_MSG }
  const { data, error } = await supabase.from('profiles').insert({ id: uid, username }).select().single()
  if (error) {
    if (error.code === '23505') return { error: 'username', message: 'That username is taken.' }
    return { error: 'other', message: error.message }
  }
  return { profile: data }
}

export function ProfileProvider({ children }) {
  const [session, setSession] = useState(configured ? undefined : null) // undefined = still checking
  const [profile, setProfile] = useState(configured ? undefined : null)

  useEffect(() => {
    if (!configured) return
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data } = supabase.auth.onAuthStateChange((_event, s) => setSession(s))
    return () => data.subscription.unsubscribe()
  }, [])

  const uid = session?.user?.id
  const email = session?.user?.email

  useEffect(() => {
    if (!configured || session === undefined) return
    if (!uid) { setProfile(null); return }
    let cancelled = false
    setProfile(undefined)
    ;(async () => {
      const { data } = await supabase.from('profiles').select('*').eq('id', uid).maybeSingle()
      if (cancelled) return
      if (data) { setProfile(data); return }
      // First sign-in on the same browser that asked for a username: create the profile now.
      try {
        const pending = JSON.parse(localStorage.getItem(PENDING) || 'null')
        if (pending && pending.email?.toLowerCase() === email?.toLowerCase()) {
          const res = await insertProfile(uid, pending.username)
          localStorage.removeItem(PENDING)
          if (!cancelled && res.profile) { setProfile(res.profile); return }
        }
      } catch { /* ignore */ }
      if (!cancelled) setProfile(null)
    })()
    return () => { cancelled = true }
  }, [uid, session === undefined]) // eslint-disable-line react-hooks/exhaustive-deps

  const ready = !configured || (session !== undefined && profile !== undefined)

  // Email a sign-in link. `redirect` is where the link brings the person back to.
  const sendLink = useCallback(async (to, redirect = siteUrl()) => {
    const { error } = await supabase.auth.signInWithOtp({ email: to, options: { emailRedirectTo: redirect } })
    return error ? { error: error.message } : {}
  }, [])

  // Both fields are required. The username is remembered until the link is clicked.
  const signIn = useCallback(async ({ email: e, username }) => {
    const em = e.trim(), u = username.trim()
    if (!USERNAME_RE.test(u)) return { error: 'username', message: USERNAME_MSG }
    if (!EMAIL_RE.test(em)) return { error: 'email', message: 'Please enter a valid email address.' }
    localStorage.setItem(PENDING, JSON.stringify({ email: em, username: u }))
    const res = await sendLink(em)
    return res.error ? { error: 'other', message: res.error } : { sent: true }
  }, [sendLink])

  const createProfile = useCallback(async (username) => {
    const res = await insertProfile(uid, username.trim())
    if (res.profile) setProfile(res.profile)
    return res
  }, [uid])

  const signOut = useCallback(async () => { await supabase.auth.signOut() }, [])

  // Save one solo guess (everyone can later see it on the leaderboard).
  const recordAnswer = useCallback(async ({ cardId, guess, correct }) => {
    if (!profile) return
    await supabase.from('answers').insert({ profile_id: profile.id, card_id: cardId, guess, correct })
  }, [profile])

  // Every saved guess for one card, with the player's username.
  const fetchCardAnswers = useCallback(async (cardId) => {
    const { data } = await supabase.from('answers').select('profile_id, guess, profiles(username)').eq('card_id', cardId).limit(1000)
    return data || []
  }, [])

  const fetchMyAnswers = useCallback(async () => {
    if (!profile) return []
    const { data } = await supabase.from('answers').select('correct').eq('profile_id', profile.id).limit(5000)
    return data || []
  }, [profile])

  const claimPrize = useCallback(async () => {
    const { data } = await supabase.from('profiles').update({ prizes_claimed: profile.prizes_claimed + 1 }).eq('id', profile.id).select().single()
    if (data) setProfile(data)
  }, [profile])

  return (
    <ProfileContext.Provider value={{ configured, ready, user: session?.user || null, profile: profile || null, sendLink, signIn, createProfile, signOut, recordAnswer, fetchCardAnswers, fetchMyAnswers, claimPrize }}>
      {children}
    </ProfileContext.Provider>
  )
}

export const useProfile = () => useContext(ProfileContext)
