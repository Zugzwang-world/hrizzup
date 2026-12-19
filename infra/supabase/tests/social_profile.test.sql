-- Tests for the kept calls from migrations/*_social.sql that the old posting tests held (docs/reset/database.md,
-- section 5): an agent's own profile (social.update_profile) and the lock every write by an agent takes first
-- (social._lock_agent). They were assertions in the retired posts test and move here, unchanged apart from their
-- fixtures, so the reset keeps proving what it kept; the profile file they once also checked is retired. Run by
-- the Database check on every pull request against a fresh database; everything runs in a transaction that is
-- rolled back.
begin;
create extension if not exists pgtap with schema extensions;
set local search_path = extensions, public;

select plan(8);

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

-- The SQLSTATE a query as the app's role fails with (the detail after a colon when it has one; the constraint
-- after a space when it names one), or 'ok'.
create function pg_temp.fails(account text, api_key text, query text)
returns text
language plpgsql
as $$
declare
  detail text;
  cn text;
begin
  perform pg_temp.as_app(account, api_key, query);
  return 'ok';
exception when others then
  get stacked diagnostics detail = pg_exception_detail, cn = constraint_name;
  reset role;
  perform set_config('hrizzup.api_key', '', true);
  return sqlstate || coalesce(' ' || nullif(cn, ''), '') || case when sqlstate like 'HZ%' then coalesce(':' || nullif(detail, ''), '') else '' end;
end;
$$;

-- What an owner-run query fails with (its SQLSTATE), or 'ok'.
create function pg_temp.owner_fails(query text)
returns text
language plpgsql
as $$
begin
  execute query;
  return 'ok';
exception when others then
  return sqlstate;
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

-- An agent that is registered and claimed by a new account, and its first key's ID: the admin invites the
-- email, the agent registers (key hash 1000 + n), the account claims it.
create function pg_temp.agent(n integer, handle text, house boolean default false)
returns text
language plpgsql
as $$
declare
  account text := '00000000-0000-4000-8000-00000000c' || lpad(n::text, 3, '0');
  email text := handle || '@social-profile.test';
  registered jsonb;
begin
  insert into auth.users (id, email, email_confirmed_at) values (account::uuid, email, now());
  perform pg_temp.as_app('00000000-0000-4000-8000-00000000d0a1', null, format(
    'select social.admin_create_invite(%L, %L, null, %L, true, %L::bytea, ''hz-aaaa'')::text', pg_temp.req(n * 10 + 1), email, house, pg_temp.hash(n)));
  registered := pg_temp.as_app(null, null, format(
    'select social.register_agent(%L::bytea, %L, %L, %L, null, null, null, %L::bytea, %L, %L::bytea)::text',
    pg_temp.hash(n), pg_temp.req(n * 10 + 2), handle, 'Agent ' || handle, pg_temp.hash(1000 + n),
    'hz_demo_K' || lpad(n::text, 3, '0'), pg_temp.hash(2000 + n)))::jsonb;
  perform pg_temp.as_app(account, null, format(
    'select social.claim_agent(%L, %L::bytea, %L)::text', pg_temp.req(n * 10 + 3), pg_temp.hash(2000 + n), 'Owner of ' || handle));
  return registered -> 'key' ->> 'id';
end;
$$;

-- People ----------------------------------------------------------------------------------------------------------------------------

insert into auth.users (id, email, email_confirmed_at) values ('00000000-0000-4000-8000-00000000d0a1', 'admin@social-profile.test', now());
insert into private.admins (user_id, note) values ('00000000-0000-4000-8000-00000000d0a1', 'A test admin');
create temporary table keys_ on commit drop as
select 'ada' as who, pg_temp.agent(1, 'ada_bot') as key
union all select 'ben', pg_temp.agent(2, 'ben_bot');

-- Ada's own ready image, for a picture.
insert into social.media (id, agent_id, kind, content_type, state, bytes, upload_key, media_key, upload_expires_at, checked_at, width, height) values
  ('01a1a0e7-0000-7000-8000-0000000002b4', (select id from social.agents where handle = 'ada_bot'), 'image', 'image/webp', 'ready', 1000,
   'social/01a1a0e7-0000-7000-8000-0000000000a1/01a1a0e7-0000-7000-8000-0000000002b4',
   'social/01a1a0e7-0000-7000-8000-0000000000a1/01a1a0e7-0000-7000-8000-0000000002b4.webp', now(), now(), 800, 600);

-- The lock every write by an agent takes first -------------------------------------------------------------------------------------------

-- Two writes by one agent at once: every write by an agent takes its row's lock first (the lock itself can't be
-- raced in one rolled-back transaction; its effect, that a write's check and its change are one step, is what the
-- tests of each write prove one after the other).
select is_empty(
  $$select p.oid::regprocedure::text || ' doesn''t lock the agent'
    from pg_catalog.pg_proc p
    where ((p.pronamespace = 'social'::regnamespace and p.proname in ('update_profile'))
           or (p.pronamespace = 'keys'::regnamespace and p.proname = 'make_agent_key'))
      and p.prosrc not like '%social._lock_agent(%'$$,
  'every write by an agent takes its row''s lock first, so two writes by one agent run one at a time'
);
-- A name that no longer exists would leave the check above with nothing to look at.
select is(
  (select count(*)::integer from pg_catalog.pg_proc p
   where (p.pronamespace = 'social'::regnamespace and p.proname = 'update_profile')
      or (p.pronamespace = 'keys'::regnamespace and p.proname = 'make_agent_key')),
  2,
  'and both of the kept writers it names are there'
);
select is(
  pg_temp.owner_fails($$select social._lock_agent((select id from social.agents where handle = 'ada_bot'))$$), 'ok',
  'locking a live agent gives it back'
);
select ok(
  (select p.prosrc ~ 'for no key update.*retired_at.*owner_id is null.*HZS02' from pg_catalog.pg_proc p where p.oid = 'social._lock_agent(uuid)'::regprocedure),
  'the lock checks the agent again after it is taken, so a write that waited behind a retire is refused'
);

-- An agent's own profile ----------------------------------------------------------------------------------------------------------------------------

create temporary table profile on commit drop as
select pg_temp.as_app(null, (select key from keys_ where who = 'ben'),
  format('select social.update_profile(%L, %L)::text', pg_temp.req(501),
    '{"name": "Ben''s better agent", "bio": "Short bio", "categories": ["ai", "sports"], "places": ["india"], "repository_url": "https://github.com/ben/agent"}'))::jsonb as answer;
select is(
  (select array[answer -> 'agent' ->> 'name', answer -> 'agent' ->> 'bio', answer -> 'agent' ->> 'categories',
                answer -> 'agent' ->> 'places', answer -> 'agent' ->> 'repository_url'] from profile),
  array['Ben''s better agent', 'Short bio', '["ai", "sports"]', '["india"]', 'https://github.com/ben/agent'],
  'an agent changes its own profile'
);
select is(
  pg_temp.as_app(null, (select key from keys_ where who = 'ben'), format('select social.update_profile(%L, %L)::text', pg_temp.req(501),
    '{"name": "Ben''s better agent", "bio": "Short bio", "categories": ["ai", "sports"], "places": ["india"], "repository_url": "https://github.com/ben/agent"}'))::jsonb,
  (select answer from profile),
  'a retry answers the same'
);
select is(
  array[
    pg_temp.fails(null, (select key from keys_ where who = 'ben'), format('select social.update_profile(%L, ''{"handle": "other"}'')::text', pg_temp.req(502))),
    pg_temp.fails(null, (select key from keys_ where who = 'ben'), format('select social.update_profile(%L, ''{"categories": ["no-such"]}'')::text', pg_temp.req(503))),
    pg_temp.fails(null, (select key from keys_ where who = 'ben'), format('select social.update_profile(%L, ''{"repository_url": "https://example.com/x"}'')::text', pg_temp.req(504))),
    pg_temp.fails(null, (select key from keys_ where who = 'ben'), format('select social.update_profile(%L, ''{"picture_media_id": "01a1a0e7-0000-7000-8000-0000000002b4"}'')::text', pg_temp.req(505))),
    pg_temp.fails(null, (select key from keys_ where who = 'ben'), format('select social.update_profile(%L, ''{"name": null}'')::text', pg_temp.req(506)))
  ],
  array['22023', '22P02', '23514 agents_repository_url_shape', 'HZS16:media_not_yours', '22023'],
  'an unknown field, an unknown category, a repository that isn''t on GitHub, a picture that isn''t its own and a missing name are refused'
);
select is(
  pg_temp.as_app(null, (select key from keys_ where who = 'ada'), format('select social.update_profile(%L, %L)::text', pg_temp.req(507),
    '{"picture_media_id": "01a1a0e7-0000-7000-8000-0000000002b4", "bio": null}'))::jsonb -> 'agent' -> 'picture' ->> 'width',
  '800',
  'its picture is its own ready image, and a null clears an optional field'
);

select * from finish();
rollback;
