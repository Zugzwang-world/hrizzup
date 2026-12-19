-- Phase 1's accounts, people and names (P1.2a; docs/design/data-model.md, sections 4 and 5). One database change,
-- adding only: nothing in it changes what already runs, and nothing calls it yet but the daily tidy. The one
-- existing object it redefines is private.tidy(), which also runs the two new tidies.
--
-- What this adds:
--   1. Schema `common`: the shared building blocks of the new product, copied from the kept ones so nothing
--      new depends on `social` or `agreement` (`common.uuid7`, `common.passes_code_checks`, the domains
--      `common.one_line` and `common.plain_text`, and `common.requests` with `_replay`, `_remember` and
--      `_tidy`). Tests pin each copy equal to its original for as long as both exist.
--   2. Schema `identity`: its limits (`settings`), accounts (a person, a business or an organisation),
--      their people (`account_members`, with the owner check at commit and the backstop for a sign-in
--      deleted outside our flows), the log of accounts a sign-in made (`account_creations`), every username
--      (`usernames`: current, held and reserved, with the site's reserved words seeded), each account's page
--      and its root link (`pages`, `links`).
--   3. Its helpers (a name starting with an underscore: never granted) and six calls: username_available,
--      create_account, update_account, rename_account, delete_account and my_accounts.
--   4. The daily tidy: identity._tidy() and common._tidy(), run by private.tidy().
--
-- Every table is locked like every table: row-level security on (the event trigger does it), no policies, no
-- rights for any role. Every read and write goes through a security definer function that answers jsonb,
-- granted to the app's role. Every trigger function is security definer too and never granted: a deferred
-- check runs as whichever role commits (the app's, or Supabase Auth's when a sign-in is deleted), and
-- neither may read these tables (design, fact 20).

-- 1. common -----------------------------------------------------------------------------------------------

create schema common;
comment on schema common is
  'Shared building blocks of the new product: IDs, plain-text rules, request IDs. Reached only through the functions that use them.';
revoke all on schema common from public;

-- A UUID version 7, made the way RFC 9562 says: 48 bits of milliseconds, then the version and the
-- variant, the rest random. Postgres 17 has none built in; this is a random version 4 UUID with the
-- time laid over its first six bytes and the version bits set. Within one millisecond the order is
-- random, as the RFC allows. (social._uuid7's definition, byte for byte.)
create function common.uuid7()
returns uuid
language sql
volatile
parallel safe
set search_path = ''
as $$
  select pg_catalog.encode(
    pg_catalog.set_bit(pg_catalog.set_bit(
      overlay(pg_catalog.uuid_send(gen_random_uuid())
              placing substring(pg_catalog.int8send(
                floor(extract(epoch from pg_catalog.clock_timestamp()) * 1000)::bigint) from 3)
              from 1 for 6),
      52, 1), 53, 1), 'hex')::uuid
$$;
comment on function common.uuid7() is
  'A new UUID version 7: the time in milliseconds first, so IDs sort by when they were made (a copy of social._uuid7).';

-- The agreement's four checks on plain text that its patterns leave to code, which every language adds with
-- its own Unicode data: no invisible character, no two variation selectors in a row, a joiner only inside an
-- emoji, no new line at the very end. (agreement.passes_code_checks' definition, byte for byte.)
create function common.passes_code_checks(value text)
returns boolean
language sql
immutable
strict
parallel safe
set search_path = ''
as $$
  select value !~ '[\U000110BD\U000110CD\U00013430-\U0001343F\U0001BCA0-\U0001BCA3\U0001D173-\U0001D17A\U000E0000-\U000E0FFF\U000F0000-\U000FFFFD\U00100000-\U0010FFFD]'
     and value !~ '[\uFE00-\uFE0F]{2}'
     and value !~ '^\u200D|\u200D$|\u200D\u200D|[\n -~]\u200D|\u200D[\n -~]'
     and value !~ '\n$';
$$;
comment on function common.passes_code_checks(text) is
  'True when plain text passes the four checks in code (hidden characters, stacked variation selectors, '
  'stray joiners, a final new line): a copy of agreement.passes_code_checks.';

create domain common.one_line as text
  constraint one_line_pattern check (value ~ '^[^\u0000-\u001f\u007f-\u009f\u00ad\u034f\u0600-\u0605\u061c\u06dd\u070f\u0890-\u0891\u08e2\u115f-\u1160\u17b4-\u17b5\u180b-\u180f\u200b-\u200c\u200e-\u200f\u2028-\u2029\u202a-\u202e\u2060-\u206f\u3164\ue000-\uf8ff\ufe00-\ufe0d\ufeff\uffa0\ufff0-\ufffb ](?:[^\u0000-\u001f\u007f-\u009f\u00ad\u034f\u0600-\u0605\u061c\u06dd\u070f\u0890-\u0891\u08e2\u115f-\u1160\u17b4-\u17b5\u180b-\u180f\u200b-\u200c\u200e-\u200f\u2028-\u2029\u202a-\u202e\u2060-\u206f\u3164\ue000-\uf8ff\ufe00-\ufe0d\ufeff\uffa0\ufff0-\ufffb]*[^\u0000-\u001f\u007f-\u009f\u00ad\u034f\u0600-\u0605\u061c\u06dd\u070f\u0890-\u0891\u08e2\u115f-\u1160\u17b4-\u17b5\u180b-\u180f\u200b-\u200c\u200e-\u200f\u2028-\u2029\u202a-\u202e\u2060-\u206f\u3164\ue000-\uf8ff\ufe00-\ufe0d\ufeff\uffa0\ufff0-\ufffb ])?$')
  constraint one_line_code_checks check (common.passes_code_checks(value))
  constraint one_line_length check (char_length(value) <= 300);
comment on domain common.one_line is
  'One line of plain text: no spaces at either end, and no control, direction or other '
  'invisible characters but the joiner inside some emoji (common.schema.json, "one_line"). '
  'Each column adds its own, shorter limit.';

create domain common.plain_text as text
  constraint plain_text_pattern check (value ~ '^[^\u0000-\u001f\u007f-\u009f\u00ad\u034f\u0600-\u0605\u061c\u06dd\u070f\u0890-\u0891\u08e2\u115f-\u1160\u17b4-\u17b5\u180b-\u180f\u200b-\u200c\u200e-\u200f\u2028-\u2029\u202a-\u202e\u2060-\u206f\u3164\ue000-\uf8ff\ufe00-\ufe0d\ufeff\uffa0\ufff0-\ufffb ](?:[^\u0000-\u0009\u000b-\u001f\u007f-\u009f\u00ad\u034f\u0600-\u0605\u061c\u06dd\u070f\u0890-\u0891\u08e2\u115f-\u1160\u17b4-\u17b5\u180b-\u180f\u200b-\u200c\u200e-\u200f\u2028-\u2029\u202a-\u202e\u2060-\u206f\u3164\ue000-\uf8ff\ufe00-\ufe0d\ufeff\uffa0\ufff0-\ufffb]*[^\u0000-\u001f\u007f-\u009f\u00ad\u034f\u0600-\u0605\u061c\u06dd\u070f\u0890-\u0891\u08e2\u115f-\u1160\u17b4-\u17b5\u180b-\u180f\u200b-\u200c\u200e-\u200f\u2028-\u2029\u202a-\u202e\u2060-\u206f\u3164\ue000-\uf8ff\ufe00-\ufe0d\ufeff\uffa0\ufff0-\ufffb ])?$')
  constraint plain_text_code_checks check (common.passes_code_checks(value))
  constraint plain_text_length check (char_length(value) <= 5000);
comment on domain common.plain_text is
  'Plain text, new lines allowed, but not at either end (common.schema.json, "text"). Each '
  'column adds its own, shorter limit.';

-- Each write's request ID, so a retry answers what the first try did (or is refused if it differs).
create table common.requests (
  actor uuid not null,
  request_id uuid not null,
  call text not null constraint requests_call_shape check (call ~ '^[a-z_]{1,30}\.[a-z_]{1,40}$'),
  params_hash bytea not null constraint requests_params_hash check (octet_length(params_hash) = 32),
  result jsonb not null,
  created_at timestamptz not null default clock_timestamp(),
  primary key (actor, request_id)
);
comment on table common.requests is
  'The request IDs of the new product''s writes and what each answered: a retry with the same input answers '
  'the same, a different input is refused. A result never holds a secret or a hash. Tidied after 30 days.';
create index requests_by_age on common.requests (created_at);

-- A retry of a write: the answer the first try made, when this request ID was used with the same input
-- (null when it hasn't been used); a different input under the same ID is refused (HZC01). `params` never
-- holds what the server makes afresh for each try. (social._replay on common.requests.)
create function common._replay(actor uuid, request_id uuid, call text, params jsonb)
returns jsonb
language plpgsql
set search_path = ''
as $$
declare
  stored common.requests;
begin
  select r.* into stored from common.requests r where r.actor = _replay.actor and r.request_id = _replay.request_id;
  if not found then
    return null;
  end if;
  if stored.call is distinct from _replay.call
     or stored.params_hash is distinct from pg_catalog.sha256(pg_catalog.convert_to(_replay.params::text, 'UTF8')) then
    raise exception 'This request ID was already used for a different request' using errcode = 'HZC01';
  end if;
  return stored.result;
end;
$$;

create function common._remember(actor uuid, request_id uuid, call text, params jsonb, result jsonb)
returns void
language sql
set search_path = ''
as $$
  insert into common.requests (actor, request_id, call, params_hash, result)
  values (actor, request_id, call, pg_catalog.sha256(pg_catalog.convert_to(params::text, 'UTF8')), result)
  on conflict (actor, request_id) do update set result = excluded.result
$$;
comment on function common._replay(uuid, uuid, text, jsonb) is
  'The answer a request ID already has for this call and input, or null; a different input under the same ID '
  'is refused (HZC01). The caller replays before it takes its lock and again after, so two copies of one '
  'request never both do the work.';
comment on function common._remember(uuid, uuid, text, jsonb, jsonb) is
  'Keeps a write''s answer under its request ID for 30 days, so a retry gets it again.';

-- The common tidy: request IDs older than 30 days go. Not security definer: only the daily tidy runs it.
create function common._tidy()
returns jsonb
language plpgsql
set search_path = ''
as $$
declare
  requests_gone integer;
begin
  delete from common.requests r where r.created_at < pg_catalog.clock_timestamp() - interval '30 days';
  get diagnostics requests_gone = row_count;
  return jsonb_build_object('requests', requests_gone);
end;
$$;
comment on function common._tidy() is
  'The common part of the daily tidy: request IDs older than 30 days go. Answers {requests: n}. Only private.tidy() runs it.';


-- 2. Schema identity and its limits -----------------------------------------------------------------------

create schema identity;
comment on schema identity is
  'Accounts, their people, usernames, pages and the elements on them. Reached only through its functions.';
revoke all on schema identity from public;

-- The one row of limits: data, changed only by migrations in Phase 1 (design, section 4.13).
create table identity.settings (
  id boolean primary key default true constraint settings_one_row check (id),
  owned_accounts_max integer not null default 10
    constraint settings_owned_accounts_max check (owned_accounts_max between 1 and 1000),
  accounts_per_day_max integer not null default 3
    constraint settings_accounts_per_day_max check (accounts_per_day_max between 1 and 100),
  rename_cooldown_days integer not null default 30
    constraint settings_rename_cooldown_days check (rename_cooldown_days between 0 and 365),
  rename_hold_days integer not null default 90
    constraint settings_rename_hold_days check (rename_hold_days between 1 and 3650),
  deleted_name_hold_days integer not null default 30
    constraint settings_deleted_name_hold_days check (deleted_name_hold_days between 1 and 3650),
  changed_at timestamptz,
  changed_by uuid
);
comment on table identity.settings is
  'The one row of limits: accounts a sign-in may own and make in a day, how often a username may change, and how '
  'long old names are held. Changed by migrations.';
insert into identity.settings default values;


-- 3. Tables ------------------------------------------------------------------------------------------------

-- A person, a business or an organisation. The kind never changes. A claimed account has an owner at every
-- commit (the constraint triggers below); one that nobody has claimed yet (Phase 4) may have no member.
create table identity.accounts (
  id uuid primary key default common.uuid7() constraint accounts_id_version check (uuid_extract_version(id) = 7),
  kind text not null constraint accounts_kind check (kind in ('person', 'business', 'organisation')),
  display_name common.one_line not null constraint accounts_display_name_length check (char_length(display_name) <= 80),
  listed boolean not null default true,
  claimed_at timestamptz,
  made_by uuid references identity.accounts (id) on delete set null,
  tribute boolean not null default false,
  created_at timestamptz not null default clock_timestamp(),
  created_by uuid,
  renamed_at timestamptz,
  constraint accounts_id_kind unique (id, kind),
  constraint accounts_unclaimed_unlisted check (claimed_at is not null or not listed),
  constraint accounts_not_own_maker check (made_by is distinct from id),
  constraint accounts_claimed_after_made check (claimed_at is null or claimed_at >= created_at),
  constraint accounts_renamed_after_made check (renamed_at is null or renamed_at >= created_at)
);
comment on table identity.accounts is
  'A person, a business or an organisation. The kind is fixed when it is made. made_by, tribute and claimed_at are for '
  'profiles made for someone else (Phase 4).';
create index accounts_by_maker on identity.accounts (made_by) where made_by is not null;
create index accounts_directory on identity.accounts (id desc) where listed and claimed_at is not null;

-- One sign-in's role on one account. The account's kind is copied here and proved by the composite foreign
-- key, so the partial unique indexes can say: one personal account per sign-in, one member on a personal one.
create table identity.account_members (
  account_id uuid not null,
  account_kind text not null,
  user_id uuid not null references auth.users (id) on delete cascade,
  role text not null constraint account_members_role check (role in ('owner', 'admin', 'editor')),
  added_at timestamptz not null default clock_timestamp(),
  added_by uuid,
  primary key (account_id, user_id),
  constraint account_members_account foreign key (account_id, account_kind)
    references identity.accounts (id, kind) on delete cascade,
  constraint account_members_person_is_owner check (account_kind <> 'person' or role = 'owner')
);
comment on table identity.account_members is
  'Who may run an account, and as what: a sign-in and its role. A personal account has one member, its owner.';
create unique index account_members_one_person_account on identity.account_members (user_id) where account_kind = 'person';
create unique index account_members_person_alone on identity.account_members (account_id) where account_kind = 'person';
create index account_members_by_user on identity.account_members (user_id);

-- One row for each account a sign-in made: the daily limit counts it, and deleting the account leaves it.
create table identity.account_creations (
  id uuid primary key default common.uuid7() constraint account_creations_id_version check (uuid_extract_version(id) = 7),
  user_id uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default clock_timestamp()
);
comment on table identity.account_creations is
  'One row for each account a sign-in made, for the daily limit. Deleting the account leaves it; the daily tidy clears it after a day.';
create index account_creations_by_user on identity.account_creations (user_id, created_at);
create index account_creations_by_age on identity.account_creations (created_at);

-- Every username in use: the current one of each account, old and deleted accounts' names held for a while,
-- and the words the site keeps for itself. The primary key alone makes a name impossible to take twice.
create table identity.usernames (
  name text primary key
    constraint usernames_shape check (name ~ '^[a-z0-9][a-z0-9_]{1,28}[a-z0-9]$' and name ~ '[a-z]' and name !~ '__'),
  account_id uuid references identity.accounts (id),
  state text not null constraint usernames_state check (state in ('current', 'held', 'reserved')),
  since timestamptz not null default clock_timestamp(),
  held_until timestamptz,
  note common.one_line constraint usernames_note_length check (char_length(note) <= 200),
  constraint usernames_current_has_account check (state <> 'current' or account_id is not null),
  constraint usernames_reserved_alone check (state <> 'reserved' or account_id is null),
  constraint usernames_hold_ends check ((state = 'held') = (held_until is not null)),
  constraint usernames_note_when_reserved check ((state = 'reserved') = (note is not null))
);
comment on table identity.usernames is
  'Every username: current (an account''s address), held (a renamed account''s old name, forwarding until held_until, or a '
  'deleted account''s name, with no account and no forwarding) and reserved (kept for the site). Only _delete_account removes an account, after freeing its names.';
create unique index usernames_one_current on identity.usernames (account_id) where state = 'current';
create index usernames_by_account on identity.usernames (account_id);
create index usernames_hold_ending on identity.usernames (held_until) where state = 'held';

-- The words the site keeps for itself: exactly the words of product/packages/core/src/reserved-names.ts
-- (a test proves they match). A new route's word is added by a migration first, with `on conflict (name) do nothing`.
insert into identity.usernames (name, state, note)
select w, 'reserved', 'site address'
from unnest(array[
  'api', 'auth', 'console', 'docs', 'privacy', 'sandbox', 'terms'
]) as w;
insert into identity.usernames (name, state, note)
select w, 'reserved', 'kept for the site'
from unnest(array[
  'about', 'account', 'accounts', 'admin', 'app', 'apps', 'assets', 'blog',
  'build', 'builder', 'callback', 'communities', 'community', 'connect', 'contact', 'create',
  'dashboard', 'directory', 'discover', 'download', 'edit', 'editor', 'element', 'elements',
  'embed', 'event', 'events', 'explore', 'export', 'feed', 'guest', 'guests',
  'help', 'home', 'import', 'index', 'invite', 'invites', 'join', 'keys',
  'library', 'link', 'links', 'login', 'logout', 'mcp', 'media', 'members',
  'new', 'news', 'notifications', 'oauth', 'page', 'pages', 'people', 'profile',
  'profiles', 'recipes', 'register', 'remix', 'resume', 'search', 'settings', 'setup',
  'share', 'signin', 'signout', 'signup', 'sitemap', 'start', 'static', 'status',
  'studio', 'support', 'templates', 'themes', 'upload', 'uploads', 'user', 'users',
  'welcome'
]) as w;
insert into identity.usernames (name, state, note)
select w, 'reserved', 'kept for trust'
from unnest(array[
  'abuse', 'administrator', 'agent', 'agents', 'all', 'anonymous', 'atom', 'billing',
  'bot', 'bots', 'card', 'cards', 'careers', 'cdn', 'cookies', 'copyright',
  'demo', 'dev', 'developer', 'developers', 'dmca', 'email', 'everyone', 'example',
  'examples', 'favicon', 'files', 'ftp', 'hostmaster', 'icon', 'icons', 'info',
  'internal', 'investors', 'jobs', 'json', 'legal', 'llms', 'localhost', 'mail',
  'manifest', 'mod', 'moderator', 'moderators', 'no_reply', 'nobody', 'noreply', 'null',
  'official', 'partners', 'plans', 'postmaster', 'press', 'preview', 'pricing', 'print',
  'private', 'production', 'public', 'robots', 'root', 'rss', 'security', 'skill',
  'skills', 'smtp', 'someone', 'staff', 'staging', 'system', 'team', 'test',
  'tests', 'text', 'undefined', 'webmaster', 'www'
]) as w;

-- An account's one page (Phase 1.2b adds the rest of its columns).
create table identity.pages (
  id uuid primary key default common.uuid7() constraint pages_id_version check (uuid_extract_version(id) = 7),
  account_id uuid not null constraint pages_one_per_account unique references identity.accounts (id) on delete cascade,
  created_at timestamptz not null default clock_timestamp()
);
comment on table identity.pages is 'An account''s one page; its links are its views.';

-- A page's addresses: the root link (no slug) is hrizzup.com/username, another is hrizzup.com/username/work.
create table identity.links (
  id uuid primary key default common.uuid7() constraint links_id_version check (uuid_extract_version(id) = 7),
  page_id uuid not null references identity.pages (id) on delete cascade,
  slug text constraint links_slug_shape check (slug ~ '^[a-z]([a-z0-9-]{0,28}[a-z0-9])?$' and slug !~ '--'),
  title common.one_line constraint links_title_length check (char_length(title) <= 60),
  listed boolean not null default true,
  position integer not null constraint links_position check (position >= 0),
  created_at timestamptz not null default clock_timestamp(),
  constraint links_id_page unique (id, page_id),
  constraint links_one_slug unique nulls not distinct (page_id, slug),
  constraint links_order unique (page_id, position) deferrable initially immediate,
  constraint links_root_first check ((slug is null) = (position = 0)),
  constraint links_root_listed check (slug is not null or listed),
  constraint links_root_untitled check (slug is not null or title is null)
);
comment on table identity.links is
  'One address of a page. The root link has no slug, is made with the page, is always listed and is never removed or renamed.';


-- 4. Trigger functions and triggers -----------------------------------------------------------------------
-- Every one is security definer and never granted (design, fact 20): a deferred check fires at commit as the role
-- that commits, which can't read these tables.

-- An account's ID, kind and creation never change, and nor does its claim time once it is set.
create function identity._accounts_guard()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.id is distinct from old.id or new.kind is distinct from old.kind
     or new.created_at is distinct from old.created_at or new.created_by is distinct from old.created_by
     or (old.claimed_at is not null and new.claimed_at is distinct from old.claimed_at) then
    raise exception 'An account''s ID, kind, creation and claim time never change'
      using errcode = 'check_violation', constraint = 'accounts_fixed_fields';
  end if;
  return new;
end;
$$;
comment on function identity._accounts_guard() is
  'Refuses a change to an account''s ID, kind, creation, maker record or (once set) claim time (accounts_fixed_fields).';
create trigger accounts_guard
  before update on identity.accounts
  for each row execute function identity._accounts_guard();

-- Only a member's role may change.
create function identity._account_members_guard()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.account_id is distinct from old.account_id or new.account_kind is distinct from old.account_kind
     or new.user_id is distinct from old.user_id or new.added_at is distinct from old.added_at
     or new.added_by is distinct from old.added_by then
    raise exception 'Only a member''s role can change'
      using errcode = 'check_violation', constraint = 'account_members_fixed_fields';
  end if;
  return new;
end;
$$;
comment on function identity._account_members_guard() is
  'Refuses any change to a member row but its role (account_members_fixed_fields).';
create trigger account_members_guard
  before update on identity.account_members
  for each row execute function identity._account_members_guard();

-- A name never changes, and a reserved row never changes at all.
create function identity._usernames_guard()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.name is distinct from old.name or old.state = 'reserved' then
    raise exception 'A username never changes, and a reserved word never changes at all'
      using errcode = 'check_violation', constraint = 'usernames_fixed_fields';
  end if;
  return new;
end;
$$;
comment on function identity._usernames_guard() is
  'Refuses a change to a username''s name, and any change to a reserved row (usernames_fixed_fields).';
create trigger usernames_guard
  before update on identity.usernames
  for each row execute function identity._usernames_guard();

-- The backstop for a sign-in deleted outside our flows (the dashboard, the auth admin API): when an owner's
-- row goes and a claimed account is left with no owner, the account goes too. In Phase 1 an account has only
-- its creator, so every account the sign-in made goes with it. Phase 2.4 redefines this to promote an heir first.
create function identity._member_gone()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  acct identity.accounts;
begin
  select a.* into acct from identity.accounts a where a.id = old.account_id for no key update;
  if not found or old.role <> 'owner' then
    return null; -- the account is gone already (a cascade from its deletion), or the row wasn't an owner's
  end if;
  if acct.claimed_at is null
     or exists (select 1 from identity.account_members m where m.account_id = acct.id and m.role = 'owner') then
    return null;
  end if;
  perform identity._delete_account(acct.id);
  return null;
end;
$$;
comment on function identity._member_gone() is
  'After a member row is deleted: when it was an owner''s, and the claimed account has no owner left, deletes the account. '
  'No heir is promoted yet (Phase 2.4 changes that).';
create trigger account_members_gone
  after delete on identity.account_members
  for each row execute function identity._member_gone();

-- Every claimed account always has an owner: checked at commit, so an account and its owner can be made
-- in either order inside one transaction.
create function identity._owner_check_members()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if exists (select 1 from identity.accounts a where a.id = old.account_id and a.claimed_at is not null)
     and not exists (select 1 from identity.account_members m where m.account_id = old.account_id and m.role = 'owner') then
    raise exception 'A claimed account always has an owner'
      using errcode = 'check_violation', constraint = 'accounts_have_an_owner';
  end if;
  return null;
end;
$$;
comment on function identity._owner_check_members() is
  'At commit, after a member row changes or goes: a claimed account that still exists must have an owner (accounts_have_an_owner).';
create function identity._owner_check_accounts()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if exists (select 1 from identity.accounts a where a.id = new.id and a.claimed_at is not null)
     and not exists (select 1 from identity.account_members m where m.account_id = new.id and m.role = 'owner') then
    raise exception 'A claimed account always has an owner'
      using errcode = 'check_violation', constraint = 'accounts_have_an_owner';
  end if;
  return null;
end;
$$;
comment on function identity._owner_check_accounts() is
  'At commit, after an account is made or claimed: a claimed account must have an owner (accounts_have_an_owner).';
create constraint trigger account_members_have_an_owner
  after update or delete on identity.account_members
  deferrable initially deferred
  for each row execute function identity._owner_check_members();
create constraint trigger accounts_have_an_owner
  after insert or update of claimed_at on identity.accounts
  deferrable initially deferred
  for each row execute function identity._owner_check_accounts();


-- 5. Helpers (never granted; a name starting with an underscore) -----------------------------------------

create function identity._settings()
returns identity.settings
language sql
stable
set search_path = ''
as $$ select s.* from identity.settings s $$;
comment on function identity._settings() is 'The one row of limits.';

-- Who is acting: the signed-in account. Refused when nobody is signed in and when an API key signed the
-- request. The one function that decides this, so a later phase widens it here and nowhere else.
create function identity._session_user()
returns uuid
language plpgsql
stable
set search_path = ''
as $$
declare
  who uuid := auth.uid();
begin
  if who is null then
    raise exception 'Sign in first' using errcode = 'insufficient_privilege';
  end if;
  if keys.acting_key() is not null then
    raise exception 'Accounts and pages are changed only when signed in, never with a key'
      using errcode = 'insufficient_privilege';
  end if;
  return who;
end;
$$;
comment on function identity._session_user() is
  'The signed-in account (auth.uid()); 42501 when nobody is signed in or an API key signed the request.';

create function identity._role(account uuid, who uuid)
returns text
language sql
stable
set search_path = ''
as $$
  select m.role from identity.account_members m where m.account_id = _role.account and m.user_id = _role.who
$$;
comment on function identity._role(uuid, uuid) is 'The sign-in''s role on the account (owner, admin or editor), or null.';

-- The role the sign-in has on the account, refused (42501) when it is missing or lower than `at_least`
-- (the design calls this argument `least`, which is a reserved word).
create function identity._require(account uuid, who uuid, at_least text)
returns text
language plpgsql
set search_path = ''
as $$
declare
  have text := identity._role(_require.account, _require.who);
  need integer := case _require.at_least when 'editor' then 1 when 'admin' then 2 when 'owner' then 3 end;
  rank integer := case have when 'editor' then 1 when 'admin' then 2 when 'owner' then 3 else 0 end;
begin
  if need is null then
    raise exception 'Unknown role %', _require.at_least using errcode = 'invalid_parameter_value';
  end if;
  if rank < need then
    raise exception using errcode = 'insufficient_privilege',
      message = case _require.at_least
                  when 'owner' then 'Only this account''s owners may do this'
                  when 'admin' then 'Only this account''s owners and admins may do this'
                  else 'Only this account''s people may do this' end;
  end if;
  return have;
end;
$$;
comment on function identity._require(uuid, uuid, text) is
  'The sign-in''s role on the account; 42501 unless it is at least `at_least` (editor 1, admin 2, owner 3).';

-- Locks the account row (a write to it, or to its names, waits). Answers the row, or a row with no ID when
-- there is no such account; it never raises: the call raises P0002 after its second replay.
create function identity._lock_account(account uuid)
returns identity.accounts
language plpgsql
set search_path = ''
as $$
declare
  locked identity.accounts;
begin
  select a.* into locked from identity.accounts a where a.id = _lock_account.account for no key update;
  return locked;
end;
$$;
comment on function identity._lock_account(uuid) is
  'Locks and answers an account''s row (for no key update), or a row with no ID when there is none. Never raises.';

-- Names.
create function identity._normal_name(value text)
returns text
language sql
immutable
set search_path = ''
as $$ select pg_catalog.lower(pg_catalog.btrim(value)) $$;
comment on function identity._normal_name(text) is 'A username as it is kept: trimmed and lower-cased.';

create function identity._name_shape_ok(value text)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select coalesce(value ~ '^[a-z0-9][a-z0-9_]{1,28}[a-z0-9]$' and value ~ '[a-z]' and value !~ '__', false)
$$;
comment on function identity._name_shape_ok(text) is
  'True when the text is a username''s shape: 3 to 30 lower-case letters, digits and underscores, with a letter, '
  'a letter or digit at each end and no two underscores in a row (exactly usernames_shape; null is false).';

-- The brand and its look-alikes: underscores removed, 0 1 3 4 5 7 read as o i e a s t, then hriz+up.
create function identity._name_reserved(value text)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select pg_catalog.translate(pg_catalog.replace(value, '_', ''), '013457', 'oieast') ~ 'hriz+up'
$$;
comment on function identity._name_reserved(text) is
  'True when the name is the brand or a look-alike of it (hrizzup, hr1zzup, hrizzup_fan, the_hriz_up ...).';

-- A hold that has ended frees its name even before the daily tidy has deleted the row. Two claimers of one
-- ended name both run this; the second finds nothing, and its insert then meets the first's row.
create function identity._free_ended_hold(value text)
returns void
language sql
set search_path = ''
as $$
  delete from identity.usernames u
  where u.name = _free_ended_hold.value and u.state = 'held' and u.held_until <= pg_catalog.clock_timestamp()
$$;
comment on function identity._free_ended_hold(text) is 'Deletes the held row of a name whose hold has ended, if there is one.';

create function identity._current_name(account uuid)
returns text
language sql
stable
set search_path = ''
as $$
  select u.name from identity.usernames u where u.account_id = _current_name.account and u.state = 'current'
$$;
comment on function identity._current_name(uuid) is 'An account''s current username, or null.';

-- Whether the account is in the public lists: listed, claimed and its page live. Phase 1.2a has no live pages,
-- so it is never true yet; Phase 1.2b redefines it.
create function identity._in_directory(account uuid)
returns boolean
language sql
stable
set search_path = ''
as $$ select false $$;
comment on function identity._in_directory(uuid) is
  'True when the account is listed, claimed and its page is live. No page can be live yet, so false; the pages migration redefines it.';

-- An account as the calls answer it (and as visitors may see it): never a member, a sign-in or a secret.
create function identity._account_view(a identity.accounts)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object(
    'id', a.id,
    'kind', a.kind,
    'username', identity._current_name(a.id),
    'display_name', a.display_name,
    'listed', a.listed,
    'claimed', a.claimed_at is not null,
    'tribute', a.tribute,
    'made_by', (select jsonb_build_object('username', identity._current_name(m.id), 'display_name', m.display_name)
                from identity.accounts m where m.id = a.made_by),
    'created_at', private.utc(a.created_at)
  )
$$;
comment on function identity._account_view(identity.accounts) is
  'An account''s public view: {id, kind, username, display_name, listed, claimed, tribute, made_by, created_at}.';

-- Deletes an account: a name whose hold has already ended is free from that moment (its row goes, and it is not in
-- the answer's names); every other name it had, current or held, becomes held for deleted_name_hold_days from now
-- with no account and no forwarding (a rename's longer hold is shortened to the same days), then the account goes,
-- and its page, links, members and everything on them by cascade. The only way an account is deleted.
create function identity._delete_account(account uuid)
returns jsonb
language plpgsql
set search_path = ''
as $$
declare
  names text[];
  t timestamptz := pg_catalog.clock_timestamp();
begin
  delete from identity.usernames u
  where u.account_id = _delete_account.account and u.state = 'held' and u.held_until <= t;
  select pg_catalog.array_agg(u.name order by u.name) into names
  from identity.usernames u where u.account_id = _delete_account.account;
  update identity.usernames u
  set state = 'held', account_id = null,
      held_until = t + (identity._settings()).deleted_name_hold_days * interval '1 day'
  where u.account_id = _delete_account.account;
  delete from identity.accounts a where a.id = _delete_account.account;
  return jsonb_build_object('account_id', _delete_account.account, 'names', pg_catalog.to_jsonb(coalesce(names, '{}'::text[])));
end;
$$;
comment on function identity._delete_account(uuid) is
  'Deletes an account: a name whose hold has ended is freed (its row deleted); its other names are held for deleted_name_hold_days from now, '
  'then the account and everything of it go. Answers {account_id, names} (the names still held).';


-- 6. Calls (granted to the app's role; security definer; every answer is jsonb) ----------------------------
--
-- Every write takes `request_id` first and does these steps in this order: who is acting, replay (a stored answer
-- is answered at once, even when the target is gone since), lock or resolve the target, replay again (a copy of
-- the same request that committed while this one waited is answered here), P0002 for a missing target, require the
-- role, validate, write, remember, answer. `params` never holds what the server makes afresh. A write answers only
-- IDs, usernames, states and the account's public view, plus the purge list the server clears the caches by
-- (design, section 4.12): common.requests keeps every answer for 30 days.

-- Whether a username can be claimed now: {username (as kept), available, reason: null | shape | reserved | taken}.
-- An ended hold counts as free, whether or not the daily tidy has deleted its row.
create function identity.username_available(username text)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  n text := identity._normal_name(username_available.username);
  why text;
begin
  if not identity._name_shape_ok(n) then
    why := 'shape';
  elsif identity._name_reserved(n)
        or exists (select 1 from identity.usernames u where u.name = n and u.state = 'reserved') then
    why := 'reserved';
  elsif exists (select 1 from identity.usernames u
                where u.name = n and (u.state = 'current'
                                      or (u.state = 'held' and u.held_until > pg_catalog.clock_timestamp()))) then
    why := 'taken';
  end if;
  return jsonb_build_object('username', n, 'available', why is null, 'reason', why);
end;
$$;
comment on function identity.username_available(text) is
  'Whether a username can be claimed: {username, available, reason}; reason is shape, reserved or taken. Anyone may ask, signed in or not.';

-- The signed-in account makes an account of the kind it names, with its first username, its page and its root link.
-- It owns the account. Needs a confirmed email. Refused: a bad kind, display name or username 22023, a username that
-- isn't available HZI01 (detail taken or reserved), a limit HZI03 (detail person_account, owned_accounts or per_day,
-- with the seconds to wait in the hint), an email that isn't confirmed HZI04, not signed in or signed with a key 42501.
create function identity.create_account(request_id uuid, kind text, username text, display_name text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  who uuid;
  params jsonb;
  stored jsonb;
  confirmed timestamptz;
  shown common.one_line;
  n text;
  cfg identity.settings;
  window_start timestamptz;
  recent integer;
  oldest timestamptz;
  t timestamptz;
  acct identity.accounts;
  new_page uuid;
  new_link uuid;
  cn text;
  answer jsonb;
begin
  if create_account.request_id is null then
    raise exception 'A request ID is required' using errcode = 'invalid_parameter_value';
  end if;
  who := identity._session_user();
  params := jsonb_build_object('kind', create_account.kind, 'username', create_account.username,
                               'display_name', create_account.display_name);
  stored := common._replay(who, create_account.request_id, 'identity.create_account', params);
  if stored is not null then
    return stored;
  end if;
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('identity:accounts:' || who::text, 0));
  stored := common._replay(who, create_account.request_id, 'identity.create_account', params);
  if stored is not null then
    return stored;
  end if;

  select u.email_confirmed_at into confirmed from auth.users u where u.id = who;
  if not found then
    raise exception 'Sign in first' using errcode = 'insufficient_privilege';
  end if;
  if confirmed is null then
    raise exception 'Confirm your email first' using errcode = 'HZI04';
  end if;
  if create_account.kind is null or create_account.kind not in ('person', 'business', 'organisation') then
    raise exception 'An account is a person, a business or an organisation' using errcode = 'invalid_parameter_value';
  end if;
  begin
    shown := create_account.display_name::common.one_line;
  exception when check_violation then
    raise exception 'A display name is one line of at most 80 characters' using errcode = 'invalid_parameter_value';
  end;
  if shown is null or char_length(shown) > 80 then
    raise exception 'A display name is one line of at most 80 characters' using errcode = 'invalid_parameter_value';
  end if;
  n := identity._normal_name(create_account.username);
  if not identity._name_shape_ok(n) then
    raise exception 'A username is 3 to 30 letters, digits and underscores, with a letter, and no underscore at either end or twice in a row'
      using errcode = 'invalid_parameter_value';
  end if;
  if identity._name_reserved(n) then
    raise exception 'That username isn''t available' using errcode = 'HZI01', detail = 'reserved';
  end if;

  cfg := identity._settings();
  if create_account.kind = 'person' then
    if exists (select 1 from identity.account_members m where m.user_id = who and m.account_kind = 'person') then
      raise exception 'You already have a personal account' using errcode = 'HZI03', detail = 'person_account';
    end if;
  elsif (select count(*) from identity.account_members m
         where m.user_id = who and m.role = 'owner' and m.account_kind in ('business', 'organisation'))
        >= cfg.owned_accounts_max then
    raise exception 'You own as many business and organisation accounts as you may' using errcode = 'HZI03', detail = 'owned_accounts';
  end if;
  window_start := pg_catalog.clock_timestamp() - interval '24 hours';
  select count(*) into recent from identity.account_creations c where c.user_id = who and c.created_at > window_start;
  if recent >= cfg.accounts_per_day_max then
    -- The slot that frees first: the oldest creation, or when more than the limit are counted (the limit was
    -- lowered), the one after which fewer than the limit remain.
    select c.created_at into oldest from identity.account_creations c
    where c.user_id = who and c.created_at > window_start
    order by c.created_at offset recent - cfg.accounts_per_day_max limit 1;
    raise exception 'You have made as many accounts as you may today' using errcode = 'HZI03', detail = 'per_day',
      hint = greatest(1, ceil(extract(epoch from (oldest + interval '24 hours' - pg_catalog.clock_timestamp()))))::integer::text;
  end if;

  t := pg_catalog.clock_timestamp();
  perform identity._free_ended_hold(n);
  begin
    insert into identity.accounts (kind, display_name, claimed_at, created_at, created_by)
    values (create_account.kind, shown, t, t, who)
    returning * into acct;
    insert into identity.account_members (account_id, account_kind, user_id, role)
    values (acct.id, acct.kind, who, 'owner');
    insert into identity.usernames (name, account_id, state, since)
    values (n, acct.id, 'current', t);
    insert into identity.pages (account_id) values (acct.id) returning id into new_page;
    insert into identity.links (page_id, slug, title, listed, position)
    values (new_page, null, null, true, 0) returning id into new_link;
    insert into identity.account_creations (user_id, created_at) values (who, t);
  exception when unique_violation then
    get stacked diagnostics cn = constraint_name;
    if cn = 'usernames_pkey' then
      raise exception 'That username isn''t available' using errcode = 'HZI01',
        detail = case when exists (select 1 from identity.usernames u where u.name = n and u.state = 'reserved')
                      then 'reserved' else 'taken' end;
    elsif cn = 'account_members_one_person_account' then
      raise exception 'You already have a personal account' using errcode = 'HZI03', detail = 'person_account';
    end if;
    raise;
  end;

  answer := jsonb_build_object(
    'account', identity._account_view(acct),
    'role', 'owner',
    'page', jsonb_build_object('id', new_page),
    'root_link', jsonb_build_object('id', new_link),
    'purge', jsonb_build_object('account', null, 'names', jsonb_build_array(n), 'directory', false));
  perform common._remember(who, create_account.request_id, 'identity.create_account', params, answer);
  return answer;
end;
$$;
comment on function identity.create_account(uuid, text, text, text) is
  'The signed-in account makes an account (person, business or organisation) with its first username, its page and its root '
  'link, and owns it. Answers {account, role, page, root_link, purge}. Refused: bad input 22023, the username HZI01 (taken or '
  'reserved), a limit HZI03 (person_account, owned_accounts, per_day), email not confirmed HZI04, not signed in or a key 42501.';

-- An owner or admin changes the display name and whether the account is listed (both apply at once).
-- changes: an object with display_name (one line, at most 80 characters) and/or listed (true or false).
create function identity.update_account(request_id uuid, account_id uuid, changes jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  who uuid;
  params jsonb;
  stored jsonb;
  acct identity.accounts;
  k text;
  shown common.one_line;
  new_listed boolean;
  was_in boolean;
  cur text;
  answer jsonb;
begin
  if update_account.request_id is null then
    raise exception 'A request ID is required' using errcode = 'invalid_parameter_value';
  end if;
  who := identity._session_user();
  params := jsonb_build_object('account_id', update_account.account_id, 'changes', update_account.changes);
  stored := common._replay(who, update_account.request_id, 'identity.update_account', params);
  if stored is not null then
    return stored;
  end if;
  acct := identity._lock_account(update_account.account_id);
  stored := common._replay(who, update_account.request_id, 'identity.update_account', params);
  if stored is not null then
    return stored;
  end if;
  if acct.id is null then
    raise exception 'No such account' using errcode = 'P0002';
  end if;
  perform identity._require(acct.id, who, 'admin');

  if update_account.changes is null or jsonb_typeof(update_account.changes) <> 'object'
     or update_account.changes = '{}'::jsonb then
    raise exception 'changes is an object with display_name and/or listed' using errcode = 'invalid_parameter_value';
  end if;
  for k in select jsonb_object_keys(update_account.changes) loop
    if k not in ('display_name', 'listed') then
      raise exception 'Only display_name and listed can be changed here' using errcode = 'invalid_parameter_value';
    end if;
  end loop;
  if update_account.changes ? 'display_name' then
    if jsonb_typeof(update_account.changes -> 'display_name') <> 'string' then
      raise exception 'A display name is one line of at most 80 characters' using errcode = 'invalid_parameter_value';
    end if;
    begin
      shown := (update_account.changes ->> 'display_name')::common.one_line;
    exception when check_violation then
      raise exception 'A display name is one line of at most 80 characters' using errcode = 'invalid_parameter_value';
    end;
    if char_length(shown) > 80 then
      raise exception 'A display name is one line of at most 80 characters' using errcode = 'invalid_parameter_value';
    end if;
  end if;
  if update_account.changes ? 'listed' then
    if jsonb_typeof(update_account.changes -> 'listed') <> 'boolean' then
      raise exception 'listed is true or false' using errcode = 'invalid_parameter_value';
    end if;
    new_listed := (update_account.changes ->> 'listed')::boolean;
    if new_listed and acct.claimed_at is null then
      raise exception 'An account nobody has claimed can''t be listed' using errcode = 'invalid_parameter_value';
    end if;
  end if;

  was_in := identity._in_directory(acct.id);
  update identity.accounts a
  set display_name = case when update_account.changes ? 'display_name' then shown else a.display_name end,
      listed = case when update_account.changes ? 'listed' then new_listed else a.listed end
  where a.id = acct.id
  returning a.* into acct;
  cur := identity._current_name(acct.id);
  answer := jsonb_build_object(
    'account', identity._account_view(acct),
    'purge', jsonb_build_object('account', acct.id,
                                'names', case when cur is null then '[]'::jsonb else jsonb_build_array(cur) end,
                                'directory', was_in or identity._in_directory(acct.id)));
  perform common._remember(who, update_account.request_id, 'identity.update_account', params, answer);
  return answer;
end;
$$;
comment on function identity.update_account(uuid, uuid, jsonb) is
  'An owner or admin changes an account''s display_name and/or listed. Answers {account, purge}. Refused: no such account '
  'P0002, not an owner or admin 42501, bad changes 22023.';

-- An owner changes the account's username: at most once in rename_cooldown_days; the old name is held for
-- rename_hold_days and forwards to the new one. Renaming to the current name changes nothing. Refused: a bad
-- username 22023, one that isn't available HZI01 (a name this account still holds included), too soon HZI02 (hint:
-- the seconds left), not an owner 42501, no such account P0002.
create function identity.rename_account(request_id uuid, account_id uuid, username text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  who uuid;
  params jsonb;
  stored jsonb;
  acct identity.accounts;
  n text;
  old_name text;
  cfg identity.settings;
  t timestamptz;
  holds_until timestamptz;
  cn text;
  answer jsonb;
begin
  if rename_account.request_id is null then
    raise exception 'A request ID is required' using errcode = 'invalid_parameter_value';
  end if;
  who := identity._session_user();
  params := jsonb_build_object('account_id', rename_account.account_id, 'username', rename_account.username);
  stored := common._replay(who, rename_account.request_id, 'identity.rename_account', params);
  if stored is not null then
    return stored;
  end if;
  acct := identity._lock_account(rename_account.account_id);
  stored := common._replay(who, rename_account.request_id, 'identity.rename_account', params);
  if stored is not null then
    return stored;
  end if;
  if acct.id is null then
    raise exception 'No such account' using errcode = 'P0002';
  end if;
  perform identity._require(acct.id, who, 'owner');

  n := identity._normal_name(rename_account.username);
  if not identity._name_shape_ok(n) then
    raise exception 'A username is 3 to 30 letters, digits and underscores, with a letter, and no underscore at either end or twice in a row'
      using errcode = 'invalid_parameter_value';
  end if;
  old_name := identity._current_name(acct.id);
  if n = old_name then
    answer := jsonb_build_object('account', identity._account_view(acct), 'unchanged', true,
      'purge', jsonb_build_object('account', null, 'names', '[]'::jsonb, 'directory', false));
    perform common._remember(who, rename_account.request_id, 'identity.rename_account', params, answer);
    return answer;
  end if;
  if identity._name_reserved(n) then
    raise exception 'That username isn''t available' using errcode = 'HZI01', detail = 'reserved';
  end if;
  cfg := identity._settings();
  t := pg_catalog.clock_timestamp();
  if acct.renamed_at is not null and acct.renamed_at > t - cfg.rename_cooldown_days * interval '1 day' then
    raise exception 'A username can change once every % days', cfg.rename_cooldown_days
      using errcode = 'HZI02',
            hint = greatest(1, ceil(extract(epoch from (acct.renamed_at + cfg.rename_cooldown_days * interval '1 day' - t))))::integer::text;
  end if;

  perform identity._free_ended_hold(n);
  holds_until := t + cfg.rename_hold_days * interval '1 day';
  begin
    if old_name is not null then
      update identity.usernames u set state = 'held', held_until = holds_until
      where u.name = old_name and u.account_id = acct.id and u.state = 'current';
    end if;
    insert into identity.usernames (name, account_id, state, since) values (n, acct.id, 'current', t);
  exception when unique_violation then
    get stacked diagnostics cn = constraint_name;
    if cn = 'usernames_pkey' then
      raise exception 'That username isn''t available' using errcode = 'HZI01',
        detail = case when exists (select 1 from identity.usernames u where u.name = n and u.state = 'reserved')
                      then 'reserved' else 'taken' end;
    end if;
    raise;
  end;
  update identity.accounts a set renamed_at = t where a.id = acct.id returning a.* into acct;

  answer := jsonb_build_object(
    'account', identity._account_view(acct),
    'old', old_name,
    'new', n,
    'held_until', case when old_name is null then null else private.utc(holds_until) end,
    'purge', jsonb_build_object('account', acct.id,
                                'names', case when old_name is null then jsonb_build_array(n) else jsonb_build_array(old_name, n) end,
                                'directory', identity._in_directory(acct.id)));
  perform common._remember(who, rename_account.request_id, 'identity.rename_account', params, answer);
  return answer;
end;
$$;
comment on function identity.rename_account(uuid, uuid, text) is
  'An owner renames the account: the old name is held and forwards for rename_hold_days; one rename in rename_cooldown_days. '
  'Answers {account, old, new, held_until, purge} or {account, unchanged: true, purge}. Refused: HZI01, HZI02, 22023, 42501, P0002.';

-- An owner deletes the account: every name it had is held for deleted_name_hold_days with no forwarding, and the
-- account, its page, links and members go. A retry after the deletion gets the same answer.
create function identity.delete_account(request_id uuid, account_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  who uuid;
  params jsonb;
  stored jsonb;
  acct identity.accounts;
  d boolean;
  gone jsonb;
  answer jsonb;
begin
  if delete_account.request_id is null then
    raise exception 'A request ID is required' using errcode = 'invalid_parameter_value';
  end if;
  who := identity._session_user();
  params := jsonb_build_object('account_id', delete_account.account_id);
  stored := common._replay(who, delete_account.request_id, 'identity.delete_account', params);
  if stored is not null then
    return stored;
  end if;
  acct := identity._lock_account(delete_account.account_id);
  stored := common._replay(who, delete_account.request_id, 'identity.delete_account', params);
  if stored is not null then
    return stored;
  end if;
  if acct.id is null then
    raise exception 'No such account' using errcode = 'P0002';
  end if;
  perform identity._require(acct.id, who, 'owner');

  d := identity._in_directory(acct.id);
  gone := identity._delete_account(acct.id);
  answer := jsonb_build_object(
    'deleted', jsonb_build_object('account_id', acct.id),
    'purge', jsonb_build_object('account', acct.id, 'names', gone -> 'names', 'directory', d));
  perform common._remember(who, delete_account.request_id, 'identity.delete_account', params, answer);
  return answer;
end;
$$;
comment on function identity.delete_account(uuid, uuid) is
  'An owner deletes the account: its names are held for deleted_name_hold_days, and it, its page and its members go. '
  'Answers {deleted: {account_id}, purge}. Refused: not an owner 42501, no such account P0002 (a retry gets the first answer).';

-- The signed-in account's accounts: the personal one first, then by display name.
create function identity.my_accounts()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  who uuid := identity._session_user();
begin
  return jsonb_build_object('accounts', coalesce((
    select jsonb_agg(jsonb_build_object('account', identity._account_view(a), 'role', m.role,
                                        'page', jsonb_build_object('id', p.id))
                     order by (a.kind = 'person') desc, a.display_name, a.id)
    from identity.account_members m
    join identity.accounts a on a.id = m.account_id
    join identity.pages p on p.account_id = a.id
    where m.user_id = who), '[]'::jsonb));
end;
$$;
comment on function identity.my_accounts() is
  'The signed-in account''s accounts, the personal one first, then by display name: {accounts: [{account, role, page: {id}}]}.';


-- 7. The daily tidy --------------------------------------------------------------------------------------

-- Held names whose hold has ended, and creations more than a day old, go. Not security definer: only the
-- daily tidy runs it.
create function identity._tidy()
returns jsonb
language plpgsql
set search_path = ''
as $$
declare
  names_released integer;
  creations_cleared integer;
begin
  delete from identity.usernames u where u.state = 'held' and u.held_until <= pg_catalog.clock_timestamp();
  get diagnostics names_released = row_count;
  delete from identity.account_creations c where c.created_at <= pg_catalog.clock_timestamp() - interval '24 hours';
  get diagnostics creations_cleared = row_count;
  return jsonb_build_object('names_released', names_released, 'creations_cleared', creations_cleared);
end;
$$;
comment on function identity._tidy() is
  'The identity part of the daily tidy: held names past their end and creations more than a day old go. '
  'Answers {names_released, creations_cleared}. Only private.tidy() runs it.';

-- private.tidy() as it was (20261219143000_stop_retired_jobs.sql), with one change: its answer also holds
-- the two new tidies' answers, under `common` and `identity`. create or replace keeps its owner and rights,
-- and the `daily-tidy` job is unchanged.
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
                            'common', common._tidy(), 'identity', identity._tidy());
end;
$$;
comment on function private.tidy() is
  'The daily tidy: idempotency records older than 30 days go; waiting uploads past their time are refused as '
  'expired (social._guard_media clears a dead check''s lease); the common and identity tidies run too, and their '
  'answers are in this one, under common and identity. Only the schedule runs it.';


-- 8. Rights --------------------------------------------------------------------------------------------------

revoke all on all tables in schema identity, common from public, anon, authenticated, service_role;
revoke all on all functions in schema identity, common from public, anon, authenticated, service_role;
grant usage on schema identity to hrizzup_app; -- never on common
grant execute on function identity.username_available(text), identity.create_account(uuid, text, text, text),
  identity.update_account(uuid, uuid, jsonb), identity.rename_account(uuid, uuid, text),
  identity.delete_account(uuid, uuid), identity.my_accounts() to hrizzup_app;
