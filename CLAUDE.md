# StoryKeepr — CLAUDE.md

## What This App Is

**StoryKeepr** is the home for Enrika's stories, and only stories. They're written and polished here, and kept ready for a story moment. It leads with Enrika's published 7H Heart Story (hook, humdrum habit, hope, happenstance, hangup, human nature and happening, heart of the matter). The other H's stay in a fold.

**Domain:** storykeepr.app
**Brand:** Part of Small Gorilla Creative app suite

---

## Tech Stack

- **Frontend:** React 19 + Vite 8 + TypeScript 5.9
- **Styling:** Tailwind CSS v4 with the tokens in `src/index.css`
- **Routing:** React Router v7
- **Database:** StoryKeepr's own Neon database, reached through `api/db.js`
- **Sign-in, teams and recordings:** Supabase (shared project `bmwpqxsdarevgaznslcz`)
- **Audio:** MediaRecorder API (browser-native) + Supabase Storage
- **Deploy:** Vercel

---

## Architecture

### The database
- Stories live in StoryKeepr's OWN Neon database: `storyDb.from('stories')`, through `/api/db`
- Sign-in, `teams`, `team_members` and audio files stay on the shared Supabase project: use `supabase` for those
- `src/lib/ownDb.ts` sends a description of the query and `server/own-db.js` turns it into SQL. It covers the calls this app makes: add one when it's needed
- The database decides who sees what. Each request runs as `app_user` with the person's id attached. Never read someone's stories outside `asPerson`
- `database/schema.sql`, then `database/story-library.sql`, are the whole structure, safe to run again with `node scripts/own-db/build.mjs`. A new table needs its row rule there AND its name in `api/db.js`
- `npm run dev` serves `/api/db` too, with `DATABASE_URL` in `.env.local`
- `npm test` needs `DATABASE_URL` pointing at a throwaway database on localhost
- `server/`, `scripts/own-db/` and `src/lib/ownDb.ts` are shared word for word with Crushit. Fix them together

### Key Files
- `src/lib/supabase.ts` — Supabase client (sign-in) + `storyDb` (stories)
- `src/lib/auth.tsx` — AuthProvider with team fetching
- `src/lib/storage.ts` — Audio upload/download to Supabase Storage
- `src/lib/types.ts` — All TypeScript interfaces + row mapping functions
- `src/lib/constants.ts` — the 7H and the other H's, prompts, colors, and Raw / Polishing / Ready
- `src/lib/storyDate.ts` — everything about when a story is from
- `src/hooks/useStoryDraft.ts` — what the story page holds while someone writes, and whether it's all saved

### Hooks Pattern
Each feature has a hook: `useStories`, `useStoryDraft`, `useAudioRecorder`. Hooks use `useState` + `useCallback` + fetch-on-mount. No TanStack Query or Zustand.

### When a story is from
- `date` is the story's own date. `created_at` is the day it was added. Never use one for the other
- `date_precision` says how much is known: `day`, `month` (kept as its 1st), `year` (kept as Jan 1) or `none` (date is null). Always show a date through `formatStoryDate`, never the raw value
- `date_means` says whether it's when the story `happened` or was `written`
- The database refuses a date that contradicts itself

### Audio Pipeline
1. User records via MediaRecorder API (useAudioRecorder hook)
2. On save, blob is uploaded to `storykeepr-audio/{team_id}/{story_id}.webm`
3. Story record stores `audio_path` reference
4. Playback via signed URL from Supabase Storage

---

## Design System

Delivery's look, softened, settled with Enrika on 2026-12-31 on the design canvas. It's all in `src/index.css`: screens name tokens (`bg-sheet`, `text-title`, `rounded-card`), never a color of their own.

- **Surfaces:** smoky `paper`, near-white `sheet`. Thin lines, no shadows
- **Three blue grays:** `button` for the main action, `title` for titles and whatever is switched on, `ink` for body text and thin lines. No black anywhere
- **Type:** Newsreader for stories and titles, Instrument Sans for everything around them
- **Corners:** sheet 24, card 18, main button 14, toggle 11, date plate 10
- **One warm accent:** `leaf`, for "start here" only
- **Contrast:** every pair of text and background passes WCAG AA. The numbers are at the top of the file. Check them before lightening anything
- Icons are drawn in `components/shared/icons.tsx`. The mark is an open book in `title`
- `Dialog` is the browser's own `<dialog>`, `Pick` a real `<select>` under quiet words, `Grow` a textarea as tall as its writing. Use these before making another

---

## Database Schema

All tables in the `storykeepr` schema of StoryKeepr's own database (`database/schema.sql`). Team-scoped via `team_id` + row rules.

| Table | Purpose |
|-------|---------|
| `stories` | Main story data — every H, the date and what's known of it, status, audio_path, tags (text[]), mood |

Tags are stored as a `text[]` array column on stories (not a separate table).

RLS: `storykeepr.user_team_ids()` (SECURITY DEFINER) for team-scoped access.

---

## Routes

| Path | Page | Purpose |
|------|------|---------|
| `/` | LibraryPage | Every story by date or by readiness, with search and filters. What's picked is in the address |
| `/new` | NewStoryPage | The story page, empty |
| `/story/:id` | StoryPage | Read and write in one place, with the 7H in a panel beside it |
| `/story/:id/date` | StoryDatePage | "When is this story from?" |
| `/login` | LoginPage | Auth (sign in/up) |

---

## Environment Variables

```
VITE_SUPABASE_URL=https://bmwpqxsdarevgaznslcz.supabase.co
VITE_SUPABASE_ANON_KEY=<anon-key>
DATABASE_URL=<StoryKeepr's own Neon database, server only>
```

---

## Dev Server

```bash
npm run dev    # Vite dev server on localhost:5173
npm run build  # TypeScript check + Vite build
npm run demo   # The real screens on made-up stories, in one file: demo/dist/index.html
```

---

## Releasing the story library (branch story-library)

The database goes first, then the app: `node scripts/own-db/build.mjs` with the live `DATABASE_URL`. It only adds, and the app from before works on the changed table. The other way round, every save fails until the database catches up. `check.mjs` compares with the old Supabase copy, so it will report the new columns: it was for moving day and isn't needed again.

---

## Important Notes for Agents

- **Designer-led project** — respect visual/design decisions, collaborate don't override
- **Unsaved words** — the story page holds someone back with a question before anything typed is lost. Keep it on any new way to leave
- **Shared Supabase** — never modify public schema tables (teams, team_members) from this app
- **React (not Next.js)** — this is a Vite + React SPA
- All data queries go through hooks in `src/hooks/`
- Story fields use camelCase in TypeScript, snake_case in the database — mapping functions in `types.ts`

---

## Future

- "Keep this story" in Daily Story, then Lorna (story coach), who asks and never writes the story
- Audio transcription via Whisper/Web Speech API
- Export as JSON for cross-app portability (WorkshopBlocks, talks, content)

## Build locally before pushing

Before any `git push` or `vercel deploy`, run the project's build (`npm run build`, or the equivalent for its package manager) and make sure it passes. Every push to `main` triggers a paid Vercel build, and failed builds still burn build minutes, so catch errors locally first.

- If the build fails, fix it before pushing. Don't push "to see if Vercel builds it."
- Batch related commits and push once, rather than pushing after every small change.

## Story: write down every build

After each build, add an entry to this app's `STORY.md` (create it if there isn't one, and keep whatever is already there):

- The date, what happened and why
- Enrika's own words, where there are any
- What was learned, and where else it applies

Follow the file's existing form. Never include keys, contact details, client matters or money.
