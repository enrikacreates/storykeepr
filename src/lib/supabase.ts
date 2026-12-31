import { createClient } from '@supabase/supabase-js'
import { createDb } from './ownDb'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabase = createClient(url, key)

/**
 * Stories live in StoryKeepr's OWN database (Neon), reached through /api/db.
 * Use `supabase` only for sign-in, teams and audio recordings.
 */
export const storyDb = createDb('/api/db', async () => {
  const { data } = await supabase.auth.getSession()
  return data.session?.access_token ?? null
})
