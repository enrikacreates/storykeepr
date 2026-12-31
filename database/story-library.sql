-- The story library: flexible dates, how ready a story is, and the 7H.
-- Runs after schema.sql, and is safe to run more than once:
--   node scripts/own-db/build.mjs
--
-- It only adds. Every story keeps its words, its day and its H's, and the
-- version of the app from before this still works on the changed table.

-- ----- When a story is from -----
-- `date` stays the story's own date. `created_at` is the day it was added, and
-- nothing here touches it. A month is kept as its 1st, a year as its Jan 1, and
-- date_precision says how much of that is really known.

alter table storykeepr.stories alter column date drop not null;
alter table storykeepr.stories
  add column if not exists date_precision text not null default 'day',
  add column if not exists date_means     text not null default 'happened';

alter table storykeepr.stories drop constraint if exists stories_date_fits;
alter table storykeepr.stories add constraint stories_date_fits check (
  case date_precision
    when 'day'   then date is not null
    when 'month' then date is not null and extract(day from date) = 1
    when 'year'  then date is not null and extract(doy from date) = 1
    when 'none'  then date is null
    else false
  end
);
alter table storykeepr.stories drop constraint if exists stories_date_means;
alter table storykeepr.stories add constraint stories_date_means check (date_means in ('happened', 'written'));

-- ----- How ready it is -----

alter table storykeepr.stories add column if not exists status text not null default 'raw';
alter table storykeepr.stories drop constraint if exists stories_status;
alter table storykeepr.stories add constraint stories_status check (status in ('raw', 'polishing', 'ready'));

-- ----- The 7H Heart Story -----
-- Hook, humdrum habit, hope, hangup and heart of the matter already had a
-- column. These two are new. Every other H keeps its own.

alter table storykeepr.stories
  add column if not exists happenstance text,
  add column if not exists human_nature text;
