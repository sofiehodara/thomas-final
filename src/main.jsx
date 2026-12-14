import React from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import App from './App.jsx'
import { ProfileProvider, useProfile } from './state/ProfileContext.jsx'
import { DeckProvider } from './state/DeckContext.jsx'
import './styles.css'

// Each profile gets its own deck: switching profiles remounts the deck provider.
function Scoped() {
  const { profile } = useProfile()
  return (
    <DeckProvider key={profile?.id ?? 'none'} profileId={profile?.id ?? 'none'}>
      <App />
    </DeckProvider>
  )
}

createRoot(document.getElementById('root')).render(
  <HashRouter>
    <ProfileProvider>
      <Scoped />
    </ProfileProvider>
  </HashRouter>,
)
