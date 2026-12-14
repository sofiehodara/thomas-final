// Turns whatever was pasted into the "Project URL" secret into the bare address Supabase expects:
//   https://abcdefgh.supabase.co
// It drops stray paths (like /rest/v1/ or a trailing slash) and spaces, and even recovers the project
// from a dashboard link (https://supabase.com/dashboard/project/abcdefgh/...).
export function cleanUrl(raw) {
  if (!raw) return ''
  try {
    const u = new URL(String(raw).trim())
    const dash = u.pathname.match(/\/project\/([a-z0-9]+)/i)
    if (u.hostname.endsWith('supabase.com') && dash) return `https://${dash[1]}.supabase.co`
    return u.origin
  } catch {
    return ''
  }
}
