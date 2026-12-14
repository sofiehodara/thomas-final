import React from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import App from './App.jsx'
import { supabase } from './lib/supabase.js'
import { ProfileProvider, useProfile } from './state/ProfileContext.jsx'
import { DeckProvider } from './state/DeckContext.jsx'
import './styles.css'

// Each profile gets its own deck: switching profiles remounts the deck provider.
function Scoped() {
  const { profile } = useProfile()
  return (
    <DeckProvider key={profile?.id ?? 'none'} profileId={profile?.id ?? null}>
      <App />
    </DeckProvider>
  )
}

async function start() {
  if (supabase) {
    // If this page was opened from an emailed link, let Supabase read the sign-in token first
    // (it also removes the token from the address bar).
    await supabase.auth.getSession()
    // Invite links look like  https://site/?join=<game id>  ->  go to that game.
    const join = new URLSearchParams(window.location.search).get('join')
    if (join) window.history.replaceState(null, '', `${window.location.pathname}#/quiz/${encodeURIComponent(join)}`)
  }
  createRoot(document.getElementById('root')).render(
    <HashRouter>
      <ProfileProvider>
        <Scoped />
      </ProfileProvider>
    </HashRouter>,
  )
}
start()
