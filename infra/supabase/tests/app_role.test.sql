-- Tests for the app's own database role, `hrizzup_app` (migrations/20261109115245_markets_books.sql made it;
-- the other tests run their calls as it). These three assertions were moved here, unchanged, from
-- markets_books.test.sql when the reset removed the markets' books. Run by the "Database check" on every pull
-- request against a fresh database built from the migrations. Rolled back.
begin;
create extension if not exists pgtap with schema extensions;
set local search_path = extensions, public;

select plan(3);

select has_role('hrizzup_app', 'the app has its own role');
select ok(
  not (select rolcanlogin or rolsuper or rolbypassrls or rolcreaterole or rolcreatedb
       from pg_catalog.pg_roles where rolname = 'hrizzup_app'),
  'the app''s role cannot log in, and has no special powers'
);
select ok(
  pg_catalog.pg_has_role('postgres', 'hrizzup_app', 'SET'),
  'the server (logged in as postgres) can switch to the app''s role'
);

select * from finish();
rollback;
