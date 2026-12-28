-- The studio's drafts (Phase 2, database 1): pages being built, the steps that built them, their files, the stills of their things
-- and the objects to throw away. One database change, adding only: nothing calls it yet but the daily tidy. The one existing
-- function it redefines is private.tidy(), which also runs the new tidy.
--
-- What this adds:
--   1. Four reserved words (market, messages, gift, meet): the site's own addresses.
--   2. Schema `studio`: its limits (`settings`), drafts (`pages`), their history (`steps`), everything a page shows that isn't in
--      its document (`files`, a core element's documents included; `page_files` says which page holds which), the pictures taken
--      of its things (`stills`) and what is left to remove from storage (`trash`).
--   3. Helpers (a name starting with an underscore: never granted; three of them, _live_view, _purge_page and _files_named, answer
--      for a page that can't be published yet, and the next change replaces them) and seventeen calls: page_start, page_get,
--      page_list, page_keep, page_beside, page_delete, steps_write, steps_since, steps_list, steps_pick, files_known, file_add,
--      file_here, still_want, still_done, trash_take and trash_done.
--   4. The daily tidy: studio._tidy(), run by private.tidy().
--
-- Who owns a draft: the browser that made it (the SHA-256 of a random secret in its cookie), until somebody signed in keeps it;
-- from then on that person alone. One helper decides it (studio._page). The document is worked out by the server's own code; the
-- database holds the order: a write says which revision it was worked out from, and is made only if that is still the newest.
--
-- Every table is locked like every table: row-level security on (the event trigger does it), no policies, no rights for any role.
-- Every read and write goes through a security definer function that answers jsonb, granted to the app's role. Every trigger
-- function is security definer too and never granted: a sign-in's deletion runs them as Supabase Auth's role.
--
-- Refusals: P0002 no such page, file or still; 42501 somebody else's, or nobody signed in where somebody must be; 22023 a request
-- in the wrong shape; HZB01 a limit is reached (detail: which, hint: the number); HZB02 too many just now (detail: which).

-- 1. The site's own addresses --------------------------------------------------------------------------------------

insert into identity.usernames (name, state, note)
select w, 'reserved', 'site address'
from unnest(array['gift', 'market', 'meet', 'messages']) as w
on conflict on constraint usernames_pkey do nothing;


-- 2. Tables --------------------------------------------------------------------------------------------------------

create schema studio;
comment on schema studio is
  'The page builder: drafts, their steps, files and stills. Reached only through its own functions.';
revoke all on schema studio from public;

create table studio.settings (
  id boolean primary key default true constraint settings_one_row check (id),
  page_bytes_max integer not null default 409600
    constraint settings_page_bytes_max check (page_bytes_max between 65536 and 1048576),
  steps_kept integer not null default 2000
    constraint settings_steps_kept check (steps_kept between 10 and 10000),
  steps_bytes_max integer not null default 4194304
    constraint settings_steps_bytes_max check (steps_bytes_max between 65536 and 67108864),
  pages_per_person_max integer not null default 50
    constraint settings_pages_per_person_max check (pages_per_person_max between 1 and 1000),
  drafts_per_browser_max integer not null default 20
    constraint settings_drafts_per_browser_max check (drafts_per_browser_max between 1 and 1000),
  drafts_per_hour_max integer not null default 2000
    constraint settings_drafts_per_hour_max check (drafts_per_hour_max between 1 and 1000000),
  draft_days integer not null default 30
    constraint settings_draft_days check (draft_days between 1 and 3650),
  file_bytes_max integer not null default 20971520
    constraint settings_file_bytes_max check (file_bytes_max between 1024 and 104857600),
  person_bytes_max bigint not null default 104857600
    constraint settings_person_bytes_max check (person_bytes_max between 1048576 and 107374182400),
  files_waiting_max integer not null default 40
    constraint settings_files_waiting_max check (files_waiting_max between 1 and 1000),
  stills_per_page_max integer not null default 400
    constraint settings_stills_per_page_max check (stills_per_page_max between 10 and 10000)
);
comment on table studio.settings is 'The studio''s limits: one row.';
comment on column studio.settings.page_bytes_max is
  'The largest document, and the largest ops or back of one step, as jsonb text. The site''s own limit is 256 KB as JSON; jsonb writes a space after every comma and colon, at most half as much again.';
comment on column studio.settings.steps_kept is 'Steps kept for a page; older ones are folded into it.';
comment on column studio.settings.steps_bytes_max is 'The most a page''s kept steps hold together, as jsonb text; the oldest go first.';
comment on column studio.settings.drafts_per_hour_max is 'New drafts nobody is signed in for, everywhere together, in an hour: the brake that holds when Redis can''t count.';
comment on column studio.settings.draft_days is 'Quiet days after which a draft nobody signed in for goes.';
comment on column studio.settings.person_bytes_max is 'Everything the files of one person''s pages weigh together.';
comment on column studio.settings.files_waiting_max is 'Files a browser has sent that are on no page yet.';
comment on column studio.settings.stills_per_page_max is 'Stills kept for a page; those not wanted for longest go first.';
insert into studio.settings default values;

-- A page being built. An unsigned draft belongs to a browser, a kept one to a person; an example to nobody.
create table studio.pages (
  id text primary key constraint pages_id check (id ~ '^p_[A-Za-z0-9]{12}$'),
  user_id uuid references auth.users (id) on delete cascade,
  owner_hash bytea constraint pages_owner_hash check (octet_length(owner_hash) = 32),
  sort text not null constraint pages_sort check (sort in ('mine', 'gift', 'example')),
  rev bigint not null default 0 constraint pages_rev check (rev >= 0),
  doc jsonb not null constraint pages_doc check (jsonb_typeof(doc) = 'object'),
  steps_bytes bigint not null default 0 constraint pages_steps_bytes check (steps_bytes >= 0),
  started jsonb constraint pages_started check (jsonb_typeof(started) = 'object' and octet_length(started::text) <= 32768),
  made_from text constraint pages_made_from check (made_from ~ '^[A-Za-z0-9_-]{1,80}$'),
  beside jsonb not null default '{}' constraint pages_beside check (jsonb_typeof(beside) = 'object' and octet_length(beside::text) <= 16384),
  created_at timestamptz not null default clock_timestamp(),
  touched_at timestamptz not null default clock_timestamp(),
  constraint pages_one_owner check (num_nonnulls(user_id, owner_hash) = case when sort = 'example' then 0 else 1 end)
);
comment on table studio.pages is
  'A page being built: its document as it is now and the number of its last step. Nobody but its owner reads it; visitors see published versions only.';
comment on column studio.pages.owner_hash is 'SHA-256 of the secret in the cookie of the browser that made it; null once a person keeps it.';
comment on column studio.pages.rev is 'The number of its last step; 0 before the first.';
comment on column studio.pages.steps_bytes is 'What its kept steps weigh together (settings.steps_bytes_max).';
comment on column studio.pages.started is 'The answers its owner came in with. Never leaves the draft.';
comment on column studio.pages.made_from is 'What it was made from, if anything: another page or a remix.';
comment on column studio.pages.beside is 'What the studio remembers beside the page, such as the ideas its owner crossed out. Not part of the page, never published.';
comment on column studio.pages.touched_at is 'When it was last opened (to the day) or changed.';
create index pages_by_user on studio.pages (user_id, touched_at desc) where user_id is not null;
create index pages_by_browser on studio.pages (owner_hash) where owner_hash is not null;
create index pages_unsigned_new on studio.pages (created_at) where owner_hash is not null;
create index pages_unsigned_quiet on studio.pages (touched_at) where owner_hash is not null;

-- Every change to a page, in order. `back` undoes `ops` exactly, so any kept moment is the page now, walked back.
create table studio.steps (
  page_id text not null references studio.pages (id) on delete cascade,
  n bigint not null constraint steps_n check (n >= 1),
  ref text not null constraint steps_ref check (ref ~ '^[A-Za-z0-9_-]{4,60}$'),
  who text not null constraint steps_who check (who in ('hand', 'code', 'ai')),
  name text constraint steps_name check (char_length(name) between 1 and 80),
  says text not null constraint steps_says check (char_length(says) between 1 and 200),
  ops jsonb not null constraint steps_ops check (jsonb_typeof(ops) = 'array'),
  back jsonb not null constraint steps_back check (jsonb_typeof(back) = 'array'),
  of text constraint steps_of check (of ~ '^[A-Za-z0-9_-]{1,60}$'),
  undoes bigint constraint steps_undoes check (undoes >= 1 and undoes < n),
  bytes integer not null generated always as (octet_length(ops::text) + octet_length(back::text)) stored,
  at timestamptz not null default clock_timestamp(),
  primary key (page_id, n),
  constraint steps_ref_once unique (page_id, ref)
);
comment on table studio.steps is 'A page''s history: the newest steps_kept changes, each with what undoes it.';
comment on column studio.steps.ref is 'Made by whoever sends the step, so sending it twice does it once.';
comment on column studio.steps.of is 'Ties the steps of one gesture, one card or one turn of an AI together.';
comment on column studio.steps.undoes is 'The number of the step this one takes back.';

-- What a page shows that isn't in its document. A file never changes: a new picture, or a document saved again, is a new file.
create table studio.files (
  id text primary key constraint files_id check (id ~ '^[fd]_[A-Za-z0-9]{16}$'),
  sort text not null constraint files_sort check (sort in ('picture', 'cut', 'ink', 'sound', 'model', 'doc')),
  state text not null default 'coming' constraint files_state check (state in ('coming', 'here')),
  bytes bigint not null constraint files_bytes check (bytes >= 1),
  facts jsonb not null default '{}' constraint files_facts check (jsonb_typeof(facts) = 'object' and octet_length(facts::text) <= 16384),
  objects text[] not null default '{}' constraint files_objects check (cardinality(objects) <= 8),
  sent_by bytea constraint files_sent_by check (octet_length(sent_by) = 32),
  created_at timestamptz not null default clock_timestamp(),
  constraint files_doc_id check ((sort = 'doc') = (id like 'd\_%')),
  constraint files_here_has_objects check ((state = 'here') = (cardinality(objects) > 0))
);
comment on table studio.files is
  'A picture, a cut-out, ink, a sound, a 3D model or a core element''s document. Its bytes are in storage under `objects`; whoever knows its ID may fetch it, so an ID is told only to those who may see it.';
comment on column studio.files.bytes is 'What was announced while it is coming, then what its objects weigh together.';
comment on column studio.files.sent_by is 'The browser that sent it (the hash of its secret), only while it is on no page: pictures come before the page on the way in.';
create index files_waiting on studio.files (sent_by, created_at) where sent_by is not null;
create index files_by_age on studio.files (created_at);

-- Which page holds which file. A file goes with the last page that holds it.
create table studio.page_files (
  page_id text not null references studio.pages (id) on delete cascade,
  file_id text not null references studio.files (id) on delete cascade,
  primary key (page_id, file_id)
);
comment on table studio.page_files is 'The files of a page: in its document now, in its history, or sent and not placed yet.';
create index page_files_by_file on studio.page_files (file_id);

-- The photograph of one thing, as one page shows it. A cache: any of them can be taken again.
create table studio.stills (
  name text primary key constraint stills_name check (name ~ '^[0-9a-f]{32}$'),
  page_id text not null references studio.pages (id) on delete cascade,
  state text not null default 'asked' constraint stills_state check (state in ('asked', 'here')),
  wide integer constraint stills_wide check (wide between 1 and 10000),
  tall integer constraint stills_tall check (tall between 1 and 20000),
  asked_at timestamptz not null default clock_timestamp(),
  wanted_at timestamptz not null default clock_timestamp(),
  constraint stills_here_has_size check ((state = 'here') = (wide is not null and tall is not null))
);
comment on table studio.stills is
  'Pictures of things. The name is a keyed hash (made by the server) of the page and of everything that decides how the thing looks to those who may see it, so nobody can work one out from a guess.';
create index stills_by_page on studio.stills (page_id, wanted_at desc);

-- Objects in storage whose row is gone. The server removes them a few at a time.
create table studio.trash (
  path text primary key constraint trash_path check (char_length(path) between 1 and 300),
  since timestamptz not null default clock_timestamp(),
  taken_at timestamptz
);
comment on table studio.trash is 'What is left to remove from storage. A path taken and not done within ten minutes may be taken again.';
create index trash_by_age on studio.trash (since);


-- 3. What goes when something goes ---------------------------------------------------------------------------------

create function studio._page_file_gone()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  -- An example keeps its files, and strangers take them all the time: nobody waits for a draft made from it to go.
  if exists (select 1 from studio.page_files pf join studio.pages p on p.id = pf.page_id
             where pf.file_id = old.file_id and p.sort = 'example') then
    return null;
  end if;
  -- Hold the file before looking for other pages that have it: a page that is just taking it holds its row too (the foreign key),
  -- so the look comes after that page has it, or that page finds the file gone.
  perform 1 from studio.files f where f.id = old.file_id for update;
  delete from studio.files f
  where f.id = old.file_id and not exists (select 1 from studio.page_files pf where pf.file_id = old.file_id);
  return null;
end;
$$;
comment on function studio._page_file_gone() is 'A file goes with the last page that held it.';
create trigger page_files_gone
  after delete on studio.page_files
  for each row execute function studio._page_file_gone();

create function studio._file_gone()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into studio.trash (path) select o from unnest(old.objects) o on conflict do nothing;
  return null;
end;
$$;
comment on function studio._file_gone() is 'A file''s objects are left to the trash.';
create trigger files_gone
  after delete on studio.files
  for each row execute function studio._file_gone();

create function studio._still_gone()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into studio.trash (path) values (studio._still_path(old.name)) on conflict do nothing;
  return null;
end;
$$;
comment on function studio._still_gone() is 'A still''s object is left to the trash.';
create trigger stills_gone
  after delete on studio.stills
  for each row execute function studio._still_gone();


-- 4. Helpers (never granted) ---------------------------------------------------------------------------------------

create function studio._still_path(name text)
returns text
language sql
immutable
set search_path = ''
as $$ select 'studio/still/' || _still_path.name || '.webp' $$;
comment on function studio._still_path(text) is 'Where a still lies in storage.';

create function studio._settings()
returns studio.settings
language sql
stable
set search_path = ''
as $$ select s from studio.settings s $$;
comment on function studio._settings() is 'The studio''s limits.';

create function studio._who()
returns uuid
language plpgsql
stable
set search_path = ''
as $$
begin
  if keys.acting_key() is not null then
    raise exception 'Pages are built signed in or in the browser that started them, never with a key'
      using errcode = 'insufficient_privilege';
  end if;
  return auth.uid();
end;
$$;
comment on function studio._who() is 'The signed-in person, or null for a browser without one. A request signed with an API key is refused (42501).';

-- The one place that decides whose a draft is: a kept page is its person's, whatever secret a browser holds; an unsigned one is the
-- browser's that made it, whoever is signed in there.
create function studio._mine(p studio.pages, who uuid, owner bytea)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select coalesce(case when p.user_id is not null then p.user_id = _mine.who else p.owner_hash = _mine.owner end, false)
$$;
comment on function studio._mine(studio.pages, uuid, bytea) is
  'Whether a page belongs to the signed-in person or, while nobody has kept it, to the browser with this secret''s hash.';

create function studio._page(page text, owner bytea, lock boolean)
returns studio.pages
language plpgsql
set search_path = ''
as $$
declare
  who uuid := studio._who();
  p studio.pages;
begin
  if _page.lock then
    select x.* into p from studio.pages x where x.id = _page.page for no key update;
  else
    select x.* into p from studio.pages x where x.id = _page.page;
  end if;
  if p.id is null then
    raise exception 'No such page' using errcode = 'P0002';
  end if;
  if not studio._mine(p, who, _page.owner) then
    raise exception 'This page is somebody else''s' using errcode = 'insufficient_privilege';
  end if;
  return p;
end;
$$;
comment on function studio._page(text, bytea, boolean) is
  'The page, for its owner only, locked until the end of the transaction if asked: P0002 when there is none, 42501 when it is somebody else''s.';

create function studio._doc_ok(doc jsonb, bytes_max integer)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select coalesce(jsonb_typeof(_doc_ok.doc) = 'object' and _doc_ok.doc -> 'v' = '2'::jsonb
                  and octet_length(_doc_ok.doc::text) <= _doc_ok.bytes_max, false)
$$;
comment on function studio._doc_ok(jsonb, integer) is
  'Whether a document may be stored: an object of format 2 within the limit. The server''s own code checks everything else.';

-- A page's files as the server and the studio read them: {id: {…facts, sort, state, bytes}}.
create function studio._files_of(page text, only_these text[] default null)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select coalesce(jsonb_object_agg(f.id, f.facts || jsonb_build_object('sort', f.sort, 'state', f.state, 'bytes', f.bytes)), '{}'::jsonb)
  from studio.page_files pf
  join studio.files f on f.id = pf.file_id
  where pf.page_id = _files_of.page and (_files_of.only_these is null or f.id = any (_files_of.only_these))
$$;
comment on function studio._files_of(text, text[]) is 'What is known of a page''s files, all or only these: {id: {sort, state, bytes, …facts}}.';

create function studio._stills_of(page text)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select coalesce(jsonb_object_agg(s.name, jsonb_build_array(s.wide, s.tall)), '{}'::jsonb)
  from studio.stills s where s.page_id = _stills_of.page and s.state = 'here'
$$;
comment on function studio._stills_of(text) is 'A page''s stills that are there: {name: [wide, tall]}.';

create function studio._file_ids(value text)
returns text[]
language sql
immutable
set search_path = ''
as $$ select array(select distinct m[1] from regexp_matches(_file_ids.value, '"([fd]_[A-Za-z0-9]{16})"', 'g') m) $$;
comment on function studio._file_ids(text) is 'Every file ID named in a piece of JSON written as text.';

-- Three answers for a page that can't be published yet; the next change (versions, live pages, links) replaces each.
create function studio._live_view(page text)
returns jsonb
language sql
stable
set search_path = ''
as $$ select null::jsonb $$;
comment on function studio._live_view(text) is 'Where a page stands for visitors, or null: nothing can be published yet.';

create function studio._purge_page(page text)
returns jsonb
language sql
stable
set search_path = ''
as $$ select identity._no_purge() $$;
comment on function studio._purge_page(text) is 'What a change to what visitors see of a page clears: nothing yet.';

create function studio._files_named(page text)
returns text[]
language sql
stable
set search_path = ''
as $$ select studio._file_ids(p.doc::text) from studio.pages p where p.id = _files_named.page $$;
comment on function studio._files_named(text) is 'The files a page shows now: those named in its document.';

-- One step as it is answered.
create function studio._step_view(s studio.steps, whole boolean)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object('n', s.n, 'ref', s.ref, 'who', s.who, 'name', s.name, 'says', s.says, 'of', s.of, 'undoes', s.undoes,
                            'at', private.utc(s.at))
         || case when _step_view.whole then jsonb_build_object('ops', s.ops, 'back', s.back) else '{}'::jsonb end
$$;
comment on function studio._step_view(studio.steps, boolean) is 'A step as it is answered: its line, and its ops and back when whole.';

-- The files of one person (or, while nobody signed in, of one browser), those sent before there is a page included. One that was
-- announced and never came stops counting after an hour.
create function studio._files_held(who uuid, owner bytea)
returns table (id text, bytes bigint)
language sql
stable
set search_path = ''
as $$
  select f.id, f.bytes
  from studio.files f
  where (f.state = 'here' or f.created_at > pg_catalog.clock_timestamp() - interval '1 hour')
    and f.id in (
      select pf.file_id from studio.pages p join studio.page_files pf on pf.page_id = p.id
      where p.user_id = _files_held.who or p.owner_hash = _files_held.owner
      union
      select w.id from studio.files w where w.sent_by = _files_held.owner)
$$;
comment on function studio._files_held(uuid, bytea) is 'The files that count towards one person''s, or one browser''s, room.';

-- Makes room: files that only the history still names go, oldest first, until `need` bytes are free or none is left. What a page
-- shows now is never touched, nor what is just being brought back (`but`), nor anything sent within the last hour. A page somebody
-- is writing to at this moment is passed over: its next step may bring back any of its files.
create function studio._free_files(who uuid, owner bytea, need bigint, but text[])
returns void
language plpgsql
set search_path = ''
as $$
declare
  mine text[];
  named text[];
begin
  mine := array(select p.id from studio.pages p where p.user_id = _free_files.who or p.owner_hash = _free_files.owner
                for no key update skip locked);
  select coalesce(array_agg(distinct i), '{}') into named
  from unnest(mine) as m(page) cross join lateral unnest(studio._files_named(m.page)) i;
  delete from studio.page_files pf
  where pf.page_id = any (mine) and pf.file_id in (
    select x.id from (
      select f.id, sum(f.bytes) over (order by f.created_at, f.id) - f.bytes as before
      from studio.files f
      where f.id in (select g.file_id from studio.page_files g where g.page_id = any (mine))
        and f.id <> all (named) and f.id <> all (_free_files.but)
        and f.created_at < pg_catalog.clock_timestamp() - interval '1 hour') x
    where x.before < _free_files.need);
end;
$$;
comment on function studio._free_files(uuid, bytea, bigint, text[]) is
  'Makes room for a new file by letting go of files that only the history still names, oldest first, but never those in `but`. Taking such a step back later leaves the picture out.';

-- Room for the files of one person or browser: counted one at a time for each, so nobody passes the limit by asking twice at once.
create function studio._hold_room(who uuid, owner bytea)
returns void
language sql
set search_path = ''
as $$
  select pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(
    'studio:files:' || coalesce(_hold_room.who::text, encode(_hold_room.owner, 'hex')), 0))
$$;
comment on function studio._hold_room(uuid, bytea) is 'Everybody else who wants to count this person''s, or this browser''s, files waits until the transaction ends.';

create function studio._make_room(who uuid, owner bytea, more bigint, but text[])
returns void
language plpgsql
set search_path = ''
as $$
declare
  most bigint := (studio._settings()).person_bytes_max;
  held bigint;
begin
  select coalesce(sum(h.bytes), 0) into held from studio._files_held(_make_room.who, _make_room.owner) h;
  if held + _make_room.more <= most then
    return;
  end if;
  perform studio._free_files(_make_room.who, _make_room.owner, held + _make_room.more - most, _make_room.but);
  select coalesce(sum(h.bytes), 0) into held from studio._files_held(_make_room.who, _make_room.owner) h;
  if held + _make_room.more > most then
    raise exception 'Your pictures and sounds have no more room' using errcode = 'HZB01', detail = 'person_bytes', hint = most::text;
  end if;
end;
$$;
comment on function studio._make_room(uuid, bytea, bigint, text[]) is
  'Makes sure `more` bytes fit beside what somebody holds, letting go of what only the history names if they must; the caller holds the room (_hold_room). Refused: HZB01 person_bytes.';

create function studio._may_use(f studio.files, who uuid, owner bytea)
returns boolean
language sql
stable
set search_path = ''
as $$
  select coalesce(f.sent_by = _may_use.owner, false)
         or exists (select 1 from studio.page_files pf join studio.pages p on p.id = pf.page_id
                    where pf.file_id = f.id and (p.sort = 'example' or studio._mine(p, _may_use.who, _may_use.owner)))
$$;
comment on function studio._may_use(studio.files, uuid, bytea) is
  'Whether somebody may put a file on their page: sent by this browser and on no page yet, on a page of theirs, or on an example.';

create function studio._take_files(p studio.pages, files text[], who uuid, owner bytea)
returns void
language plpgsql
set search_path = ''
as $$
declare
  fresh text[] := array(select distinct i from unnest(_take_files.files) i
                        where not exists (select 1 from studio.page_files pf where pf.page_id = p.id and pf.file_id = i));
  held bigint;
begin
  if cardinality(fresh) = 0 then
    return;
  end if;
  perform studio._hold_room(p.user_id, p.owner_hash);
  select coalesce(sum(h.bytes), 0) into held from studio._files_held(p.user_id, p.owner_hash) h;
  begin
    insert into studio.page_files (page_id, file_id)
    select p.id, f.id
    from studio.files f
    where f.id = any (fresh) and studio._may_use(f, _take_files.who, _take_files.owner)
    order by f.id
    on conflict do nothing;
  exception when foreign_key_violation then
    raise exception 'No such file' using errcode = 'P0002', detail = 'file';
  end;
  update studio.files f set sent_by = null where f.id = any (fresh) and f.sent_by = _take_files.owner;
  if exists (select 1 from unnest(fresh) i
             where not exists (select 1 from studio.page_files pf where pf.page_id = p.id and pf.file_id = i)) then
    raise exception 'No such file' using errcode = 'P0002', detail = 'file';
  end if;
  -- What they hold already may stand on another page of theirs too, even when signing in brought them more than fits.
  if (select sum(h.bytes) from studio._files_held(p.user_id, p.owner_hash) h) > held then
    perform studio._make_room(p.user_id, p.owner_hash, 0, _take_files.files);
  end if;
end;
$$;
comment on function studio._take_files(studio.pages, text[], uuid, bytea) is
  'Puts files on a page, those studio._may_use allows, if what is new to its owner fits beside what they hold. Refused: any other P0002 (detail `file`), no room HZB01 person_bytes.';


-- 5. Pages ---------------------------------------------------------------------------------------------------------

create function studio.page_start(page text, owner bytea, sort text, doc jsonb, started jsonb, made_from text, files text[])
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  who uuid := studio._who();
  cfg studio.settings := studio._settings();
  p studio.pages;
begin
  if who is null and page_start.owner is null then
    raise exception 'Sign in, or send this browser''s secret' using errcode = 'insufficient_privilege';
  end if;
  if page_start.page is null or page_start.page !~ '^p_[A-Za-z0-9]{12}$'
     or octet_length(page_start.owner) <> 32
     or page_start.sort is null or page_start.sort not in ('mine', 'gift')
     or not studio._doc_ok(page_start.doc, cfg.page_bytes_max)
     or cardinality(page_start.files) > 200 then
    raise exception 'A page starts with an ID, a sort and a document of format 2' using errcode = 'invalid_parameter_value';
  end if;

  -- One at a time for one person or one browser, so the limits hold.
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(
    'studio:pages:' || coalesce(who::text, encode(page_start.owner, 'hex')), 0));
  select x.* into p from studio.pages x where x.id = page_start.page;
  if p.id is not null then
    if studio._mine(p, who, page_start.owner) then
      return jsonb_build_object('id', p.id, 'rev', p.rev);
    end if;
    raise exception 'That ID is taken' using errcode = 'invalid_parameter_value';
  end if;

  if who is not null then
    if (select count(*) from studio.pages x where x.user_id = who) >= cfg.pages_per_person_max then
      raise exception 'You have as many pages as you may' using errcode = 'HZB01', detail = 'pages', hint = cfg.pages_per_person_max::text;
    end if;
  else
    if (select count(*) from studio.pages x where x.owner_hash = page_start.owner) >= cfg.drafts_per_browser_max then
      raise exception 'This browser has as many drafts as it may' using errcode = 'HZB01', detail = 'drafts', hint = cfg.drafts_per_browser_max::text;
    end if;
    if (select count(*) from studio.pages x
        where x.owner_hash is not null and x.created_at > pg_catalog.clock_timestamp() - interval '1 hour') >= cfg.drafts_per_hour_max then
      raise exception 'Too many people are starting without signing in just now' using errcode = 'HZB02', detail = 'drafts_per_hour';
    end if;
  end if;

  begin
    insert into studio.pages (id, user_id, owner_hash, sort, doc, started, made_from)
    values (page_start.page, who, case when who is null then page_start.owner end, page_start.sort, page_start.doc,
            page_start.started, page_start.made_from)
    returning * into p;
  exception when check_violation then
    raise exception 'The answers or what it was made from can''t be stored' using errcode = 'invalid_parameter_value';
  end;
  perform studio._take_files(p, coalesce(page_start.files, '{}') || studio._file_ids(page_start.doc::text), who, page_start.owner);
  return jsonb_build_object('id', p.id, 'rev', p.rev);
end;
$$;
comment on function studio.page_start(text, bytea, text, jsonb, jsonb, text, text[]) is
  'Starts a page under an ID the caller made (sending it twice starts one): the signed-in person''s, or else this browser''s: {id, rev}. '
  'It holds the files its document names, and `files`: others sent for it. '
  'Refused: a limit HZB01 pages | drafts | person_bytes, too many unsigned drafts everywhere HZB02 drafts_per_hour, a file that isn''t theirs P0002, 22023, 42501.';

-- `hold` keeps the page from anybody else until the transaction ends. Whatever reads a page to change it holds it, works the change
-- out and writes it in that one transaction, so nobody ever has to start again.
create function studio.page_get(page text, owner bytea, hold boolean default false)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  p studio.pages := studio._page(page_get.page, page_get.owner, coalesce(page_get.hold, false));
  t timestamptz := pg_catalog.clock_timestamp();
begin
  if p.touched_at < t - interval '1 day' then
    update studio.pages x set touched_at = t where x.id = p.id;
    p.touched_at := t;
  end if;
  return jsonb_build_object(
    'id', p.id, 'sort', p.sort, 'rev', p.rev, 'doc', p.doc, 'started', p.started, 'made_from', p.made_from, 'beside', p.beside,
    'kept', p.user_id is not null, 'made_at', private.utc(p.created_at), 'touched_at', private.utc(p.touched_at),
    'ends_at', case when p.owner_hash is not null
                    then private.utc(p.touched_at + (studio._settings()).draft_days * interval '1 day') end,
    'live', studio._live_view(p.id), 'files', studio._files_of(p.id), 'stills', studio._stills_of(p.id));
end;
$$;
comment on function studio.page_get(text, bytea, boolean) is
  'The page as its owner works on it, held until the end of the transaction if asked: {id, sort, rev, doc, started, made_from, beside, kept, made_at, touched_at, ends_at, live, files, stills}. Opening a draft counts as touching it, once a day. Refused: P0002, 42501.';

create function studio.page_list(owner bytea)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  who uuid := studio._who();
  days integer := (studio._settings()).draft_days;
begin
  return jsonb_build_object('pages', coalesce((
    select jsonb_agg(jsonb_build_object(
             'id', p.id, 'sort', p.sort, 'kind', d.kind, 'name', d.name, 'rev', p.rev, 'kept', p.user_id is not null,
             'touched_at', private.utc(p.touched_at),
             'ends_at', case when p.owner_hash is not null then private.utc(p.touched_at + days * interval '1 day') end,
             'live', studio._live_view(p.id))
           order by p.touched_at desc, p.id)
    from studio.pages p
    cross join lateral (select r.kind, r.name from jsonb_to_record(p.doc) as r(kind text, name text)) d
    where p.user_id = who or p.owner_hash = page_list.owner), '[]'::jsonb));
end;
$$;
comment on function studio.page_list(bytea) is
  'The signed-in person''s pages and this browser''s unsigned drafts, last touched first: {pages: [{id, sort, kind, name, rev, kept, touched_at, ends_at, live}]}.';

create function studio.page_keep(owner bytea)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  who uuid := identity._session_user();
  kept text[];
begin
  with x as (
    update studio.pages p set user_id = who, owner_hash = null, touched_at = pg_catalog.clock_timestamp()
    where p.owner_hash = page_keep.owner
    returning p.id)
  select coalesce(array_agg(x.id order by x.id), '{}') into kept from x;
  return jsonb_build_object('kept', to_jsonb(kept));
end;
$$;
comment on function studio.page_keep(bytea) is
  'The signed-in person takes every unsigned draft of this browser; from then on the browser''s secret opens none of them, and none goes by itself: {kept: [ids]}. Nothing is refused for being too much: somebody who then holds more than their room can''t add until they hold less. Refused: nobody signed in 42501.';

create function studio.page_beside(page text, owner bytea, changes jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  p studio.pages := studio._page(page_beside.page, page_beside.owner, true);
begin
  if jsonb_typeof(page_beside.changes) is distinct from 'object' then
    raise exception 'What is remembered is an object' using errcode = 'invalid_parameter_value';
  end if;
  begin
    update studio.pages x
    set beside = coalesce((select jsonb_object_agg(e.key, e.value) from jsonb_each(x.beside || page_beside.changes) e
                           where e.value <> 'null'::jsonb), '{}'::jsonb)
    where x.id = p.id
    returning x.* into p;
  exception when check_violation then
    raise exception 'There is no more room beside this page' using errcode = 'HZB01', detail = 'beside_bytes', hint = '16384';
  end;
  return jsonb_build_object('beside', p.beside);
end;
$$;
comment on function studio.page_beside(text, bytea, jsonb) is
  'Remembers something beside a page, for its owner alone: each key of `changes` takes the place of what was there, null takes it away: {beside}. Refused: over 16 KB HZB01 beside_bytes, P0002, 42501, 22023.';

create function studio.page_delete(page text, owner bytea)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  p studio.pages := studio._page(page_delete.page, page_delete.owner, true);
  held text[] := array(select pf.file_id from studio.page_files pf where pf.page_id = p.id);
  pictures text[] := array(select s.name from studio.stills s where s.page_id = p.id);
  purge jsonb := studio._purge_page(p.id);
begin
  perform studio._hold_room(p.user_id, p.owner_hash);
  delete from studio.pages x where x.id = p.id;
  return jsonb_build_object(
    'deleted', p.id,
    'files', to_jsonb(array(select i from unnest(held) i where not exists (select 1 from studio.files f where f.id = i))),
    'stills', to_jsonb(pictures),
    'purge', purge);
end;
$$;
comment on function studio.page_delete(text, bytea) is
  'Deletes a page and everything about it, at once; its files'' objects are left to the trash: {deleted, files, stills, purge}, the files and stills whose copies the site clears. Refused: P0002, 42501.';


-- 6. Steps ---------------------------------------------------------------------------------------------------------

-- Writes steps and the document they lead to. `was_rev` is the revision the server worked them out from. The server holds the page
-- while it does (page_get), so it is the newest; if it ever isn't, or some of the steps are there already, nothing is written and the
-- answer holds the page as it is, to work them out again. When all of them are there already, the answer is what it was.
create function studio.steps_write(page text, owner bytea, was_rev bigint, doc jsonb, steps jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  cfg studio.settings := studio._settings();
  p studio.pages;
  sent integer;
  named text[];
  known jsonb;
  known_count integer;
  t timestamptz;
  new_rev bigint;
  total bigint;
  cut bigint;
begin
  if steps_write.was_rev is null or jsonb_typeof(steps_write.steps) is distinct from 'array'
     or jsonb_array_length(steps_write.steps) not between 1 and 200 then
    raise exception 'A write is the revision it was made from, a document and 1 to 200 steps' using errcode = 'invalid_parameter_value';
  end if;
  sent := jsonb_array_length(steps_write.steps);
  p := studio._page(steps_write.page, steps_write.owner, true);

  select coalesce(jsonb_object_agg(s.ref, s.n), '{}'::jsonb), count(*) into known, known_count
  from studio.steps s
  where s.page_id = p.id and s.ref in (select x ->> 'ref' from jsonb_array_elements(steps_write.steps) x);
  if known_count = sent then
    return jsonb_build_object('ok', true, 'rev', p.rev, 'refs', known);
  end if;
  if known_count > 0 or p.rev <> steps_write.was_rev then
    return jsonb_build_object('ok', false, 'rev', p.rev, 'refs', known, 'doc', p.doc, 'files', studio._files_of(p.id));
  end if;
  if not studio._doc_ok(steps_write.doc, cfg.page_bytes_max) then
    raise exception 'The page is too big, or not a page' using errcode = 'HZB01', detail = 'page_bytes', hint = cfg.page_bytes_max::text;
  end if;

  t := pg_catalog.clock_timestamp();
  new_rev := p.rev + sent;
  begin
    insert into studio.steps (page_id, n, ref, who, name, says, ops, back, of, undoes, at)
    select p.id, p.rev + x.ord, x.one ->> 'ref', x.one ->> 'who', x.one ->> 'name', x.one ->> 'says',
           x.one -> 'ops', x.one -> 'back', x.one ->> 'of', (x.one ->> 'undoes')::bigint, t
    from jsonb_array_elements(steps_write.steps) with ordinality as x(one, ord);
  exception when check_violation or not_null_violation or unique_violation or invalid_text_representation or numeric_value_out_of_range then
    raise exception 'A step is in the wrong shape' using errcode = 'invalid_parameter_value';
  end;
  if exists (select 1 from studio.steps s where s.page_id = p.id and s.n > p.rev and s.bytes > 2 * cfg.page_bytes_max) then
    raise exception 'A step is bigger than a page' using errcode = 'HZB01', detail = 'step_bytes', hint = cfg.page_bytes_max::text;
  end if;
  named := studio._file_ids((select string_agg(s.ops::text, ' ') from studio.steps s where s.page_id = p.id and s.n > p.rev));
  if cardinality(named) > 0 then
    perform studio._take_files(p, named, auth.uid(), steps_write.owner);
  end if;

  -- Older steps are folded into the page: over the count, or over the weight (then down to three quarters of it). The steps of this
  -- write always stay, so sending them again is always recognised.
  select p.steps_bytes + sum(s.bytes) into total from studio.steps s where s.page_id = p.id and s.n > p.rev;
  cut := new_rev - cfg.steps_kept;
  if total > cfg.steps_bytes_max then
    select greatest(cut, max(x.n)) into cut
    from (select s.n, sum(s.bytes) over (order by s.n desc) as kept from studio.steps s where s.page_id = p.id) x
    where x.kept > cfg.steps_bytes_max / 4 * 3;
  end if;
  cut := least(cut, p.rev);
  if cut >= 1 then
    with gone as (delete from studio.steps s where s.page_id = p.id and s.n <= cut returning s.bytes)
    select total - coalesce(sum(gone.bytes), 0) into total from gone;
  end if;

  update studio.pages x set doc = steps_write.doc, rev = new_rev, touched_at = t, steps_bytes = total where x.id = p.id;
  return jsonb_build_object('ok', true, 'rev', new_rev, 'refs', (
    select jsonb_object_agg(s.ref, s.n) from studio.steps s where s.page_id = p.id and s.n > p.rev));
end;
$$;
comment on function studio.steps_write(text, bytea, bigint, jsonb, jsonb) is
  'Writes 1 to 200 steps ({ref, who, name, says, ops, back, of, undoes}) and the document they lead to, if `was_rev` is still the newest revision: {ok: true, rev, refs: {ref: number}}. '
  'Otherwise {ok: false, rev, refs, doc, files}: the page as it is, and which of the steps it holds already. '
  'A file a step names comes onto the page with it, if its owner may use it. Refused: P0002 (detail `file`: one they may not), 42501, 22023, HZB01 page_bytes | step_bytes | person_bytes.';

create function studio.steps_since(page text, owner bytea, after bigint)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  p studio.pages := studio._page(steps_since.page, steps_since.owner, false);
  missed jsonb;
begin
  if steps_since.after = p.rev then
    return jsonb_build_object('rev', p.rev, 'steps', '[]'::jsonb);
  end if;
  if steps_since.after between greatest(p.rev - 200, 0) and p.rev
     and exists (select 1 from studio.steps s where s.page_id = p.id and s.n = steps_since.after + 1) then
    select jsonb_agg(studio._step_view(s, true) order by s.n) into missed
    from studio.steps s where s.page_id = p.id and s.n > steps_since.after;
    return jsonb_build_object('rev', p.rev, 'steps', missed, 'files', studio._files_of(p.id, studio._file_ids(missed::text)));
  end if;
  return jsonb_build_object('rev', p.rev, 'doc', p.doc, 'files', studio._files_of(p.id));
end;
$$;
comment on function studio.steps_since(text, bytea, bigint) is
  'What happened after a revision: {rev, steps, files} with whole steps, oldest first, and the files they name; or, after more than 200 or folded ones, {rev, doc, files}. Refused: P0002, 42501.';

create function studio.steps_list(page text, owner bytea, before bigint, size integer, whole boolean default false)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  p studio.pages := studio._page(steps_list.page, steps_list.owner, false);
  full_steps boolean := coalesce(steps_list.whole, false);
  answered jsonb;
begin
  -- Whole ones are answered until three megabytes are full: the site can't answer more than four and a half at once.
  select coalesce(jsonb_agg(studio._step_view(s, full_steps) order by s.n desc), '[]'::jsonb) into answered
  from (select x.n, sum(x.bytes) over (order by x.n desc) - x.bytes as weight
        from (select y.n, y.bytes from studio.steps y
              where y.page_id = p.id and (steps_list.before is null or y.n < steps_list.before)
              order by y.n desc
              limit least(greatest(coalesce(steps_list.size, 100), 1), 2000)) x) w
  join studio.steps s on s.page_id = p.id and s.n = w.n
  where not full_steps or w.weight < 3145728;
  return jsonb_build_object('rev', p.rev, 'steps', answered,
                            'oldest', (select min(s.n) from studio.steps s where s.page_id = p.id));
end;
$$;
comment on function studio.steps_list(text, bytea, bigint, integer, boolean) is
  'A page''s history, newest first, before a number (100 when no size is given, 2,000 at most): {rev, steps, oldest}. Lines ({n, ref, who, name, says, of, undoes, at}), or `whole` steps with ops and back, until 3 MB are full. Refused: P0002, 42501.';

create function studio.steps_pick(page text, owner bytea, numbers bigint[])
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  p studio.pages := studio._page(steps_pick.page, steps_pick.owner, false);
begin
  return jsonb_build_object('rev', p.rev, 'steps', coalesce((
    select jsonb_agg(studio._step_view(s, true) order by s.n desc)
    from studio.steps s where s.page_id = p.id and s.n = any (steps_pick.numbers)), '[]'::jsonb));
end;
$$;
comment on function studio.steps_pick(text, bytea, bigint[]) is
  'Whole steps by their numbers, newest first, to take some back or to walk the page back to an earlier moment: {rev, steps}; one that isn''t kept any more is left out. Refused: P0002, 42501.';


-- 7. Files ---------------------------------------------------------------------------------------------------------

create function studio.files_known(owner bytea, files text[])
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  who uuid := studio._who();
begin
  if cardinality(files_known.files) > 500 then
    raise exception 'At most 500 files are asked for at once' using errcode = 'invalid_parameter_value';
  end if;
  return jsonb_build_object('files', coalesce((
    select jsonb_object_agg(f.id, f.facts || jsonb_build_object('sort', f.sort, 'state', f.state, 'bytes', f.bytes))
    from studio.files f
    where f.id = any (files_known.files) and studio._may_use(f, who, files_known.owner)), '{}'::jsonb));
end;
$$;
comment on function studio.files_known(bytea, text[]) is
  'Of these files, the ones the asker may put on a page: {files: {id: {sort, state, bytes, …facts}}}; one that is still `coming` has no facts yet. Any other is left out, without a word about it. Refused: 22023, 42501.';

create function studio.file_add(page text, owner bytea, file text, sort text, bytes bigint)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  who uuid := studio._who();
  cfg studio.settings := studio._settings();
  p studio.pages;
  f studio.files;
  whose_user uuid;
  whose_hash bytea;
begin
  if file_add.file is null or file_add.file !~ '^[fd]_[A-Za-z0-9]{16}$' or octet_length(file_add.owner) <> 32
     or file_add.sort is null or file_add.sort not in ('picture', 'cut', 'ink', 'sound', 'model', 'doc')
     or (file_add.sort = 'doc') <> (file_add.file like 'd\_%') or coalesce(file_add.bytes, 0) < 1 then
    raise exception 'A file has an ID, a sort and a size' using errcode = 'invalid_parameter_value';
  end if;
  if file_add.bytes > cfg.file_bytes_max then
    raise exception 'That file is too big' using errcode = 'HZB01', detail = 'file_bytes', hint = cfg.file_bytes_max::text;
  end if;
  if file_add.page is not null then
    p := studio._page(file_add.page, file_add.owner, true);
    whose_user := p.user_id;
    whose_hash := p.owner_hash;
  elsif file_add.owner is null then
    raise exception 'A file sent before there is a page needs this browser''s secret' using errcode = 'insufficient_privilege';
  else
    whose_user := who;
    whose_hash := file_add.owner;
  end if;

  perform studio._hold_room(whose_user, whose_hash);
  select x.* into f from studio.files x where x.id = file_add.file;
  if f.id is not null then
    if exists (select 1 from studio.page_files pf where pf.file_id = f.id and pf.page_id = p.id)
       or (p.id is null and f.sent_by = file_add.owner) then
      return jsonb_build_object('file', f.id, 'state', f.state);
    end if;
    raise exception 'That ID is taken' using errcode = 'invalid_parameter_value';
  end if;

  if p.id is null and (select count(*) from studio.files x where x.sent_by = file_add.owner) >= cfg.files_waiting_max then
    raise exception 'Too many files wait for a page' using errcode = 'HZB01', detail = 'files_waiting', hint = cfg.files_waiting_max::text;
  end if;
  perform studio._make_room(whose_user, whose_hash, file_add.bytes, '{}');

  insert into studio.files (id, sort, bytes, sent_by)
  values (file_add.file, file_add.sort, file_add.bytes, case when p.id is null then file_add.owner end);
  if p.id is not null then
    insert into studio.page_files (page_id, file_id) values (p.id, file_add.file);
  end if;
  return jsonb_build_object('file', file_add.file, 'state', 'coming');
end;
$$;
comment on function studio.file_add(text, bytea, text, text, bigint) is
  'Announces a file under an ID the caller made (sending it twice announces one), on a page or, before there is one, for this browser: {file, state}. '
  'Refused: a limit HZB01 file_bytes | files_waiting | person_bytes, P0002, 42501, 22023.';

create function studio.file_here(page text, owner bytea, file text, bytes bigint, facts jsonb, objects text[])
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  who uuid := studio._who();
  most bigint := (studio._settings()).file_bytes_max;
  p studio.pages;
  f studio.files;
  whose_user uuid;
  whose_hash bytea;
  more bigint;
begin
  if file_here.page is not null then
    p := studio._page(file_here.page, file_here.owner, true);
    whose_user := p.user_id;
    whose_hash := p.owner_hash;
  elsif file_here.owner is null then
    raise exception 'No such file' using errcode = 'P0002';
  else
    whose_user := who;
    whose_hash := file_here.owner;
  end if;
  perform studio._hold_room(whose_user, whose_hash);
  select x.* into f from studio.files x where x.id = file_here.file for no key update;
  if f.id is null
     or not (case when p.id is null then coalesce(f.sent_by = file_here.owner, false)
                  else exists (select 1 from studio.page_files pf where pf.file_id = f.id and pf.page_id = p.id) end) then
    raise exception 'No such file' using errcode = 'P0002';
  end if;
  if f.state = 'coming' then
    if exists (select 1 from unnest(file_here.objects) o where o is null or o not like 'studio/' || f.id || '/%') then
      raise exception 'A file''s objects lie under its own ID' using errcode = 'invalid_parameter_value';
    end if;
    -- What was announced is never believed: what arrived counts.
    if file_here.bytes > most then
      raise exception 'That file is too big' using errcode = 'HZB01', detail = 'file_bytes', hint = most::text;
    end if;
    -- One announced more than an hour ago had stopped counting (_files_held).
    more := file_here.bytes - case when f.created_at > pg_catalog.clock_timestamp() - interval '1 hour' then f.bytes else 0 end;
    if more > 0 then
      perform studio._make_room(whose_user, whose_hash, more, array[f.id]);
    end if;
    begin
      update studio.files x
      set state = 'here', bytes = file_here.bytes, facts = file_here.facts, objects = file_here.objects
      where x.id = f.id
      returning x.* into f;
    exception when check_violation or not_null_violation then
      raise exception 'A file that is here has its size, its facts and its objects' using errcode = 'invalid_parameter_value';
    end;
  end if;
  return jsonb_build_object('file', f.id, 'sort', f.sort, 'state', f.state, 'bytes', f.bytes, 'facts', f.facts);
end;
$$;
comment on function studio.file_here(text, bytea, text, bigint, jsonb, text[]) is
  'A file is in storage: what its objects weigh, its facts and where they lie. Said twice, the first stands: {file, sort, state, bytes, facts}. '
  'Refused: no such file, or it went in the meantime, P0002; bigger than a file may be, or than its owner has room for, HZB01 file_bytes | person_bytes (each time the caller removes the objects it put there); 42501, 22023.';


-- 8. Stills --------------------------------------------------------------------------------------------------------

create function studio.still_want(page text, owner bytea, names text[], take integer)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  p studio.pages := studio._page(still_want.page, still_want.owner, false);
  t timestamptz := pg_catalog.clock_timestamp();
  make text[];
begin
  if cardinality(still_want.names) > 400 or exists (select 1 from unnest(still_want.names) i where i is null or i !~ '^[0-9a-f]{32}$') then
    raise exception 'At most 400 stills are asked for at once, by name' using errcode = 'invalid_parameter_value';
  end if;
  update studio.stills s set wanted_at = t
  where s.page_id = p.id and s.name = any (still_want.names) and s.wanted_at < t - interval '1 hour';

  -- Claims up to `take` of those nobody is making: never asked for, or asked for more than two minutes ago. One whose old object
  -- lies in the trash comes back out of it, unless it is just being removed: then it waits.
  begin
    with free as (
      select i.name
      from unnest(still_want.names) with ordinality as i(name, ord)
      left join studio.stills s on s.name = i.name
      where (s.name is null or (s.page_id = p.id and s.state = 'asked' and s.asked_at < t - interval '2 minutes'))
        and not exists (select 1 from studio.trash g where g.path = studio._still_path(i.name) and g.taken_at is not null)
      order by i.ord
      limit least(greatest(coalesce(still_want.take, 0), 0), 20)),
    claimed as (
      insert into studio.stills as s (name, page_id, asked_at, wanted_at)
      select distinct free.name, p.id, t, t from free
      on conflict on constraint stills_pkey do update set asked_at = t
        where s.page_id = p.id and s.state = 'asked' and s.asked_at < t - interval '2 minutes'
      returning s.name)
    select coalesce(array_agg(claimed.name), '{}') into make from claimed;
  exception when foreign_key_violation then
    raise exception 'No such page' using errcode = 'P0002';
  end;
  delete from studio.trash g where g.path in (select studio._still_path(i) from unnest(make) i);

  delete from studio.stills s
  where s.page_id = p.id and s.name <> all (still_want.names) and s.name in (
    select x.name from studio.stills x where x.page_id = p.id
    order by x.wanted_at desc, x.name offset (studio._settings()).stills_per_page_max);

  return jsonb_build_object('make', to_jsonb(make), 'here', coalesce((
    select jsonb_object_agg(s.name, jsonb_build_array(s.wide, s.tall))
    from studio.stills s where s.page_id = p.id and s.state = 'here' and s.name = any (still_want.names)), '{}'::jsonb));
end;
$$;
comment on function studio.still_want(text, bytea, text[], integer) is
  'Which of these stills are there, and up to `take` (20 at most) that the caller is to make now, each given to one caller for two minutes: {here: {name: [wide, tall]}, make: [names]}. Refused: P0002, 42501, 22023.';

create function studio.still_done(name text, wide integer, tall integer)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
begin
  update studio.stills s set state = 'here', wide = still_done.wide, tall = still_done.tall where s.name = still_done.name;
  if not found then
    raise exception 'No such still' using errcode = 'P0002';
  end if;
  return jsonb_build_object('name', still_done.name);
exception when check_violation then
  raise exception 'A still has a width and a height' using errcode = 'invalid_parameter_value';
end;
$$;
comment on function studio.still_done(text, integer, integer) is
  'A still is in storage: {name}. Only the server''s photographer calls it, with a name still_want gave it. Refused: its page went in the meantime P0002 (the caller then removes the object); 22023.';


-- 9. The trash and the daily tidy ----------------------------------------------------------------------------------

create function studio.trash_take(size integer)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  t timestamptz := pg_catalog.clock_timestamp();
  paths text[];
begin
  with next as (
    select g.path from studio.trash g
    where g.taken_at is null or g.taken_at < t - interval '10 minutes'
    order by g.since limit least(greatest(coalesce(trash_take.size, 20), 1), 200)
    for update skip locked),
  taken as (update studio.trash g set taken_at = t from next where g.path = next.path returning g.path)
  select coalesce(array_agg(taken.path), '{}') into paths from taken;
  return jsonb_build_object('paths', to_jsonb(paths));
end;
$$;
comment on function studio.trash_take(integer) is
  'Up to `size` (20 when none is given, 200 at most) objects for the caller to remove from storage, oldest first, each given to one caller for ten minutes: {paths}.';

create function studio.trash_done(paths text[])
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  gone integer;
begin
  delete from studio.trash g where g.path = any (trash_done.paths) and g.taken_at is not null;
  get diagnostics gone = row_count;
  return jsonb_build_object('done', gone);
end;
$$;
comment on function studio.trash_done(text[]) is 'These objects are gone from storage: {done: how many}.';

-- Drafts nobody signed in for that have been quiet for draft_days, and files that a day after they were announced never came or are
-- on no page. Nothing else is ever deleted by itself. Not security definer: only the daily tidy runs it.
create function studio._tidy()
returns jsonb
language plpgsql
set search_path = ''
as $$
declare
  t timestamptz := pg_catalog.clock_timestamp();
  long_ago timestamptz := t - (studio._settings()).draft_days * interval '1 day';
  quiet text[];
  lost text[];
  drafts_gone integer;
  files_gone integer;
begin
  -- What somebody is just keeping, changing or placing is locked, so it is passed over and looked at again tomorrow. The second look,
  -- once the rows are held, is the one that counts.
  quiet := array(select x.id from studio.pages x
                 where x.owner_hash is not null and x.touched_at < long_ago
                 order by x.touched_at limit 5000
                 for update skip locked);
  delete from studio.pages p where p.id = any (quiet) and p.owner_hash is not null and p.touched_at < long_ago;
  get diagnostics drafts_gone = row_count;
  lost := array(select f.id from studio.files f
                where f.created_at < t - interval '1 day'
                  and (f.state = 'coming' or not exists (select 1 from studio.page_files pf where pf.file_id = f.id))
                for update skip locked);
  delete from studio.files f
  where f.id = any (lost) and (f.state = 'coming' or not exists (select 1 from studio.page_files pf where pf.file_id = f.id));
  get diagnostics files_gone = row_count;
  return jsonb_build_object('drafts', drafts_gone, 'files', files_gone);
end;
$$;
comment on function studio._tidy() is
  'The studio''s part of the daily tidy: unsigned drafts quiet for draft_days, and files that never came or are on no page after a day. Answers {drafts, files}. Only private.tidy() runs it.';

-- private.tidy() as it was (20261219194822_identity_accounts.sql), with one change: its answer also holds the studio's. create or
-- replace keeps its owner and rights, and the `daily-tidy` job is unchanged.
create or replace function private.tidy()
returns jsonb
language plpgsql
set search_path = ''
as $$
declare
  requests_gone integer;
  media_expired integer;
begin
  delete from social.requests r where r.created_at < pg_catalog.clock_timestamp() - interval '30 days';
  get diagnostics requests_gone = row_count;
  update social.media m set state = 'refused', refused_reason = 'expired'
  where m.state = 'waiting' and m.upload_expires_at < pg_catalog.clock_timestamp();
  get diagnostics media_expired = row_count;
  return jsonb_build_object('requests', requests_gone, 'media_expired', media_expired,
                            'common', common._tidy(), 'identity', identity._tidy(), 'studio', studio._tidy());
end;
$$;
comment on function private.tidy() is
  'The daily tidy: idempotency records older than 30 days go; waiting uploads past their time are refused as '
  'expired (social._guard_media clears a dead check''s lease); the common, identity and studio tidies run too, and '
  'their answers are in this one, under common, identity and studio. Only the schedule runs it.';


-- 10. Rights -------------------------------------------------------------------------------------------------------

revoke all on all tables in schema studio from public, anon, authenticated, service_role;
revoke all on all functions in schema studio from public, anon, authenticated, service_role;
grant usage on schema studio to hrizzup_app;
grant execute on function studio.page_start(text, bytea, text, jsonb, jsonb, text, text[]), studio.page_get(text, bytea, boolean),
  studio.page_list(bytea), studio.page_keep(bytea), studio.page_beside(text, bytea, jsonb), studio.page_delete(text, bytea),
  studio.steps_write(text, bytea, bigint, jsonb, jsonb), studio.steps_since(text, bytea, bigint),
  studio.steps_list(text, bytea, bigint, integer, boolean), studio.files_known(bytea, text[]), studio.steps_pick(text, bytea, bigint[]),
  studio.file_add(text, bytea, text, text, bigint), studio.file_here(text, bytea, text, bigint, jsonb, text[]),
  studio.still_want(text, bytea, text[], integer), studio.still_done(text, integer, integer),
  studio.trash_take(integer), studio.trash_done(text[])
  to hrizzup_app;
