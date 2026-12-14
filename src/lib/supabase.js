import { createClient } from '@supabase/supabase-js'
import { cleanUrl } from './cleanUrl.js'

// The project URL and the public "anon" key come from .env.local (see SETUP.md).
// They are safe to ship in the website: what each person may read or change is
// enforced by the Row Level Security rules in supabase/schema.sql.
const url = cleanUrl(import.meta.env.VITE_SUPABASE_URL)
const key = (import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim()

export const configured = Boolean(url && key)

// 'implicit' flow: the emailed link works in ANY browser (a friend opens it on their own computer).
export const supabase = configured
  ? createClient(url, key, { auth: { flowType: 'implicit', persistSession: true, detectSessionInUrl: true } })
  : null

// The page address emails should send people back to (works on localhost and on GitHub Pages).
export const siteUrl = () => window.location.origin + window.location.pathname
