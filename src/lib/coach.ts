import { supabase } from './supabase'

/** The coach is asked through /api/coach, because the key to Claude never leaves the server. */
async function call(init: RequestInit) {
  const { data } = await supabase.auth.getSession()
  const res = await fetch('/api/coach', { ...init, headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${data.session?.access_token ?? ''}` } })
  return res.json()
}

export async function coachIsOn(): Promise<boolean> {
  try { return (await call({ method: 'GET' })).on === true } catch { return false }
}

export async function askCoach(body: object): Promise<object> {
  let out
  try {
    out = await call({ method: 'POST', body: JSON.stringify(body) })
  } catch {
    throw new Error("That didn't reach Lorna. Check your connection, then try again.")
  }
  if (out.error || !out.data) throw new Error(out.error?.message ?? "Lorna couldn't answer just now. Try again in a minute.")
  return out.data
}
