-- Tests for migrations/*_identity_accounts.sql, accounts (docs/design/data-model.md, sections 4.2, 5.3 and 5.5): making a person, a
-- business and an organisation, the limits (one personal account, owned accounts, three a day however many are deleted),
-- display names, the fixed fields and the table checks, update_account, my_accounts, and replays. Run by the Database
-- check on every pull request against a fresh database; everything runs in a transaction that is rolled back.
begin;
create extension if not exists pgtap with schema extensions;
set local search_path = extensions, public;

select plan(88);

-- Runs one query as the app's own role, signed in as `account` (null: nobody), with `api_key` as the key that signed the
-- request (null: none), and gives back its one value as text.
create function pg_temp.as_app(account text, api_key text, query text)
returns text
language plpgsql
as $$
declare
  answer text;
begin
  perform set_config('request.jwt.claims',
    case when account is null then '{"role": "anon"}'
         else json_build_object('sub', account, 'role', 'authenticated')::text end, true);
  perform set_config('request.jwt.claim.sub', coalesce(account, ''), true);
  perform set_config('hrizzup.api_key', coalesce(api_key, ''), true);
  set local role hrizzup_app;
  execute query into answer;
  reset role;
  perform set_config('hrizzup.api_key', '', true);
  return answer;
end;
$$;

-- What a query as the app's role fails with: {SQLSTATE, detail, hint}, or {ok, null, null}.
create function pg_temp.refusal(account text, api_key text, query text)
returns text[]
language plpgsql
as $$
declare
  state text;
  info text;
  hint text;
begin
  perform pg_temp.as_app(account, api_key, query);
  return array['ok', null, null];
exception when others then
  get stacked diagnostics state = returned_sqlstate, info = pg_exception_detail, hint = pg_exception_hint;
  reset role;
  perform set_config('hrizzup.api_key', '', true);
  return array[state, nullif(info, ''), nullif(hint, '')];
end;
$$;

-- Only the SQLSTATE of what a query as the app's role fails with ('ok' when it doesn't).
create function pg_temp.sqlstate_of(account text, api_key text, query text)
returns text
language sql
as $$ select (pg_temp.refusal(account, api_key, query))[1] $$;

-- The SQLSTATE, a slash and the constraint a statement fails with ('ok' when it doesn't): for the table's own checks.
create function pg_temp.refused_by(query text)
returns text
language plpgsql
as $$
declare
  cn text;
begin
  execute query;
  return 'ok';
exception when others then
  get stacked diagnostics cn = constraint_name;
  return sqlstate || '/' || coalesce(cn, '');
end;
$$;

create function pg_temp.req(n integer)
returns text
language sql
as $$ select '00000000-0000-4000-8000-' || lpad(n::text, 12, '0') $$;

create function pg_temp.uid(n integer)
returns text
language sql
as $$ select '00000000-0000-4000-8000-0000000b' || lpad(n::text, 4, '0') $$;

-- Sign-in `who` makes an account (request `request`), as the app's role; the answer.
create function pg_temp.make(who integer, request integer, kind text, username text, display_name text)
returns jsonb
language sql
as $$
  select pg_temp.as_app(pg_temp.uid(who), null,
    format('select identity.create_account(%L, %L, %L, %L)::text', pg_temp.req(request), kind, username, display_name))::jsonb
$$;

-- The same, as what it fails with.
create function pg_temp.make_refusal(who integer, request integer, kind text, username text, display_name text)
returns text[]
language sql
as $$
  select pg_temp.refusal(pg_temp.uid(who), null,
    format('select identity.create_account(%L, %L, %L, %L)::text', pg_temp.req(request), kind, username, display_name))
$$;

-- Sign-ins 1 to 9, all with a confirmed email, but 3.
insert into auth.users (id, email, email_confirmed_at)
select pg_temp.uid(n)::uuid, 'person' || n || '@identity-accounts.test', case when n = 3 then null else now() end
from generate_series(1, 9) n;

-- Creating each kind ------------------------------------------------------------------------------------------------------

create temporary table made on commit drop as
  select 'person' as kind, pg_temp.make(1, 1, 'person', '  Ada_P ', 'Ada') as answer
  union all select 'business', pg_temp.make(1, 2, 'business', 'ada_cafe', 'Zed Café')
  union all select 'organisation', pg_temp.make(1, 3, 'organisation', 'ada_club', 'Alpha Club');

select is(
  (select jsonb_build_object('kind', answer #>> '{account,kind}', 'username', answer #>> '{account,username}',
                             'display_name', answer #>> '{account,display_name}', 'role', answer ->> 'role',
                             'listed', answer #> '{account,listed}', 'claimed', answer #> '{account,claimed}',
                             'tribute', answer #> '{account,tribute}', 'made_by', answer #> '{account,made_by}')
   from made where kind = 'person'),
  jsonb_build_object('kind', 'person', 'username', 'ada_p', 'display_name', 'Ada', 'role', 'owner', 'listed', true,
                     'claimed', true, 'tribute', false, 'made_by', null),
  'a person''s account: its view (the username trimmed and lower-cased), and the role owner'
);
select is(
  (select array_agg(answer #>> '{account,kind}' order by kind) from made),
  array['business', 'organisation', 'person'],
  'each of the three kinds can be made'
);
select is(
  (select array_agg(k order by k) from made, jsonb_object_keys(answer) k where made.kind = 'person'),
  array['account', 'page', 'purge', 'role', 'root_link'],
  'the answer holds the account, its role, its page, its root link and the purge list, and nothing else'
);
select is(
  (select count(*)::integer from identity.account_members m
   where m.role = 'owner' and m.account_id in (select (answer #>> '{account,id}')::uuid from made)),
  3,
  'each account has one member, its owner (the creator)'
);
select is(
  (select count(*)::integer from identity.account_members m
   where m.account_id in (select (answer #>> '{account,id}')::uuid from made)),
  3,
  '... and no other'
);
select is(
  (select jsonb_agg(u.name order by u.name) from identity.usernames u
   where u.state = 'current' and u.account_id in (select (answer #>> '{account,id}')::uuid from made)),
  '["ada_cafe", "ada_club", "ada_p"]'::jsonb,
  'each has its current name'
);
select is(
  (select count(*)::integer from made m join identity.pages p on p.account_id = (m.answer #>> '{account,id}')::uuid
   where p.id = (m.answer #>> '{page,id}')::uuid),
  3,
  'each has a page, the one the answer names'
);
select is(
  (select count(*)::integer from made m
   join identity.pages p on p.account_id = (m.answer #>> '{account,id}')::uuid
   join identity.links l on l.page_id = p.id
   where l.id = (m.answer #>> '{root_link,id}')::uuid and l.slug is null and l.position = 0 and l.listed and l.title is null),
  3,
  'each page has a root link: no slug, position 0, listed, untitled, the one the answer names'
);
select is(
  (select count(*)::integer from made m
   join identity.links l on l.page_id = (select p.id from identity.pages p where p.account_id = (m.answer #>> '{account,id}')::uuid)),
  3,
  'and that is its only link'
);
select is(
  (select count(*)::integer from identity.accounts a
   where a.claimed_at = a.created_at and a.created_by = pg_temp.uid(1)::uuid
     and a.id in (select (answer #>> '{account,id}')::uuid from made)),
  3,
  'each is claimed at the moment it is made, by the sign-in that made it'
);
select is(
  (select count(*)::integer from identity.account_creations c where c.user_id = pg_temp.uid(1)::uuid),
  3,
  'one creation is logged for each'
);
select is(
  (select jsonb_agg(answer -> 'purge' order by kind) from made),
  jsonb_build_array(
    jsonb_build_object('account', null, 'names', jsonb_build_array('ada_cafe'), 'directory', false),
    jsonb_build_object('account', null, 'names', jsonb_build_array('ada_club'), 'directory', false),
    jsonb_build_object('account', null, 'names', jsonb_build_array('ada_p'), 'directory', false)),
  'the purge list names the new username (a cached 404) and clears nothing else: directory is false'
);
select is(
  (select answer #>> '{account,created_at}' from made where kind = 'person'),
  (select private.utc(a.created_at) from identity.accounts a where a.id = (select (answer #>> '{account,id}')::uuid from made where kind = 'person')),
  'the account view''s creation time is the stored one, written as the API writes times'
);
select is(
  (select jsonb_agg(a.display_name order by a.kind) from identity.accounts a where a.id in (select (answer #>> '{account,id}')::uuid from made)),
  '["Zed Café", "Alpha Club", "Ada"]'::jsonb,
  'display names are kept as given'
);

-- The limits ---------------------------------------------------------------------------------------------------------------

-- The hint is read before the expected seconds are, so the two are two clock readings apart: the hint is the expected
-- number or one more (the seconds are rounded up, and a second may turn between the readings).
create temporary table ada_fourth on commit drop as
  select pg_temp.make_refusal(1, 4, 'business', 'ada_fourth', 'Fourth') as refusal;
select is(
  (select array[f.refusal[1], f.refusal[2],
                (f.refusal[3]::integer - (select ceil(extract(epoch from (min(c.created_at) + interval '24 hours' - clock_timestamp())))::integer
                                          from identity.account_creations c where c.user_id = pg_temp.uid(1)::uuid)
                 between 0 and 1)::text]
   from ada_fourth f),
  array['HZI03', 'per_day', 'true'],
  'a fourth account in a day gives HZI03 per_day, with the seconds until the oldest is a day old as the hint (0 or 1 over the seconds counted just after)'
);
select cmp_ok(
  (select f.refusal[3]::integer from ada_fourth f), '>', 0,
  '... a hint over 0'
);
select is(
  pg_temp.make_refusal(1, 5, 'person', 'ada_second', 'Ada again'),
  array['HZI03', 'person_account', null],
  'a second personal account gives HZI03 person_account (before the day''s count)'
);
select is(
  pg_temp.make(2, 6, 'person', 'ben_p', 'Ben') #>> '{account,kind}', 'person',
  'another sign-in may make its own'
);
select is(
  pg_temp.make_refusal(2, 7, 'person', 'ben_second', 'Ben again'),
  array['HZI03', 'person_account', null],
  'and is refused a second'
);
select is(
  pg_temp.make_refusal(2, 6, 'person', 'ben_p', 'Another name'),
  array['HZC01', null, null],
  'a request ID used with another input is refused (HZC01)'
);

-- With owned_accounts_max lowered to 2, a third business gives owned_accounts.
update identity.settings set owned_accounts_max = 2;
select pg_temp.make(4, 8, 'business', 'dee_one', 'Dee One');
select pg_temp.make(4, 9, 'organisation', 'dee_two', 'Dee Two');
select is(
  pg_temp.make_refusal(4, 10, 'business', 'dee_three', 'Dee Three'),
  array['HZI03', 'owned_accounts', null],
  'with owned_accounts_max at 2, a third business or organisation gives HZI03 owned_accounts'
);
select is(
  pg_temp.make(4, 11, 'person', 'dee_p', 'Dee') #>> '{account,kind}', 'person',
  '... and the personal account doesn''t count against it'
);
update identity.settings set owned_accounts_max = 10;

-- Deleting doesn't free the day's count.
create temporary table eve_made on commit drop as
  select 1 as n, pg_temp.make(5, 20, 'business', 'eve_one', 'Eve One') as answer
  union all select 2, pg_temp.make(5, 21, 'business', 'eve_two', 'Eve Two')
  union all select 3, pg_temp.make(5, 22, 'business', 'eve_three', 'Eve Three');
select pg_temp.as_app(pg_temp.uid(5), null, format('select identity.delete_account(%L, %L)::text', pg_temp.req(22 + n), answer #>> '{account,id}'))
from eve_made order by n;
select is(
  (select count(*)::integer from identity.account_members where user_id = pg_temp.uid(5)::uuid),
  0,
  'three businesses made and deleted ...'
);
create temporary table eve_fourth on commit drop as
  select pg_temp.make_refusal(5, 30, 'business', 'eve_four', 'Eve Four') as refusal;
select is(
  (select array[f.refusal[1], f.refusal[2],
                (f.refusal[3]::integer - (select ceil(extract(epoch from (min(c.created_at) + interval '24 hours' - clock_timestamp())))::integer
                                          from identity.account_creations c where c.user_id = pg_temp.uid(5)::uuid)
                 between 0 and 1)::text]
   from eve_fourth f),
  array['HZI03', 'per_day', 'true'],
  '... a fourth the same day still gives per_day: deleting doesn''t free the count (the hint 0 or 1 over the seconds counted just after)'
);
select is(
  (select count(*)::integer from identity.account_creations where user_id = pg_temp.uid(5)::uuid),
  3,
  '(the creations log kept its three rows)'
);

select is(
  pg_temp.make_refusal(3, 31, 'business', 'cy_one', 'Cy One'),
  array['HZI04', null, null],
  'an email that isn''t confirmed gives HZI04'
);
select is(
  pg_temp.sqlstate_of(null, null, format('select identity.create_account(%L, %L, %L, %L)::text', pg_temp.req(32), 'business', 'nobody_biz', 'Nobody')),
  '42501',
  'nobody signed in gives 42501'
);
select is(
  pg_temp.sqlstate_of(pg_temp.uid(6), '00000000-0000-4000-8000-0000000c0001', format('select identity.create_account(%L, %L, %L, %L)::text', pg_temp.req(33), 'business', 'keyed_biz', 'Keyed')),
  '42501',
  'a request signed with an API key gives 42501'
);
select is(
  pg_temp.sqlstate_of('00000000-0000-4000-8000-0000000b9999', null, format('select identity.create_account(%L, %L, %L, %L)::text', pg_temp.req(34), 'business', 'ghost_biz', 'Ghost')),
  '42501',
  'a sign-in that no longer exists gives 42501'
);
select is(
  pg_temp.make_refusal(6, 35, 'shop', 'six_shop', 'Six Shop'),
  array['22023', null, null],
  'a bad kind gives 22023'
);
select is(
  pg_temp.sqlstate_of(pg_temp.uid(6), null, format('select identity.create_account(null, %L, %L, %L)::text', 'business', 'six_biz', 'Six')),
  '22023',
  'no request ID gives 22023'
);
select is(
  (select count(*)::integer from identity.accounts a join identity.account_members m on m.account_id = a.id where m.user_id = pg_temp.uid(6)::uuid),
  0,
  'and none of those refusals made an account'
);

-- Display names -------------------------------------------------------------------------------------------------------------

update identity.settings set accounts_per_day_max = 100, owned_accounts_max = 100;
select is(
  pg_temp.make(7, 40, 'business', 'names_one', 'Zoë 🌸') #>> '{account,display_name}', 'Zoë 🌸',
  'a display name may hold a letter with an accent and an emoji'
);
select is(
  pg_temp.make(7, 41, 'business', 'names_two', 'مرحبا بالعالم') #>> '{account,display_name}', 'مرحبا بالعالم',
  '... Arabic'
);
select is(
  pg_temp.make(7, 42, 'business', 'names_three', 'שלום עולם') #>> '{account,display_name}', 'שלום עולם',
  '... Hebrew'
);
select is(
  char_length(pg_temp.make(7, 43, 'business', 'names_four', repeat('x', 80)) #>> '{account,display_name}'), 80,
  '... and 80 characters'
);
select is(
  pg_temp.make_refusal(7, 44, 'business', 'names_five', repeat('x', 81)),
  array['22023', null, null],
  'but 81 characters give 22023'
);
select is(
  pg_temp.make_refusal(7, 45, 'business', 'names_six', 'ab' || chr(8238) || 'cd'),
  array['22023', null, null],
  '... a direction-override character (U+202E)'
);
select is(
  pg_temp.make_refusal(7, 46, 'business', 'names_seven', 'Trailing '),
  array['22023', null, null],
  '... a trailing space'
);
select is(
  pg_temp.make_refusal(7, 47, 'business', 'names_eight', E'Two\nlines'),
  array['22023', null, null],
  '... and a line break'
);
select is(
  pg_temp.sqlstate_of(pg_temp.uid(7), null, format('select identity.create_account(%L, %L, %L, null)::text', pg_temp.req(48), 'business', 'names_nine')),
  '22023',
  '... and none at all'
);
update identity.settings set accounts_per_day_max = 3, owned_accounts_max = 10;

-- The fixed fields and the table's own checks -------------------------------------------------------------------------------------------

select is(
  pg_temp.refused_by(format('update identity.accounts set kind = %L where id = %L', 'business', (select (answer #>> '{account,id}')::uuid from made where kind = 'person'))),
  '23514/accounts_fixed_fields',
  'changing an account''s kind directly is refused (accounts_fixed_fields)'
);
select is(
  pg_temp.refused_by(format('update identity.accounts set created_at = created_at - interval ''1 day'' where id = %L', (select (answer #>> '{account,id}')::uuid from made where kind = 'person'))),
  '23514/accounts_fixed_fields',
  '... and its creation time'
);
select is(
  pg_temp.refused_by(format('update identity.accounts set claimed_at = clock_timestamp() where id = %L', (select (answer #>> '{account,id}')::uuid from made where kind = 'person'))),
  '23514/accounts_fixed_fields',
  '... and its claim time once it is set'
);
select is(
  pg_temp.refused_by(format('update identity.accounts set display_name = %L, listed = false where id = %L', 'Zara', (select (answer #>> '{account,id}')::uuid from made where kind = 'person'))),
  'ok',
  'while its display name and listing can change'
);
select is(
  pg_temp.refused_by($$insert into identity.accounts (kind, display_name, listed) values ('person', 'Nobody has claimed this', true)$$),
  '23514/accounts_unclaimed_unlisted',
  'a direct insert of an unclaimed account that is listed is refused (accounts_unclaimed_unlisted)'
);
select is(
  pg_temp.refused_by($$insert into identity.accounts (id, kind, display_name, made_by) values ('01a28fd9-6300-7064-9df1-003a40a4a5ff', 'person', 'Self-made', '01a28fd9-6300-7064-9df1-003a40a4a5ff')$$),
  '23514/accounts_not_own_maker',
  'an account that is its own maker is refused (accounts_not_own_maker)'
);
select is(
  pg_temp.refused_by($$insert into identity.accounts (kind, display_name, listed, claimed_at, created_at) values ('person', 'Early', false, now() - interval '1 day', now())$$),
  '23514/accounts_claimed_after_made',
  'a claim before the account was made is refused (accounts_claimed_after_made)'
);
select is(
  pg_temp.refused_by($$insert into identity.accounts (kind, display_name, listed, renamed_at, created_at) values ('person', 'Early', false, now() - interval '1 day', now())$$),
  '23514/accounts_renamed_after_made',
  '... and a rename before it (accounts_renamed_after_made)'
);
select is(
  pg_temp.refused_by($$insert into identity.accounts (kind, display_name, listed, claimed_at) values ('team', 'Wrong kind', false, null)$$),
  '23514/accounts_kind',
  'a kind outside the three is refused'
);
select is(
  pg_temp.refused_by($$insert into identity.accounts (id, kind, display_name, listed) values (gen_random_uuid(), 'person', 'Not a version 7', false)$$),
  '23514/accounts_id_version',
  'an ID that isn''t a version 7 UUID is refused'
);

-- Deleting a maker's account sets made_by null on what it made; a tribute stays a tribute.
insert into identity.accounts (id, kind, display_name, listed, claimed_at, created_at)
values ('01a28fd9-6300-7064-9df1-003a40a4a501', 'person', 'A maker', false, now(), now());
insert into identity.accounts (id, kind, display_name, listed, tribute, made_by)
values ('01a28fd9-6300-7064-9df1-003a40a4a502', 'person', 'A tribute', false, true, '01a28fd9-6300-7064-9df1-003a40a4a501');
select is(
  (select jsonb_build_object('username', a.made_by is not null) from identity.accounts a where a.id = '01a28fd9-6300-7064-9df1-003a40a4a502'),
  '{"username": true}'::jsonb,
  'a tribute made for someone, unclaimed and unlisted, can be stored (Phase 4 makes them)'
);
select is(
  identity._account_view((select a from identity.accounts a where a.id = '01a28fd9-6300-7064-9df1-003a40a4a502')) -> 'made_by',
  '{"username": null, "display_name": "A maker"}'::jsonb,
  'its view names the maker'
);
delete from identity.accounts where id = '01a28fd9-6300-7064-9df1-003a40a4a501';
select is(
  (select array[a.made_by::text, a.tribute::text] from identity.accounts a where a.id = '01a28fd9-6300-7064-9df1-003a40a4a502'),
  array[null, 'true'],
  'deleting the maker''s account sets made_by null, and the tribute stays a tribute'
);
delete from identity.accounts where id = '01a28fd9-6300-7064-9df1-003a40a4a502';

-- The links' own checks (the root link is the page's first, always listed and untitled).
select is(
  pg_temp.refused_by(format('insert into identity.links (page_id, slug, position) values (%L, null, 0)', (select (answer #>> '{page,id}')::uuid from made where kind = 'person'))),
  '23505/links_one_slug',
  'a second root link on a page is refused (links_one_slug allows one slug-less link)'
);
select is(
  pg_temp.refused_by(format('insert into identity.links (page_id, slug, position) values (%L, %L, 0)', (select (answer #>> '{page,id}')::uuid from made where kind = 'person'), 'work')),
  '23514/links_root_first',
  'only the root link is at position 0 (links_root_first)'
);
select is(
  pg_temp.refused_by(format('update identity.links set listed = false where id = %L', (select (answer #>> '{root_link,id}')::uuid from made where kind = 'person'))),
  '23514/links_root_listed',
  'the root link is always listed'
);
select is(
  pg_temp.refused_by(format('update identity.links set title = %L where id = %L', 'Home', (select (answer #>> '{root_link,id}')::uuid from made where kind = 'person'))),
  '23514/links_root_untitled',
  '... and untitled'
);
select is(
  pg_temp.refused_by(format('insert into identity.links (page_id, slug, position) values (%L, %L, 1)', (select (answer #>> '{page,id}')::uuid from made where kind = 'person'), 'Work')),
  '23514/links_slug_shape',
  'a slug is lower case'
);
select is(
  pg_temp.refused_by(format('insert into identity.links (page_id, slug, title, position) values (%L, %L, %L, 1)', (select (answer #>> '{page,id}')::uuid from made where kind = 'person'), 'work', 'Work'))
    || '/' || pg_temp.refused_by(format('insert into identity.links (page_id, slug, position) values (%L, %L, 1)', (select (answer #>> '{page,id}')::uuid from made where kind = 'person'), 'a-b-c')),
  'ok/23505/links_order',
  'a slug is a letter first, with hyphens inside; positions are unique per page (links_order)'
);
select is(
  pg_temp.refused_by(format('insert into identity.links (page_id, slug, position) values (%L, %L, 5)', (select (answer #>> '{page,id}')::uuid from made where kind = 'person'), 'a--b')),
  '23514/links_slug_shape',
  'two hyphens in a row are refused'
);

-- update_account ---------------------------------------------------------------------------------------------------------------------

-- Ben (sign-in 2) owns a business; Cy's sign-in 3 is its admin, 8 its editor, 9 is a stranger.
create temporary table ben_biz on commit drop as select pg_temp.make(2, 50, 'business', 'ben_biz', 'Ben Biz') as answer;
insert into identity.account_members (account_id, account_kind, user_id, role)
select (answer #>> '{account,id}')::uuid, 'business', pg_temp.uid(3)::uuid, 'admin' from ben_biz;
insert into identity.account_members (account_id, account_kind, user_id, role)
select (answer #>> '{account,id}')::uuid, 'business', pg_temp.uid(8)::uuid, 'editor' from ben_biz;

select is(
  pg_temp.as_app(pg_temp.uid(3), null, format('select identity.update_account(%L, %L, %L)::text', pg_temp.req(60), (select answer #>> '{account,id}' from ben_biz), '{"display_name": "Ben''s Biz"}'))::jsonb,
  jsonb_build_object(
    'account', jsonb_build_object('id', (select answer #>> '{account,id}' from ben_biz), 'kind', 'business', 'username', 'ben_biz',
      'display_name', 'Ben''s Biz', 'listed', true, 'claimed', true, 'tribute', false, 'made_by', null,
      'created_at', (select answer #>> '{account,created_at}' from ben_biz)),
    'purge', jsonb_build_object('account', (select answer #>> '{account,id}' from ben_biz), 'names', jsonb_build_array('ben_biz'), 'directory', false)),
  'an admin may change the display name: the answer is the account''s view and a purge naming the account and its name (directory false: its page was never published)'
);
select is(
  pg_temp.as_app(pg_temp.uid(2), null, format('select identity.update_account(%L, %L, %L)::text', pg_temp.req(61), (select answer #>> '{account,id}' from ben_biz), '{"listed": false}'))::jsonb #>> '{account,listed}',
  'false',
  'an owner may unlist it'
);
select is(
  (select a.listed from identity.accounts a where a.id = (select (answer #>> '{account,id}')::uuid from ben_biz)),
  false,
  '... and it is stored'
);
select is(
  pg_temp.sqlstate_of(pg_temp.uid(8), null, format('select identity.update_account(%L, %L, %L)::text', pg_temp.req(62), (select answer #>> '{account,id}' from ben_biz), '{"listed": true}')),
  '42501',
  'an editor gets 42501'
);
select is(
  pg_temp.sqlstate_of(pg_temp.uid(9), null, format('select identity.update_account(%L, %L, %L)::text', pg_temp.req(63), (select answer #>> '{account,id}' from ben_biz), '{"listed": true}')),
  '42501',
  'and so does a stranger'
);
select is(
  pg_temp.sqlstate_of(pg_temp.uid(2), null, format('select identity.update_account(%L, %L, %L)::text', pg_temp.req(64), '01a28fd9-6300-7064-9df1-003a40a4a5aa', '{"listed": true}')),
  'P0002',
  'an account that doesn''t exist gives P0002'
);
select is(
  pg_temp.sqlstate_of(pg_temp.uid(2), null, format('select identity.update_account(%L, %L, %L)::text', pg_temp.req(65), (select answer #>> '{account,id}' from ben_biz), '{"kind": "person"}')),
  '22023',
  'an unknown key in changes gives 22023'
);
select is(
  pg_temp.sqlstate_of(pg_temp.uid(2), null, format('select identity.update_account(%L, %L, %L)::text', pg_temp.req(66), (select answer #>> '{account,id}' from ben_biz), '{"listed": "yes"}')),
  '22023',
  'a listed that isn''t true or false gives 22023'
);
select is(
  pg_temp.sqlstate_of(pg_temp.uid(2), null, format('select identity.update_account(%L, %L, %L)::text', pg_temp.req(67), (select answer #>> '{account,id}' from ben_biz), '{}')),
  '22023',
  'no change at all gives 22023'
);
select is(
  pg_temp.sqlstate_of(pg_temp.uid(2), null, format('select identity.update_account(%L, %L, %L)::text', pg_temp.req(68), (select answer #>> '{account,id}' from ben_biz), '[1]')),
  '22023',
  'changes that isn''t an object gives 22023'
);
select is(
  pg_temp.sqlstate_of(pg_temp.uid(2), null, format('select identity.update_account(%L, %L, %L)::text', pg_temp.req(70), (select answer #>> '{account,id}' from ben_biz), '{"display_name": 5}')),
  '22023',
  'a display name that isn''t text gives 22023'
);
select is(
  pg_temp.sqlstate_of(pg_temp.uid(2), null, format('select identity.update_account(%L, %L, %L)::text', pg_temp.req(71), (select answer #>> '{account,id}' from ben_biz), json_build_object('display_name', repeat('x', 81))::text)),
  '22023',
  'one of 81 characters gives 22023'
);
select is(
  pg_temp.sqlstate_of(pg_temp.uid(2), null, format('select identity.update_account(%L, %L, %L)::text', pg_temp.req(72), (select answer #>> '{account,id}' from ben_biz), '{"display_name": "Line\nbreak"}')),
  '22023',
  'or with a line break'
);
select is(
  (select a.display_name::text from identity.accounts a where a.id = (select (answer #>> '{account,id}')::uuid from ben_biz)),
  'Ben''s Biz',
  'and none of the refused changes was made'
);
-- An account nobody has claimed can't be listed (unreachable through the calls until Phase 4 gives makers a role; here an admin is added directly).
insert into identity.accounts (id, kind, display_name, listed) values ('01a28fd9-6300-7064-9df1-003a40a4a503', 'business', 'Unclaimed', false);
insert into identity.account_members (account_id, account_kind, user_id, role)
values ('01a28fd9-6300-7064-9df1-003a40a4a503', 'business', pg_temp.uid(9)::uuid, 'admin');
select is(
  pg_temp.sqlstate_of(pg_temp.uid(9), null, format('select identity.update_account(%L, %L, %L)::text', pg_temp.req(73), '01a28fd9-6300-7064-9df1-003a40a4a503', '{"listed": true}')),
  '22023',
  'listing an account nobody has claimed gives 22023'
);
delete from identity.account_members where account_id = '01a28fd9-6300-7064-9df1-003a40a4a503';
delete from identity.accounts where id = '01a28fd9-6300-7064-9df1-003a40a4a503';

-- my_accounts ------------------------------------------------------------------------------------------------------------------------

select is(
  (select jsonb_agg(x -> 'account' ->> 'display_name') from jsonb_array_elements(pg_temp.as_app(pg_temp.uid(1), null, 'select identity.my_accounts()::text')::jsonb -> 'accounts') x),
  '["Zara", "Alpha Club", "Zed Café"]'::jsonb,
  'my_accounts lists the personal account first, then the others by display name'
);
select is(
  (select jsonb_agg(x ->> 'role') from jsonb_array_elements(pg_temp.as_app(pg_temp.uid(3), null, 'select identity.my_accounts()::text')::jsonb -> 'accounts') x),
  '["admin"]'::jsonb,
  'a member sees the role it holds'
);
select is(
  pg_temp.as_app(pg_temp.uid(9), null, 'select identity.my_accounts()::text')::jsonb,
  '{"accounts": []}'::jsonb,
  'a sign-in with nothing sees an empty list'
);
select is(
  (pg_temp.as_app(pg_temp.uid(1), null, 'select identity.my_accounts()::text')::jsonb -> 'accounts' -> 0 -> 'page' ->> 'id'),
  (select (answer #>> '{page,id}') from made where kind = 'person'),
  'and each entry names its page'
);
select is(
  pg_temp.sqlstate_of(null, null, 'select identity.my_accounts()::text'), '42501',
  'my_accounts needs a signed-in account'
);
select is(
  pg_temp.sqlstate_of(pg_temp.uid(1), '00000000-0000-4000-8000-0000000c0001', 'select identity.my_accounts()::text'), '42501',
  '... and no key'
);

-- Replays -----------------------------------------------------------------------------------------------------------------------------

select is(
  pg_temp.make(1, 3, 'organisation', 'ada_club', 'Alpha Club'),
  (select answer from made where kind = 'organisation'),
  'the same request ID with the same input answers the first answer (a retry)'
);
select is(
  (select count(*)::integer from identity.accounts a join identity.account_members m on m.account_id = a.id where m.user_id = pg_temp.uid(1)::uuid),
  3,
  '... and makes nothing twice'
);
select is(
  pg_temp.make_refusal(1, 3, 'organisation', 'ada_club', 'Another name'),
  array['HZC01', null, null],
  'the same ID with other input gives HZC01'
);
select is(
  pg_temp.sqlstate_of(pg_temp.uid(3), null, format('select identity.update_account(%L, %L, %L)::text', pg_temp.req(60), (select answer #>> '{account,id}' from ben_biz), '{"display_name": "Another"}')),
  'HZC01',
  'so does update_account'
);
select is(
  pg_temp.as_app(pg_temp.uid(3), null, format('select identity.update_account(%L, %L, %L)::text', pg_temp.req(60), (select answer #>> '{account,id}' from ben_biz), '{"display_name": "Ben''s Biz"}'))::jsonb #>> '{account,display_name}',
  'Ben''s Biz',
  'and a retry of it by the same sign-in answers the first answer, though the account has changed since'
);
select is(
  (select count(*)::integer from common.requests where call = 'identity.create_account'),
  15,
  'every successful create is remembered once under its request ID (3 + 1 + 3 + 3 + 4 + 1)'
);

select * from finish();
rollback;
