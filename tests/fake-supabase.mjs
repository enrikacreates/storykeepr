/** A stand-in for the shared Supabase project: sign-in, teams, and the old records to copy. */
import { createServer } from 'node:http'

export async function fakeSupabase({ people, teams = [], tables = {}, schema }) {
  const calls = { user: 0, teams: 0, writes: 0 }
  const state = { down: false }
  const server = createServer((req, res) => {
    const url = new URL(req.url, 'http://x')
    const token = (req.headers.authorization || '').replace('Bearer ', '')
    const send = (code, v) => { res.writeHead(code, { 'content-type': 'application/json' }); res.end(JSON.stringify(v)) }
    if (req.method !== 'GET') { calls.writes++; return send(405, {}) }
    if (state.down) return send(503, {})
    if (url.pathname === '/auth/v1/user') {
      calls.user++
      return people[token] ? send(200, { id: people[token] }) : send(401, {})
    }
    const table = url.pathname.replace('/rest/v1/', '')
    if (table === 'team_members') {
      calls.teams++
      const id = url.searchParams.get('user_id').replace('eq.', '')
      if (people[token] !== id) return send(200, [])
      return send(200, teams.filter((t) => t.user_id === id).map(({ team_id }) => ({ team_id })))
    }
    if (token !== 'secret' || req.headers['accept-profile'] !== schema || !tables[table]) return send(404, {})
    const at = Number(url.searchParams.get('offset'))
    send(200, tables[table].slice(at, at + Number(url.searchParams.get('limit'))))
  })
  await new Promise((r) => server.listen(0, '127.0.0.1', r))
  return { url: `http://127.0.0.1:${server.address().port}`, calls, state, teams, close: () => server.close() }
}
