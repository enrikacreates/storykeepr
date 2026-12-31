-- Frameworks, and the coach who uses the one picked for a story.
-- Runs after story-library.sql, and is safe to run more than once:
--   node scripts/own-db/build.mjs
--
-- It only adds. The ones that come with the app (7H, 5 C's and the rest)
-- live in src/lib/frameworks.ts. This table holds the ones people add.

create table if not exists storykeepr.frameworks (
  id         uuid primary key default gen_random_uuid(),
  team_id    uuid not null,
  name       text not null check (length(btrim(name)) between 1 and 80),
  credit     text not null default '',
  about      text not null default '',
  kind       text not null default 'steps' check (kind in ('steps', 'tips')),
  parts      jsonb not null default '[]' check (jsonb_typeof(parts) = 'array'),  -- [{ key, name, ask }]
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists frameworks_team_idx on storykeepr.frameworks (team_id);
create or replace trigger frameworks_updated_at before update on storykeepr.frameworks
  for each row execute function storykeepr.update_updated_at();

-- ----- The framework picked for a story, and what's written under each part -----
-- framework is '7h', '5c' and so on, or the id of one above. The 7H's own
-- answers stay in their columns; every other framework's are in framework_notes,
-- as { framework: { part: words } }, so switching never loses any.

alter table storykeepr.stories
  add column if not exists framework       text  not null default '7h',
  add column if not exists framework_notes jsonb not null default '{}';
alter table storykeepr.stories drop constraint if exists stories_framework_notes;
alter table storykeepr.stories add constraint stories_framework_notes check (jsonb_typeof(framework_notes) = 'object');

-- ----- The coach -----
-- What the coach said about a story goes when the story goes.

create table if not exists storykeepr.coach_replies (
  id         uuid primary key default gen_random_uuid(),
  team_id    uuid not null,
  story_id   uuid not null references storykeepr.stories (id) on delete cascade,
  framework  text not null,
  asked      text not null default '',
  reply      jsonb not null,  -- { working, questions: [{ part, question }] }
  created_at timestamptz not null default now()
);
create index if not exists coach_replies_story_idx on storykeepr.coach_replies (story_id, created_at desc);

-- How many times the coach was asked each month, by everyone together. This is
-- what holds the spending down, so only the server can touch it.
create table if not exists storykeepr.coach_months (
  month date primary key,
  asks  int not null default 0
);

-- ----- Row rules: your team's, and nothing else -----

alter table storykeepr.frameworks enable row level security;
drop policy if exists team_access on storykeepr.frameworks;
create policy team_access on storykeepr.frameworks for all to app_user
  using (team_id in (select storykeepr.user_team_ids()));

alter table storykeepr.coach_replies enable row level security;
drop policy if exists team_access on storykeepr.coach_replies;
create policy team_access on storykeepr.coach_replies for all to app_user
  using (team_id in (select storykeepr.user_team_ids()))
  with check (team_id in (select storykeepr.user_team_ids())
    and exists (select 1 from storykeepr.stories s where s.id = story_id and s.team_id = coach_replies.team_id));

alter table storykeepr.coach_months enable row level security;

grant select, insert, update, delete on storykeepr.frameworks to app_user;
grant select, insert on storykeepr.coach_replies to app_user;
