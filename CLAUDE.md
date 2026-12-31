# StoryKeepr — CLAUDE.md

## What This App Is

**StoryKeepr** is the home for Enrika's stories, and only stories. They're written and polished here, and kept ready for a story moment. It leads with Enrika's published 7H Heart Story (hook, humdrum habit, hope, happenstance, hangup, human nature and happening, heart of the matter). The other H's stay in a fold.

**Domain:** storykeepr.app
**Brand:** Part of Small Gorilla Creative app suite

---

## Tech Stack

- **Frontend:** React 19 + Vite 8 + TypeScript 5.9
- **Styling:** Tailwind CSS v4 with CreamyDesign tokens
- **Routing:** React Router v7
- **Database:** StoryKeepr's own Neon database, reached through `api/db.js`
- **Sign-in, teams and recordings:** Supabase (shared project `bmwpqxsdarevgaznslcz`)
- **Audio:** MediaRecorder API (browser-native) + Supabase Storage
- **Icons:** lucide-react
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
- `src/hooks/useStoryDraft.ts` — what an editor holds. All three editors share it, with `components/story/fields.tsx`

### Hooks Pattern
Each feature has a hook: `useStories`, `useSearch`, `useAudioRecorder`. Hooks use `useState` + `useCallback` + fetch-on-mount. No TanStack Query or Zustand.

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

**The look is changing.** Enrika asked on 2026-12-31 for "something more modern, clean, chic" and is picking the style. Everything about the look is a token in `src/index.css` (colors, type, spacing, shapes, shadows). Keep it that way: screens name tokens, never a color or a size of their own.

Uses **CreamyDesign** with these specifics:
- **NO borders or outlines on ANY element** — shadows only
- Cards: `shadow-card`, inputs: `shadow-input`, floating elements: `shadow-float`
- Buttons: `rounded-full` pills
- Cream layering: `bg-bg-cream` (app) → `bg-bg-cream-light` (cards) → `bg-bg-white` (elevated)
- Display font: **Fredoka** (`font-display`)
- UI font: **Inter** (`font-sans`)
- Focus states use box-shadow rings, not outline/border

### H Colors
Each H names its surface token in `src/lib/constants.ts`.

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
| `/` | LibraryPage | Every story by date or by readiness, with search and tags |
| `/new` | NewStoryPage | Just write, or walk through the 7H |
| `/story/:id` | StoryDetailPage | The whole story, how ready it is, and its H's |
| `/story/:id/edit` | EditStoryPage | Edit all story fields |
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
- **Shadow-only** — never add `border` or `outline` classes to any element
- **CreamyDesign** reference: `/Apps/CreamyDesign.md`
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
