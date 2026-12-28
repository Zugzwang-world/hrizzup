-- The studio's published pages (Phase 2, database 2): versions, what stands at each address, and the links a page is seen
-- through. One database change, adding only: nothing in it changes what already runs, and nothing calls it yet. It replaces three
-- of the studio's own helpers (_live_view, _purge_page, _files_named), which could only answer for a page that can't be published.
--
-- What this adds:
--   1. Two limits in studio.settings (versions kept, private links of a page).
--   2. Tables: versions (one published state of a page, never changed), live (which page and version stands at an account's
--      address) and links (the main one, /<name>, and private ones, /link/<code>, each with what it shows). Every page has its main
--      link from the moment it is made.
--   3. Eleven calls: page_publish, page_back, page_hide, page_versions, page_version, links_list, link_make, link_set, link_drop,
--      and the two reads a visitor's page is drawn from: public_page and link_page.
--
-- A version holds the whole page. What a link hides is taken out by the site's server before anything is drawn (`shown`), from
-- the link's `show`, `hide` and `new_things`: the two reads answer them beside the document, to the server only.
--
-- Refusals, besides those of the drafts: HZB03 another page stands at this address (detail: its ID); HZB04 this page stands at
-- another address (detail: which); and those of identity.create_account (HZI01, HZI03, HZI04).
--
-- Locks, always in this order: the page, the person's right to make accounts, the account, what stands at it. Deleting a sign-in
-- takes the account and the pages in another order, so one of two at the same moment may be told to try again (40P01), which the
-- site does by itself.

-- 1. Limits --------------------------------------------------------------------------------------------------------

alter table studio.settings
  add column versions_kept integer not null default 20
    constraint settings_versions_kept check (versions_kept between 2 and 1000),
  add column private_links_max integer not null default 50
    constraint settings_private_links_max check (private_links_max between 1 and 1000);
comment on column studio.settings.versions_kept is 'Published versions kept for each page, the live one included.';
comment on column studio.settings.private_links_max is 'Private links of one page, closed ones included, dropped ones not.';


-- 2. Tables --------------------------------------------------------------------------------------------------------

create table studio.versions (
  page_id text not null references studio.pages (id) on delete cascade,
  v integer not null constraint versions_v check (v >= 1),
  rev bigint not null constraint versions_rev check (rev >= 0),
  doc jsonb not null constraint versions_doc check (jsonb_typeof(doc) = 'object'),
  files jsonb not null constraint versions_files check (jsonb_typeof(files) = 'object'),
  says text constraint versions_says check (char_length(says) between 1 and 200),
  at timestamptz not null default clock_timestamp(),
  primary key (page_id, v)
);
comment on table studio.versions is 'One published state of a page, never changed: the whole document, whatever its links hide.';
comment on column studio.versions.rev is 'The draft''s revision it was made from.';
comment on column studio.versions.files is 'What is known of the files its document names, as they were: {id: {sort, bytes, …facts}}.';

create function studio._versions_guard()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  raise exception 'A published version never changes'
    using errcode = 'check_violation', constraint = 'versions_never_change';
end;
$$;
comment on function studio._versions_guard() is 'Refuses every change to a published version (versions_never_change).';
create trigger versions_guard
  before update on studio.versions
  for each row execute function studio._versions_guard();

create table studio.live (
  account_id uuid primary key references identity.accounts (id) on delete cascade,
  page_id text not null references studio.pages (id) on delete cascade,
  v integer not null,
  rev bigint not null,
  off boolean not null default false,
  at timestamptz not null default clock_timestamp(),
  constraint live_page_once unique (page_id),
  -- The database itself refuses to let go of a version that is live. Checked at commit, so deleting the page takes both.
  constraint live_version foreign key (page_id, v) references studio.versions (page_id, v) deferrable initially deferred
);
comment on table studio.live is
  'Which page, and which of its versions, stands at an account''s address. An account with a row here is answered from the studio alone; without one, by identity.';
comment on column studio.live.rev is
  'The newest revision of the draft that visitors see: its version''s, or a later one that led to the same page.';
comment on column studio.live.off is 'Taken off by its owner: neither the address nor any private link opens it.';

create function studio._link_keys_ok(keys text[])
returns boolean
language sql
immutable
set search_path = ''
as $$
  select coalesce(array_ndims(_link_keys_ok.keys), 1) = 1 and cardinality(_link_keys_ok.keys) <= 2000
         and not exists (select 1 from unnest(_link_keys_ok.keys) k where k is null or k !~ '^[A-Za-z0-9_-]{1,60}(/[A-Za-z0-9_-]{1,60})?$')
$$;
comment on function studio._link_keys_ok(text[]) is 'At most 2,000 switches, each an ID or two with a slash between: a room, a band, a thing, thing/item, list/item or facts/name.';

create table studio.links (
  id text primary key constraint links_id check (id ~ '^k_[A-Za-z0-9]{12}$'),
  page_id text not null references studio.pages (id) on delete cascade,
  sort text not null constraint links_sort check (sort in ('main', 'private')),
  name common.one_line not null constraint links_name check (char_length(name) between 1 and 60),
  code text constraint links_code check (code ~ '^[A-Za-z0-9]{22}$') constraint links_code_once unique,
  show text[] not null default '{}' constraint links_show check (studio._link_keys_ok(show)),
  hide text[] not null default '{}' constraint links_hide check (studio._link_keys_ok(hide)),
  new_things text not null constraint links_new_things check (new_things in ('show', 'hide')),
  ends_at timestamptz,
  off boolean not null default false,
  made_at timestamptz not null default clock_timestamp(),
  constraint links_code_when_private check ((sort = 'private') = (code is not null)),
  constraint links_end_when_private check (sort = 'private' or ends_at is null),
  constraint links_one_answer check (not show && hide)
);
comment on table studio.links is
  'The ways a page is seen: its main link (/<name>) and private ones (/link/<code>, which whoever has it can open and nobody can find).';
comment on column studio.links.show is 'Switched on by hand on this link.';
comment on column studio.links.hide is 'Switched off by hand on this link.';
comment on column studio.links.new_things is 'What holds for a thing in neither list: main links show it, private ones don''t.';
create unique index links_one_main on studio.links (page_id) where sort = 'main';
create index links_by_page on studio.links (page_id, made_at);

-- Every page has its main link, from its first moment.
create function studio._page_made()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into studio.links (id, page_id, sort, name, new_things)
  values ('k_' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 12), new.id, 'main', 'Everybody', 'show');
  return null;
end;
$$;
comment on function studio._page_made() is 'Gives a new page its main link, which shows everything.';
create trigger pages_made
  after insert on studio.pages
  for each row execute function studio._page_made();
insert into studio.links (id, page_id, sort, name, new_things)
select 'k_' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 12), p.id, 'main', 'Everybody', 'show' from studio.pages p;


-- 3. Helpers (never granted) ---------------------------------------------------------------------------------------

create or replace function studio._live_view(page text)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object('username', identity._current_name(l.account_id), 'account', l.account_id, 'v', l.v, 'rev', l.rev,
                            'at', private.utc(l.at), 'off', l.off)
  from studio.live l where l.page_id = _live_view.page
$$;
comment on function studio._live_view(text) is
  'Where a page stands for visitors: {username, account, v, rev, at, off}, or null when it stands nowhere. `rev` is the draft''s revision they see.';

create or replace function studio._purge_page(page text)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select coalesce((select identity._purge_account(l.account_id) from studio.live l where l.page_id = _purge_page.page),
                  identity._no_purge())
$$;
comment on function studio._purge_page(text) is 'What a change to what visitors see of a page clears: its account''s and its name''s copies, if it stands anywhere.';

create or replace function studio._files_named(page text)
returns text[]
language sql
stable
set search_path = ''
as $$
  select array(
    select unnest(studio._file_ids(p.doc::text)) from studio.pages p where p.id = _files_named.page
    union
    select k from studio.versions v cross join lateral jsonb_object_keys(v.files) k where v.page_id = _files_named.page)
$$;
comment on function studio._files_named(text) is 'The files a page shows now, or in a version that is kept.';

create function studio._link_view(k studio.links)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object('id', k.id, 'sort', k.sort, 'name', k.name, 'code', k.code, 'show', to_jsonb(k.show), 'hide', to_jsonb(k.hide),
                            'new_things', k.new_things, 'ends_at', private.utc(k.ends_at), 'off', k.off, 'made_at', private.utc(k.made_at))
$$;
comment on function studio._link_view(studio.links) is 'A link as its owner reads it.';

-- An account somebody may put a page at: the one at this username, which they must run as an owner or admin; null when nobody has
-- the name. A name somebody else has is answered as it is when an account is made.
create function studio._account_at(username text, who uuid)
returns uuid
language plpgsql
set search_path = ''
as $$
declare
  acct uuid;
begin
  select u.account_id into acct from identity.usernames u
  where u.name = identity._normal_name(_account_at.username) and u.state = 'current';
  if acct is null then
    return null;
  end if;
  perform identity._lock_account(acct);
  if identity._role(acct, _account_at.who) is null then
    raise exception 'That username isn''t available' using errcode = 'HZI01', detail = 'taken';
  end if;
  perform identity._require(acct, _account_at.who, 'admin');
  return acct;
end;
$$;
comment on function studio._account_at(text, uuid) is
  'The account at a username, for somebody who runs it (locked), or null when the name is nobody''s. Refused: somebody else''s HZI01 taken, an editor 42501.';

-- Whoever makes visitors see more at an address must run it now: a page's owner may have run it when it was published, and have been
-- taken off the account since. Taking away is always the page's owner's to do.
create function studio._runs_address(page text, who uuid)
returns void
language plpgsql
set search_path = ''
as $$
declare
  acct uuid;
begin
  select l.account_id into acct from studio.live l where l.page_id = _runs_address.page;
  if acct is not null then
    perform identity._lock_account(acct);
    perform identity._require(acct, _runs_address.who, 'admin');
  end if;
end;
$$;
comment on function studio._runs_address(text, uuid) is
  'Refuses (42501) somebody who doesn''t run the address where this page stands, as an owner or admin (the account is locked); nothing when it stands nowhere.';

-- Puts one version of a page at an account's address. What stood there is taken down, with its private links, and answered. A page
-- of format 1 that is published there counts as another page: it is asked about first, and then unpublished.
create function studio._put_live(page text, v integer, account uuid, replace boolean)
returns jsonb
language plpgsql
set search_path = ''
as $$
declare
  here studio.live;
  elsewhere uuid;
  first_format uuid;
  new_rev bigint;
begin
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
  select x.rev into new_rev from studio.versions x where x.page_id = _put_live.page and x.v = _put_live.v;
  insert into studio.live as l (account_id, page_id, v, rev)
  values (_put_live.account, _put_live.page, _put_live.v, new_rev)
  on conflict on constraint live_pkey do update
    set page_id = excluded.page_id, v = excluded.v, rev = excluded.rev, off = false, at = pg_catalog.clock_timestamp();
  return case when here.page_id <> _put_live.page then jsonb_build_object('page', here.page_id, 'v', here.v) end;
end;
$$;
comment on function studio._put_live(text, integer, uuid, boolean) is
  'Puts a version of a page at an account''s address: {page, v} of the other page that stood there, or null. Refused: it stands at another address HZB04, another page is there (one of format 1 too) and replace isn''t said HZB03.';


-- 4. Publishing ----------------------------------------------------------------------------------------------------

-- Publishes the draft as it is at `rev`, the revision the server has just checked: a new version, the address (a new account if the
-- name is free) and what stood there, all or nothing. Somebody signed in who publishes this browser's draft keeps it by that.
create function studio.page_publish(request_id uuid, page text, owner bytea, rev bigint, username text, replace boolean, says text)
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
  p := studio._page(page_publish.page, page_publish.owner, true);
  stored := common._replay(who, page_publish.request_id, 'studio.page_publish', params);
  if stored is not null then
    return stored;
  end if;
  if page_publish.rev is distinct from p.rev then
    return jsonb_build_object('ok', false, 'rev', p.rev);
  end if;

  if p.user_id is null then
    update studio.pages x set user_id = who, owner_hash = null where x.id = p.id;
  end if;
  acct := studio._account_at(page_publish.username, who);
  if acct is null then
    -- One at a time for one person, as identity makes accounts: another page of theirs may be taking the name at this moment.
    perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('identity:accounts:' || who::text, 0));
    acct := studio._account_at(page_publish.username, who);
  end if;
  if acct is null then
    -- Its own request ID: this call's is remembered under this call.
    acct := (identity.create_account(gen_random_uuid(), p.doc ->> 'kind', page_publish.username, p.doc ->> 'name') #>> '{account,id}')::uuid;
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

  answer := jsonb_build_object(
    'ok', true, 'live', studio._live_view(p.id), 'unchanged', same and not here.off,
    'made_account', made, 'replaced', gone, 'purge', studio._purge_page(p.id) || jsonb_build_object('directory', listed));
  perform common._remember(who, page_publish.request_id, 'studio.page_publish', params, answer);
  return answer;
end;
$$;
comment on function studio.page_publish(uuid, text, bytea, bigint, text, boolean, text) is
  'Publishes a page at a username: a new version, live at once, with the account made in the same step when the name is free. '
  'Answers {ok: true, live: {username, account, v, rev, at, off}, unchanged, made_account, replaced: {page, v} | null, purge}, or {ok: false, rev} when the draft has moved on. '
  'Refused: another page stands there HZB03, it stands elsewhere HZB04, the name or the limits of an account HZI01 | HZI03 | HZI04, an editor or somebody else''s page 42501, P0002.';

create function studio.page_back(page text, owner bytea, v integer, username text, replace boolean)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  who uuid := identity._session_user();
  p studio.pages := studio._page(page_back.page, page_back.owner, true);
  acct uuid;
  gone jsonb;
  listed boolean;
begin
  if not exists (select 1 from studio.versions x where x.page_id = p.id and x.v = page_back.v) then
    raise exception 'No such version' using errcode = 'P0002', detail = 'version';
  end if;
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
comment on function studio.page_back(text, bytea, integer, text, boolean) is
  'Puts a kept version live again, where the page stands or at a username its owner runs; the draft stays as it is: {live, replaced, purge}. Refused: P0002, 42501, 22023, HZB03, HZB04, HZI01.';

create function studio.page_hide(page text, owner bytea, off boolean)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  p studio.pages := studio._page(page_hide.page, page_hide.owner, true);
begin
  if page_hide.off is null then
    raise exception 'Say whether it is taken off' using errcode = 'invalid_parameter_value';
  end if;
  if not page_hide.off then
    perform studio._runs_address(p.id, studio._who());
  end if;
  update studio.live l set off = page_hide.off where l.page_id = p.id;
  if not found then
    raise exception 'This page stands nowhere' using errcode = 'P0002', detail = 'live';
  end if;
  return jsonb_build_object('live', studio._live_view(p.id), 'purge', studio._purge_page(p.id));
end;
$$;
comment on function studio.page_hide(text, bytea, boolean) is
  'Takes a page off its address and closes its private links, or opens all of it again: {live, purge}. Refused: it stands nowhere P0002, 42501 (also to open it at an address somebody no longer runs).';

create function studio.page_versions(page text, owner bytea)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  p studio.pages := studio._page(page_versions.page, page_versions.owner, false);
begin
  return jsonb_build_object('live', studio._live_view(p.id), 'versions', coalesce((
    select jsonb_agg(jsonb_build_object('v', v.v, 'rev', v.rev, 'says', v.says, 'at', private.utc(v.at)) order by v.v desc)
    from studio.versions v where v.page_id = p.id), '[]'::jsonb));
end;
$$;
comment on function studio.page_versions(text, bytea) is
  'What was published of a page, newest first, one line each: {live, versions: [{v, rev, says, at}]}. Refused: P0002, 42501.';

create function studio.page_version(page text, owner bytea, v integer)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  p studio.pages := studio._page(page_version.page, page_version.owner, false);
  x studio.versions;
begin
  select y.* into x from studio.versions y where y.page_id = p.id and y.v = page_version.v;
  if x.page_id is null then
    raise exception 'No such version' using errcode = 'P0002', detail = 'version';
  end if;
  return jsonb_build_object('v', x.v, 'rev', x.rev, 'says', x.says, 'at', private.utc(x.at), 'doc', x.doc, 'files', x.files);
end;
$$;
comment on function studio.page_version(text, bytea, integer) is
  'One published version whole, to look at or to bring back into the draft: {v, rev, says, at, doc, files}. Refused: P0002, 42501.';


-- 5. Links ---------------------------------------------------------------------------------------------------------

create function studio.links_list(page text, owner bytea)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  p studio.pages := studio._page(links_list.page, links_list.owner, false);
begin
  return jsonb_build_object('live', studio._live_view(p.id), 'links', (
    select jsonb_agg(studio._link_view(k) order by k.sort, k.made_at, k.id) from studio.links k where k.page_id = p.id));
end;
$$;
comment on function studio.links_list(text, bytea) is
  'A page''s links, the main one first: {live, links: [{id, sort, name, code, show, hide, new_things, ends_at, off, made_at}]}. Refused: P0002, 42501.';

create function studio.link_make(page text, owner bytea, link text, name text, code text, show text[], hide text[], ends_at timestamptz)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  p studio.pages := studio._page(link_make.page, link_make.owner, true);
  most integer := (studio._settings()).private_links_max;
  k studio.links;
begin
  select x.* into k from studio.links x where x.id = link_make.link and x.page_id = p.id;
  if k.id is not null then
    return jsonb_build_object('link', studio._link_view(k));
  end if;
  if (select count(*) from studio.links x where x.page_id = p.id and x.sort = 'private') >= most then
    raise exception 'This page has as many private links as it may' using errcode = 'HZB01', detail = 'links', hint = most::text;
  end if;
  begin
    insert into studio.links (id, page_id, sort, name, code, show, hide, new_things, ends_at)
    values (link_make.link, p.id, 'private', link_make.name, link_make.code, coalesce(link_make.show, '{}'),
            coalesce(link_make.hide, '{}'), 'hide', link_make.ends_at)
    returning * into k;
  exception when check_violation or not_null_violation or unique_violation or data_exception then
    raise exception 'A private link has an ID, a name of 1 to 60 characters, a new code and its switches' using errcode = 'invalid_parameter_value';
  end;
  return jsonb_build_object('link', studio._link_view(k));
end;
$$;
comment on function studio.link_make(text, bytea, text, text, text, text[], text[], timestamptz) is
  'Makes a private link under an ID and a code the caller made (sending it twice makes one). `show` is everything on the page that is switched on; what is added later stays off: {link}. Refused: HZB01 links, P0002, 42501, 22023.';

-- Changes a link. `show` and `hide` are what was just switched on or off, never the whole list, so two screens at once don't undo
-- each other; everything else is the new value. A new `code` is how a link is renewed: the old address is nobody's from then on.
create function studio.link_set(page text, owner bytea, link text, changes jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  p studio.pages := studio._page(link_set.page, link_set.owner, true);
  k studio.links;
  turned_on text[];
  turned_off text[];
begin
  if jsonb_typeof(link_set.changes) is distinct from 'object'
     or exists (select 1 from jsonb_object_keys(link_set.changes) c
                where c not in ('name', 'show', 'hide', 'new_things', 'ends_at', 'off', 'code'))
     -- Only a real yes or no: the text "false" would open a link past the check of who may.
     or jsonb_typeof(coalesce(link_set.changes -> 'off', 'true'::jsonb)) <> 'boolean' then
    raise exception 'A link has a name, switches, what holds for new things, an end, a code, and is open or closed' using errcode = 'invalid_parameter_value';
  end if;
  select x.* into k from studio.links x where x.id = link_set.link and x.page_id = p.id;
  if k.id is null then
    raise exception 'No such link' using errcode = 'P0002', detail = 'link';
  end if;
  if k.sort = 'main' and (link_set.changes ?| array['show', 'new_things'] or link_set.changes -> 'off' = 'false'::jsonb) then
    perform studio._runs_address(p.id, studio._who());
  end if;
  begin
    turned_on := array(select jsonb_array_elements_text(coalesce(link_set.changes -> 'show', '[]'::jsonb)));
    turned_off := array(select jsonb_array_elements_text(coalesce(link_set.changes -> 'hide', '[]'::jsonb)));
    if array_position(turned_on || turned_off, null) is not null then
      raise exception 'A switch is an ID' using errcode = 'invalid_parameter_value';
    end if;
    update studio.links x set
      show = array(select i from unnest(x.show || turned_on) i where i <> all (turned_off) group by i order by i),
      hide = array(select i from unnest(x.hide || turned_off) i where i <> all (turned_on) or i = any (turned_off) group by i order by i),
      name = case when link_set.changes ? 'name' then link_set.changes ->> 'name' else x.name end,
      new_things = case when link_set.changes ? 'new_things' then link_set.changes ->> 'new_things' else x.new_things end,
      ends_at = case when link_set.changes ? 'ends_at' then (link_set.changes ->> 'ends_at')::timestamptz else x.ends_at end,
      off = case when link_set.changes ? 'off' then (link_set.changes ->> 'off')::boolean else x.off end,
      code = case when link_set.changes ? 'code' then link_set.changes ->> 'code' else x.code end
    where x.id = k.id
    returning x.* into k;
  exception when check_violation or not_null_violation or unique_violation or data_exception then
    raise exception 'That can''t be set on this link' using errcode = 'invalid_parameter_value';
  end;
  return jsonb_build_object('link', studio._link_view(k),
                            'purge', case when k.sort = 'main' then studio._purge_page(p.id) else identity._no_purge() end);
end;
$$;
comment on function studio.link_set(text, bytea, text, jsonb) is
  'Changes a link: {name, show: [switched on], hide: [switched off], new_things, ends_at, off, code}, any of them: {link, purge}. The main link has no code and no end. Holds for visitors at once, without publishing. Refused: P0002, 42501 (also to show more at an address somebody no longer runs), 22023.';

create function studio.link_drop(page text, owner bytea, link text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  p studio.pages := studio._page(link_drop.page, link_drop.owner, true);
begin
  delete from studio.links k where k.id = link_drop.link and k.page_id = p.id and k.sort = 'private';
  if not found then
    raise exception 'No such private link' using errcode = 'P0002', detail = 'link';
  end if;
  return jsonb_build_object('dropped', link_drop.link);
end;
$$;
comment on function studio.link_drop(text, bytea, text) is 'A private link is gone for good, its address with it: {dropped}. Refused: P0002, 42501.';


-- 6. What visitors' pages are drawn from ---------------------------------------------------------------------------

-- What stands at hrizzup.com/<username>, in one trip: the studio's page if the account has one there, and otherwise whatever
-- identity.public_page says (a page of format 1, a held name's new address, or why there is none). Only the site's server calls
-- it, and it takes out what the main link hides before anything else sees the page: the answer holds the whole document.
create function studio.public_page(username text, word text)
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
    'stills', studio._stills_of(here.page_id),
    'link', jsonb_build_object('id', k.id, 'show', to_jsonb(k.show), 'hide', to_jsonb(k.hide), 'new_things', k.new_things));
end;
$$;
comment on function studio.public_page(text, text) is
  'For the site''s server only, which takes out what the link hides: {found: true, format: 2, account: {id, username}, page, v, published_at, doc, files, stills, link: {id, show, hide, new_things}} for a page of the studio; '
  '{found: false, reason: unpublished} when it is taken off; and for every other name the answer of identity.public_page.';

-- What a private link opens. One statement with every condition in it: a code nobody has, one that was renewed, ended, closed or
-- dropped, and one whose page is taken off or deleted are the same answer after the same work.
create function studio.link_page(code text)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  link jsonb;
  the_page text;
  the_doc jsonb;
  the_files jsonb;
begin
  if link_page.code is null or link_page.code !~ '^[A-Za-z0-9]{22}$' then
    return jsonb_build_object('found', false);
  end if;
  select jsonb_build_object('id', k.id, 'show', to_jsonb(k.show), 'hide', to_jsonb(k.hide), 'new_things', k.new_things),
         k.page_id, v.doc, v.files
  into link, the_page, the_doc, the_files
  from studio.links k
  join studio.live l on l.page_id = k.page_id and not l.off
  join studio.versions v on v.page_id = l.page_id and v.v = l.v
  where k.code = link_page.code and not k.off and (k.ends_at is null or k.ends_at > pg_catalog.statement_timestamp());
  if the_page is null then
    return jsonb_build_object('found', false);
  end if;
  return jsonb_build_object('found', true, 'format', 2, 'page', the_page, 'doc', the_doc, 'files', the_files,
                            'stills', studio._stills_of(the_page), 'link', link);
end;
$$;
comment on function studio.link_page(text) is
  'For the site''s server only, which takes out what the link hides: {found: true, format: 2, page, doc, files, stills, link: {id, show, hide, new_things}}, or {found: false} and nothing more, whatever the reason. It never names the account, the link or the version.';


-- 7. Rights --------------------------------------------------------------------------------------------------------
-- Never `revoke all` from the app's role: it would take back the drafts' seventeen grants.

revoke all on all tables in schema studio from public, anon, authenticated, service_role;
revoke all on all functions in schema studio from public, anon, authenticated, service_role;
grant execute on function studio.page_publish(uuid, text, bytea, bigint, text, boolean, text),
  studio.page_back(text, bytea, integer, text, boolean), studio.page_hide(text, bytea, boolean),
  studio.page_versions(text, bytea), studio.page_version(text, bytea, integer),
  studio.links_list(text, bytea), studio.link_make(text, bytea, text, text, text, text[], text[], timestamptz),
  studio.link_set(text, bytea, text, jsonb), studio.link_drop(text, bytea, text),
  studio.public_page(text, text), studio.link_page(text)
  to hrizzup_app;
