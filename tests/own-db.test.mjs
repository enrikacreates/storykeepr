/**
 * Checks StoryKeepr against a throwaway local database, with made-up people.
 *   DATABASE_URL=postgres://...localhost.../storykeepr_test npm test
 * Empties that database's stories, so it refuses anything but localhost.
 */
import assert from 'node:assert/strict'
import { execFile } from 'node:child_process'
import { mkdtempSync } from 'node:fs'
import { createServer } from 'node:http'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, before, test } from 'node:test'
import pg from 'pg'
import { fakeSupabase } from './fake-supabase.mjs'
import { answer } from '../server/local-api.js'
import { createDb } from '../src/lib/ownDb.ts'
import { rowToStory, storyToRow } from '../src/lib/types.ts'

if (!['localhost', '127.0.0.1', '::1'].includes(new URL(process.env.DATABASE_URL).hostname)) throw new Error('These tests only run on a local database.')

const id = (n) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`
const [ann, bea, cat] = [id(1), id(2), id(3)]
const [annTeam, beaTeam] = [id(11), id(12)]
const at = '2026-11-05T05:11:22.123456+00:00'
const story = (n, team_id, more) => ({
  id: id(n), team_id, title: `Story ${n}`, date: `2026-0${n - 100}-15`, short_description: '', full_story_copy: 'It’s “late”;\n\nand the porch light is on.',
  hope: 'h1', hangup: 'h2', handle: 'h3', heart: 'h4', hindsight: 'h5', hook: null, humor: null, humility: null, hidden_heroes: null, humdrum: null, headspace: null,
  audio_path: null, tags: ['family', 'a "quoted", comma'], mood: null, created_at: at, updated_at: at, ...more,
})
const old = { stories: [story(101, annTeam), story(102, annTeam, { audio_path: `${annTeam}/x.webm`, humor: 'funny', hidden_heroes: 'Mama', tags: [] }), story(103, beaTeam)] }

let supa, site, raw, as
const folder = mkdtempSync(join(tmpdir(), 'storykeepr-copy-'))
const run = (name, ...args) => new Promise((ok) => execFile('node', [`scripts/own-db/${name}.mjs`, ...args], { env: { ...process.env, SUPABASE_URL: supa.url, SUPABASE_SECRET_KEY: 'secret' } }, (e, out, err) => ok({ code: e?.code ?? 0, out: out + err })))

before(async () => {
  supa = await fakeSupabase({ schema: 'storykeepr', tables: old, people: { ann, bea, cat }, teams: [{ user_id: ann, team_id: annTeam }, { user_id: bea, team_id: beaTeam }] })
  process.env.VITE_SUPABASE_URL = `${supa.url}\n` // a stray line break in a setting must not matter
  process.env.VITE_SUPABASE_ANON_KEY = 'public'
  raw = new pg.Client({ connectionString: process.env.DATABASE_URL })
  await raw.connect()
  const built = await run('build')
  assert.equal(built.code, 0, built.out)
  await raw.query('truncate storykeepr.stories, storykeepr.people, storykeepr.team_members')
  const { default: handler } = await import('../api/db.js')
  site = createServer((req, res) => answer(handler, req, res))
  await new Promise((r) => site.listen(0, '127.0.0.1', r))
  as = (who) => createDb(`http://127.0.0.1:${site.address().port}/api/db`, async () => who)
})
after(async () => {
  await raw.end()
  site.close()
  supa.close()
  await (await import('../server/own-db.js')).getPool().end()
})

test('the copy brings every story across, word for word', async () => {
  const copy = await run('copy', folder)
  assert.match(copy.out, /Copied 3 records in 1 tables/)
  assert.doesNotMatch(copy.out, /porch/)
  assert.match((await run('check')).out, /Every record matches: 3 in 1 tables/)
  assert.equal((await run('copy', folder)).code, 1)
  await raw.query("update storykeepr.stories set heart = 'changed' where id = $1", [id(101)])
  const bad = await run('check')
  assert.equal(bad.code, 1)
  assert.match(bad.out, /different in heart, updated_at/)
  assert.equal((await run('copy', folder, '--again')).code, 0)
  assert.equal(supa.calls.writes, 0)
})

test('the library opens, newest first, exactly as before', async () => {
  const { data, error } = await as('ann').from('stories').select('*').eq('team_id', annTeam).order('date', { ascending: false })
  assert.equal(error, null)
  assert.deepEqual(data, [old.stories[1], old.stories[0]])
  assert.equal(rowToStory(data[0]).hiddenHeroes, 'Mama')
})

test('a guided story, with every H, saves and reads back', async () => {
  const db = as('ann')
  const fields = {
    id: id(110), teamId: annTeam, title: "The porch's light", date: '2026-12-30', shortDescription: 's', fullStoryCopy: 'one\ntwo', hope: 'a', hangup: 'b', handle: 'c', heart: 'd', hindsight: 'e',
    hook: 'f', humor: 'g', humility: 'h', hiddenHeroes: 'i', humdrum: 'j', headspace: 'k', tags: ['x', 'y, z'], mood: 'warm', audioPath: 'p.webm',
  }
  const { data, error } = await db.from('stories').insert(storyToRow(fields)).select().single()
  assert.equal(error, null)
  const { createdAt, updatedAt, ...back } = rowToStory(data)
  assert.deepEqual(back, fields)
  assert.ok(createdAt && updatedAt)

  const { data: saved } = await db.from('stories').update(storyToRow({ teamId: annTeam, heart: 'new', tags: [], mood: '' })).eq('id', id(110)).select('id')
  assert.deepEqual(saved, [{ id: id(110) }])
  const again = rowToStory((await db.from('stories').select('*').eq('id', id(110)).single()).data)
  assert.deepEqual([again.heart, again.hope, again.tags, again.mood], ['new', 'a', [], null])
  assert.ok(Date.parse(again.updatedAt) >= Date.parse(updatedAt))
  assert.equal((await db.from('stories').delete().eq('id', id(110))).error, null)
  assert.equal((await db.from('stories').select('*').eq('id', id(110)).single()).error.code, 'PGRST116')
})

test('a freeform story needs only a title', async () => {
  const db = as('ann')
  const { data } = await db.from('stories').insert({ team_id: annTeam, title: 'Just this', humor: undefined }).select().single()
  assert.deepEqual([data.hope, data.humor, data.tags], ['', null, []])
  await db.from('stories').delete().eq('id', data.id)
})

test("nobody can see, change, remove or add to someone else's stories", async () => {
  const db = as('bea')
  assert.deepEqual((await db.from('stories').select('id')).data, [{ id: id(103) }])
  // Nothing comes back, which is how the editor knows it didn't save.
  assert.deepEqual((await db.from('stories').update({ title: 'mine' }).eq('id', id(101)).select('id')).data, [])
  await db.from('stories').delete().eq('id', id(101))
  assert.equal((await raw.query('select title from storykeepr.stories where id = $1', [id(101)])).rows[0].title, 'Story 101')
  assert.equal((await db.from('stories').insert({ team_id: annTeam, title: 'planted' })).error.code, '42501')
  assert.deepEqual((await as('cat').from('stories').select('*')).data, [])
  assert.equal((await as(null).from('stories').select('*')).error.code, 'no_token')
  assert.equal((await as('nobody').from('stories').select('*')).error.code, 'bad_token')
  assert.equal((await db.from('team_members').select('*')).error.code, 'bad_table')
})

test('two people at once never see each other', async () => {
  const got = await Promise.all(Array.from({ length: 40 }, (_, i) => as(i % 2 ? 'ann' : 'bea').from('stories').select('team_id')))
  got.forEach(({ data, error }, i) => {
    assert.equal(error, null)
    assert.ok(data.length && data.every((r) => r.team_id === (i % 2 ? annTeam : beaTeam)))
  })
})

test('anyone can ask whether the database answers, and learns nothing else', async () => {
  const r = await fetch(`http://127.0.0.1:${site.address().port}/api/db`)
  assert.deepEqual([r.status, await r.json()], [200, { ok: true }])
})
