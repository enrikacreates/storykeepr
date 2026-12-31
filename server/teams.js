/**
 * Which team someone belongs to is still decided where sign-in lives, so each
 * app keeps a small copy and refreshes it hourly. Asked with the person's own
 * token, so Supabase only ever tells us about teams they can see.
 *
 * Needs two tables in the app's schema: people (user_id, checked_at) and
 * team_members (user_id, team_id).
 */
import { getPool } from './own-db.js'

export function keepTeams({ schema, supabaseUrl, supabaseKey }) {
  return async function refreshTeams({ id, token }) {
    const db = getPool()
    const { rows: [seen] } = await db.query(`select checked_at > now() - interval '1 hour' as fresh from ${schema}.people where user_id = $1`, [id])
    if (seen?.fresh) return

    let teams = null
    try {
      const res = await fetch(`${supabaseUrl}/rest/v1/team_members?user_id=eq.${id}&select=team_id`, {
        headers: { Authorization: `Bearer ${token}`, apikey: supabaseKey },
      })
      if (res.ok) teams = (await res.json()).map((r) => r.team_id)
    } catch { /* fall through: what we knew an hour ago still stands */ }
    if (!teams) {
      if (seen) return
      throw new Error('could not look up the team')
    }
    // One statement, so nobody is ever briefly in no team at all.
    await db.query(
      `with me as (
         insert into ${schema}.people (user_id, checked_at) values ($1, now())
         on conflict (user_id) do update set checked_at = now()
       ), gone as (
         delete from ${schema}.team_members where user_id = $1 and team_id <> all ($2::uuid[])
       )
       insert into ${schema}.team_members (user_id, team_id) select $1, unnest($2::uuid[]) on conflict do nothing`,
      [id, teams],
    )
  }
}
