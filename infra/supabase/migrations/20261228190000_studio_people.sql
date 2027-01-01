-- The studio's people (Phase 4, database 3): messages between people, a page made for somebody else, and people who met. One database
-- change, adding only. It replaces seven of the studio's own functions, each with the same arguments and an answer that only gains
-- keys: _put_live, page_publish, page_get, page_list, page_keep, public_page and link_page; and _tidy, which passes by a gift.
--
-- What this adds:
--   1. Six limits in studio.settings (new conversations and meetings, from one person and to one page).
--   2. `live.name`: the name of the page that stands at an address, so a list of people needn't open every page.
--   3. Tables: talks and messages, blocks, gifts, meets (each account's code) and meetings.
--   4. Calls: me; talk_mine, talk_send, talk_pile, talk_new, talk_answer, talk_seen, talk_block, talk_throw; gift_make, gift_back,
--      gift_page, gift_open, gift_keep; meet_code, meet_page, meet_leave, meet_set; and three that were left over from the change
--      before: versions_whole, address_clear, and a page that is taken off lets go of its address.
--
-- Who writes. Nobody needs an account: whoever isn't signed in is a browser, known by the hash of its secret, as with drafts. It takes
-- what it wrote and left along when it signs in with a draft (page_keep) or publishes. An account that people write to is answered by
-- those who run it, its owners and admins.
--
-- One message, then it is the other's turn. A talk has two sides, `owner` and `writer`, and each side keeps for itself what it has seen
-- and thrown away: numbers of messages, so nothing one side does shows on the other.
--
-- Whoever is blocked goes on as before, and what they write from then on is kept for them alone (and arrives if the block is taken back).
-- Who blocks whom stands in one list, and every message is held against it when it is written, whichever talk it goes into.
--
-- What a person sees of the other: the name of their page and its address, never an ID of an account or a sign-in. Somebody who came
-- through a private link is never told the address, nor finds there what they wrote by the address or by another link, and `reach` (a mail or a phone they left) is answered to the page's owner alone.
--
-- A meeting stands on the page of whoever was met once they say yes, and on the other's page only when both said yes. Either side takes
-- it off both at any time.
--
-- Refusals, besides those of the drafts and the published pages: HZB05 it isn't this side's turn to write (detail: turn, or blocked:
-- they blocked the other one themselves); HZB06 the page waits to be kept as a gift, so it can't be published; HZB02 too many just now
-- (detail: talks_new, talks_to_one, meets_new, meets_to_one, meet_once); P0002's detail says what is gone: page, talk, code, meeting,
-- gift; 22023's detail `own` that somebody writes to their own page.
--
-- Locks, always in this order: whoever publishes or keeps, by their sign-in; the page and its gift; whoever writes; the two people a
-- talk or a meeting is between, sign-in before accounts, accounts by their IDs; what stands at an address; whom
-- somebody blocks (alone to change it, together to begin a talk with them); the talks, by their IDs, or the meeting.

-- 1. Limits --------------------------------------------------------------------------------------------------------

alter table studio.settings
  add column talks_new_per_hour integer not null default 5
    constraint settings_talks_new_per_hour check (talks_new_per_hour between 1 and 1000),
  add column talks_new_per_day integer not null default 20
    constraint settings_talks_new_per_day check (talks_new_per_day between 1 and 10000),
  add column talks_to_one_per_hour integer not null default 30
    constraint settings_talks_to_one_per_hour check (talks_to_one_per_hour between 1 and 10000),
  add column meets_new_per_hour integer not null default 30
    constraint settings_meets_new_per_hour check (meets_new_per_hour between 1 and 1000),
  add column meets_new_per_day integer not null default 100
    constraint settings_meets_new_per_day check (meets_new_per_day between 1 and 10000),
  add column meets_to_one_per_hour integer not null default 100
    constraint settings_meets_to_one_per_hour check (meets_to_one_per_hour between 1 and 10000);
comment on column studio.settings.talks_new_per_hour is 'New people one person, or one browser, may write to in an hour.';
comment on column studio.settings.talks_new_per_day is 'The same in a day.';
comment on column studio.settings.talks_to_one_per_hour is
  'New conversations one account gets in an hour from people without a page, by its address and by each private link: a limit for all of them together would tell that they are one person''s.';
comment on column studio.settings.meets_new_per_hour is
  'Lines one person, or one browser, may leave with people they met in an hour: more than messages, since a gathering is many people at once.';
comment on column studio.settings.meets_new_per_day is 'The same in a day.';
comment on column studio.settings.meets_to_one_per_hour is 'Lines one account gets in an hour from people without a page.';

alter table studio.live add column name text not null default '';
comment on column studio.live.name is 'The name the page that stands here has, as visitors read it.';


-- 2. Tables --------------------------------------------------------------------------------------------------------

create table studio.talks (
  id uuid primary key default gen_random_uuid(),
  account_id uuid not null references identity.accounts (id) on delete cascade,
  from_user uuid references auth.users (id) on delete cascade,
  from_hash bytea constraint talks_from_hash check (octet_length(from_hash) = 32),
  from_account uuid references identity.accounts (id) on delete set null,
  guest bytea constraint talks_guest check (octet_length(guest) = 32),
  link_id text constraint talks_link check (link_id ~ '^k_[A-Za-z0-9]{12}$'),
  name common.one_line not null constraint talks_name check (char_length(name) between 1 and 200),
  reach common.one_line constraint talks_reach check (char_length(reach) between 1 and 200),
  to_name common.one_line not null constraint talks_to_name check (char_length(to_name) between 1 and 200),
  met boolean not null default false,
  turn text not null default 'owner' constraint talks_turn check (turn in ('owner', 'writer')),
  last_n integer not null default 0 constraint talks_last_n check (last_n >= 0),
  last_said bytea,
  owner_seen integer not null default 0,
  writer_seen integer not null default 0,
  owner_from integer not null default 0,
  writer_from integer not null default 0,
  owner_blocked integer,
  writer_blocked integer,
  opened_at timestamptz not null default clock_timestamp(),
  last_at timestamptz not null default clock_timestamp(),
  constraint talks_one_writer check (num_nonnulls(from_user, from_hash) = 1),
  constraint talks_known_as_one check (num_nonnulls(from_account, guest) = 1)
);
comment on table studio.talks is
  'Somebody who wrote to an account''s page, and what each side has seen, thrown away or blocked. `owner` is whoever runs the account, `writer` the other one.';
comment on column studio.talks.from_account is
  'The page they write as; null when they began without one. A talk stays with whoever began it: whoever makes a page, or goes by another one, begins another talk with it.';
comment on column studio.talks.guest is
  'What whoever began it without a page is known by: their browser''s hash, or a digest of their sign-in. It stays when they sign in; null for a page. When that page goes, whoever is left is known in this talk alone.';
comment on column studio.talks.name is 'What the writer called themselves, for the owner while they have no page.';
comment on column studio.talks.reach is 'A mail or a phone the writer left. Only the owner reads it.';
comment on column studio.talks.to_name is 'The name of the page as the writer read it, on the link they came by.';
comment on column studio.talks.link_id is
  'The private link they came by, kept when that link is gone; null by the page''s address. Each way there has a talk of its own, so none tells what the others open, and by a link they are never told the address.';
comment on column studio.talks.last_said is 'A digest of the last message, so that the same one sent again is known even when both sides have thrown it away.';
comment on column studio.talks.met is 'It began with a meeting the owner said yes to, so it doesn''t count as somebody new written to.';
comment on column studio.talks.owner_from is 'What the owner has thrown away: every message up to this number.';
comment on column studio.talks.owner_blocked is
  'The last message the owner heard before blocking the writer; null when nothing is held back. Whether they are blocked is in studio.blocks: a message written meanwhile sets this, and the end of the block clears it.';
create index talks_by_account on studio.talks (account_id, last_at desc);
create index talks_by_user on studio.talks (from_user, last_at desc) where from_user is not null;
create index talks_by_browser on studio.talks (from_hash, last_at desc) where from_hash is not null;
create index talks_by_writer_account on studio.talks (from_account) where from_account is not null;
create index talks_by_known_guest on studio.talks (guest) where guest is not null;

create table studio.messages (
  talk_id uuid not null references studio.talks (id) on delete cascade,
  n integer not null constraint messages_n check (n >= 1),
  side text not null constraint messages_side check (side in ('owner', 'writer')),
  says text not null constraint messages_says check (
    char_length(says) between 1 and 500 and says ~ '\S' and says !~ '[\u0001-\u0009\u000b-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]'),
  about common.one_line constraint messages_about check (char_length(about) between 1 and 200),
  at timestamptz not null default clock_timestamp(),
  primary key (talk_id, n)
);
comment on table studio.messages is 'What was written, numbered within its talk. Gone once both sides have thrown it away.';
comment on column studio.messages.about is 'The thing on the page it is about, by its name.';

-- Whom somebody blocks, and by what they know them. A person blocks for themselves, whichever page they go by; a business blocks for its
-- own page, whoever of those who run it did it. The other one is known as a page, as somebody without one, or as a private link: what
-- went by a link stands under the link alone, or a block would tell whose it is.
create table studio.blocks (
  id bigint generated always as identity primary key,
  by_user uuid references auth.users (id) on delete cascade,
  by_hash bytea constraint blocks_by_hash check (octet_length(by_hash) = 32),
  by_account uuid references identity.accounts (id) on delete cascade,
  of_guest bytea constraint blocks_of_guest check (octet_length(of_guest) = 32),
  of_account uuid references identity.accounts (id) on delete cascade,
  of_link text constraint blocks_of_link check (of_link ~ '^k_[A-Za-z0-9]{12}$'),
  made_at timestamptz not null default clock_timestamp(),
  constraint blocks_by_one check (num_nonnulls(by_user, by_hash, by_account) = 1),
  constraint blocks_of_one check (num_nonnulls(of_guest, of_account, of_link) = 1),
  constraint blocks_once unique nulls not distinct (by_user, by_hash, by_account, of_guest, of_account, of_link)
);
comment on table studio.blocks is 'Whom somebody has blocked: nothing these write reaches them. Nobody but the one who blocked is told.';
comment on column studio.blocks.by_account is 'A business; a person blocks by their sign-in, or by the browser they wrote from.';
comment on column studio.blocks.of_guest is 'Whoever writes without a page, as `talks.guest` knows them.';
comment on column studio.blocks.of_link is 'Whoever is behind this private link. It says nothing about any other way to them.';
create index blocks_by_browser on studio.blocks (by_hash) where by_hash is not null;
create index blocks_by_business on studio.blocks (by_account) where by_account is not null;
create index blocks_of_account on studio.blocks (of_account) where of_account is not null;
create index blocks_of_guest on studio.blocks (of_guest) where of_guest is not null;
create index blocks_of_link on studio.blocks (of_link) where of_link is not null;

-- A page made for somebody else. Whoever has the code opens the draft as it is; whoever keeps it owns the page from then on.
create table studio.gifts (
  page_id text primary key references studio.pages (id) on delete cascade,
  code text not null constraint gifts_code check (code ~ '^[A-Za-z0-9]{22}$') constraint gifts_code_once unique,
  plain boolean not null default false,
  to_name text not null default '' constraint gifts_to_name check (char_length(to_name) <= 200),
  by_user uuid references auth.users (id) on delete set null,
  by_hash bytea constraint gifts_by_hash check (octet_length(by_hash) = 32),
  ends_at timestamptz,
  made_at timestamptz not null default clock_timestamp(),
  opened_at timestamptz,
  kept_at timestamptz,
  giver_yes boolean not null default false,
  keeper_yes boolean not null default false,
  constraint gifts_one_giver check (num_nonnulls(by_user, by_hash) <= 1)
);
comment on table studio.gifts is
  'A page on its way to its next owner: wrapped, with a name on it, or handed over plainly. Its row stays when it is kept, so the giver reads that it was.';
comment on column studio.gifts.plain is 'Handed over without wrapping, such as a page made for a business.';
comment on column studio.gifts.to_name is 'Whom it was for, as the giver wrote it, once it is kept: the page is somebody else''s then.';
comment on column studio.gifts.by_user is 'Who gave it; the browser they gave it from is in by_hash while nobody is signed in there.';
comment on column studio.gifts.opened_at is 'When somebody else pressed Open, never when an address was only loaded: messengers do that by themselves.';
comment on column studio.gifts.giver_yes is 'Whoever gave it says it may be shown among the pages made for others. It is shown only when both say so.';
comment on column studio.gifts.keeper_yes is 'The same from whoever keeps it.';
create index gifts_by_user on studio.gifts (by_user) where by_user is not null;
create index gifts_by_browser on studio.gifts (by_hash) where by_hash is not null;

create table studio.meets (
  account_id uuid primary key references identity.accounts (id) on delete cascade,
  code text not null constraint meets_code check (code ~ '^[A-Za-z0-9]{12}$') constraint meets_code_once unique,
  made_at timestamptz not null default clock_timestamp()
);
comment on table studio.meets is 'The one code somebody holds up when people meet, for each account. A new one takes the place of the old, which is nobody''s then.';

create table studio.meetings (
  id uuid primary key default gen_random_uuid(),
  account_id uuid not null references identity.accounts (id) on delete cascade,
  by_user uuid references auth.users (id) on delete cascade,
  by_hash bytea constraint meetings_by_hash check (octet_length(by_hash) = 32),
  by_account uuid references identity.accounts (id) on delete set null,
  guest bytea constraint meetings_guest check (octet_length(guest) = 32),
  name common.one_line constraint meetings_name check (char_length(name) between 1 and 200),
  reach common.one_line constraint meetings_reach check (char_length(reach) between 1 and 200),
  line common.one_line constraint meetings_line check (char_length(line) between 1 and 280),
  day date not null,
  place common.one_line constraint meetings_place check (char_length(place) between 1 and 120),
  said bytea not null,
  state text not null default 'waits' constraint meetings_state check (state in ('waits', 'shown', 'kept', 'away')),
  back text not null default 'waits' constraint meetings_back check (back in ('waits', 'shown', 'kept')),
  made_at timestamptz not null default clock_timestamp(),
  constraint meetings_one_writer check (num_nonnulls(by_user, by_hash) = 1),
  -- Thrown away, nothing of it is left but that there was one today.
  constraint meetings_away_is_empty check (case when state = 'away' then num_nonnulls(name, reach, line, place) = 0
                                                else name is not null and line is not null end)
);
comment on table studio.meetings is 'Two people who met: the line one of them left with the other, and what each did with it.';
comment on column studio.meetings.account_id is 'Whose code it was.';
comment on column studio.meetings.by_account is 'The page of whoever left the line, as soon as they have one.';
comment on column studio.meetings.guest is 'What whoever left it without a page is known by, as in `talks.guest`.';
comment on column studio.meetings.said is 'A digest of the line and its day, so that the same one left again is known whatever was done with it.';
comment on column studio.meetings.state is 'What the one whose code it was did: shown stands on their page.';
comment on column studio.meetings.back is 'What the other one did with it for their own page, once it is shown.';
create index meetings_by_account on studio.meetings (account_id, made_at desc);
create index meetings_by_user on studio.meetings (by_user, made_at desc) where by_user is not null;
create index meetings_by_browser on studio.meetings (by_hash, made_at desc) where by_hash is not null;
create index meetings_by_writer_account on studio.meetings (by_account) where by_account is not null;


-- 3. Helpers (never granted) ---------------------------------------------------------------------------------------

create function studio._runs(account uuid, who uuid)
returns boolean
language sql
stable
set search_path = ''
as $$ select coalesce(identity._role(_runs.account, _runs.who) in ('owner', 'admin'), false) $$;
comment on function studio._runs(uuid, uuid) is 'Whether somebody runs an account, as its owner or an admin.';

-- How people see an account: its page's name, and the address while the page can be opened there.
create function studio._face(account uuid)
returns table (name text, username text)
language plpgsql
stable
set search_path = ''
as $$
begin
  return query
    select coalesce(nullif(l.name, ''), a.display_name), case when not l.off and not k.off then identity._current_name(a.id) end
    from identity.accounts a
    left join studio.live l on l.account_id = a.id
    left join studio.links k on k.page_id = l.page_id and k.sort = 'main'
    where a.id = _face.account;
end;
$$;
comment on function studio._face(uuid) is 'What people see of an account: the name of its page, and its username while the page can be opened there.';

-- The page somebody goes by when they write or meet: their own before a business they run, and only one that can be opened.
create function studio._me(who uuid)
returns uuid
language sql
stable
set search_path = ''
as $$
  select a.id
  from identity.account_members m
  join identity.accounts a on a.id = m.account_id
  join studio.live l on l.account_id = a.id and not l.off
  join studio.links k on k.page_id = l.page_id and k.sort = 'main' and not k.off
  where m.user_id = _me.who and m.role in ('owner', 'admin')
  order by (a.kind = 'person') desc, a.id
  limit 1
$$;
comment on function studio._me(uuid) is 'The account a signed-in person goes by, or null while no page of theirs can be opened.';

-- Whose page a name or a private link's code opens at this moment.
create function studio._reached(to_whom text)
returns table (account uuid, link text)
language sql
stable
set search_path = ''
as $$
  select l.account_id, k.id
  from studio.links k join studio.live l on l.page_id = k.page_id and not l.off
  where _reached.to_whom ~ '^[A-Za-z0-9]{22}$' and k.code = _reached.to_whom and not k.off
    and (k.ends_at is null or k.ends_at > pg_catalog.statement_timestamp())
  union all
  select l.account_id, null
  from identity.usernames u
  join studio.live l on l.account_id = u.account_id and not l.off
  join studio.links k on k.page_id = l.page_id and k.sort = 'main' and not k.off
  where u.name = identity._normal_name(_reached.to_whom) and u.state = 'current'
  order by 2 nulls last
  limit 1
$$;
comment on function studio._reached(text) is 'The account whose page a username or a private link''s code opens, and that link; nothing when it opens none.';

-- Whoever writes, one at a time, so nobody passes a limit or begins twice by asking twice at once.
create function studio._hold_writer(who uuid, owner bytea)
returns void
language sql
set search_path = ''
as $$
  select pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(
    'studio:writer:' || coalesce(_hold_writer.who::text, encode(_hold_writer.owner, 'hex')), 0))
$$;
comment on function studio._hold_writer(uuid, bytea) is 'Everything else this person, or this browser, writes to others waits until the transaction ends.';

create function studio._hold_guests(account uuid)
returns void
language sql
set search_path = ''
as $$
  select pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('studio:guests:' || _hold_guests.account::text, 0))
$$;
comment on function studio._hold_guests(uuid) is 'Everybody else without a page who writes to this account waits until the transaction ends, so its limit holds.';

create function studio._hold_people(who uuid, accounts uuid[] default '{}')
returns void
language plpgsql
set search_path = ''
as $$
begin
  if _hold_people.who is not null then
    begin
      perform 1 from auth.users u where u.id = _hold_people.who for key share;
    exception when insufficient_privilege then
      -- Supabase owns this table. Were this taken from us, a sign-in deleted at that very moment is tried again, as before.
      null;
    end;
  end if;
  perform 1 from identity.accounts a where a.id = any (_hold_people.accounts) order by a.id for key share;
end;
$$;
comment on function studio._hold_people(uuid, uuid[]) is
  'Holds a sign-in, then accounts, against being deleted until the transaction ends. A deleted sign-in is held first and takes its talks, meetings and pages along, then its accounts; so whoever writes one of those asks here before.';

-- Which side of a talk somebody is on: whoever runs the account first, then whoever wrote. What somebody wrote for a business is theirs
-- as long as they run it.
create function studio._side(t studio.talks, who uuid, owner bytea)
returns text
language sql
stable
set search_path = ''
as $$
  select case when studio._runs(t.account_id, _side.who) then 'owner'
              when t.from_user = _side.who and (t.from_account is null or studio._runs(t.from_account, _side.who)) then 'writer'
              when t.from_hash = _side.owner then 'writer' end
$$;
comment on function studio._side(studio.talks, uuid, bytea) is 'owner, writer, or null for anybody else.';

create function studio._goes_on(t studio.talks, who uuid, owner bytea, me uuid)
returns boolean
language sql
stable
set search_path = ''
as $$
  select coalesce(studio._side(t, _goes_on.who, _goes_on.owner) = 'writer' and (_goes_on.me is null or t.from_account = _goes_on.me), false)
$$;
comment on function studio._goes_on(studio.talks, uuid, bytea, uuid) is
  'Whether what somebody sends goes into this talk: they began it as the page they go by now, or go by none.';

create function studio._talk(talk uuid, owner bytea, out t studio.talks, out side text)
language plpgsql
set search_path = ''
as $$
begin
  select x.* into t from studio.talks x where x.id = _talk.talk for no key update;
  side := studio._side(t, studio._who(), _talk.owner);
  if side is null then
    raise exception 'No such talk' using errcode = 'P0002', detail = 'talk';
  end if;
end;
$$;
comment on function studio._talk(uuid, bytea) is 'A talk, locked, and which side of it asks. Somebody else''s is as gone as one that never was: P0002.';

create function studio._guest(who uuid, owner bytea)
returns bytea
language sql
immutable
set search_path = ''
as $$ select coalesce(pg_catalog.sha256(convert_to('studio:guest:' || _guest.who::text, 'UTF8')), _guest.owner) $$;
comment on function studio._guest(uuid, bytea) is 'What somebody without a page is known by to whoever they write to: a digest of their sign-in, or their browser''s hash.';

-- What each side of a talk is, and what it knows the other one by: every question about blocking is asked of this. Whoever writes is one
-- thing for as long as the talk is there, what they showed themselves to be when they began it: that page, whoever writes for it, or that
-- guest. Nothing else that we know may show: not that somebody signed in or made a page, nor who writes for a business.
create function studio._known(t studio.talks, side text)
returns table (my_user uuid, my_hash bytea, my_business uuid, guest bytea, page uuid, link text)
language plpgsql
stable
rows 1
set search_path = ''
as $$
begin
  if _known.side = 'owner' then
    return query
      select o.user_id, null::bytea, case when a.kind <> 'person' then a.id end, t.guest, t.from_account, null::text
      from identity.accounts a
      left join identity.account_members o on o.account_id = a.id and o.account_kind = 'person'
      where a.id = t.account_id;
  else
    return query
      select t.from_user, t.from_hash, null::uuid, null::bytea, case when t.link_id is null then t.account_id end, t.link_id;
  end if;
end;
$$;
comment on function studio._known(studio.talks, text) is
  'What one side of a talk (or of one that is about to begin) is, and what it knows the other one by.';

create function studio._blocks(t studio.talks, side text)
returns setof studio.blocks
language plpgsql
stable
rows 1
cost 1000
set plan_cache_mode = force_generic_plan
set search_path = ''
as $$
declare
  w record;
begin
  select * into w from studio._known(t, _blocks.side);
  return query
    select b.* from studio.blocks b
    where (b.by_user = w.my_user or b.by_hash = w.my_hash or b.by_account = w.my_business)
      and (b.of_guest = w.guest or b.of_account = w.page or b.of_link = w.link)
      -- Whoever runs a shop now hears it, whatever they thought of it before.
      and not studio._runs(b.of_account, b.by_user);
end;
$$;
comment on function studio._blocks(studio.talks, text) is 'The blocks by which this side of a talk hears nothing more of the other one; none when it does.';

-- What one side can read: after what it threw away, and up to where it blocked the other, as long as it does.
create function studio._heard(t studio.talks, side text)
returns setof studio.messages
language plpgsql
stable
rows 5
set search_path = ''
as $$
begin
  return query
    select m.*
    from studio.messages m
    where m.talk_id = t.id
      and m.n > case _heard.side when 'owner' then t.owner_from else t.writer_from end
      and (m.side = _heard.side or m.n <= coalesce(case _heard.side when 'owner' then t.owner_blocked else t.writer_blocked end, t.last_n)
           or not exists (select 1 from studio._blocks(t, _heard.side)));
end;
$$;
comment on function studio._heard(studio.talks, text) is 'The messages of a talk that one side reads: not those it threw away, nor what came after it blocked the other.';

-- Every talk of the two in which somebody's block holds.
create function studio._stands_in(b studio.blocks)
returns table (t studio.talks, side text)
language plpgsql
stable
rows 1
set search_path = ''
as $$
begin
  return query
    select x, 'owner' from studio.talks x
    where x.account_id = coalesce(b.by_account, (select i.account_id from identity.account_members i where i.user_id = b.by_user and i.account_kind = 'person'))
      and (x.guest = b.of_guest or x.from_account = b.of_account)
    union all
    select x, 'writer' from studio.talks x
    where (x.from_user = b.by_user or x.from_hash = b.by_hash)
      and case when x.link_id is null then x.account_id = b.of_account else x.link_id = b.of_link end;
end;
$$;
comment on function studio._stands_in(studio.blocks) is 'The talks in which this block holds, and on which side of them whoever made it is.';

-- Whoever wrote as a page that is gone is somebody in this talk alone: which guest they are elsewhere, or were before, isn't told by it.
create function studio._left_alone()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  new.guest := pg_catalog.sha256(convert_to('studio:talk:' || new.id::text, 'UTF8'));
  return new;
end;
$$;
comment on function studio._left_alone() is 'Gives a talk whose page is gone somebody to be known as.';
create trigger talks_left_alone before insert or update of from_account on studio.talks
  for each row when (new.from_account is null and new.guest is null) execute function studio._left_alone();

-- Somebody's talks go with their sign-in. A block that no other talk shows goes too: nobody could see it any more, or take it back.
create function studio._blocks_outlived()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  delete from studio.blocks b
  using gone g
  where (b.of_guest = g.guest or b.of_account in (g.from_account, g.account_id) or b.of_link = g.link_id)
    -- One that was only ever held back shows nobody anything.
    and not exists (select 1 from studio._stands_in(b) x where x.side = 'writer' or (x.t).owner_blocked is distinct from 0);
  return null;
end;
$$;
comment on function studio._blocks_outlived() is 'Takes away the blocks that only a deleted talk showed.';
create trigger talks_blocks_outlived after delete on studio.talks referencing old table as gone
  for each statement execute function studio._blocks_outlived();

-- However a block ends (taken back, or gone with a page, a link or a sign-in), what it held back is heard, and the next block starts from there.
create function studio._marks_outlived()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  let_in uuid[];
begin
  select array_agg(x.id) into let_in
  from gone g
  left join identity.account_members i on i.user_id = g.by_user and i.account_kind = 'person'
  join studio.talks x on (x.owner_blocked is not null and x.account_id = coalesce(g.by_account, i.account_id) and not exists (select 1 from studio._blocks(x, 'owner')))
    or (x.writer_blocked is not null and (x.from_user = g.by_user or x.from_hash = g.by_hash) and not exists (select 1 from studio._blocks(x, 'writer')));
  perform 1 from studio.talks x where x.id = any (let_in) order by x.id for no key update;
  update studio.talks x
  set owner_blocked = case when exists (select 1 from studio._blocks(x, 'owner')) then x.owner_blocked end,
      writer_blocked = case when exists (select 1 from studio._blocks(x, 'writer')) then x.writer_blocked end
  where x.id = any (let_in);
  return null;
end;
$$;
comment on function studio._marks_outlived() is 'Lets through what a block held back, once it is gone.';
create trigger blocks_marks_outlived after delete on studio.blocks referencing old table as gone
  for each statement execute function studio._marks_outlived();

create function studio._guest_of(t studio.talks, browser bytea)
returns bytea
language sql
stable
set search_path = ''
as $$
  select case when t.from_account is not null then null
              when exists (select 1 from studio._known(t, 'owner') w join studio.blocks b on b.by_user = w.my_user or b.by_account = w.my_business
                           where b.of_guest = _guest_of.browser) then _guest_of.browser
              else studio._guest(t.from_user, _guest_of.browser) end
$$;
comment on function studio._guest_of(studio.talks, bytea) is
  'What whoever begins this talk is known by, null for a page. Signing in where their browser was blocked doesn''t make them somebody new.';

create function studio._hold_list(whose text, alone boolean)
returns void
language plpgsql
set search_path = ''
as $$
declare
  k bigint := pg_catalog.hashtextextended('studio:blocks:' || _hold_list.whose, 0);
begin
  if _hold_list.alone then
    perform pg_catalog.pg_advisory_xact_lock(k);
  else
    perform pg_catalog.pg_advisory_xact_lock_shared(k);
  end if;
end;
$$;
comment on function studio._hold_list(text, boolean) is
  'Whom a person, a business or a browser blocks stays as it is until the transaction ends: held together with others by whoever begins something with them, alone by whoever changes it.';

create function studio._hold_blocks(t studio.talks, side text, alone boolean)
returns void
language sql
set search_path = ''
as $$
  select studio._hold_list(coalesce(w.my_user::text, w.my_business::text, encode(w.my_hash, 'hex')), _hold_blocks.alone)
  from studio._known(t, _hold_blocks.side) w
$$;
comment on function studio._hold_blocks(studio.talks, text, boolean) is 'Whom this side of a talk blocks stays as it is until the transaction ends.';

create function studio._is_fresh(t studio.talks, side text)
returns boolean
language plpgsql
stable
set search_path = ''
as $$
begin
  return (
    select exists (select 1 from studio._heard(t, _is_fresh.side) m
                   where m.side <> _is_fresh.side and m.n > case _is_fresh.side when 'owner' then t.owner_seen else t.writer_seen end));
end;
$$;
comment on function studio._is_fresh(studio.talks, text) is 'Whether something came that this side hasn''t looked at.';

create function studio._last_heard(t studio.talks, side text)
returns timestamptz
language plpgsql
stable
set search_path = ''
as $$
begin
  return (
  select coalesce((select max(m.at) from studio._heard(t, _last_heard.side) m), t.opened_at));
end;
$$;
comment on function studio._last_heard(studio.talks, text) is 'When something last came or went for this side: what is held back shows nowhere, not even as a newer time.';

-- `private.utc`, prepared once for a whole list: a list of a hundred talks asks for it hundreds of times.
create function studio._when(moment timestamptz)
returns text
language plpgsql
stable
set search_path = ''
as $$
begin
  return private.utc(_when.moment);
end;
$$;
comment on function studio._when(timestamptz) is 'A moment as every answer writes it.';

create function studio._talk_view(t studio.talks, side text)
returns jsonb
language plpgsql
stable
set plan_cache_mode = force_generic_plan
set search_path = ''
as $$
begin
  return (
    select jsonb_build_object(
      'id', t.id,
      'name', case _talk_view.side when 'owner' then coalesce(theirs.name, t.name) else t.to_name end,
      'username', case _talk_view.side when 'owner' then theirs.username else case when t.link_id is null then mine.username end end,
      'reach', case when _talk_view.side = 'owner' then t.reach end,
      -- Whose turn it is would tell that somebody who is blocked wrote.
      'turn', case when t.turn = _talk_view.side and not held.blocked then 'mine' else 'theirs' end,
      'fresh', studio._is_fresh(t, _talk_view.side),
      'blocked', held.blocked,
      'last_at', studio._when(studio._last_heard(t, _talk_view.side)),
      'notes', coalesce((
        select jsonb_agg(jsonb_build_object('n', x.n, 'mine', x.side = _talk_view.side, 'says', x.says, 'about', x.about, 'at', studio._when(x.at)) order by x.n)
        from (select m.* from studio._heard(t, _talk_view.side) m order by m.n desc limit 50) x), '[]'::jsonb))
    from (select exists (select 1 from studio._blocks(t, _talk_view.side)) as blocked) held
    left join lateral studio._face(t.from_account) theirs on true
    left join lateral studio._face(t.account_id) mine on true);
end;
$$;
comment on function studio._talk_view(studio.talks, text) is
  'A talk as one side reads it, its newest 50 messages: {id, name, username, reach, turn: mine | theirs, fresh, blocked, last_at, notes: [{n, mine, says, about, at}]}. `reach` is the owner''s to read, and a writer who came by a private link gets no username.';

-- Writes one message and hands the turn over. The caller holds the talk. Whoever blocks the one who writes doesn't hear it.
create function studio._note(t studio.talks, side text, says text, about text)
returns studio.talks
language plpgsql
set search_path = ''
as $$
declare
  now_at studio.talks;
begin
  begin
    insert into studio.messages (talk_id, n, side, says, about) values (t.id, t.last_n + 1, _note.side, _note.says, _note.about);
  exception when check_violation or not_null_violation then
    raise exception 'A message has 1 to 500 letters' using errcode = 'invalid_parameter_value';
  end;
  update studio.talks x
  set last_n = t.last_n + 1, last_at = pg_catalog.clock_timestamp(), last_said = pg_catalog.sha256(convert_to(_note.says, 'UTF8')), turn = case _note.side when 'owner' then 'writer' else 'owner' end,
      owner_seen = case _note.side when 'owner' then t.last_n else x.owner_seen end,
      writer_seen = case _note.side when 'writer' then t.last_n else x.writer_seen end,
      owner_blocked = case when exists (select 1 from studio._blocks(t, 'owner')) then coalesce(x.owner_blocked, t.last_n) end,
      writer_blocked = case when exists (select 1 from studio._blocks(t, 'writer')) then coalesce(x.writer_blocked, t.last_n) end
  where x.id = t.id
  returning x.* into now_at;
  return now_at;
end;
$$;
comment on function studio._note(studio.talks, text, text, text) is 'One message more, from this side: it is the other''s turn now. Refused: 22023.';

-- Whether what is sent is the last thing this side wrote, just now: the answer to it was lost on the way, and it is sent again.
create function studio._said_already(t studio.talks, side text, says text)
returns boolean
language sql
stable
set search_path = ''
as $$
  select coalesce(t.turn <> _said_already.side and t.last_said = pg_catalog.sha256(convert_to(_said_already.says, 'UTF8'))
                  and t.last_at > pg_catalog.clock_timestamp() - interval '10 minutes', false)
$$;
comment on function studio._said_already(studio.talks, text, text) is 'Whether this very message was written a moment ago, so sending it again does nothing.';

-- Everybody a page's owner met and shows, and everybody who shows them, where both said yes.
create function studio._met(account uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select coalesce(jsonb_agg(jsonb_strip_nulls(jsonb_build_object('id', x.id, 'name', x.name, 'username', x.username, 'line', x.line, 'day', x.day, 'place', x.place))
                            order by x.day desc, x.made_at desc, x.id), '[]'::jsonb)
  from (
    select y.* from (
      select m.id, coalesce(f.name, m.name) as name, f.username, m.line, m.day, m.place, m.made_at
      from studio.meetings m left join lateral studio._face(m.by_account) f on true
      where m.account_id = _met.account and m.state = 'shown'
      union all
      select m.id, f.name, f.username, m.line, m.day, m.place, m.made_at
      from studio.meetings m cross join lateral studio._face(m.account_id) f
      where m.by_account = _met.account and m.state = 'shown' and m.back = 'shown') y
    order by y.day desc, y.made_at desc
    limit 200) x
$$;
comment on function studio._met(uuid) is 'The people met that stand on an account''s page, the newest 200: [{id, name, username?, line, day, place?}].';

create function studio._gift_view(g studio.gifts, to_name text)
returns jsonb
language sql
immutable
set search_path = ''
as $$
  select jsonb_build_object('code', g.code, 'to', _gift_view.to_name, 'plain', g.plain, 'ends_at', private.utc(g.ends_at),
                            'state', case when g.kept_at is not null then 'kept' when g.opened_at is not null then 'opened' else 'made' end)
$$;
comment on function studio._gift_view(studio.gifts, text) is 'A gift as its giver reads it: {code, to, plain, ends_at, state: made | opened | kept}.';

create function studio._open_gift(page text)
returns setof studio.gifts
language sql
stable
rows 1
set search_path = ''
as $$
  select g.* from studio.gifts g
  where g.page_id = _open_gift.page and g.kept_at is null and (g.ends_at is null or g.ends_at > pg_catalog.clock_timestamp())
$$;
comment on function studio._open_gift(text) is 'The gift whose code opens this page at this moment, or nothing: none, kept, or ended.';

create function studio._hold_addresses(page text, username text)
returns void
language plpgsql
set search_path = ''
as $$
begin
  perform 1 from identity.accounts a
  where a.id in (select l.account_id from studio.live l where l.page_id = _hold_addresses.page
                 union all
                 select u.account_id from identity.usernames u where u.name = identity._normal_name(_hold_addresses.username) and u.state = 'current')
  order by a.id for no key update;
end;
$$;
comment on function studio._hold_addresses(text, text) is
  'Holds the account a page stands at and the one it is about to stand at, in the order of their IDs, before either is written.';

-- Signing in, or publishing, brings along what this browser wrote to others, left with them and gave them. Held first, before an address.
create function studio._hold_along(owner bytea)
returns void
language plpgsql
set search_path = ''
as $$
begin
  if _hold_along.owner is not null then
    perform 1 from studio.gifts g where g.by_hash = _hold_along.owner order by g.page_id for no key update;
    perform studio._hold_writer(null, _hold_along.owner);
    perform studio._hold_people(null, array(
      select t.account_id from studio.talks t where t.from_hash = _hold_along.owner
      union select m.account_id from studio.meetings m where m.by_hash = _hold_along.owner));
  end if;
end;
$$;
comment on function studio._hold_along(bytea) is 'What a browser gave, then whatever it writes, then whom it wrote to: held before _take_along makes it a person''s, and before any address.';

-- Whoever blocked this browser goes on blocking it, by the hash, and learns nothing: not who signed in there, nor that somebody did.
create function studio._take_along(who uuid, owner bytea)
returns void
language plpgsql
set search_path = ''
as $$
begin
  if _take_along.owner is null then
    return;
  end if;
  perform studio._hold_list(x.whose, true) from (
    select y.whose from (values (_take_along.who::text), (encode(_take_along.owner, 'hex'))) y (whose) order by y.whose) x;
  perform 1 from studio.talks t where t.from_hash = _take_along.owner order by t.id for no key update;
  update studio.talks t set from_user = _take_along.who, from_hash = null where t.from_hash = _take_along.owner;
  update studio.meetings m set by_user = _take_along.who, by_hash = null where m.by_hash = _take_along.owner;
  update studio.gifts g set by_user = _take_along.who, by_hash = null where g.by_hash = _take_along.owner;
  -- Whom it blocked, unless the person blocks them already.
  update studio.blocks b set by_user = _take_along.who, by_hash = null
  where b.by_hash = _take_along.owner and not exists (
    select 1 from studio.blocks o where o.by_user = _take_along.who
      and (o.of_guest, o.of_account, o.of_link) is not distinct from (b.of_guest, b.of_account, b.of_link));
  delete from studio.blocks b where b.by_hash = _take_along.owner;
end;
$$;
comment on function studio._take_along(uuid, bytea) is 'What a browser wrote, left and gave, and whom it blocked, while nobody was signed in there is this person''s from now on.';

-- Whoever has a page is found by it from then on, wherever a line they left stands. Answers the addresses that now show it.
create function studio._found_by(who uuid)
returns text[]
language sql
set search_path = ''
as $$
  with found as (
    update studio.meetings m set by_account = studio._me(_found_by.who)
    where m.by_user = _found_by.who and m.by_account is null and studio._me(_found_by.who) is not null
    returning m.account_id, m.state)
  select coalesce(array_agg(distinct identity._current_name(f.account_id)) filter (where identity._current_name(f.account_id) is not null), '{}')
  from found f where f.state = 'shown'
$$;
comment on function studio._found_by(uuid) is
  'Ties every line somebody left before they had a page to the page they go by now, and answers whose addresses show one.';

-- The name an account can have, out of the name a page has: a page's may hold marks an account's doesn't (`common.one_line`).
create function studio._account_name(name text, username text)
returns text
language plpgsql
stable
set search_path = ''
as $$
declare
  plain text := pg_catalog.regexp_replace(coalesce(_account_name.name, ''), '[\u0000-\u001f\u007f-\u009f\u2028\u2029]+', ' ', 'g');
begin
  plain := pg_catalog.regexp_replace(plain, '[\u00ad\u034f\u0600-\u0605\u061c\u06dd\u070f\u0890-\u0891\u08e2\u115f-\u1160\u17b4-\u17b5\u180b-\u180f\u200b-\u200c\u200e-\u200f\u202a-\u202e\u2060-\u206f\u3164\ue000-\uf8ff\ufe00-\ufe0d\ufeff\uffa0\ufff0-\ufffb]', '', 'g');
  plain := btrim(left(btrim(pg_catalog.regexp_replace(plain, '\s+', ' ', 'g')), 80));
  if plain <> '' and pg_catalog.pg_input_is_valid(plain, 'common.one_line') then
    return plain;
  end if;
  -- What is still wrong is a joiner that joins nothing, or marks no text needs.
  plain := btrim(pg_catalog.regexp_replace(plain, '[\u200d\ufe0e\ufe0f\U000110BD\U000110CD\U00013430-\U0001343F\U0001BCA0-\U0001BCA3\U0001D173-\U0001D17A\U000E0000-\U000E0FFF\U000F0000-\U000FFFFD\U00100000-\U0010FFFD]', '', 'g'));
  return case when plain <> '' and pg_catalog.pg_input_is_valid(plain, 'common.one_line') then plain
              else identity._normal_name(_account_name.username) end;
end;
$$;
comment on function studio._account_name(text, text) is
  'A page''s name as the name of an account: one line of at most 80 characters without hidden ones (the joiner inside an emoji stays), or the username when nothing is left.';

-- What stands already has its name from now on too.
update studio.live l set name = coalesce(studio._account_name(v.doc ->> 'name', ''), '')
from studio.versions v where v.page_id = l.page_id and v.v = l.v;


-- 4. Messages ------------------------------------------------------------------------------------------------------

create function studio.me()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  return jsonb_build_object('me', (select jsonb_build_object('name', f.name, 'username', f.username)
                                   from studio._face(studio._me(studio._who())) f));
end;
$$;
comment on function studio.me() is 'Who somebody is when they write or meet: {me: {name, username}}, or {me: null} while no page of theirs can be opened.';

create function studio.talk_mine(owner bytea, to_whom text)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  who uuid := studio._who();
  at record;
  t studio.talks;
begin
  select r.account, r.link into at from studio._reached(talk_mine.to_whom) r;
  if at.account is null then
    raise exception 'No such page' using errcode = 'P0002', detail = 'page';
  end if;
  select x.* into t from studio.talks x
  where x.account_id = at.account and x.link_id is not distinct from at.link and (x.from_user = who or x.from_hash = talk_mine.owner)
    and studio._goes_on(x, who, talk_mine.owner, studio._me(who))
  order by x.last_at desc, x.id limit 1;
  return jsonb_build_object(
    'me', (select jsonb_build_object('name', f.name, 'username', f.username) from studio._face(studio._me(who)) f),
    'own', studio._runs(at.account, who),
    'talk', case when t.id is not null then studio._talk_view(t, 'writer') end);
end;
$$;
comment on function studio.talk_mine(bytea, text) is
  'Before somebody writes to a page, by its username or a private link''s code: {me: {name, username} | null, own: whether they run it, talk: what they wrote to it before by this same way | null}. Refused: P0002 page.';

-- Writes to a page. The first message opens a talk, every later one goes into it. `to_name` is the page's name as its link shows it.
create function studio.talk_send(owner bytea, to_whom text, to_name text, says text, about text, name text, reach text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  who uuid := studio._who();
  at record;
  me uuid := studio._me(who);
  begun studio.talks;
  t studio.talks;
  cfg studio.settings := studio._settings();
  t0 timestamptz := pg_catalog.clock_timestamp();
  this_hour integer;
  this_day integer;
begin
  if who is null and talk_send.owner is null then
    raise exception 'Somebody has to write it' using errcode = 'insufficient_privilege';
  end if;
  select r.account, r.link into at from studio._reached(talk_send.to_whom) r;
  if at.account is null then
    raise exception 'No such page' using errcode = 'P0002', detail = 'page';
  end if;
  if studio._runs(at.account, who) then
    raise exception 'This page is your own' using errcode = 'invalid_parameter_value', detail = 'own';
  end if;
  perform studio._hold_writer(who, talk_send.owner);
  perform studio._hold_people(who, array[at.account, me]);
  begun.account_id := at.account;
  begun.link_id := at.link;
  begun.from_user := who;
  begun.from_hash := case when who is null then talk_send.owner end;
  begun.from_account := me;
  perform studio._hold_blocks(begun, 'owner', false);
  begun.guest := studio._guest_of(begun, talk_send.owner);
  select x.* into t from studio.talks x
  where x.account_id = at.account and x.link_id is not distinct from at.link and (x.from_user = who or x.from_hash = talk_send.owner)
    and studio._goes_on(x, who, talk_send.owner, me)
  order by x.last_at desc, x.id limit 1
  for no key update;
  if t.id is not null then
    if exists (select 1 from studio._blocks(t, 'writer')) then
      raise exception 'They blocked this one themselves' using errcode = 'HZB05', detail = 'blocked';
    end if;
    if t.turn <> 'writer' then
      if studio._said_already(t, 'writer', talk_send.says) then
        return jsonb_build_object('talk', studio._talk_view(t, 'writer'));
      end if;
      raise exception 'It is the other one''s turn' using errcode = 'HZB05', detail = 'turn';
    end if;
    begin
      update studio.talks x
      set to_name = talk_send.to_name,
          -- How they can be reached is something they say too: it isn't heard from somebody who is blocked.
          reach = case when exists (select 1 from studio._blocks(t, 'owner')) then x.reach else coalesce(talk_send.reach, x.reach) end
      where x.id = t.id
      returning x.* into t;
    exception when check_violation or not_null_violation then
      raise exception 'A name and a way to be reached are short' using errcode = 'invalid_parameter_value';
    end;
    t := studio._note(t, 'writer', talk_send.says, talk_send.about);
    return jsonb_build_object('talk', studio._talk_view(t, 'writer'));
  end if;

  if exists (select 1 from studio._blocks(begun, 'writer')) then
    raise exception 'They blocked this one themselves' using errcode = 'HZB05', detail = 'blocked';
  end if;
  select count(*) filter (where x.opened_at > t0 - interval '1 hour'), count(*) into this_hour, this_day
  from studio.talks x
  where (x.from_user = who or x.from_hash = talk_send.owner) and not x.met and x.last_at > t0 - interval '1 day' and x.opened_at > t0 - interval '1 day';
  if this_hour >= cfg.talks_new_per_hour or this_day >= cfg.talks_new_per_day then
    raise exception 'So many new people at once' using errcode = 'HZB02', detail = 'talks_new';
  end if;
  if me is null then
    perform studio._hold_guests(at.account);
    if (select count(*) from studio.talks x
        where x.account_id = at.account and x.link_id is not distinct from at.link and x.from_account is null and not x.met
          and x.last_at > t0 - interval '1 hour' and x.opened_at > t0 - interval '1 hour')
       >= cfg.talks_to_one_per_hour then
      raise exception 'This page has as many new messages as it may' using errcode = 'HZB02', detail = 'talks_to_one';
    end if;
  end if;
  begin
    insert into studio.talks (account_id, link_id, from_user, from_hash, from_account, guest, name, reach, to_name)
    values (begun.account_id, begun.link_id, begun.from_user, begun.from_hash, begun.from_account, begun.guest,
            coalesce((select f.name from studio._face(me) f), talk_send.name), talk_send.reach, talk_send.to_name)
    returning * into t;
  exception when check_violation or not_null_violation then
    raise exception 'Somebody who writes has a name' using errcode = 'invalid_parameter_value', detail = 'name';
  end;
  t := studio._note(t, 'writer', talk_send.says, talk_send.about);
  return jsonb_build_object('talk', studio._talk_view(t, 'writer'));
end;
$$;
comment on function studio.talk_send(bytea, text, text, text, text, text, text) is
  'Writes to whoever has the page at a username or behind a private link''s code, as a signed-in person or a browser: {talk}, as the writer reads it. The same message sent again a moment later is one. '
  'Refused: the other one hasn''t answered HZB05 turn, they blocked them HZB05 blocked, too many new people HZB02 talks_new, too many for this page HZB02 talks_to_one, no such page P0002 page, no name 22023 name, their own page 22023 own, 22023, 42501.';

-- Everybody who wrote to an account this person runs, everybody they (or this browser) wrote to, and who they met. A meeting they
-- were offered back is here only while the other one shows it; without a page of their own there is nothing to decide, only to take off.
create function studio.talk_pile(owner bytea, before timestamptz default null)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  who uuid := studio._who();
  me uuid := studio._me(who);
  runs uuid[] := array(select m.account_id from identity.account_members m where m.user_id = who and m.role in ('owner', 'admin'));
  held uuid[];
  talks jsonb;
  older timestamptz;
begin
  -- Every talk with somebody they block, looked up once from their blocks.
  held := array(
    select (x.t).id from studio.blocks b cross join lateral studio._stands_in(b) x
    where (b.by_user = who or b.by_hash = talk_pile.owner or b.by_account = any (runs)) and not studio._runs(b.of_account, b.by_user)
      -- What they wrote to a page they run now, they read as that page.
      and (x.side = 'owner' or not (x.t).account_id = any (runs)));
  -- The newest first, from each of the three ways a talk can be somebody's. While nobody is blocked, the last message is the last one heard.
  with ours as (
    select l.t, 'owner' as side from unnest(runs) r (id) cross join lateral (
      select t from studio.talks t
      where t.account_id = r.id and t.last_n > t.owner_from and (talk_pile.before is null or t.last_at < talk_pile.before)
        and t.id <> all (held)
      order by t.last_at desc limit 100) l
    union all
    select l.t, 'writer' from (
      select t from studio.talks t
      where t.from_user = who and not t.account_id = any (runs) and (t.from_account is null or t.from_account = any (runs))
        and t.last_n > t.writer_from and (talk_pile.before is null or t.last_at < talk_pile.before)
        and t.id <> all (held)
      order by t.last_at desc limit 100) l
    union all
    select l.t, 'writer' from (
      select t from studio.talks t
      where t.from_hash = talk_pile.owner and not t.account_id = any (runs)
        and t.last_n > t.writer_from and (talk_pile.before is null or t.last_at < talk_pile.before)
        and t.id <> all (held)
      order by t.last_at desc limit 100) l
  ), open as (
    select o.t, o.side, true as part, false as blocked, (o.t).last_at as at from ours o order by (o.t).last_at desc, (o.t).id limit 100
  ), blocked as (
    -- Whom they block stays in sight, thrown away or written to for a business they left, so that it can be taken back.
    -- Nobody who is blocked comes into sight by beginning something new.
    select t, s.side, s.side = 'owner' or t.from_account is null or t.from_account = any (runs) as part, true as blocked,
           studio._last_heard(t, s.side) as at
    from studio.talks t cross join lateral (select case when t.account_id = any (runs) then 'owner' else 'writer' end as side) s
    where talk_pile.before is null and t.id = any (held) and (s.side = 'writer' or t.owner_blocked is distinct from 0)
    order by at desc limit 500
  )
  select jsonb_agg(studio._talk_view(x.t, x.side) || case when x.part then '{}'::jsonb else '{"notes": [], "fresh": false}'::jsonb end
                   order by x.at desc, (x.t).id),
         case when count(*) filter (where not x.blocked) = 100 then min(x.at) filter (where not x.blocked) end
  into talks, older
  from (select * from open union all select * from blocked) x;
  return jsonb_build_object(
    'talks', coalesce(talks, '[]'::jsonb),
    'older', private.utc(older),
    'meetings', coalesce((
      select jsonb_agg(x.one order by x.day desc, x.made_at desc, x.id)
      from (
        select y.* from (
          select m.id, m.day, m.made_at, jsonb_build_object(
                   'id', m.id, 'name', coalesce(f.name, m.name), 'username', f.username, 'reach', m.reach, 'line', m.line, 'day', m.day,
                   'place', m.place, 'state', m.state, 'both', f.username is not null, 'back', false) as one
          from studio.meetings m left join lateral studio._face(m.by_account) f on true
          where m.account_id = any (runs) and m.state <> 'away'
          union all
          select m.id, m.day, m.made_at, jsonb_build_object(
                   'id', m.id, 'name', f.name, 'username', f.username, 'reach', null, 'line', m.line, 'day', m.day,
                   'place', m.place, 'state', case when me is null and m.back = 'waits' then 'kept' else m.back end, 'both', true, 'back', true)
          from studio.meetings m cross join lateral studio._face(m.account_id) f
          where (m.by_user = who or m.by_hash = talk_pile.owner or m.by_account = any (runs)) and not m.account_id = any (runs)
            and m.state = 'shown') y
        order by y.day desc, y.made_at desc
        limit 200) x), '[]'::jsonb));
end;
$$;
comment on function studio.talk_pile(bytea, timestamptz) is
  'Everything between this person (or browser) and others, newest first: {talks: up to 100, each as talk_mine''s, and besides whom they blocked (up to 500); older: what to ask with as `before` for the next hundred, null when there are none; meetings: up to 200 of [{id, name, username, reach, line, day, place, state: waits | shown | kept, both: the other one has a page, back: it is the line they left themselves, offered for their own page}]}.';

create function studio.talk_new(owner bytea)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  who uuid := studio._who();
  runs uuid[] := array(select m.account_id from identity.account_members m where m.user_id = who and m.role in ('owner', 'admin'));
begin
  return jsonb_build_object('fresh',
    exists (select 1 from studio.meetings m where m.account_id = any (runs) and m.state = 'waits')
    or exists (select 1 from studio.talks t where t.account_id = any (runs) and t.turn = 'owner' and t.last_n > t.owner_seen and studio._is_fresh(t, 'owner'))
    or exists (select 1 from studio.talks t where (t.from_user = who or t.from_hash = talk_new.owner) and not t.account_id = any (runs)
                 and (t.from_account is null or t.from_account = any (runs)) and t.turn = 'writer' and t.last_n > t.writer_seen and studio._is_fresh(t, 'writer')));
end;
$$;
comment on function studio.talk_new(bytea) is 'Whether somebody wrote or left a line that hasn''t been looked at: {fresh}.';

create function studio.talk_answer(owner bytea, talk uuid, says text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  one record;
  t studio.talks;
begin
  select x.t, x.side into one from studio._talk(talk_answer.talk, talk_answer.owner) x;
  t := one.t;
  if exists (select 1 from studio._blocks(t, one.side)) then
    raise exception 'They blocked this one themselves' using errcode = 'HZB05', detail = 'blocked';
  end if;
  if t.turn <> one.side then
    if studio._said_already(t, one.side, talk_answer.says) then
      return jsonb_build_object('talk', studio._talk_view(t, one.side));
    end if;
    raise exception 'It is the other one''s turn' using errcode = 'HZB05', detail = 'turn';
  end if;
  t := studio._note(t, one.side, talk_answer.says, null);
  return jsonb_build_object('talk', studio._talk_view(t, one.side));
end;
$$;
comment on function studio.talk_answer(bytea, uuid, text) is
  'Answers in a talk, from either side: {talk}. The same answer sent again a moment later is one. Refused: not their turn HZB05 turn, they blocked the other one HZB05 blocked, P0002 talk, 22023.';

create function studio.talk_seen(owner bytea, talk uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  one record;
  newest integer;
begin
  select x.t, x.side into one from studio._talk(talk_seen.talk, talk_seen.owner) x;
  select max(m.n) into newest from studio._heard(one.t, one.side) m;
  if one.side = 'owner' then
    update studio.talks t set owner_seen = greatest(t.owner_seen, newest) where t.id = talk_seen.talk;
  else
    update studio.talks t set writer_seen = greatest(t.writer_seen, newest) where t.id = talk_seen.talk;
  end if;
  return '{}'::jsonb;
end;
$$;
comment on function studio.talk_seen(bytea, uuid) is 'This side has looked at a talk. The other one isn''t told. Refused: P0002 talk.';

create function studio.talk_block(owner bytea, talk uuid, blocked boolean)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  who uuid := studio._who();
  t studio.talks;
  mine text;
begin
  if talk_block.blocked is null then
    raise exception 'Say whether they are blocked' using errcode = 'invalid_parameter_value';
  end if;
  select x.* into t from studio.talks x where x.id = talk_block.talk;
  -- Whoever wrote for a business they left has no part in it any more, but may take back whom they blocked there.
  mine := coalesce(studio._side(t, who, talk_block.owner), case when not talk_block.blocked and t.from_user = who then 'writer' end);
  if mine is null then
    raise exception 'No such talk' using errcode = 'P0002', detail = 'talk';
  end if;
  -- Whoever has a part in it, then the pages: a sign-in that is deleted takes its talks along before its page.
  perform studio._hold_people(y.u) from (select t.from_user as u union select w.my_user from studio._known(t, mine) w) y;
  perform studio._hold_people(null, array[t.account_id, t.from_account]);
  perform studio._hold_blocks(t, mine, true);
  select x.* into t from studio.talks x where x.id = talk_block.talk for key share;
  if t.id is null or coalesce(studio._side(t, who, talk_block.owner), case when not talk_block.blocked and t.from_user = who then 'writer' end) is distinct from mine then
    raise exception 'No such talk' using errcode = 'P0002', detail = 'talk';
  end if;
  if talk_block.blocked then
    insert into studio.blocks (by_user, by_hash, by_account, of_guest, of_account, of_link)
    select w.my_user, w.my_hash, w.my_business, w.guest, w.page, w.link from studio._known(t, mine) w
    on conflict on constraint blocks_once do nothing;
  else
    delete from studio.blocks b where b.id in (select x.id from studio._blocks(t, mine) x);
  end if;
  return '{}'::jsonb;
end;
$$;
comment on function studio.talk_block(bytea, uuid, boolean) is
  'From now on nothing the other one writes reaches this side, in this talk or any other between the two that this side knows of, and nothing tells them; taken back, what they wrote meanwhile arrives. Refused: P0002 talk, 22023.';

create function studio.talk_throw(owner bytea, talk uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  one record;
  t studio.talks;
  heard integer;
begin
  select x.t, x.side into one from studio._talk(talk_throw.talk, talk_throw.owner) x;
  t := one.t;
  heard := coalesce(case when exists (select 1 from studio._blocks(t, one.side)) then case one.side when 'owner' then t.owner_blocked else t.writer_blocked end end, t.last_n);
  if one.side = 'owner' then
    update studio.talks x set owner_from = heard, owner_seen = heard where x.id = talk_throw.talk returning x.* into t;
  else
    update studio.talks x set writer_from = heard, writer_seen = heard where x.id = talk_throw.talk returning x.* into t;
  end if;
  -- What was written while the other one was blocked was never read, so it isn't thrown away either. What both have thrown away is gone. The talk itself stays, so it is still the same one's turn and still the same one is blocked.
  delete from studio.messages m where m.talk_id = t.id and m.n <= least(t.owner_from, t.writer_from);
  return '{}'::jsonb;
end;
$$;
comment on function studio.talk_throw(bytea, uuid) is 'Everything written so far is gone for this side, and for good once the other side does the same. Refused: P0002 talk.';


-- 5. People who met ------------------------------------------------------------------------------------------------

-- The code of the page somebody goes by, or of one page they made (a shop''s counter shows the shop''s). `code` is a new one the server
-- made: it is taken the first time, and with `renew`.
create function studio.meet_code(page text, code text, renew boolean)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  who uuid := identity._session_user();
  acct uuid;
  held text;
begin
  if meet_code.page is null then
    acct := studio._me(who);
  else
    select l.account_id into acct from studio.live l where l.page_id = (studio._page(meet_code.page, null, false)).id;
    if acct is not null and not studio._runs(acct, who) then
      raise exception 'Only this account''s owners and admins may do this' using errcode = 'insufficient_privilege';
    end if;
    if (select f.username from studio._face(acct) f) is null then
      acct := null;
    end if;
  end if;
  if acct is null then
    return jsonb_build_object('code', null);
  end if;
  begin
    insert into studio.meets as m (account_id, code) values (acct, meet_code.code)
    on conflict (account_id) do update set code = excluded.code, made_at = pg_catalog.clock_timestamp() where meet_code.renew;
  exception when check_violation or not_null_violation or unique_violation then
    raise exception 'A code has twelve letters and numbers, and is new' using errcode = 'invalid_parameter_value';
  end;
  select m.code into held from studio.meets m where m.account_id = acct;
  return (select jsonb_build_object('code', held, 'name', f.name, 'username', f.username, 'kind', a.kind)
          from identity.accounts a cross join lateral studio._face(a.id) f where a.id = acct);
end;
$$;
comment on function studio.meet_code(text, text, boolean) is
  'The code somebody holds up when they meet people: {code, name, username, kind}, or {code: null} while their page (or this page of theirs) can''t be opened. Renewed, the old one is nobody''s. Refused: nobody signed in or a page they don''t run 42501, P0002, 22023.';

-- What opens behind a code: whose it is, as everybody sees them. For the site's server only, like public_page.
create function studio.meet_page(code text)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((
    select studio.public_page(f.username, null)
    from studio.meets m cross join lateral studio._face(m.account_id) f
    where m.code = meet_page.code and f.username is not null), jsonb_build_object('found', false))
$$;
comment on function studio.meet_page(text) is 'For the site''s server only: public_page''s answer for whoever''s code this is, or {found: false}, whatever the reason.';

create function studio.meet_leave(owner bytea, code text, line text, day date, place text, name text, reach text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  who uuid := studio._who();
  acct uuid;
  me uuid := studio._me(who);
  cfg studio.settings := studio._settings();
  t0 timestamptz := pg_catalog.clock_timestamp();
  before studio.meetings;
  left_by studio.talks;
  digest bytea := pg_catalog.sha256(convert_to(concat_ws(E'\n', meet_leave.day::text, meet_leave.line), 'UTF8'));
  this_hour integer;
  this_day integer;
begin
  if who is null and meet_leave.owner is null then
    raise exception 'Somebody has to leave it' using errcode = 'insufficient_privilege';
  end if;
  select m.account_id into acct from studio.meets m cross join lateral studio._face(m.account_id) f
  where m.code = meet_leave.code and f.username is not null;
  if acct is null then
    raise exception 'No such code' using errcode = 'P0002', detail = 'code';
  end if;
  if studio._runs(acct, who) then
    raise exception 'This code is your own' using errcode = 'invalid_parameter_value', detail = 'own';
  end if;
  if meet_leave.day is null or meet_leave.day not between date '1900-01-01' and (t0 at time zone 'UTC')::date + 1 then
    raise exception 'People met on a day that has been' using errcode = 'invalid_parameter_value', detail = 'day';
  end if;
  perform studio._hold_writer(who, meet_leave.owner);
  perform studio._hold_people(who, array[acct, me]);
  left_by.account_id := acct;
  left_by.from_user := who;
  left_by.from_hash := case when who is null then meet_leave.owner end;
  left_by.from_account := me;
  perform studio._hold_blocks(left_by, 'owner', false);
  left_by.guest := studio._guest_of(left_by, meet_leave.owner);
  select m.* into before from studio.meetings m
  where m.account_id = acct and (m.by_user = who or m.by_hash = meet_leave.owner) and m.made_at > t0 - interval '20 hours'
  order by m.made_at desc limit 1;
  if before.id is not null then
    if before.said = digest and before.made_at > t0 - interval '10 minutes' then
      return jsonb_build_object('left', true);
    end if;
    raise exception 'One line a day' using errcode = 'HZB02', detail = 'meet_once';
  end if;
  select count(*) filter (where m.made_at > t0 - interval '1 hour'), count(*) into this_hour, this_day
  from studio.meetings m where (m.by_user = who or m.by_hash = meet_leave.owner) and m.made_at > t0 - interval '1 day';
  if this_hour >= cfg.meets_new_per_hour or this_day >= cfg.meets_new_per_day then
    raise exception 'So many people at once' using errcode = 'HZB02', detail = 'meets_new';
  end if;
  if me is null then
    perform studio._hold_guests(acct);
    if (select count(*) from studio.meetings m where m.account_id = acct and m.by_account is null and m.made_at > t0 - interval '1 hour')
       >= cfg.meets_to_one_per_hour then
      raise exception 'This code has as many new lines as it may' using errcode = 'HZB02', detail = 'meets_to_one';
    end if;
  end if;
  begin
    insert into studio.meetings (account_id, by_user, by_hash, by_account, guest, said, name, reach, line, day, place)
    values (acct, who, left_by.from_hash, me, left_by.guest, digest,
            coalesce((select f.name from studio._face(me) f), meet_leave.name), meet_leave.reach, meet_leave.line, meet_leave.day, meet_leave.place)
    returning * into before;
  exception when check_violation or not_null_violation then
    raise exception 'A name, a line of at most 280 letters, and a short place' using errcode = 'invalid_parameter_value', detail = 'name';
  end;
  -- Whoever is blocked isn't told: it goes nowhere.
  if exists (select 1 from studio._blocks(left_by, 'owner')) then
    update studio.meetings m set state = 'away', name = null, reach = null, line = null, place = null where m.id = before.id;
  end if;
  return jsonb_build_object('left', true);
end;
$$;
comment on function studio.meet_leave(bytea, text, text, date, text, text, text) is
  'Leaves a line with somebody one met, by their code: {left: true}. It waits for their yes. Refused: P0002 code, one was left today HZB02 meet_once, too many HZB02 meets_new | meets_to_one, their own code 22023 own, a day to come 22023 day, no name 22023 name, 42501.';

-- What somebody does with a meeting. The one whose code it was: on the page, kept for themselves, or thrown away. Whoever left the
-- line, signed in or by the browser they left it from, once it is shown: the same for their own page if they have one, and thrown away
-- takes it off both; a no to the first offer only keeps it off their own.
create function studio.meet_set(owner bytea, meeting uuid, what text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  who uuid := studio._who();
  m studio.meetings;
  is_owner boolean;
  t studio.talks;
  purges jsonb := '[]'::jsonb;
begin
  if meet_set.what is null or meet_set.what not in ('shown', 'kept', 'away') then
    raise exception 'It is shown, kept or thrown away' using errcode = 'invalid_parameter_value';
  end if;
  -- Everything that is done with a line waits here for its turn, and so does whatever its writer sends this page at this moment, so
  -- that it is one talk. The row itself comes last, after the two people.
  perform studio._hold_writer(x.by_user, x.by_hash) from studio.meetings x where x.id = meet_set.meeting;
  perform studio._hold_people(x.by_user, array[x.account_id, x.by_account]) from studio.meetings x where x.id = meet_set.meeting;
  select x.* into m from studio.meetings x where x.id = meet_set.meeting;
  is_owner := studio._runs(m.account_id, who);
  if m.id is null or m.state = 'away' or not (is_owner or (m.state = 'shown' and coalesce(
       m.by_user = who or m.by_hash = meet_set.owner or studio._runs(m.by_account, who), false))) then
    raise exception 'No such meeting' using errcode = 'P0002', detail = 'meeting';
  end if;
  if m.state = 'shown' then
    purges := purges || identity._purge_account(m.account_id);
    if m.back = 'shown' and m.by_account is not null then
      purges := purges || identity._purge_account(m.by_account);
    end if;
  end if;
  if not is_owner and meet_set.what = 'away' and m.back = 'waits' and studio._me(who) is not null then
    update studio.meetings x set back = 'kept' where x.id = m.id;
    return jsonb_build_object('purges', '[]'::jsonb);
  end if;
  if meet_set.what = 'away' then
    update studio.meetings x set state = 'away', name = null, reach = null, line = null, place = null where x.id = m.id;
  elsif is_owner then
    -- With the first yes their line is a first message, so that it can be answered, unless the two write to each other already, as who
    -- they are here. A yes that is changed later begins nothing.
    if m.state = 'waits' and not exists (select 1 from studio.talks x where x.account_id = m.account_id and x.link_id is null
                     and (x.from_user = m.by_user or x.from_hash = m.by_hash) and (x.from_account = m.by_account or (m.by_account is null and x.guest = m.guest))) then
      t.account_id := m.account_id;
      t.from_user := m.by_user;
      t.from_hash := m.by_hash;
      t.from_account := m.by_account;
      -- A page that left it as a guest is only that page now.
      t.guest := case when m.by_account is null then m.guest end;
      perform studio._hold_blocks(t, 'owner', false);
      insert into studio.talks (account_id, from_user, from_hash, from_account, guest, name, reach, to_name, met)
      select m.account_id, m.by_user, m.by_hash, m.by_account, t.guest, m.name, m.reach, f.name, true
      from studio._face(m.account_id) f
      returning * into t;
      t := studio._note(t, 'writer', m.line, null);
      update studio.talks x set owner_seen = 1 where x.id = t.id;
    end if;
    update studio.meetings x set state = meet_set.what where x.id = m.id returning x.* into m;
    if m.state = 'shown' and jsonb_array_length(purges) = 0 then
      purges := purges || identity._purge_account(m.account_id);
      if m.back = 'shown' and m.by_account is not null then
        purges := purges || identity._purge_account(m.by_account);
      end if;
    end if;
  elsif m.by_account is null then
    raise exception 'They have no page it could stand on' using errcode = 'invalid_parameter_value', detail = 'page';
  else
    update studio.meetings x set back = meet_set.what where x.id = m.id returning x.* into m;
    purges := '[]'::jsonb || identity._purge_account(m.by_account);
  end if;
  return jsonb_build_object('purges', purges);
end;
$$;
comment on function studio.meet_set(bytea, uuid, text) is
  'Shows a meeting on one''s page, keeps it for oneself or throws it away, by either of the two: {purges: whose pages'' copies to clear}. It is a talk the two can go on with once the first one said yes or kept it. Refused: P0002 meeting, shown by somebody without a page 22023 page, 22023.';


-- 6. A page for somebody else -------------------------------------------------------------------------------------

-- Gives a page away: whoever has the code opens it and may keep it. Wrapped, it has a name on it (`gift` in its document) and stands
-- at no address until it is kept, so nobody sits on somebody's name. Asked again, the code stays the same.
create function studio.gift_make(page text, owner bytea, code text, plain boolean, ends_at timestamptz)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  p studio.pages;
  g studio.gifts;
  stands text;
begin
  perform studio._hold_people(studio._who());
  p := studio._page(gift_make.page, gift_make.owner, true);
  if gift_make.plain is null or (not gift_make.plain and coalesce(p.doc #>> '{gift,to}', '') = '') then
    raise exception 'A gift is for somebody' using errcode = 'invalid_parameter_value', detail = 'gift';
  end if;
  if not gift_make.plain then
    select identity._current_name(l.account_id) into stands from studio.live l where l.page_id = p.id and not l.off;
    if stands is not null then
      raise exception 'This page stands at an address' using errcode = 'HZB04', detail = stands;
    end if;
    -- Taken off, it lets go of the address: it can't come back there while it waits to be kept.
    delete from studio.live l where l.page_id = p.id and l.off;
  end if;
  begin
    insert into studio.gifts as x (page_id, code, plain, by_user, by_hash, ends_at)
    values (p.id, gift_make.code, gift_make.plain, p.user_id, p.owner_hash, gift_make.ends_at)
    on conflict (page_id) do update
      set plain = excluded.plain, by_user = excluded.by_user, by_hash = excluded.by_hash, ends_at = excluded.ends_at,
          -- Kept once and given on: it is a gift of its own, and the first giver's code stays dead.
          code = case when x.kept_at is null then x.code else excluded.code end,
          made_at = case when x.kept_at is null then x.made_at else pg_catalog.clock_timestamp() end,
          opened_at = case when x.kept_at is null then x.opened_at end,
          giver_yes = x.kept_at is null and x.giver_yes, keeper_yes = false,
          kept_at = null, to_name = ''
    returning * into g;
  exception when check_violation or not_null_violation or unique_violation then
    raise exception 'A gift has a new code of 22 letters and numbers' using errcode = 'invalid_parameter_value';
  end;
  if not gift_make.plain and p.sort <> 'gift' then
    update studio.pages x set sort = 'gift' where x.id = p.id;
  end if;
  return jsonb_build_object('gift', studio._gift_view(g, p.doc #>> '{gift,to}'));
end;
$$;
comment on function studio.gift_make(text, bytea, text, boolean, timestamptz) is
  'A code that gives this page away, wrapped or (`plain`) just handed over, until `ends_at` if there is one: {gift: {code, to, plain, ends_at, state}}. Asked again, it is the same code. Refused: nobody it is for 22023 gift, it stands at an address HZB04 (its name), P0002, 42501, 22023.';

create function studio.gift_back(page text, owner bytea)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  p studio.pages := studio._page(gift_back.page, gift_back.owner, true);
begin
  delete from studio.gifts g where g.page_id = p.id and g.kept_at is null;
  if not found then
    raise exception 'It isn''t given' using errcode = 'P0002', detail = 'gift';
  end if;
  return '{}'::jsonb;
end;
$$;
comment on function studio.gift_back(text, bytea) is 'Takes a gift back: its code opens nothing any more, the page stays the giver''s. Refused: it isn''t given, or was kept, P0002 gift; P0002, 42501.';

-- What opens behind a gift's code: the draft as it is at this moment. The site's server takes out what its main link hides, before
-- anybody sees it and before it is kept. Reading it isn't opening it.
create function studio.gift_page(code text, hold boolean default false)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  who uuid := studio._who();
  g studio.gifts;
  p studio.pages;
begin
  select x.* into g from studio.gifts x where x.code = gift_page.code;
  if g.page_id is not null then
    if coalesce(gift_page.hold, false) then
      select x.* into p from studio.pages x where x.id = g.page_id for no key update;
      -- It may have been kept or taken back while we waited for the page.
      select x.* into g from studio.gifts x where x.code = gift_page.code;
    else
      select x.* into p from studio.pages x where x.id = g.page_id;
    end if;
  end if;
  if g.page_id is null or p.id is null or (g.kept_at is null and g.ends_at <= pg_catalog.clock_timestamp()) then
    return jsonb_build_object('found', false);
  end if;
  if g.kept_at is not null then
    -- Whoever kept it and comes back by the same link is told where it is. Nobody else is.
    return jsonb_build_object('found', false) || case when p.user_id = who then jsonb_build_object('kept', p.id) else '{}'::jsonb end;
  end if;
  return jsonb_build_object(
    'found', true, 'page', p.id, 'rev', p.rev, 'doc', p.doc,
    'files', studio._files_of(p.id, studio._file_ids(p.doc::text)), 'stills', studio._stills_of(p.id),
    'link', (select jsonb_build_object('show', to_jsonb(k.show), 'hide', to_jsonb(k.hide), 'new_things', k.new_things)
             from studio.links k where k.page_id = p.id and k.sort = 'main'),
    'plain', g.plain, 'opened', g.opened_at is not null);
end;
$$;
comment on function studio.gift_page(text, boolean) is
  'For the site''s server only: what a gift''s code opens, held until the end of the transaction if asked: {found: true, page, rev, doc, files, stills, link: {show, hide, new_things}, plain, opened}; {found: false, kept: its page} for whoever kept it; {found: false} for a code nobody has, one taken back or ended, and anybody else once it is kept.';

create function studio.gift_open(owner bytea, code text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  who uuid := studio._who();
  g studio.gifts;
begin
  select x.* into g from studio.gifts x
  where x.code = gift_open.code and x.kept_at is null and (x.ends_at is null or x.ends_at > pg_catalog.clock_timestamp())
  for no key update;
  if g.page_id is null then
    raise exception 'No such gift' using errcode = 'P0002', detail = 'gift';
  end if;
  -- The giver tries the link out: that is no surprise yet.
  if g.opened_at is null and not coalesce(g.by_user = who or g.by_hash = gift_open.owner, false) then
    update studio.gifts x set opened_at = pg_catalog.clock_timestamp() where x.page_id = g.page_id;
  end if;
  return '{}'::jsonb;
end;
$$;
comment on function studio.gift_open(bytea, text) is 'Somebody pressed Open: the giver sees that it was opened, unless it was the giver. Refused: P0002 gift.';

-- The signed-in person keeps a gift. All of it or nothing: the page is theirs, and it is published at their name if they say one.
-- `doc` is what they saw: the page at `rev` without what its giver had switched off, as the site's server made it. What stays behind:
-- that, every private link (the giver knows the codes), the whole history with what was taken out of the page, the answers and notes
-- beside it, the page it was made from, and any version or address it had.
create function studio.gift_keep(request_id uuid, code text, rev bigint, doc jsonb, username text, replace boolean)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  who uuid;
  params jsonb;
  stored jsonb;
  the_page text;
  g studio.gifts;
  p studio.pages;
  named text[];
  held text[];
  pictures text[];
  published jsonb;
  purges jsonb := '[]'::jsonb;
  stood uuid;
  answer jsonb;
begin
  if not studio._doc_ok(gift_keep.doc, (studio._settings()).page_bytes_max) then
    raise exception 'What is kept is a page' using errcode = 'invalid_parameter_value';
  end if;
  if gift_keep.request_id is null then
    raise exception 'A request ID is required' using errcode = 'invalid_parameter_value';
  end if;
  who := identity._session_user();
  params := jsonb_build_object('code', gift_keep.code, 'rev', gift_keep.rev, 'username', gift_keep.username, 'replace', gift_keep.replace);
  stored := common._replay(who, gift_keep.request_id, 'studio.gift_keep', params);
  if stored is not null then
    return stored;
  end if;
  perform studio._hold_people(who);
  select x.page_id into the_page from studio.gifts x where x.code = gift_keep.code;
  -- Its giver too: were their sign-in deleted at this moment, it would want the page after the address, and we the other way round.
  perform studio._hold_people(x.user_id) from studio.pages x where x.id = the_page;
  select x.* into p from studio.pages x where x.id = the_page for no key update;
  stored := common._replay(who, gift_keep.request_id, 'studio.gift_keep', params);
  if stored is not null then
    return stored;
  end if;
  select x.* into g from studio.gifts x
  where x.page_id = p.id and x.code = gift_keep.code and x.kept_at is null and (x.ends_at is null or x.ends_at > pg_catalog.clock_timestamp())
  for no key update;
  if g.page_id is null then
    raise exception 'No such gift' using errcode = 'P0002', detail = 'gift';
  end if;
  if p.user_id = who then
    raise exception 'They gave this one themselves' using errcode = 'invalid_parameter_value', detail = 'own';
  end if;
  if gift_keep.rev is distinct from p.rev then
    return jsonb_build_object('ok', false, 'rev', p.rev);
  end if;
  named := studio._file_ids(gift_keep.doc::text);
  if not named <@ studio._file_ids(p.doc::text) then
    raise exception 'Nothing is added to a page by keeping it' using errcode = 'invalid_parameter_value';
  end if;

  perform studio._hold_addresses(p.id, gift_keep.username);
  update studio.gifts x
  set kept_at = pg_catalog.clock_timestamp(), opened_at = coalesce(x.opened_at, pg_catalog.clock_timestamp()),
      to_name = left(coalesce(p.doc #>> '{gift,to}', p.doc ->> 'name', ''), 200)
  where x.page_id = p.id;
  delete from studio.live l where l.page_id = p.id returning l.account_id into stood;
  if stood is not null then
    purges := purges || identity._purge_account(stood);
  end if;
  delete from studio.versions v where v.page_id = p.id;
  delete from studio.links k where k.page_id = p.id and k.sort = 'private';
  update studio.links k set name = 'Everybody', show = '{}', hide = '{}', new_things = 'show', off = false where k.page_id = p.id;
  delete from studio.steps s where s.page_id = p.id;
  update studio.pages x
  set user_id = who, owner_hash = null, sort = 'mine', doc = gift_keep.doc, started = null, made_from = null, beside = '{}', steps_bytes = 0,
      touched_at = pg_catalog.clock_timestamp()
  where x.id = p.id;
  with x as (delete from studio.page_files pf where pf.page_id = p.id and pf.file_id <> all (named) returning pf.file_id)
  select array_agg(x.file_id) into held from x;
  -- A still shows a thing as its giver had it, hidden ones too. Whoever keeps the page has new ones made.
  with x as (delete from studio.stills y where y.page_id = p.id returning y.name)
  select array_agg(x.name) into pictures from x;

  if gift_keep.username is not null then
    published := studio.page_publish(gen_random_uuid(), p.id, null, p.rev, gift_keep.username, gift_keep.replace, null);
    purges := purges || (published -> 'purge');
  end if;
  answer := jsonb_build_object('ok', true, 'page', p.id, 'live', published -> 'live', 'made_account', coalesce(published -> 'made_account', 'false'::jsonb),
                               'files', to_jsonb(array(select i from unnest(held) i where not exists (select 1 from studio.files f where f.id = i))),
                               'stills', to_jsonb(coalesce(pictures, '{}')), 'purges', purges);
  perform common._remember(who, gift_keep.request_id, 'studio.gift_keep', params, answer);
  return answer;
end;
$$;
comment on function studio.gift_keep(uuid, text, bigint, jsonb, text, boolean) is
  'The signed-in person keeps the page behind a gift''s code, as it is at `rev`, and publishes it at a username if one is said: {ok: true, page, live | null, made_account, files, stills, purges}, the files and stills that went as page_delete names them, or {ok: false, rev} when it has just changed. '
  'The giver has no part in it from then on. Refused: P0002 gift, one they gave themselves 22023 own, a document that names files the page doesn''t 22023, and whatever publishing refuses (then nothing is kept): HZB03, HZI01, HZI03, HZI04, 42501.';


-- 7. The page's own calls, which now know of people ------------------------------------------------------------------

create or replace function studio._put_live(page text, v integer, account uuid, replace boolean)
returns jsonb
language plpgsql
set search_path = ''
as $$
declare
  here studio.live;
  elsewhere uuid;
  first_format uuid;
  new_rev bigint;
  new_name text;
begin
  if exists (select 1 from studio._open_gift(_put_live.page) g where not g.plain) then
    raise exception 'This page waits to be kept by whom it was made for' using errcode = 'HZB06';
  end if;
  -- A page its owner has taken off lets go of that address.
  delete from studio.live l where l.page_id = _put_live.page and l.account_id <> _put_live.account and l.off;
  select l.account_id into elsewhere from studio.live l where l.page_id = _put_live.page and l.account_id <> _put_live.account;
  if elsewhere is not null then
    raise exception 'This page stands at another address' using errcode = 'HZB04', detail = identity._current_name(elsewhere);
  end if;
  select l.* into here from studio.live l where l.account_id = _put_live.account for update;
  if here.page_id <> _put_live.page and not coalesce(_put_live.replace, false) then
    raise exception 'Another page stands at this address' using errcode = 'HZB03', detail = here.page_id;
  end if;
  select x.id into first_format from identity.pages x where x.account_id = _put_live.account and x.live_version_id is not null;
  if first_format is not null then
    if not coalesce(_put_live.replace, false) then
      raise exception 'Another page stands at this address' using errcode = 'HZB03', detail = 'format 1';
    end if;
    perform identity.unpublish(gen_random_uuid(), first_format);
  end if;
  select x.rev, coalesce(studio._account_name(x.doc ->> 'name', ''), '') into new_rev, new_name
  from studio.versions x where x.page_id = _put_live.page and x.v = _put_live.v;
  insert into studio.live as l (account_id, page_id, v, rev, name)
  values (_put_live.account, _put_live.page, _put_live.v, new_rev, new_name)
  on conflict on constraint live_pkey do update
    set page_id = excluded.page_id, v = excluded.v, rev = excluded.rev, name = excluded.name, off = false, at = pg_catalog.clock_timestamp();
  return case when here.page_id <> _put_live.page then jsonb_build_object('page', here.page_id, 'v', here.v) end;
end;
$$;
comment on function studio._put_live(text, integer, uuid, boolean) is
  'Puts a version of a page at an account''s address: {page, v} of the other page that stood there, or null. Refused: it stands at another address HZB04, another page is there (one of format 1 too) and replace isn''t said HZB03, it waits to be kept as a gift HZB06.';

create or replace function studio.page_publish(request_id uuid, page text, owner bytea, rev bigint, username text, replace boolean, says text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  who uuid;
  params jsonb;
  stored jsonb;
  p studio.pages;
  acct uuid;
  made boolean := false;
  here studio.live;
  same boolean := false;
  new_v integer;
  named text[];
  facts jsonb;
  gone jsonb;
  listed boolean;
  others text[];
  purge jsonb;
  answer jsonb;
begin
  if page_publish.request_id is null then
    raise exception 'A request ID is required' using errcode = 'invalid_parameter_value';
  end if;
  if char_length(page_publish.says) > 200 then
    raise exception 'What changed is said in 200 characters' using errcode = 'invalid_parameter_value';
  end if;
  who := identity._session_user();
  params := jsonb_build_object('page', page_publish.page, 'rev', page_publish.rev, 'username', page_publish.username,
                               'replace', page_publish.replace);
  stored := common._replay(who, page_publish.request_id, 'studio.page_publish', params);
  if stored is not null then
    return stored;
  end if;
  perform studio._hold_people(who);
  p := studio._page(page_publish.page, page_publish.owner, true);
  stored := common._replay(who, page_publish.request_id, 'studio.page_publish', params);
  if stored is not null then
    return stored;
  end if;
  if page_publish.rev is distinct from p.rev then
    return jsonb_build_object('ok', false, 'rev', p.rev);
  end if;
  if exists (select 1 from studio._open_gift(p.id) g where not g.plain) then
    raise exception 'This page waits to be kept by whom it was made for' using errcode = 'HZB06';
  end if;

  if p.user_id is null then
    update studio.pages x set user_id = who, owner_hash = null where x.id = p.id;
  end if;
  -- What this browser gave and wrote, before the addresses: somebody may be keeping it at this very one.
  perform studio._hold_along(page_publish.owner);
  perform studio._hold_addresses(p.id, page_publish.username);
  perform studio._take_along(who, page_publish.owner);
  acct := studio._account_at(page_publish.username, who);
  if acct is null then
    -- One at a time for one person, as identity makes accounts: another page of theirs may be taking the name at this moment.
    perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('identity:accounts:' || who::text, 0));
    acct := studio._account_at(page_publish.username, who);
  end if;
  if acct is null then
    -- Its own request ID: this call's is remembered under this call.
    acct := (identity.create_account(gen_random_uuid(), p.doc ->> 'kind', page_publish.username,
                                     studio._account_name(p.doc ->> 'name', page_publish.username)) #>> '{account,id}')::uuid;
    made := true;
  end if;

  -- Read before anything changes: a page of format 1 that is taken down leaves the public list.
  listed := identity._in_directory(acct);
  -- Each piece of the document is read once, into its own variable: inside the query it would be unpacked again for every file.
  named := studio._file_ids(p.doc::text);
  select coalesce(jsonb_object_agg(f.id, f.facts || jsonb_build_object('sort', f.sort, 'bytes', f.bytes)), '{}'::jsonb) into facts
  from studio.page_files pf join studio.files f on f.id = pf.file_id
  where pf.page_id = p.id and f.state = 'here' and f.id = any (named);
  select l.* into here from studio.live l where l.account_id = acct;
  if here.page_id = p.id then
    -- A file that has arrived since is something new to publish, though the document names it as before.
    select v.doc = p.doc and v.files = facts into same from studio.versions v where v.page_id = p.id and v.v = here.v;
  end if;
  if same then
    update studio.live l set off = false, rev = p.rev where l.account_id = acct and (l.off or l.rev <> p.rev);
  else
    select coalesce(max(v.v), 0) + 1 into new_v from studio.versions v where v.page_id = p.id;
    insert into studio.versions (page_id, v, rev, doc, files, says)
    values (p.id, new_v, p.rev, p.doc, facts, nullif(page_publish.says, ''));
    gone := studio._put_live(p.id, new_v, acct, page_publish.replace);
    delete from studio.versions v where v.page_id = p.id and v.v <= new_v - (studio._settings()).versions_kept;
  end if;

  -- They have a page now: whoever they met before finds them by it, on every page that shows it.
  others := studio._found_by(who);
  purge := studio._purge_page(p.id);
  purge := purge || jsonb_build_object('directory', listed, 'names', (purge -> 'names') || to_jsonb(others));
  answer := jsonb_build_object(
    'ok', true, 'live', studio._live_view(p.id), 'unchanged', same and not here.off,
    'made_account', made, 'replaced', gone, 'purge', purge);
  perform common._remember(who, page_publish.request_id, 'studio.page_publish', params, answer);
  return answer;
end;
$$;
comment on function studio.page_publish(uuid, text, bytea, bigint, text, boolean, text) is
  'Publishes a page at a username: a new version, live at once, with the account made in the same step when the name is free. '
  'Answers {ok: true, live: {username, account, v, rev, at, off}, unchanged, made_account, replaced: {page, v} | null, purge}, or {ok: false, rev} when the draft has moved on. '
  'Refused: another page stands there HZB03, it stands elsewhere HZB04, the name or the limits of an account HZI01 | HZI03 | HZI04, it waits to be kept as a gift HZB06, an editor or somebody else''s page 42501, P0002.';

-- Takes whatever stands at an address off it, for whoever runs the address: a page a former colleague published there stays theirs, but
-- doesn't stand in the shop's name any more.
create function studio.address_clear(username text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  acct uuid := studio._account_at(address_clear.username, identity._session_user());
  gone text;
begin
  delete from studio.live l where l.account_id = acct returning l.page_id into gone;
  if gone is null then
    raise exception 'No page stands there' using errcode = 'P0002', detail = 'live';
  end if;
  return jsonb_build_object('page', gone, 'purge', identity._purge_account(acct));
end;
$$;
comment on function studio.address_clear(text) is
  'Empties an address one runs, whoever''s page stands there: {page, purge}. Refused: nothing stands there P0002 live, somebody else''s address HZI01, an editor 42501.';

create or replace function studio.page_back(page text, owner bytea, v integer, username text, replace boolean)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  who uuid := identity._session_user();
  p studio.pages;
  acct uuid;
  gone jsonb;
  listed boolean;
begin
  perform studio._hold_people(who);
  p := studio._page(page_back.page, page_back.owner, true);
  if not exists (select 1 from studio.versions x where x.page_id = p.id and x.v = page_back.v) then
    raise exception 'No such version' using errcode = 'P0002', detail = 'version';
  end if;
  perform studio._hold_addresses(p.id, page_back.username);
  if page_back.username is null then
    perform studio._runs_address(p.id, who);
    select l.account_id into acct from studio.live l where l.page_id = p.id;
  else
    acct := studio._account_at(page_back.username, who);
  end if;
  if acct is null then
    raise exception 'Say at which of your addresses' using errcode = 'invalid_parameter_value';
  end if;
  listed := identity._in_directory(acct);
  gone := studio._put_live(p.id, page_back.v, acct, page_back.replace);
  return jsonb_build_object('live', studio._live_view(p.id), 'replaced', gone,
                            'purge', studio._purge_page(p.id) || jsonb_build_object('directory', listed));
end;
$$;

create function studio.versions_whole(page text, owner bytea)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  p studio.pages := studio._page(versions_whole.page, versions_whole.owner, false);
begin
  return jsonb_build_object('live', studio._live_view(p.id), 'versions', coalesce((
    select jsonb_agg(jsonb_build_object('v', v.v, 'rev', v.rev, 'says', v.says, 'at', private.utc(v.at), 'doc', v.doc, 'files', v.files) order by v.v desc)
    from studio.versions v where v.page_id = p.id), '[]'::jsonb));
end;
$$;
comment on function studio.versions_whole(text, bytea) is
  'Every published version that is kept, whole and in one trip, newest first: {live, versions: [{v, rev, says, at, doc, files}]}. Refused: P0002, 42501.';

create or replace function studio.page_get(page text, owner bytea, hold boolean default false)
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
    'ends_at', case when p.owner_hash is not null and not exists (select 1 from studio._open_gift(p.id))
                    then private.utc(p.touched_at + (studio._settings()).draft_days * interval '1 day') end,
    'live', studio._live_view(p.id),
    'gift', (select studio._gift_view(g, p.doc #>> '{gift,to}') from studio.gifts g where g.page_id = p.id and g.kept_at is null),
    'files', studio._files_of(p.id), 'stills', studio._stills_of(p.id));
end;
$$;
comment on function studio.page_get(text, bytea, boolean) is
  'The page as its owner works on it, held until the end of the transaction if asked: {id, sort, rev, doc, started, made_from, beside, kept, made_at, touched_at, ends_at, live, gift, files, stills}. Opening a draft counts as touching it, once a day. Refused: P0002, 42501.';

create or replace function studio.page_list(owner bytea)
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
             'ends_at', case when p.owner_hash is not null and not exists (select 1 from studio._open_gift(p.id)) then private.utc(p.touched_at + days * interval '1 day') end,
             'live', studio._live_view(p.id),
             'gift', case when g.page_id is not null then studio._gift_view(g, d.gift ->> 'to') end)
           order by p.touched_at desc, p.id)
    from studio.pages p
    cross join lateral (select r.kind, r.name, r.gift from jsonb_to_record(p.doc) as r(kind text, name text, gift jsonb)) d
    left join studio.gifts g on g.page_id = p.id and g.kept_at is null
    where p.user_id = who or p.owner_hash = page_list.owner), '[]'::jsonb),
    -- What was given and kept is somebody else's page: only that it was, and by whom it was meant to be.
    'given', coalesce((
    select jsonb_agg(jsonb_build_object('id', g.page_id, 'kept_at', private.utc(g.kept_at), 'gift', studio._gift_view(g, g.to_name))
                     order by g.kept_at desc, g.page_id)
    from studio.gifts g join studio.pages p on p.id = g.page_id
    where g.kept_at is not null and (g.by_user = who or g.by_hash = page_list.owner) and p.user_id is distinct from who), '[]'::jsonb));
end;
$$;
comment on function studio.page_list(bytea) is
  'The signed-in person''s pages and this browser''s unsigned drafts, last touched first, and what they gave away and was kept: '
  '{pages: [{id, sort, kind, name, rev, kept, touched_at, ends_at, live, gift}], given: [{id, kept_at, gift: {code, to, plain, ends_at, state}}]}.';

create or replace function studio.page_keep(owner bytea)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  who uuid := identity._session_user();
  kept text[];
begin
  perform studio._hold_people(who);
  perform 1 from studio.pages p where p.owner_hash = page_keep.owner order by p.id for no key update;
  with x as (
    update studio.pages p set user_id = who, owner_hash = null, touched_at = pg_catalog.clock_timestamp()
    where p.owner_hash = page_keep.owner
    returning p.id)
  select coalesce(array_agg(x.id order by x.id), '{}') into kept from x;
  perform studio._hold_along(page_keep.owner);
  perform studio._take_along(who, page_keep.owner);
  return jsonb_build_object('kept', to_jsonb(kept), 'purge', jsonb_build_object('account', null, 'names', to_jsonb(studio._found_by(who)), 'directory', false));
end;
$$;
comment on function studio.page_keep(bytea) is
  'The signed-in person takes every unsigned draft of this browser, and what it wrote to others, left with them and gave them; from then on the browser''s secret opens none of them, and none goes by itself: {kept: [ids], purge: the addresses where a line they left now leads to their page}. Nothing is refused for being too much: somebody who then holds more than their room can''t add until they hold less. Refused: nobody signed in 42501.';

create or replace function studio.public_page(username text, word text)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  n text := identity._normal_name(public_page.username);
  here studio.live;
  k studio.links;
  the_doc jsonb;
  the_files jsonb;
  published timestamptz;
begin
  select l.* into here
  from identity.usernames u join studio.live l on l.account_id = u.account_id
  where u.name = n and u.state = 'current';
  if here.account_id is null then
    return identity.public_page(public_page.username, public_page.word);
  end if;
  select x.* into k from studio.links x where x.page_id = here.page_id and x.sort = 'main';
  if here.off or k.off then
    return jsonb_build_object('found', false, 'reason', 'unpublished');
  end if;
  select v.doc, v.files, v.at into the_doc, the_files, published from studio.versions v where v.page_id = here.page_id and v.v = here.v;
  return jsonb_build_object(
    'found', true, 'format', 2, 'account', jsonb_build_object('id', here.account_id, 'username', n),
    'page', here.page_id, 'v', here.v, 'published_at', private.utc(published), 'doc', the_doc, 'files', the_files,
    'stills', studio._stills_of(here.page_id), 'met', studio._met(here.account_id),
    'link', jsonb_build_object('id', k.id, 'show', to_jsonb(k.show), 'hide', to_jsonb(k.hide), 'new_things', k.new_things));
end;
$$;
comment on function studio.public_page(text, text) is
  'For the site''s server only, which takes out what the link hides: {found: true, format: 2, account: {id, username}, page, v, published_at, doc, files, stills, met: [{id, name, username?, line, day, place?}], link: {id, show, hide, new_things}} for a page of the studio; '
  '{found: false, reason: unpublished} when it is taken off; and for every other name the answer of identity.public_page.';

create or replace function studio.link_page(code text)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  link jsonb;
  the_page text;
  acct uuid;
  the_doc jsonb;
  the_files jsonb;
begin
  if link_page.code is null or link_page.code !~ '^[A-Za-z0-9]{22}$' then
    return jsonb_build_object('found', false);
  end if;
  select jsonb_build_object('id', k.id, 'show', to_jsonb(k.show), 'hide', to_jsonb(k.hide), 'new_things', k.new_things),
         k.page_id, l.account_id, v.doc, v.files
  into link, the_page, acct, the_doc, the_files
  from studio.links k
  join studio.live l on l.page_id = k.page_id and not l.off
  join studio.versions v on v.page_id = l.page_id and v.v = l.v
  where k.code = link_page.code and not k.off and (k.ends_at is null or k.ends_at > pg_catalog.statement_timestamp());
  if the_page is null then
    return jsonb_build_object('found', false);
  end if;
  return jsonb_build_object('found', true, 'format', 2, 'page', the_page, 'doc', the_doc, 'files', the_files,
                            'stills', studio._stills_of(the_page), 'met', studio._met(acct), 'link', link);
end;
$$;
comment on function studio.link_page(text) is
  'For the site''s server only, which takes out what the link hides: {found: true, format: 2, page, doc, files, stills, met, link: {id, show, hide, new_things}}, or {found: false} and nothing more, whatever the reason. It never names the account, the link or the version.';

alter table studio.stills add column seen_at timestamptz;
comment on column studio.stills.seen_at is 'When a visitor''s page last asked for it, to the day; null for one that only its owner has seen.';

create or replace function studio.still_want(page text, owner bytea, names text[], take integer)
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

  -- What visitors were shown in the last two days outlasts everything a draft asks for, however often its colours change.
  delete from studio.stills s
  where s.page_id = p.id and s.name <> all (still_want.names) and s.name in (
    select x.name from studio.stills x where x.page_id = p.id
    order by greatest(x.wanted_at, x.seen_at + interval '2 days') desc, x.name offset (studio._settings()).stills_per_page_max);

  return jsonb_build_object('make', to_jsonb(make), 'here', coalesce((
    select jsonb_object_agg(s.name, jsonb_build_array(s.wide, s.tall))
    from studio.stills s where s.page_id = p.id and s.state = 'here' and s.name = any (still_want.names)), '{}'::jsonb));
end;
$$;

-- The names are the site's own seals over what a still shows (32 letters nobody can guess), so knowing one is reason enough to be told
-- its size. A still a visitor looks at counts as wanted, once a day; whoever is just making or removing it is passed by.
create function studio.still_here(names text[])
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  t timestamptz := pg_catalog.clock_timestamp();
begin
  if still_here.names is null or cardinality(still_here.names) > 400 then
    raise exception 'At most 400 stills are asked for at once, by name' using errcode = 'invalid_parameter_value';
  end if;
  with old as (
    select s.name from studio.stills s
    where s.name = any (still_here.names) and s.state = 'here' and (s.seen_at is null or s.seen_at < t - interval '1 day')
    order by s.name for no key update skip locked)
  update studio.stills s set wanted_at = t, seen_at = t from old where s.name = old.name;
  return coalesce((select jsonb_object_agg(s.name, jsonb_build_array(s.wide, s.tall)) from studio.stills s
                   where s.name = any (still_here.names) and s.state = 'here'), '{}'::jsonb);
end;
$$;
comment on function studio.still_here(text[]) is
  'For the site''s server: those of these stills that are there, {name: [wide, tall]}, whosever page they are on. Refused: 22023.';

-- 8. The daily tidy -----------------------------------------------------------------------------------------------

-- Drafts nobody signed in for that have been quiet for draft_days, and files that a day after they were announced never came or are
-- on no page. A page that was given waits for whom it was made for, as long as its code opens. Of a meeting that was thrown away there is nothing
-- left but its day, which goes too. Nothing else is ever deleted by itself. Not security definer: only the daily tidy runs it.
create or replace function studio._tidy()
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
  meetings_gone integer;
begin
  -- What somebody is just keeping, changing or placing is locked, so it is passed over and looked at again tomorrow. The second look,
  -- once the rows are held, is the one that counts.
  quiet := array(select x.id from studio.pages x
                 where x.owner_hash is not null and x.touched_at < long_ago
                   and not exists (select 1 from studio._open_gift(x.id))
                 order by x.touched_at limit 5000
                 for update skip locked);
  delete from studio.pages p where p.id = any (quiet) and p.owner_hash is not null and p.touched_at < long_ago
    and not exists (select 1 from studio._open_gift(p.id));
  get diagnostics drafts_gone = row_count;
  lost := array(select f.id from studio.files f
                where f.created_at < t - interval '1 day'
                  and (f.state = 'coming' or not exists (select 1 from studio.page_files pf where pf.file_id = f.id))
                for update skip locked);
  delete from studio.files f
  where f.id = any (lost) and (f.state = 'coming' or not exists (select 1 from studio.page_files pf where pf.file_id = f.id));
  get diagnostics files_gone = row_count;
  delete from studio.meetings m where m.state = 'away' and m.made_at < t - interval '2 days';
  get diagnostics meetings_gone = row_count;
  return jsonb_build_object('drafts', drafts_gone, 'files', files_gone, 'meetings', meetings_gone);
end;
$$;
comment on function studio._tidy() is
  'The studio''s part of the daily tidy: unsigned drafts quiet for draft_days and given to nobody, files that never came or are on no page after a day, and what is left of meetings thrown away. Answers {drafts, files, meetings}. Only private.tidy() runs it.';

-- 9. Rights -------------------------------------------------------------------------------------------------------
-- Never `revoke all` from the app's role: it would take back the grants of the two changes before.

revoke all on all tables in schema studio from public, anon, authenticated, service_role;
revoke all on all functions in schema studio from public, anon, authenticated, service_role;
grant execute on function studio.me(), studio.talk_mine(bytea, text), studio.talk_send(bytea, text, text, text, text, text, text),
  studio.talk_pile(bytea, timestamptz), studio.talk_new(bytea), studio.talk_answer(bytea, uuid, text), studio.talk_seen(bytea, uuid),
  studio.talk_block(bytea, uuid, boolean), studio.talk_throw(bytea, uuid),
  studio.gift_make(text, bytea, text, boolean, timestamptz), studio.gift_back(text, bytea), studio.gift_page(text, boolean),
  studio.gift_open(bytea, text), studio.gift_keep(uuid, text, bigint, jsonb, text, boolean),
  studio.meet_code(text, text, boolean), studio.meet_page(text), studio.meet_leave(bytea, text, text, date, text, text, text),
  studio.meet_set(bytea, uuid, text), studio.address_clear(text), studio.versions_whole(text, bytea), studio.still_here(text[])
  to hrizzup_app;
