-- A permanent property of the database (the reset's M2, docs/reset/database.md, section 5.7): every
-- schema-qualified name in the body of one of our functions is an existing table, view, type or function.
-- A function's body isn't tracked as a dependency, so dropping or renaming something a body still names would
-- never be caught by the drop itself; this test is what catches it, in the Database check on every pull
-- request, against a fresh database built from the migrations. It reads the bodies of our plpgsql and sql
-- functions (every schema but public and Supabase's own) and looks up each `schema.name` they write, for our own
-- schemas and for the eight the reset removed, so a body that still names a removed one fails here. Rolled back.
begin;
create extension if not exists pgtap with schema extensions;
set local search_path = extensions, public;

select plan(1);

select is_empty($$
  with ours as (
    select p.oid::regprocedure::text as fn, p.prosrc
    from pg_catalog.pg_proc p join pg_catalog.pg_namespace n on n.oid = p.pronamespace
    join pg_catalog.pg_language l on l.oid = p.prolang
    where l.lanname in ('plpgsql', 'sql') and n.nspname <> 'public'
      and not private.is_managed_schema(n.nspname::text)
  ),
  named as (
    select o.fn, m[1] as nsp, m[2] as obj
    from ours o,
         regexp_matches(o.prosrc, '\m(social|keys|admin|private|agreement|auth_hooks|ledger|markets|trading|perps|'
                                  'prices|market_data|content|intake|identity|common|studio|brain)\.([a-z_][a-z0-9_]*)', 'g') as m
  )
  select distinct fn || ' names ' || nsp || '.' || obj
  from named
  where to_regnamespace(nsp) is null
     or (to_regclass(format('%I.%I', nsp, obj)) is null
         and to_regtype(format('%I.%I', nsp, obj)) is null
         and not exists (select 1 from pg_catalog.pg_proc q
                         where q.pronamespace = to_regnamespace(nsp) and q.proname = obj))
$$, 'every schema-qualified name in our functions'' bodies is an existing table, view, type or function');

select * from finish();
rollback;
