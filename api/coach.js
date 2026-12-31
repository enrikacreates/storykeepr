/** Lorna, the story coach. See server/coach.js for how it works. */
import { createCoach } from '../server/coach.js'
import { keepTeams } from '../server/teams.js'

const supabaseUrl = (process.env.VITE_SUPABASE_URL || '').trim().replace(/\/$/, '')
const supabaseKey = (process.env.VITE_SUPABASE_ANON_KEY || '').trim()

export const config = { maxDuration: 120 } // seconds; a careful read takes a while

export default createCoach({
  schema: 'storykeepr',
  supabaseUrl,
  supabaseKey,
  before: keepTeams({ schema: 'storykeepr', supabaseUrl, supabaseKey }),
})
