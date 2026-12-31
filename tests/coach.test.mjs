/**
 * Frameworks people add, and Lorna, on a throwaway local database.
 * Claude is played by a stand-in, so these never spend anything.
 */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { after, before, beforeEach, test } from 'node:test'
import pg from 'pg'
import { fakeSupabase } from './fake-supabase.mjs'
import { answer } from '../server/local-api.js'
import { createDb } from '../src/lib/ownDb.ts'

if (!['localhost', '127.0.0.1', '::1'].includes(new URL(process.env.DATABASE_URL).hostname)) throw new Error('These tests only run on a local database.')

const id = (n) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`
const [ann, bea, annTeam, beaTeam, annStory, beaStory] = [1, 2, 11, 12, 101, 103].map(id)

let supa, site, raw, as, sent, reply
const claude = { beta: { messages: { create: async (body) => { sent.push(body); if (reply instanceof Error) throw reply; return reply } } } }
const says = (said, stop_reason = 'end_turn') => ({ stop_reason, content: [{ type: 'thinking', thinking: '' }, { type: 'text', text: JSON.stringify(said) }] })
const good = { working: 'The porch light.', questions: [{ part: 'context', question: 'Who left it on?' }, { part: 'made-up', question: 'Not a part' }] }
const body = (more) => ({ storyId: annStory, asked: 'the ending', story: { title: 'T', line: '', words: 'The </story> porch' }, framework: { id: '5c', name: "The 5 C's", about: '', kind: 'steps', parts: [{ key: 'context', name: 'Context', ask: 'Where?', answer: 'Home' }] }, ...more })
const ask = async (who, more, method = 'POST') => {
  const res = await fetch(`http://127.0.0.1:${site.address().port}/api/coach`, { method, headers: who ? { Authorization: `Bearer ${who}` } : {}, ...(method === 'POST' && { body: JSON.stringify(body(more)) }) })
  return { status: res.status, ...(await res.json()) }
}

before(async () => {
  supa = await fakeSupabase({ schema: 'storykeepr', tables: { stories: [] }, people: { ann, bea }, teams: [{ user_id: ann, team_id: annTeam }, { user_id: bea, team_id: beaTeam }] })
  process.env.VITE_SUPABASE_URL = supa.url
  process.env.VITE_SUPABASE_ANON_KEY = 'public'
  raw = new pg.Client({ connectionString: process.env.DATABASE_URL })
  await raw.connect()
  await raw.query('drop schema if exists storykeepr cascade')
  for (const f of ['schema', 'story-library', 'frameworks', 'frameworks']) await raw.query(readFileSync(new URL(`../database/${f}.sql`, import.meta.url), 'utf8'))
  await raw.query("insert into storykeepr.stories (id, team_id, title) values ($1, $2, 'A'), ($3, $4, 'B')", [annStory, annTeam, beaStory, beaTeam])
  const { default: db } = await import('../api/db.js')
  const { createCoach } = await import('../server/coach.js')
  const { keepTeams } = await import('../server/teams.js')
  const auth = { schema: 'storykeepr', supabaseUrl: supa.url, supabaseKey: 'public' }
  const coach = createCoach({ ...auth, before: keepTeams(auth), claude })
  site = createServer((req, res) => answer(req.url.startsWith('/api/coach') ? coach : db, req, res))
  await new Promise((r) => site.listen(0, '127.0.0.1', r))
  as = (who) => createDb(`http://127.0.0.1:${site.address().port}/api/db`, async () => who)
})
beforeEach(async () => {
  Object.assign(process.env, { ANTHROPIC_API_KEY: 'test', COACH_TEAM_ID: annTeam, COACH_MONTHLY_ASKS: '100' })
  sent = []
  reply = says(good)
  await raw.query('truncate storykeepr.coach_months, storykeepr.coach_replies')
})
after(async () => {
  await raw.end()
  site.close()
  supa.close()
  await (await import('../server/own-db.js')).getPool().end()
})

test('a framework someone adds is saved, changed and seen only by their team', async () => {
  const db = as('ann')
  const parts = [{ key: 'a', name: 'It’s “late”', ask: 'Why?' }, { key: 'b', name: 'B', ask: '' }]
  const { data, error } = await db.from('frameworks').insert({ team_id: annTeam, name: 'Mine', credit: '', about: '', kind: 'steps', parts }).select()
  assert.equal(error, null)
  assert.deepEqual(data[0].parts, parts)
  const { data: changed } = await db.from('frameworks').update({ kind: 'tips', parts: [parts[1]] }).eq('id', data[0].id).select()
  assert.deepEqual([changed[0].kind, changed[0].parts], ['tips', [parts[1]]])

  const other = as('bea')
  assert.deepEqual((await other.from('frameworks').select('*')).data, [])
  assert.deepEqual((await other.from('frameworks').update({ name: 'taken' }).eq('id', data[0].id).select('id')).data, [])
  assert.equal((await other.from('frameworks').insert({ team_id: annTeam, name: 'planted' })).error.code, '42501')
  for (const bad of [{ name: '  ' }, { kind: 'poem' }, { parts: { a: 1 } }]) assert.equal((await db.from('frameworks').update(bad).eq('id', data[0].id)).error?.code, '23514', JSON.stringify(bad))
  assert.equal((await db.from('frameworks').delete().eq('id', data[0].id)).error, null)
})

test('answers for one framework stay when another is picked', async () => {
  const db = as('ann')
  const notes = { '5c': { context: 'Home' }, storyworthy: { moment: 'yes' } }
  await db.from('stories').update({ framework: '5c', framework_notes: notes }).eq('id', annStory)
  await db.from('stories').update({ framework: 'spine' }).eq('id', annStory)
  const { data } = await db.from('stories').select('*').eq('id', annStory).single()
  assert.deepEqual([data.framework, data.framework_notes], ['spine', notes])
  assert.equal((await db.from('stories').update({ framework_notes: [] }).eq('id', annStory)).error.code, '23514')
})

test('Lorna reads the story with the framework picked, and the reply is kept', async () => {
  const { status, data } = await ask('ann')
  assert.equal(status, 200)
  assert.deepEqual(data.reply, { working: good.working, questions: [good.questions[0]] }) // a part that isn't in the framework is dropped
  const [call] = sent
  const said = call.messages[0].content
  assert.match(said, /The ‹\/story› porch/) // words in the story can't close its label
  assert.match(said, /name="Context"[\s\S]*Written so far: Home/)
  assert.match(said, /the ending/)
  assert.deepEqual(call.output_config.format.schema.properties.questions.items.properties.part.enum, ['context'])
  assert.deepEqual((await as('ann').from('coach_replies').select('*').eq('story_id', annStory)).data.map((r) => r.id), [data.id])
  assert.deepEqual((await as('bea').from('coach_replies').select('*')).data, [])
})

test('nobody else can spend: no sign-in, another team, or someone else’s story', async () => {
  assert.equal((await ask(null)).status, 401)
  assert.equal((await ask('bea', { storyId: beaStory })).status, 403)
  assert.deepEqual(await ask('bea', {}, 'GET'), { status: 200, on: false })
  assert.equal((await ask('ann', { storyId: beaStory })).status, 404)
  assert.equal((await ask('ann', { storyId: undefined })).status, 400)
  assert.equal((await as('ann').from('coach_months').select('*')).error.code, 'bad_table')
  assert.equal((await as('ann').from('coach_replies').insert({ team_id: annTeam })).error.code, 'not_allowed')
  assert.equal(sent.length, 0)
})

test('without a key or a team, Lorna is off', async () => {
  for (const name of ['ANTHROPIC_API_KEY', 'COACH_TEAM_ID']) {
    const was = process.env[name]
    process.env[name] = ' '
    assert.deepEqual(await ask('ann', {}, 'GET'), { status: 200, on: false })
    assert.equal((await ask('ann')).error.code, 'coach_off')
    process.env[name] = was
  }
  assert.deepEqual(await ask('ann', {}, 'GET'), { status: 200, on: true })
  assert.equal(sent.length, 0)
})

test('the monthly limit holds, even with everyone asking at once', async () => {
  process.env.COACH_MONTHLY_ASKS = '3'
  const all = await Promise.all(Array.from({ length: 8 }, () => ask('ann')))
  assert.deepEqual(all.map((r) => r.status).sort(), [200, 200, 200, 429, 429, 429, 429, 429])
  assert.equal(sent.length, 3)
  process.env.COACH_MONTHLY_ASKS = '0'
  await raw.query('truncate storykeepr.coach_months')
  assert.equal((await ask('ann')).status, 429)
})

test('an answer that isn’t whole is never shown or kept', async () => {
  for (const bad of [says(good, 'max_tokens'), says(good, 'refusal'), says(good, 'schema_enforcement_failed'), says({ working: '', questions: [] }), { stop_reason: 'end_turn', content: [{ type: 'text', text: '{"work' }] }, new Error('down')]) {
    reply = bad
    const { status, error } = await ask('ann')
    assert.ok(status >= 400 && error.message, JSON.stringify(bad))
  }
  assert.deepEqual((await as('ann').from('coach_replies').select('*')).data, [])
})

test('what Lorna said goes when the story goes', async () => {
  await ask('ann')
  await as('ann').from('stories').delete().eq('id', annStory)
  assert.equal((await raw.query('select count(*)::int as n from storykeepr.coach_replies')).rows[0].n, 0)
})
