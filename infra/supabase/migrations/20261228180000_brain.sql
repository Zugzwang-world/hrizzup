-- The brain's own store (docs/brain/design.md, sections 1, 3 and 7): what published pages teach, in fixed words and small numbers.
-- One database change, adding only: nothing calls it yet but a scheduled job of its own and two triggers.
--
-- What this adds:
--   1. Schema `brain`: its fixed words, its settings (one row), one record for each page or remix, how often it refused and why,
--      the versions of what was learnt, the ways an admin struck, and the records still to take out.
--   2. Nine calls for the site: offer, forget, live, learn_begin and learn_end; and for an admin alone console, strike, go_back and
--      switch_on.
--   3. Two triggers, so that whoever leaves is forgotten in the same transaction: on identity.account_members and on studio.live.
--   4. Its own tidy, every hour: the Supabase Cron job `brain-tidy`.
--
-- It comes after the migration that creates studio.live: section 11 needs that table, and nothing else here does.
--
-- A publish, a takedown and a deletion never fail because of the brain, and never wait more than about half a second for it. They
-- reach it through offer and _let_go alone: whatever can't be done at once is written down in `leaving`, and whoever has the settings
-- next does it first.
--
-- What may be written down is settled here and nowhere else: a digest holds words from brain._words(), keys from brain._keys() and
-- whole numbers up to 999, so no sentence, name, address or link fits in. People, pages and network addresses are salted hashes; the
-- salt never leaves the settings.
--
-- Locks are taken in this order: settings, records, a place, refusals. Whoever publishes, takes down or leaves can't always keep to it
-- (they hold their own page first, and may come to the settings last), so their wait ends after 200 milliseconds, long before the
-- database would call it a deadlock. A call to the brain comes last in its transaction.
--
-- Every table is locked like every table: row-level security on (the event trigger does it), no policy, no rights for any role.
-- Every function is security definer, trusts no search path, and in `brain` names nothing outside it but auth.uid() and
-- private.signed_in_admin().
--
-- Refusals: offer never raises, it answers why. Elsewhere 42501 somebody who isn't an admin; 22023 a request in the wrong shape;
-- P0002 no version to go back to.

-- 1. The fixed words -----------------------------------------------------------------------------------------------

create schema brain;
comment on schema brain is
  'What the brain learns from published pages: fixed words and small numbers under salted hashes. Reached only through its own functions.';
revoke all on schema brain from public;

create function brain._words()
returns text[]
language sql
immutable
security definer
set search_path = ''
as $$
  select array[
    'object', 'paper', 'box or drawer', 'machine or screen', 'player', 'sign or title', 'wall or shelf', 'room', 'map',
    'toy or game', 'clock or counter', 'pet or companion', 'whole page', 'background', 'words', 'picture', 'list', 'link', 'people',
    'music', 'film and television', 'games', 'books and writing', 'food and drink', 'animals', 'plants and gardens',
    'travel and roads', 'sea and water', 'sky and weather', 'night and sleep', 'home and family', 'friends', 'school',
    'work and trade', 'shops and money', 'sport', 'clothes and beauty', 'making things', 'machines and computers',
    'holidays and parties', 'childhood', 'collecting', 'the city', 'letters and post', 'pictures and drawing',
    'one', 'side', 'grid', 'strip', 'full', 'free',
    'dated', 'priced', 'counted', 'sounding', 'pictured', 'linked', 'noted', 'plain',
    'hand', 'idea', 'other'
  ]::text[]
$$;
comment on function brain._words() is
  'Every text a digest may hold: what a thing is, the parts of life (two of them left out on purpose), the ways of a band, what a list is made of, and who did it. The same lists as the package''s. Words are only added, here first.';

create function brain._keys()
returns text[]
language sql
immutable
security definer
set search_path = ''
as $$
  select array[
    'v', 'life', 'loud', 'full', 'dark', 'warm', 'straight', 'own', 'minutes', 'bands', 'opens', 'things',
    'is', 'band', 'far', 'in', 'next', 'list', 'pour', 'was', 'swap'
  ]::text[]
$$;
comment on function brain._keys() is 'Every key a digest may have, at any depth.';

create function brain._plain(j jsonb)
returns boolean
language plpgsql
immutable
security definer
set search_path = ''
as $$
begin
  if octet_length(_plain.j::text) > 24576 then
    return false;
  end if;
  return _plain.j is null or not exists (
    select 1
    from jsonb_path_query(_plain.j, 'strict $.**') as x(v)
    where case jsonb_typeof(x.v)
            when 'object' then exists (select 1 from jsonb_object_keys(x.v) as o(k) where o.k <> all (brain._keys()))
            when 'array' then false
            when 'string' then x.v #>> '{}' <> all (brain._words())
            when 'number' then x.v #>> '{}' !~ '^(0|[1-9][0-9]{0,2})$'
            else true
          end);
end;
$$;
comment on function brain._plain(jsonb) is
  'Whether a digest holds fixed words, known keys and whole numbers from 0 to 999 only, at any depth, in at most 24 KB. No true, false or null.';


create function brain._words_for(key text)
returns jsonb
language sql
immutable
security definer
set search_path = ''
as $$
  select case
    when _words_for.key in ('is', 'was') then '["object", "paper", "box or drawer", "machine or screen", "player", "sign or title",
      "wall or shelf", "room", "map", "toy or game", "clock or counter", "pet or companion", "whole page", "background", "words",
      "picture", "list", "link", "people"]'
    when _words_for.key = 'life' then '["music", "film and television", "games", "books and writing", "food and drink", "animals",
      "plants and gardens", "travel and roads", "sea and water", "sky and weather", "night and sleep", "home and family", "friends",
      "school", "work and trade", "shops and money", "sport", "clothes and beauty", "making things", "machines and computers",
      "holidays and parties", "childhood", "collecting", "the city", "letters and post", "pictures and drawing"]'
    when _words_for.key = 'bands' then '["one", "side", "grid", "strip", "list", "full", "free"]'
    when _words_for.key = 'list' then '["dated", "priced", "counted", "sounding", "pictured", "linked", "noted", "plain"]'
    when _words_for.key in ('opens', 'in', 'next', 'pour', 'swap') then '["hand", "idea", "other"]'
  end::jsonb
$$;
comment on function brain._words_for(text) is
  'The words one key of a digest may hold; null for a key that holds numbers or things. Together they are brain._words(), where `list`, a kind and a way of a band, stands once: a word is added in both.';

create function brain._shaped(digest jsonb)
returns boolean
language plpgsql
immutable
security definer
set search_path = ''
as $$
declare
  keys constant text[] := array['v', 'life', 'loud', 'full', 'dark', 'warm', 'straight', 'own', 'minutes', 'bands', 'opens', 'things'];
  kinds constant jsonb := brain._words_for('is');
  lists constant jsonb := brain._words_for('list');
  who constant jsonb := brain._words_for('in');
  bands jsonb;
begin
  if coalesce(
       jsonb_typeof(_shaped.digest) = 'object' and _shaped.digest ?& keys and _shaped.digest - keys = '{}'
       and _shaped.digest @@ 'strict $.v == 1 && $.own <= 999 && $.minutes <= 999
            && $.loud <= 100 && $.loud % 10 == 0 && $.full <= 100 && $.full % 10 == 0 && $.dark <= 100 && $.dark % 10 == 0
            && $.warm <= 100 && $.warm % 10 == 0 && $.straight <= 100 && $.straight % 10 == 0
            && $.life.type() == "array" && $.life.size() <= 3 && $.bands.type() == "array" && $.bands.size() <= 40
            && $.things.type() == "array" && $.things.size() <= 120'
       and _shaped.digest -> 'life' <@ brain._words_for('life') and _shaped.digest -> 'bands' <@ brain._words_for('bands')
       and who ? (_shaped.digest ->> 'opens'), false) is false then
    return false;
  end if;
  bands := to_jsonb(jsonb_array_length(_shaped.digest -> 'bands'));
  return not exists (
    select 1 from jsonb_array_elements(_shaped.digest -> 'things') as t(thing)
    where case
            when jsonb_typeof(t.thing) <> 'object' or not t.thing ?& array['is', 'band', 'far', 'in'] then true
            else exists (
              select 1 from jsonb_each(t.thing) as e(key, value)
              where case
                      when e.key in ('is', 'was') then not kinds ? (e.value #>> '{}')
                      when e.key in ('in', 'next', 'pour', 'swap') then not who ? (e.value #>> '{}')
                      when e.key = 'list' then not lists ? (e.value #>> '{}')
                      when e.key = 'band' then jsonb_typeof(e.value) <> 'number' or e.value >= bands
                      when e.key = 'far' then e.value not in ('0', '1')
                      else true
                    end)
          end);
end;
$$;
comment on function brain._shaped(jsonb) is
  'Whether a plain digest (brain._plain, asked first) has exactly the shape of one: every key of a page and no other, for each thing only its own keys, each with a number in its bounds or a word from the list that belongs to that key.';


-- 2. Tables --------------------------------------------------------------------------------------------------------

create table brain.settings (
  one boolean primary key default true constraint settings_one_row check (one),
  salt bytea not null constraint settings_salt check (octet_length(salt) = 32),
  is_on boolean not null default true,
  held integer constraint settings_held check (held >= 1),
  run uuid,
  begun_at timestamptz,
  left_at timestamptz
);
comment on table brain.settings is 'The brain''s switch, its salt and where its learning stands: one row.';
comment on column brain.settings.salt is 'Goes into every scrambled number. Made here, at random, and never answered by any call.';
comment on column brain.settings.held is 'The newest version that may be live, after an admin went back; null: the newest there is.';
comment on column brain.settings.run is 'The run under way, or the last one if it never ended.';
comment on column brain.settings.begun_at is 'When the last run began: the next may a day later. Null: at once.';
comment on column brain.settings.left_at is
  'When the first of those who left since the last version did, if a version had read them. A day later such a version lapses.';
insert into brain.settings (salt)
values (sha256(convert_to(gen_random_uuid()::text || gen_random_uuid()::text, 'UTF8')));

create table brain.records (
  id bigint generated always as identity primary key,
  thing bytea not null constraint records_thing_once unique constraint records_thing check (octet_length(thing) = 32),
  voice bytea not null constraint records_voice check (octet_length(voice) = 32),
  kind text not null constraint records_kind check (kind in ('page', 'remix')),
  came date not null,
  digest jsonb not null constraint records_digest check (brain._plain(digest)),
  at timestamptz not null,
  before jsonb constraint records_before check (brain._plain(before)),
  crowd uuid not null,
  place bytea constraint records_place check (octet_length(place) = 32),
  read_at timestamptz
);
comment on table brain.records is
  'One record for each published page or approved remix: its digest, under salted hashes. It is read once it has stood for a day, and goes with whoever leaves.';
comment on column brain.records.thing is 'The page or remix, scrambled.';
comment on column brain.records.voice is 'Whoever published it last, scrambled: one voice, however many pages.';
comment on column brain.records.came is 'The day (UTC) it first came.';
comment on column brain.records.at is 'Since when it has stood as it is now.';
comment on column brain.records.before is 'The last digest that stood for a day before this one: what stayed is in both.';
comment on column brain.records.crowd is 'The same for everything that came from one place on one day: one voice.';
comment on column brain.records.place is 'The day and the network address it came from, scrambled. Only for that day.';
comment on column brain.records.read_at is 'When learning first read it. Versions made since stand on it.';
create index records_by_voice on brain.records (voice);
create index records_by_place on brain.records (place) where place is not null;

create table brain.refusals (
  day date,
  why text constraint refusals_why check (why ~ '^[a-z]{2,12}$'),
  times integer not null constraint refusals_times check (times >= 1),
  primary key (day, why)
);
comment on table brain.refusals is 'How often the gate said no, for each day (UTC) and reason. Never what it refused, or whose.';

create table brain.versions (
  number integer primary key constraint versions_number check (number >= 1),
  made_at timestamptz not null,
  passed boolean not null,
  stale boolean not null default false,
  knowledge jsonb constraint versions_knowledge check (jsonb_typeof(knowledge) = 'object' and octet_length(knowledge::text) <= 65536),
  report jsonb constraint versions_report check (octet_length(report::text) <= 262144),
  constraint versions_only_passed_know check (passed or knowledge is null)
);
comment on table brain.versions is 'What was learnt, one version a run: what it knows if it passed its exam, and the report either way.';
comment on column brain.versions.stale is 'It read somebody who has left since. It lapses within a day and can''t come back.';

create table brain.struck (
  way text primary key constraint struck_way check (way ~ '^[a-z0-9-]{2,48}$'),
  at timestamptz not null
);
comment on table brain.struck is 'Ways an admin struck. Learning never touches this list.';

-- A run holds the settings while its answer travels, and nobody who publishes, takes down or leaves waits for that. A record that has
-- to go at such a moment is written down here. Nothing is unique in here but the number, on purpose: a key on `thing` would make two
-- who write down the same one wait for each other. Twice does no harm.
create table brain.leaving (
  id bigint generated always as identity primary key,
  thing bytea not null constraint leaving_thing check (octet_length(thing) = 32),
  at timestamptz not null
);
comment on table brain.leaving is
  'Records still to take out, because the store was busy when they had to go. brain._forget() empties it; nothing is learnt before that, and no version that read them outlives its day.';
create index leaving_by_thing on brain.leaving (thing);


-- 3. Helpers (never granted) ---------------------------------------------------------------------------------------

create function brain._salted(what text)
returns bytea
language sql
stable
security definer
set search_path = ''
as $$ select sha256(s.salt || convert_to(_salted.what, 'UTF8')) from brain.settings s $$;
comment on function brain._salted(text) is
  'A scrambled number for a person (voice:<ID>), a page or remix (thing:<ID>) or a day''s network address (place:<day>:<address>).';

-- Everything that goes, goes through here, and it always takes what waits in `leaving` along. A version stands on whoever it read, so
-- once a record that had been read goes, the versions made since it was first read are stale and a run under way is worth nothing.
create function brain._forget(who uuid, thing text)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  person bytea := brain._salted('voice:' || _forget.who::text);
  page bytea := brain._salted('thing:' || _forget.thing);
  t timestamptz := clock_timestamp();
  gone integer;
  first_read timestamptz;
  first_left timestamptz;
begin
  if not exists (select 1 from brain.records r where r.voice = person)
     and not exists (select 1 from brain.records r where r.thing = page)
     and not exists (select 1 from brain.leaving) then
    return 0;
  end if;
  perform 1 from brain.settings for update;
  with waiting as (
    delete from brain.leaving returning leaving.thing, leaving.at
  ), taken as (
    delete from brain.records r
    where r.voice = person or r.thing = page or r.thing in (select w.thing from waiting w)
    returning r.thing, r.voice, r.read_at
  )
  select count(distinct k.thing) filter (where k.voice = person or k.thing = page),
         min(k.read_at),
         min(coalesce(w.at, t)) filter (where k.read_at is not null)
    into gone, first_read, first_left
  from taken k left join waiting w on w.thing = k.thing;
  if first_read is not null then
    update brain.versions v set stale = true where v.made_at >= first_read and not v.stale;
    update brain.settings s
    set left_at = least(s.left_at, first_left),
        begun_at = case when s.run is null then s.begun_at end,
        run = null;
  end if;
  return gone;
end;
$$;
comment on function brain._forget(uuid, text) is
  'Takes out everything of one person, or one page or remix, and whatever is still waiting to go. Versions that stood on it are stale from then on, and a run under way is cancelled. Answers how many of theirs went. It may wait and it may raise: brain._let_go() is for whoever can''t have that.';

-- For a publish, a takedown and a deletion. Whoever has found the store busy once doesn't try again until their transaction ends
-- (`hrizzup.brain_busy`): somebody may leave with ten pages. If even the note can't be written, they go on all the same. That takes a lock on the whole table, which nobody
-- here takes, or a database that can't write at all, and then the deletion fails by itself. Somebody's right to leave comes first, and
-- the log says that a record stayed.
create function brain._let_go(who uuid, thing text)
returns boolean
language plpgsql
security definer
set search_path = ''
set lock_timeout = '200ms'
as $$
declare
  person bytea;
  page bytea;
begin
  begin
    person := brain._salted('voice:' || _let_go.who::text);
    page := brain._salted('thing:' || _let_go.thing);
    if not exists (select 1 from brain.records r where r.voice = person or r.thing = page)
       and not exists (select 1 from brain.leaving l where l.thing = page) then
      return true;
    end if;
    if current_setting('hrizzup.brain_busy', true) is distinct from 'yes' then
      perform brain._forget(_let_go.who, _let_go.thing);
      return true;
    end if;
  exception when others then
    perform set_config('hrizzup.brain_busy', 'yes', true);
  end;
  begin
    insert into brain.leaving (thing, at)
    select r.thing, clock_timestamp() from brain.records r
    where (r.voice = person or r.thing = page) and not exists (select 1 from brain.leaving l where l.thing = r.thing);
    return true;
  exception when others then
    raise warning 'The brain could neither forget a record nor write down that it has to go (%)', sqlstate;
    return false;
  end;
end;
$$;
comment on function brain._let_go(uuid, text) is
  'Takes out everything of one person, or one page or remix, or writes down that it has to go when that can''t be done within 200 milliseconds. It never raises. Answers false only when neither worked.';

create function brain._waiting(out first_read timestamptz, out first_left timestamptz)
language sql
stable
security definer
set search_path = ''
as $$
  select min(r.read_at), min(l.at)
  from brain.leaving l join brain.records r on r.thing = l.thing
  where r.read_at is not null
$$;
comment on function brain._waiting() is
  'For whoever reads without a lock: what brain._forget() would find in `leaving` now. Versions made since first_read are as good as stale, since first_left. Null when nothing that had been read waits.';


-- 4. The gate ------------------------------------------------------------------------------------------------------

-- 200 ms for a lock: whoever else holds one here lets go within a few (offers come last in their transaction), except a run while its
-- answer travels, and that isn't worth waiting for.
--
-- A remix is offered by the admin who approves it, not by its maker, so nothing here stops one whose maker leaves in that very moment:
-- its record would come in just after everything of theirs went, and stay. Whoever offers a remix locks its maker's sign-in first (or a
-- row that goes with it), keeps it locked until the transaction ends, and offers nothing when it is gone.
create function brain.offer(kind text, who uuid, thing text, digest jsonb, place text)
returns jsonb
language plpgsql
security definer
set search_path = ''
set lock_timeout = '200ms'
as $$
declare
  t timestamptz := clock_timestamp();
  today date := (clock_timestamp() at time zone 'UTC')::date;
  theirs boolean := false;
  why text;
  known brain.records;
  page bytea;
  person bytea;
  spot bytea;
  kept jsonb;
  same_crowd uuid;
  there integer;
begin
  -- Whose it is. Anybody else, and whoever that can't be told of, changes nothing, not even a count.
  begin
    if offer.kind = 'remix' then
      perform private.signed_in_admin();
      theirs := true;
    elsif offer.kind = 'page' then
      theirs := offer.who = auth.uid();
    end if;
  exception when others then
    theirs := false;
  end;
  if theirs is not true then
    return jsonb_build_object('in', false, 'why', 'who');
  end if;
  if current_setting('hrizzup.brain_busy', true) = 'yes' then
    perform set_config('lock_timeout', '50ms', true); -- This transaction has waited for the store before.
  end if;

  begin
    -- The digest is judged before any row is touched: a check that fails on a table writes the row into a log.
    if not (select s.is_on from brain.settings s) then
      why := 'off';
    elsif not coalesce(brain._plain(offer.digest), false) then
      why := 'shape';
    elsif not brain._shaped(offer.digest) then
      why := 'shape';
    elsif offer.kind = 'page' and (offer.digest ->> 'own')::integer < 3 then
      why := 'few';
    elsif offer.kind = 'page' and (offer.digest ->> 'minutes')::integer < 2 then
      why := 'quick';
    else
      page := brain._salted('thing:' || offer.thing);
      person := brain._salted('voice:' || offer.who::text);
      kept := offer.digest - array['own', 'minutes'];
      if exists (select 1 from brain.leaving l where l.thing = page) then
        perform brain._let_go(null, offer.thing);
      end if;
      select r.* into known from brain.records r where r.thing = page for update;
      if exists (select 1 from brain.leaving l where l.thing = page) then
        why := 'error'; -- What was known of it still has to go, and would take this along. It comes in when it is next published.
      elsif known.id is not null then
        if known.digest <> kept then
          update brain.records r
          set before = case when r.at <= t - interval '1 day' then r.digest else r.before end,
              digest = kept, at = t, voice = person
          where r.id = known.id;
        end if;
      else
        if offer.place <> '' then
          spot := brain._salted('place:' || today::text || ':' || offer.place);
          perform pg_advisory_xact_lock(hashtextextended('brain:place:' || encode(spot, 'hex'), 0));
          select count(*), (array_agg(r.crowd))[1] into there, same_crowd from brain.records r
          where r.place = spot and not exists (select 1 from brain.leaving l where l.thing = r.thing);
        end if;
        if there >= 20 then
          why := 'flood';
        else
          insert into brain.records (thing, voice, kind, came, digest, at, crowd, place)
          values (page, person, offer.kind, today, kept, t, coalesce(same_crowd, gen_random_uuid()), spot);
        end if;
      end if;
    end if;
  exception
    when lock_not_available then
      why := 'error';
      perform set_config('hrizzup.brain_busy', 'yes', true);
    when others then
      why := 'error';
  end;
  if why is null then
    return jsonb_build_object('in', true);
  end if;

  -- What was there isn't what the page shows now, so it goes too: at once, or if the store is busy as soon as it isn't.
  perform brain._let_go(null, offer.thing);
  begin
    perform set_config('lock_timeout', '50ms', true); -- A count isn't worth more of a wait.
    insert into brain.refusals (day, why, times) values (today, why, 1)
    on conflict on constraint refusals_pkey do update set times = refusals.times + 1;
  exception when others then
    null;
  end;
  return jsonb_build_object('in', false, 'why', why);
end;
$$;
comment on function brain.offer(text, uuid, text, jsonb, text) is
  'The one way in, last in the transaction that publishes: a page by whoever is signed in, or a remix an admin approves (who: its maker). Answers {in: true} or {in: false, why: who, off, shape, few, quick, flood or error}; it never raises and never waits long. Any refusal but `who` takes out what was known of the page. The digest''s `own` and `minutes` are for this gate alone and aren''t kept.';

create function brain.forget(thing text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
begin
  return jsonb_build_object('gone', brain._let_go(null, forget.thing));
end;
$$;
comment on function brain.forget(text) is
  'Takes out one page or remix: its main link is off, its owner said no, or it went. Answers {gone: true}: nothing is known of it any more, or it is written down to go before anything is learnt. It never raises and never waits long; {gone: false} only when neither worked: ask again.';


-- 5. What is live --------------------------------------------------------------------------------------------------

create function brain.live()
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  t timestamptz := clock_timestamp();
begin
  return (
    select jsonb_build_object(
      'version', x.number,
      'knowledge', x.knowledge,
      'struck', coalesce((select jsonb_agg(w.way order by w.way collate "C") from brain.struck w), '[]'),
      'due', s.is_on and (s.begun_at is null or s.begun_at <= t - interval '1 day'),
      'keep', case when x.stale then least(600, floor(extract(epoch from g.left_at + interval '1 day' - t))::integer) else 600 end)
    from brain.settings s
    cross join lateral (select w.first_read, least(s.left_at, w.first_left) as left_at from brain._waiting() w) g
    left join lateral (
      select v.number, v.knowledge, y.stale
      from brain.versions v
      cross join lateral (select v.stale or coalesce(v.made_at >= g.first_read, false) as stale) y
      where s.is_on and v.passed and v.knowledge is not null and v.number <= coalesce(s.held, v.number)
        and (not y.stale or g.left_at > t - interval '1 day' + interval '1 second')
      order by v.number desc
      limit 1) x on true);
end;
$$;
comment on function brain.live() is
  'What the site works with: {version, knowledge, struck, due, keep}. Version and knowledge are null while there is none, or when switched off: then the written book alone. due: a run may begin. keep: for how many seconds this answer may be kept.';


-- 6. Learning ------------------------------------------------------------------------------------------------------

create function brain.learn_begin(at_once boolean)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  t timestamptz;
  s brain.settings;
  this_run uuid := gen_random_uuid();
  ids bigint[];
  handed jsonb;
begin
  if learn_begin.at_once then
    perform private.signed_in_admin();
  end if;
  perform 1 from brain.settings for update;
  perform brain._forget(null, null);
  select x.* into s from brain.settings x;
  t := clock_timestamp();
  if not s.is_on then
    return jsonb_build_object('run', null, 'why', 'off');
  elsif s.run is not null and s.begun_at > t - interval '5 minutes' then
    return jsonb_build_object('run', null, 'why', 'running');
  elsif learn_begin.at_once is not true and s.begun_at > t - interval '1 day' then
    return jsonb_build_object('run', null, 'why', 'not yet');
  end if;

  -- The order, and so every number, comes from what the records say and the order they came in, never from a hash or an ID: the answer
  -- is the same, byte for byte, as if whoever left had never been here.
  with chosen as (
    select r.id, r.voice, r.crowd, r.kind, r.came,
           case when r.at <= t - interval '1 day' then r.digest else r.before end as digest,
           case when r.at <= t - interval '1 day' then r.before end as before
    from brain.records r
    where r.at <= t - interval '1 day' or r.before is not null
    order by r.came desc, r.id desc
    limit 5000
  ), placed as (
    select c.*, row_number() over (order by c.came, c.kind, c.digest, c.id) as n from chosen c
  ), met as (
    select p.*, min(p.n) over (partition by p.voice) as voice_met, min(p.n) over (partition by p.crowd) as crowd_met from placed p
  ), numbered as (
    select m.*, dense_rank() over (order by m.voice_met) as voice_no, dense_rank() over (order by m.crowd_met) as crowd_no from met m
  )
  select array_agg(x.id),
         jsonb_agg(jsonb_build_object('voice', x.voice_no, 'crowd', x.crowd_no, 'kind', x.kind, 'came', x.came,
                                      'digest', x.digest, 'before', x.before) order by x.n)
    into ids, handed
  from numbered x;

  update brain.records r set read_at = t where r.id = any (ids) and r.read_at is null;
  update brain.settings set run = this_run, begun_at = t;
  return jsonb_build_object('run', this_run, 'records', coalesce(handed, '[]'),
                            'struck', coalesce((select jsonb_agg(w.way order by w.way collate "C") from brain.struck w), '[]'));
end;
$$;
comment on function brain.learn_begin(boolean) is
  'Begins a run and hands out what has stood for a day: {run, records: [{voice, crowd, kind, came, digest, before}], struck}, at most the 5,000 newest, voices and crowds as plain numbers. Or {run: null, why: off, running or not yet}. Once a day; at once only when an admin asks.';

create function brain.learn_end(run uuid, knowledge jsonb, report jsonb, passed boolean)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_run uuid;
  made integer;
begin
  if learn_end.passed is null or (learn_end.passed and learn_end.knowledge is null) then
    raise exception 'A version passed or it didn''t, and one that passed knows something' using errcode = 'invalid_parameter_value';
  end if;
  perform 1 from brain.settings for update;
  perform brain._forget(null, null);
  select s.run into current_run from brain.settings s;
  if current_run is null or current_run is distinct from learn_end.run then
    return jsonb_build_object('version', null, 'why', 'late');
  end if;
  update brain.versions v set knowledge = null, report = null where v.stale;
  insert into brain.versions (number, made_at, passed, knowledge, report)
  select coalesce(max(v.number), 0) + 1, clock_timestamp(), learn_end.passed,
         case when learn_end.passed then learn_end.knowledge end, learn_end.report
  from brain.versions v
  returning number into made;
  update brain.settings s set run = null, left_at = null;
  return jsonb_build_object('version', made);
end;
$$;
comment on function brain.learn_end(uuid, jsonb, jsonb, boolean) is
  'Ends a run with what it learnt, its report and whether it passed its exam: {version}. Only what passed is kept as knowledge. {version: null, why: late} when the run isn''t the one under way any more: somebody it read has left, it was switched off, or another began.';


-- 7. For an admin --------------------------------------------------------------------------------------------------

create function brain.console()
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  since date := (clock_timestamp() at time zone 'UTC')::date - 29;
begin
  perform private.signed_in_admin();
  return (
    select jsonb_build_object(
      'on', s.is_on,
      'held', s.held,
      'running', s.run is not null,
      'begun_at', s.begun_at,
      'versions', coalesce((
        select jsonb_agg(jsonb_build_object('version', v.number, 'made_at', v.made_at, 'passed', v.passed,
                                            'stale', v.stale or coalesce(v.made_at >= g.first_read, false),
                                            'report', v.report) order by v.number desc)
        from (select x.* from brain.versions x order by x.number desc limit 30) v), '[]'),
      'arrivals', coalesce((
        select jsonb_agg(jsonb_build_object('day', a.came, 'kind', a.kind, 'times', case when a.voices >= 5 then a.n / 5 * 5 end)
                         order by a.came desc, a.kind)
        from (select r.came, r.kind, count(*) as n, count(distinct r.voice) as voices
              from brain.records r where r.came >= since group by r.came, r.kind) a), '[]'),
      'refusals', coalesce((
        select jsonb_agg(jsonb_build_object('day', f.day, 'why', f.why, 'times', nullif(f.times / 5 * 5, 0)) order by f.day desc, f.why)
        from brain.refusals f where f.day >= since), '[]'),
      'struck', coalesce((
        select jsonb_agg(jsonb_build_object('way', w.way, 'at', w.at) order by w.at desc, w.way) from brain.struck w), '[]'))
    from brain.settings s cross join brain._waiting() g);
end;
$$;
comment on function brain.console() is
  'For an admin: {on, held, running, begun_at, versions, arrivals, refusals, struck}: 30 versions with their reports, 30 days of what came and what was refused. Counts go in steps of five; one to four is null, and so is what fewer than five different people brought. A run still under way five minutes after begun_at has died.';

create function brain.strike(way text, is_struck boolean)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform private.signed_in_admin();
  if strike.is_struck is null or strike.way is null or strike.way !~ '^[a-z0-9-]{2,48}$' then
    raise exception 'Strike a way by its ID, or take that back' using errcode = 'invalid_parameter_value';
  end if;
  if strike.is_struck then
    insert into brain.struck (way, at) values (strike.way, clock_timestamp()) on conflict on constraint struck_pkey do nothing;
  else
    delete from brain.struck w where w.way = strike.way;
  end if;
  return jsonb_build_object('struck', coalesce((select jsonb_agg(w.way order by w.way collate "C") from brain.struck w), '[]'));
end;
$$;
comment on function brain.strike(text, boolean) is
  'For an admin: a way is never offered or learnt again, from now on, or may be again. Answers {struck}, the whole list.';

create function brain.go_back(version integer)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform private.signed_in_admin();
  perform 1 from brain.settings for update;
  perform brain._forget(null, null);
  if go_back.version is not null and not exists (
       select 1 from brain.versions v
       where v.number = go_back.version and v.passed and not v.stale and v.knowledge is not null) then
    raise exception 'There is no such version to go back to' using errcode = 'P0002';
  end if;
  update brain.settings set held = go_back.version;
  return jsonb_build_object('held', go_back.version);
end;
$$;
comment on function brain.go_back(integer) is
  'For an admin: no version newer than this one is live, until null says go on. One that failed, or that stood on somebody who has left, can''t come back (P0002). Answers {held}.';

create function brain.switch_on(is_on boolean)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform private.signed_in_admin();
  if switch_on.is_on is null then
    raise exception 'On or off' using errcode = 'invalid_parameter_value';
  end if;
  update brain.settings s
  set is_on = switch_on.is_on,
      begun_at = case when switch_on.is_on or s.run is null then s.begun_at end,
      run = case when switch_on.is_on then s.run end;
  return jsonb_build_object('on', switch_on.is_on);
end;
$$;
comment on function brain.switch_on(boolean) is
  'For an admin: switched off, nothing is offered, learnt or live, a run under way is cancelled, and our written rules carry on. Answers {on}.';


-- 8. The hourly tidy -----------------------------------------------------------------------------------------------

create function brain._tidy()
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  t timestamptz;
  today date;
  places_gone integer;
  refusals_gone integer;
  lapsed integer;
  versions_gone integer;
begin
  perform 1 from brain.settings for update;
  perform brain._forget(null, null);
  t := clock_timestamp();
  today := (t at time zone 'UTC')::date;
  update brain.records r set place = null where r.place is not null and r.came < today;
  get diagnostics places_gone = row_count;
  delete from brain.refusals f where f.day < today - 90;
  get diagnostics refusals_gone = row_count;
  update brain.versions v set knowledge = null, report = null
  from brain.settings s
  where v.stale and num_nonnulls(v.knowledge, v.report) > 0 and s.left_at <= t - interval '1 day';
  get diagnostics lapsed = row_count;
  -- The version that is live stays, however many failed or were held back since.
  delete from brain.versions v
  where v.number <= (select max(x.number) from brain.versions x) - 90
    and v.number is distinct from (
      select max(x.number) from brain.versions x, brain.settings s
      where x.knowledge is not null and x.number <= coalesce(s.held, x.number));
  get diagnostics versions_gone = row_count;
  return jsonb_build_object('places', places_gone, 'refusals', refusals_gone, 'lapsed', lapsed, 'versions', versions_gone);
end;
$$;
comment on function brain._tidy() is
  'The brain''s own tidy: network addresses of earlier days, refusals older than 90 days, what lapsed versions held, and all but the last 90 versions and the live one. Answers {places, refusals, lapsed, versions}. Only the schedule runs it.';

-- Every hour, so that what lapsed is out of the store within one, and an address of yesterday too. Beside the hour, where everybody
-- else's jobs begin, and away from the run log's (03:23) and the daily tidy (03:41).
select cron.schedule('brain-tidy', '7 * * * *', $$select brain._tidy()$$);


-- 9. Whoever leaves is forgotten -----------------------------------------------------------------------------------

create function identity._tell_brain()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not exists (select 1 from identity.account_members m where m.user_id = old.user_id) then
    perform brain._let_go(old.user_id, null);
  end if;
  return null;
end;
$$;
comment on function identity._tell_brain() is
  'Once somebody runs no account any more, or their sign-in goes, the brain forgets everything of theirs.';
create trigger account_members_tell_brain
  after delete on identity.account_members
  for each row execute function identity._tell_brain();


-- 10. Rights -------------------------------------------------------------------------------------------------------

revoke all on all tables in schema brain from public, anon, authenticated, service_role, hrizzup_app;
revoke all on all sequences in schema brain from public, anon, authenticated, service_role, hrizzup_app;
revoke all on all functions in schema brain from public, anon, authenticated, service_role, hrizzup_app;
revoke all on function identity._tell_brain() from public, anon, authenticated, service_role, hrizzup_app;
grant usage on schema brain to hrizzup_app;
grant execute on function brain.offer(text, uuid, text, jsonb, text), brain.forget(text), brain.live(), brain.learn_begin(boolean),
  brain.learn_end(uuid, jsonb, jsonb, boolean), brain.console(), brain.strike(text, boolean), brain.go_back(integer),
  brain.switch_on(boolean)
  to hrizzup_app;


-- 11. What needs studio.live ---------------------------------------------------------------------------------------

-- An address lost its page: it was taken down or taken off, its owner left, or another page stands there now. Publishing the same page
-- again writes the same `page_id` into the row (studio._put_live), so the trigger fires then too and has nothing to say.
create function studio._tell_brain()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'DELETE' or new.off or new.page_id is distinct from old.page_id then
    perform brain._let_go(null, old.page_id);
  end if;
  return null;
end;
$$;
comment on function studio._tell_brain() is
  'A page that stops standing at its address, or is taken off it, is forgotten by the brain.';
revoke all on function studio._tell_brain() from public, anon, authenticated, service_role, hrizzup_app;
create trigger live_tell_brain
  after delete or update of page_id, off on studio.live
  for each row execute function studio._tell_brain();
