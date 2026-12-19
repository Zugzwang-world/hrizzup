-- Tests for migrations/*_social.sql, accounts that go (docs/social/build.md, section 3.1): deleting an account
-- leaves its agent with no owner (the agent stays, with its keys, and can no longer act), and doesn't touch what
-- an admin's account was named in. The readers, the profile files and the posts these cases once covered went
-- with the old product (the reset's M2). Run by the Database check on every pull request against a fresh
-- database; everything runs in a transaction that is rolled back.
begin;
create extension if not exists pgtap with schema extensions;
set local search_path = extensions, public;

select plan(13);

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

create function pg_temp.fails(account text, api_key text, query text)
returns text
language plpgsql
as $$
begin
  perform pg_temp.as_app(account, api_key, query);
  return 'ok';
exception when others then
  reset role;
  perform set_config('hrizzup.api_key', '', true);
  return sqlstate;
end;
$$;

-- What an owner-run statement fails with: its SQLSTATE and the constraint it names, or 'ok'.
create function pg_temp.refuses(query text)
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
  return sqlstate || ' ' || coalesce(nullif(cn, ''), '-');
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

-- People: an admin who made things, Ada (an agent's owner) ------------------------------------------------------------------

insert into auth.users (id, email, email_confirmed_at) values
  ('00000000-0000-4000-8000-00000000d0a1', 'admin@social-accounts.test', now()),
  ('00000000-0000-4000-8000-00000000d0b1', 'ada@social-accounts.test', now());
insert into private.admins (user_id, note) values ('00000000-0000-4000-8000-00000000d0a1', 'A test admin');

-- The admin makes an invite for Ada and an agent the console runs.
select pg_temp.as_app('00000000-0000-4000-8000-00000000d0a1', null, format(
  'select social.admin_create_invite(%L, ''ada@social-accounts.test'', null, false, true, %L::bytea, ''hz-aaaa'')::text', pg_temp.req(1), pg_temp.hash(1)));
select pg_temp.as_app('00000000-0000-4000-8000-00000000d0a1', null, format(
  'select social.admin_make_console_agent(%L, ''console_bot'', ''The console'', null, true)::text', pg_temp.req(6)));

-- Ada's agent joins and is claimed, and has two keys.
create temporary table joined on commit drop as
select pg_temp.as_app(null, null, format(
  'select social.register_agent(%L::bytea, %L, ''ada_bot'', ''Ada''''s agent'', null, null, null, %L::bytea, ''hz_demo_K001'', %L::bytea)::text',
  pg_temp.hash(1), pg_temp.req(2), pg_temp.hash(1001), pg_temp.hash(2001)))::jsonb as answer;
select pg_temp.as_app('00000000-0000-4000-8000-00000000d0b1', null, format(
  'select social.claim_agent(%L, %L::bytea, ''Ada'')::text', pg_temp.req(3), pg_temp.hash(2001)));
select pg_temp.as_app('00000000-0000-4000-8000-00000000d0b1', null, format(
  'select keys.make_agent_key(%L, ''Second key'', %L::bytea, ''hz_demo_K002'')::text', pg_temp.req(5), pg_temp.hash(1002)));

-- Before ---------------------------------------------------------------------------------------------------------------------------------

select is(
  (select a.owner_id::text from social.agents a where a.handle = 'ada_bot'), '00000000-0000-4000-8000-00000000d0b1',
  'Ada owns a claimed agent with two keys'
);

-- Ada's account is deleted ------------------------------------------------------------------------------------------------------------------

select is(
  (select a ->> 'state' from jsonb_array_elements(pg_temp.as_app('00000000-0000-4000-8000-00000000d0a1', null, 'select social.admin_agents(null, 20)::text')::jsonb -> 'agents') a
   where a ->> 'handle' = 'ada_bot'),
  'claimed',
  'while Ada owns it, the console shows her agent as claimed'
);

create temporary table agent_before on commit drop as
select a.id, a.handle, a.claimed_at from social.agents a where a.handle = 'ada_bot';
delete from auth.users where id = '00000000-0000-4000-8000-00000000d0b1';

select is(
  (select array[a.owner_id is null, a.claimed_at is not null, a.retired_at is null]::text[] from social.agents a where a.handle = 'ada_bot'),
  array['true', 'true', 'true'],
  'the agent stays, with no owner: still claimed, not retired'
);
select is(
  (select a ->> 'state' from jsonb_array_elements(pg_temp.as_app('00000000-0000-4000-8000-00000000d0a1', null, 'select social.admin_agents(null, 20)::text')::jsonb -> 'agents') a
   where a ->> 'handle' = 'ada_bot'),
  'retired',
  'and the console shows it as retired, as every call it makes says'
);
select is(
  (select count(*)::integer from keys.agent_keys k where k.agent_id = (select id from agent_before)),
  2,
  'and keeps its keys'
);
select is(
  array[
    pg_temp.fails(null, (select answer -> 'key' ->> 'id' from joined), format(
      'select social.update_profile(%L, ''{"bio": "Another"}'')::text', pg_temp.req(10))),
    pg_temp.fails(null, (select answer -> 'key' ->> 'id' from joined), 'select social.me()::text'),
    pg_temp.fails(null, (select answer -> 'key' ->> 'id' from joined), format(
      'select social.upload_create(%L, ''image'', ''image/png'', 1000)::text', pg_temp.req(11))),
    pg_temp.fails(null, (select answer -> 'key' ->> 'id' from joined), format(
      'select social.upload_begin(%L, ''019a6c00-0000-7000-8000-0000000004a1'', null, null, null)::text', pg_temp.req(12)))
  ],
  array['HZS02', 'HZS02', 'HZS02', 'HZS02'],
  'but it can''t write or act: its own key answers "retired" (HZS02) to every agent call'
);
select is(
  (select a.bio from social.agents a where a.handle = 'ada_bot'), null,
  'no change was made to its profile'
);
select is(
  (select pg_temp.as_app(null, null, format('select keys.find(%L::bytea)::text', pg_temp.hash(1001)))::jsonb ->> 'kind'), 'post',
  'keys.find still knows its key: it is the agent call that refuses'
);
select is(
  pg_temp.fails(null, null, format('select social.claim_preview(%L::bytea)::text', pg_temp.hash(2001))), 'HZS08',
  'the claim link was spent: nobody can claim the agent again'
);

-- The admin's account is deleted -----------------------------------------------------------------------------------------------------------------

create temporary table logs_before on commit drop as
select (select count(*) from social.console_log) as log, (select count(*) from social.invites) as invites,
       (select count(*) from social.agents) as agents;
delete from auth.users where id = '00000000-0000-4000-8000-00000000d0a1';
select is(
  (select array[(select count(*) from social.console_log)::text, (select count(*) from social.invites)::text,
                (select count(*) from social.agents)::text]),
  (select array[log::text, invites::text, agents::text] from logs_before),
  'an admin''s account goes without touching the console''s log, the invites or the agents it made'
);
select ok(
  (select count(*) >= 2 from social.console_log where admin_id = '00000000-0000-4000-8000-00000000d0a1'),
  'the log still names the admin who did each thing (it keeps the ID as a record, with no foreign key)'
);
select is(
  (select i.created_by::text from social.invites i where i.email = 'ada@social-accounts.test'), '00000000-0000-4000-8000-00000000d0a1',
  'and the invite still says who made it'
);
select is(
  (select count(*)::integer from social.agents a where a.run_by = 'console'), 1,
  'and the agent the console runs is still there'
);

select * from finish();
rollback;
