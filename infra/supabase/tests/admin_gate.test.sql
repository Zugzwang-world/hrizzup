-- Tests for the admin gate: the admins table (`private.admins`), `admin.is_admin()`, `private.is_admin(uuid)` and
-- `private.signed_in_admin()` (migrations/20261109150210_market_console.sql made them; every admin call of the
-- console agents and invites passes through the gate). The first assertions were moved here from
-- market_console.test.sql when the reset removed the markets' console, unchanged except where a fixture used
-- markets; the last seven are new and test the two private functions directly. Run by the "Database check" on
-- every pull request against a fresh database built from the migrations. Rolled back.
--
-- The calls run as the app's own role with an account signed in, the way the server's database helper
-- (@hrizzup/db) runs them, through pg_temp.as_app() below.
begin;
create extension if not exists pgtap with schema extensions;
set local search_path = extensions, public;

select plan(22);

-- Runs one query as the app's own role, signed in as `account` (null: nobody), and gives back its
-- one value as text. The role lasts only for the query, so pgTAP's own functions (which the app's
-- role can't see) run as the owner around it.
create function pg_temp.as_app(account text, query text)
returns text
language plpgsql
as $$
declare
  answer text;
begin
  perform set_config('request.jwt.claims',
    case when account is null then '{"role": "anon"}'
         else json_build_object('sub', account, 'role', 'authenticated')::text end,
    true);
  perform set_config('request.jwt.claim.sub', coalesce(account, ''), true);
  set local role hrizzup_app;
  execute query into answer;
  reset role;
  return answer;
end;
$$;

-- Signs `account` in (null: nobody) for the owner's own calls that follow, as the server's helper does.
create function pg_temp.sign_in(account text)
returns void
language plpgsql
as $$
begin
  perform set_config('request.jwt.claims',
    case when account is null then '{"role": "anon"}'
         else json_build_object('sub', account, 'role', 'authenticated')::text end,
    true);
  perform set_config('request.jwt.claim.sub', coalesce(account, ''), true);
end;
$$;

-- Who may do what ------------------------------------------------------------------------------

select has_table('private', 'admins', 'there is an admins table');
select ok(
  (select relrowsecurity from pg_catalog.pg_class where oid = 'private.admins'::regclass),
  'the admins table is locked (row-level security)'
);
select is_empty(
  $$select policyname from pg_catalog.pg_policies where schemaname = 'private' and tablename = 'admins'$$,
  'no policy opens the admins table to anyone'
);
select is_empty(
  $$select r.rolname from pg_catalog.pg_roles r
    where r.rolname in ('hrizzup_app', 'anon', 'authenticated', 'service_role')
      and pg_catalog.has_table_privilege(r.oid, 'private.admins'::regclass,
            'SELECT, INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER')$$,
  'no role the app or Supabase uses can read or write the admins table'
);
select ok(
  not pg_catalog.has_schema_privilege('hrizzup_app', 'private', 'USAGE'),
  'the app''s role cannot even see the private schema'
);
select is_empty(
  $$select r.rolname || ' may use ' || s.schema_name
    from (values ('admin'), ('private')) as s (schema_name)
    cross join pg_catalog.pg_roles r
    where r.rolname in ('anon', 'authenticated', 'service_role')
      and pg_catalog.has_schema_privilege(r.oid, s.schema_name, 'USAGE')$$,
  'Supabase''s own roles cannot even see the admin or private schemas'
);
select set_eq(
  $$select p.oid::regprocedure::text from pg_catalog.pg_proc p
    where p.pronamespace = 'admin'::regnamespace$$,
  array['admin.is_admin()'],
  'the admin schema holds the console''s one question, and nothing else'
);
select is_empty(
  $$select p.oid::regprocedure::text from pg_catalog.pg_proc p
    where p.pronamespace = 'admin'::regnamespace
      and not pg_catalog.has_function_privilege('hrizzup_app', p.oid, 'EXECUTE')$$,
  'the app''s role may ask each of the admin schema''s questions'
);
select is_empty(
  $$select r.rolname || ' may run ' || p.oid::regprocedure::text
    from pg_catalog.pg_proc p
    cross join pg_catalog.pg_roles r
    where p.pronamespace in ('admin'::regnamespace, 'private'::regnamespace)
      and r.rolname in ('anon', 'authenticated', 'service_role')
      and pg_catalog.has_function_privilege(r.oid, p.oid, 'EXECUTE')$$,
  'Supabase''s own roles may call none of them'
);
select is_empty(
  $$select p.oid::regprocedure::text from pg_catalog.pg_proc p
    where p.pronamespace = 'private'::regnamespace
      and pg_catalog.has_function_privilege('hrizzup_app', p.oid, 'EXECUTE')$$,
  'the app''s role may call nothing in the private schema'
);

-- An admin and someone who isn't, as the owner sets them up -------------------------------------

insert into auth.users (id, email) values
  ('00000000-0000-4000-8000-0000000000c1', 'ada@console.test'),
  ('00000000-0000-4000-8000-0000000000c2', 'raj@console.test');
insert into private.admins (user_id, note) values
  ('00000000-0000-4000-8000-0000000000c1', 'A test admin');

-- Everyone but an admin is refused --------------------------------------------------------------

select is(
  pg_temp.as_app('00000000-0000-4000-8000-0000000000c2', 'select admin.is_admin()'),
  'false',
  'someone who isn''t an admin is told so'
);
select throws_ok(
  $$select pg_temp.as_app('00000000-0000-4000-8000-0000000000c2',
      'select count(*) from private.admins')$$,
  '42501', null, 'the app''s role can''t read the admins table'
);
select throws_ok(
  $$select pg_temp.as_app('00000000-0000-4000-8000-0000000000c2',
      $q$insert into private.admins (user_id, note)
         values ('00000000-0000-4000-8000-0000000000c2', 'Me') returning user_id$q$)$$,
  '42501', null, 'the app''s role can''t make anyone an admin'
);
select is(
  pg_temp.as_app(null, 'select admin.is_admin()'),
  'false',
  'nobody signed in is an admin'
);

-- An admin is told so ------------------------------------------------------------------------------

select is(
  pg_temp.as_app('00000000-0000-4000-8000-0000000000c1', 'select admin.is_admin()'),
  'true',
  'an admin is told so'
);

-- The two private functions behind every admin call, run by their owner -----------------------------

select is(private.is_admin('00000000-0000-4000-8000-0000000000c1'), true,
  'private.is_admin: an account in the admins table is an admin');
select is(private.is_admin('00000000-0000-4000-8000-0000000000c2'), false,
  'private.is_admin: an account that isn''t in the table is not');
select is(private.is_admin('00000000-0000-4000-8000-0000000000c9'), false,
  'private.is_admin: an account nobody knows is not');
select is(private.is_admin(null), false, 'private.is_admin: no account is not an admin');

select pg_temp.sign_in('00000000-0000-4000-8000-0000000000c1');
select is(private.signed_in_admin(), '00000000-0000-4000-8000-0000000000c1'::uuid,
  'private.signed_in_admin: an admin signed in gets their own ID back');
select pg_temp.sign_in('00000000-0000-4000-8000-0000000000c2');
select throws_ok(
  'select private.signed_in_admin()',
  '42501', 'Only an admin may do this', 'private.signed_in_admin: someone who isn''t an admin is refused');
select pg_temp.sign_in(null);
select throws_ok(
  'select private.signed_in_admin()',
  '42501', 'Only an admin may do this', 'private.signed_in_admin: nobody signed in is refused');

select * from finish();
rollback;
