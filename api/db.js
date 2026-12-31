/** StoryKeepr's own database (Neon). See server/own-db.js for how it works. */
import { createHandler } from '../server/own-db.js'
import { keepTeams } from '../server/teams.js'

const supabaseUrl = (process.env.VITE_SUPABASE_URL || '').trim().replace(/\/$/, '')
const supabaseKey = (process.env.VITE_SUPABASE_ANON_KEY || '').trim()

export default createHandler({
  schema: 'storykeepr',
  supabaseUrl,
  supabaseKey,
  before: keepTeams({ schema: 'storykeepr', supabaseUrl, supabaseKey }),
  tables: {
    stories: ['select', 'insert', 'update', 'upsert', 'delete'],
    frameworks: ['select', 'insert', 'update', 'delete'],
    coach_replies: ['select'], // written by api/coach.js
  },
})
