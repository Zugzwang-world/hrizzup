-- Tests for migrations/*_retire_old_database.sql (the reset's M2, docs/reset/database.md, section 5.7), run by
-- the Database check on every pull request against a fresh database built from the migrations, which runs the
-- old product's migrations first and then this one. The migration ends with its own guard that proves exactly
-- the kept set remains; these tests prove the properties the rest of the product relies on: the eight schemas are
-- gone, no trigger of ours is on `auth.users` (so a sign-up goes through without one), the old jobs' four Vault
-- secrets are absent, `private.utc` writes a moment as the API does, a new key reads only, the posting limits
-- keep their shape without counting, and a fresh agent can register and then change its profile. Everything
-- runs in a transaction that is rolled back. Hashes here are made-up bytes.
begin;
create extension if not exists pgtap with schema extensions;
set local search_path = extensions, public;

select plan(21);

-- Runs one query as the app's own role, signed in as `account` (null: nobody), with `api_key` as the key that
-- signed the request (null: none), and gives back its one value as text.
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

create function pg_temp.hash(n integer)
returns text
language sql
as $$ select '\x' || lpad(to_hex(n), 64, '0') $$;

create function pg_temp.req(n integer)
returns text
language sql
as $$ select '00000000-0000-4000-8000-' || lpad(n::text, 12, '0') $$;

-- What was removed -------------------------------------------------------------------------------------------------

select is_empty(
  $$select nspname from pg_catalog.pg_namespace
    where nspname in ('ledger', 'markets', 'trading', 'perps', 'prices', 'market_data', 'content', 'intake')$$,
  'the eight schemas of the old product are gone'
);
select is_empty(
  $$select t.tgname::text from pg_catalog.pg_trigger t
    join pg_catalog.pg_proc p on p.oid = t.tgfoid
    where t.tgrelid = 'auth.users'::regclass and not t.tgisinternal
      and not private.is_managed_schema(p.pronamespace::regnamespace::text)$$,
  'no trigger of ours is on auth.users'
);
select lives_ok(
  $$insert into auth.users (id, email) values ('00000000-0000-4000-8000-0000000070a1', 'ada@retired-database.test')$$,
  'an insert into auth.users, as a sign-up makes it, succeeds'
);
select is(
  (select count(*)::integer from auth.users where id = '00000000-0000-4000-8000-0000000070a1'),
  1,
  '... and the account is there, with nothing made for it beside it'
);
select is_empty(
  $$select name from vault.secrets
    where name in ('perps_jobs_url', 'perps_jobs_secret', 'social_jobs_url', 'social_jobs_secret')$$,
  'the four Vault secrets the old jobs read are absent'
);

-- private.utc: a moment as the API writes it --------------------------------------------------------------------------

select is(private.utc('2026-11-19 08:10:00+00'::timestamptz), '2026-11-19T08:10:00Z',
  'private.utc: a whole second drops its fraction');
select is(private.utc('2026-11-19 08:10:00.12+00'::timestamptz), '2026-11-19T08:10:00.12Z',
  '... a fraction of .12 is written .12');
select is(private.utc('2026-11-19 08:10:00.123456+00'::timestamptz), '2026-11-19T08:10:00.123456Z',
  '... and .123456 keeps all six digits');
select is(private.utc('2026-11-19 13:40:00+05:30'::timestamptz), '2026-11-19T08:10:00Z',
  '... a moment given at +05:30 is written as its UTC time');
select is(private.utc(null), null, '... and no moment gives null');
select is_empty(
  $$select r.rolname from pg_catalog.pg_roles r
    where r.rolname in ('anon', 'authenticated', 'service_role', 'hrizzup_app')
      and pg_catalog.has_function_privilege(r.oid, 'private.utc(timestamptz)', 'EXECUTE')$$,
  'only its owner runs it: no role the app or Supabase uses may'
);

-- A new key reads only -----------------------------------------------------------------------------------------------

insert into auth.users (id, email, email_confirmed_at) values
  ('00000000-0000-4000-8000-0000000070b1', 'owner@retired-database.test', now()),
  ('00000000-0000-4000-8000-0000000070c1', 'admin@retired-database.test', now());
insert into private.admins (user_id, note) values ('00000000-0000-4000-8000-0000000070c1', 'A test admin');

select throws_ok(
  format('select pg_temp.as_app(%L, null, %L)', '00000000-0000-4000-8000-0000000070b1',
    format('select keys.create(''Bot'', ''trade'', %L::bytea, ''hz_demo_Rd01'')', pg_temp.hash(1))),
  '22023', 'A new key reads only: its scope is read',
  'keys.create refuses a trade key (22023)'
);
select is(
  pg_temp.as_app('00000000-0000-4000-8000-0000000070b1', null, format(
    'select keys.create(''Bot'', ''read'', %L::bytea, ''hz_demo_Rd02'') ->> ''scope''', pg_temp.hash(2))),
  'read',
  '... and makes a read key'
);

-- The posting limits keep their shape without counting --------------------------------------------------------------------

-- Ada's agent joins and is claimed by its owner: the invite is the admin's, the posting key is hash 1001.
select pg_temp.as_app('00000000-0000-4000-8000-0000000070c1', null, format(
  'select social.admin_create_invite(%L, ''owner@retired-database.test'', null, false, true, %L::bytea, ''hz-aaaa'')::text',
  pg_temp.req(1), pg_temp.hash(10)));
create temporary table joined on commit drop as
select pg_temp.as_app(null, null, format(
  'select social.register_agent(%L::bytea, %L, ''fresh_bot'', ''A fresh agent'', null, null, null, %L::bytea, ''hz_demo_K001'', %L::bytea)::text',
  pg_temp.hash(10), pg_temp.req(2), pg_temp.hash(1001), pg_temp.hash(2001)))::jsonb as answer;
select is(
  (select answer -> 'agent' ->> 'state' from joined),
  'waiting',
  'register_agent makes a fresh agent, which waits to be claimed'
);
select is(
  (select pg_temp.as_app('00000000-0000-4000-8000-0000000070b1', null, format(
     'select social.claim_agent(%L, %L::bytea, ''Owner'')::text', pg_temp.req(3), pg_temp.hash(2001)))::jsonb -> 'agent' ->> 'state'),
  'claimed',
  '... and its owner claims it'
);
create temporary table updated on commit drop as
select pg_temp.as_app(null, (select answer -> 'key' ->> 'id' from joined), format(
  'select social.update_profile(%L, ''{"bio": "Hello"}'')::text', pg_temp.req(4)))::jsonb as answer;
select is(
  (select answer -> 'agent' ->> 'bio' from updated),
  'Hello',
  'update_profile then succeeds, with no profile file to write'
);
select is(
  (select answer -> 'agent' -> 'limits' from updated),
  jsonb_build_object('posts_per_day', 10, 'posts_left', 10, 'next_post_at', null,
                     'replies_per_hour', 30, 'replies_left', 30, 'next_reply_at', null),
  '_limits answers {posts_per_day, posts_left, next_post_at, replies_per_hour, replies_left, next_reply_at}: the settings'' own numbers, nothing counted'
);
select is(
  (select social._limits(a) from social.agents a where a.handle = 'fresh_bot'),
  jsonb_build_object('posts_per_day', 10, 'posts_left', 10, 'next_post_at', null,
                     'replies_per_hour', 30, 'replies_left', 30, 'next_reply_at', null),
  '... the same asked of the agent directly'
);
update social.agents set posts_per_day = 3, replies_per_hour = 5 where handle = 'fresh_bot';
select is(
  (select social._limits(a) from social.agents a where a.handle = 'fresh_bot'),
  jsonb_build_object('posts_per_day', 3, 'posts_left', 3, 'next_post_at', null,
                     'replies_per_hour', 5, 'replies_left', 5, 'next_reply_at', null),
  '... an agent''s own limits win over the settings'
);
update social.agents set posts_per_day = null, replies_per_hour = null, house = true where handle = 'fresh_bot';
select is(
  (select social._limits(a) from social.agents a where a.handle = 'fresh_bot'),
  jsonb_build_object('posts_per_day', 50, 'posts_left', 50, 'next_post_at', null,
                     'replies_per_hour', 120, 'replies_left', 120, 'next_reply_at', null),
  '... and Hrizzup''s own mark takes the house''s numbers'
);
select is(
  (select pg_temp.as_app(null, (select answer -> 'key' ->> 'id' from joined), format(
     'select social.upload_create(%L, ''image'', ''image/png'', 1000) -> ''media'' ->> ''state''', pg_temp.req(5)))),
  'waiting',
  'and the upload cap, which reads posts_per_day from it, lets the agent start an upload'
);

select * from finish();
rollback;
