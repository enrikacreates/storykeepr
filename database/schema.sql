-- StoryKeepr's own database (Neon). Safe to run more than once.
-- Run with: node scripts/own-db/build.mjs
--
-- Same table and rule as the shared Supabase project had on 2026-12-31, with
-- two differences:
--   1. People and teams live where sign-in lives, so team_id points at an id
--      from over there. storykeepr.team_members is a copy (see server/teams.js).
--   2. The row rule reads the signed-in person from app.user_id(), which the
--      server sets on every request, in place of Supabase's auth.uid().

create schema if not exists storykeepr;
create schema if not exists app;

create or replace function app.user_id() returns uuid
language sql stable
as $$ select nullif(current_setting('app.user_id', true), '')::uuid $$;

-- The role every request runs as. It owns nothing and can't sign in by itself.
do $$ begin
  if not exists (select 1 from pg_roles where rolname = 'app_user') then
    create role app_user nologin;
  end if;
end $$;
grant app_user to current_user;

-- ----- Who belongs to which team (a copy, refreshed hourly) -----

create table if not exists storykeepr.people (
  user_id    uuid primary key,
  checked_at timestamptz not null default now()
);
create table if not exists storykeepr.team_members (
  user_id uuid not null,
  team_id uuid not null,
  primary key (user_id, team_id)
);

create or replace function storykeepr.user_team_ids() returns setof uuid
language sql stable security definer set search_path = ''
as $$ select team_id from storykeepr.team_members where user_id = app.user_id() $$;

-- ----- Stories -----

create table if not exists storykeepr.stories (
  id                uuid primary key default gen_random_uuid(),
  team_id           uuid not null,
  title             text not null,
  date              date not null default current_date,  -- when it happened
  short_description text not null default '',
  full_story_copy   text not null default '',

  -- The 5 H's
  hope              text not null default '',
  hangup            text not null default '',
  handle            text not null default '',
  heart             text not null default '',
  hindsight         text not null default '',

  -- The bonus H's
  hook              text,
  humor             text,
  humility          text,
  hidden_heroes     text,
  humdrum           text,
  headspace         text,

  audio_path        text,  -- the recording itself is in Supabase Storage
  tags              text[] not null default '{}',
  mood              text,
  created_at        timestamptz default now(),
  updated_at        timestamptz default now()
);
create index if not exists stories_team_date_idx on storykeepr.stories (team_id, date desc);

create or replace function storykeepr.update_updated_at() returns trigger
language plpgsql set search_path = ''
as $$ begin new.updated_at = now(); return new; end $$;
create or replace trigger stories_updated_at before update on storykeepr.stories
  for each row execute function storykeepr.update_updated_at();

-- ----- Row rule: you see your team's stories, and nothing else -----

alter table storykeepr.stories enable row level security;
drop policy if exists team_access on storykeepr.stories;
create policy team_access on storykeepr.stories for all to app_user
  using (team_id in (select storykeepr.user_team_ids()));

-- No rule and no grant on these two: only the server reads or writes them.
alter table storykeepr.people enable row level security;
alter table storykeepr.team_members enable row level security;

grant usage on schema storykeepr, app to app_user;
grant select, insert, update, delete on storykeepr.stories to app_user;
revoke all on function storykeepr.user_team_ids() from public;
grant execute on function storykeepr.user_team_ids(), app.user_id() to app_user;
