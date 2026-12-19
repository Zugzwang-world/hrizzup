-- Tests for migrations/*_identity_accounts.sql, who may call what (docs/design/data-model.md, sections 5.1 and 5.7; fact 20): the
-- app's role may run every function in schema identity whose name doesn't start with an underscore, and no helper;
-- Supabase's roles run none and can't see identity or common; every call runs as its owner, trusts no search path,
-- takes only built-in types and answers jsonb; every trigger function is a helper, runs as its owner and may be run by
-- no one else. These are properties, not lists, so a later function is held to them with no change here but the count of
-- the calls (6 here, 22 after P1.2b, 27 after P1.2c). Run by the Database check on every pull request against a fresh
-- database.
begin;
create extension if not exists pgtap with schema extensions;
set local search_path = extensions, public;

select plan(23);

select is_empty(
  $$select p.oid::regprocedure::text || ' can''t be run by the app''s role'
    from pg_catalog.pg_proc p
    where p.pronamespace = 'identity'::regnamespace and p.proname !~ '^_'
      and not pg_catalog.has_function_privilege('hrizzup_app', p.oid, 'EXECUTE')$$,
  'the app''s role may run every function in identity whose name doesn''t start with an underscore'
);
select is_empty(
  $$select p.oid::regprocedure::text || ' is a helper the app''s role can run'
    from pg_catalog.pg_proc p
    where p.pronamespace in ('identity'::regnamespace, 'common'::regnamespace) and p.proname ~ '^_'
      and pg_catalog.has_function_privilege('hrizzup_app', p.oid, 'EXECUTE')$$,
  'and no helper (a name starting with an underscore)'
);
select is(
  (select count(*)::int from pg_catalog.pg_proc p where p.pronamespace = 'identity'::regnamespace and p.proname !~ '^_'),
  6,
  'there are exactly 6 calls to hold to it (22 after P1.2b, 27 after P1.2c)'
);
select is_empty(
  $$select p.oid::regprocedure::text || ' can be run by the app''s role'
    from pg_catalog.pg_proc p
    where p.pronamespace = 'common'::regnamespace and pg_catalog.has_function_privilege('hrizzup_app', p.oid, 'EXECUTE')$$,
  'nothing in common is a call: the app''s role may run none of its functions'
);
select is_empty(
  $$select r.rolname || ' may run ' || p.oid::regprocedure::text
    from pg_catalog.pg_proc p
    cross join pg_catalog.pg_roles r
    where p.pronamespace in ('identity'::regnamespace, 'common'::regnamespace)
      and r.rolname in ('anon', 'authenticated', 'service_role')
      and pg_catalog.has_function_privilege(r.oid, p.oid, 'EXECUTE')$$,
  'Supabase''s own roles may run no function in identity or common'
);
select is_empty(
  $$select r.rolname || ' can see ' || n.nspname
    from pg_catalog.pg_namespace n
    cross join pg_catalog.pg_roles r
    where n.nspname in ('identity', 'common')
      and r.rolname in ('anon', 'authenticated', 'service_role', 'supabase_auth_admin')
      and pg_catalog.has_schema_privilege(r.oid, n.oid, 'USAGE')$$,
  'and can''t even see either schema (nor can Supabase Auth''s role, which commits when a sign-in is deleted)'
);
select is_empty(
  $$select format('%s: %s on %s', coalesce(a.grantee::regrole::text, 'everyone'), a.privilege_type, p.oid::regprocedure)
    from pg_catalog.pg_proc p
    cross join lateral aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) a
    where p.pronamespace in ('identity'::regnamespace, 'common'::regnamespace) and a.grantee = 0$$,
  'no function in identity or common is open to everyone (the rights are named, never left at their default)'
);
select is_empty(
  $$select format('%s on schema %s', a.privilege_type, n.nspname)
    from pg_catalog.pg_namespace n
    cross join lateral aclexplode(coalesce(n.nspacl, acldefault('n', n.nspowner))) a
    where n.nspname in ('identity', 'common') and a.grantee = 0$$,
  'nor either schema'
);
select is_empty(
  $$select p.oid::regprocedure::text
    from pg_catalog.pg_proc p
    where p.pronamespace = 'identity'::regnamespace and p.proname !~ '^_'
      and not (p.prosecdef and p.proconfig @> array['search_path=""'])$$,
  'every call in identity runs as its owner and trusts no search path'
);
select is_empty(
  $$select p.oid::regprocedure::text || ' takes ' || t::regtype::text
    from pg_catalog.pg_proc p
    cross join lateral unnest(p.proargtypes::oid[]) t
    where p.pronamespace = 'identity'::regnamespace and p.proname !~ '^_'
      and t not in ('text'::regtype, 'uuid'::regtype, 'bytea'::regtype, 'jsonb'::regtype,
                    'integer'::regtype, 'boolean'::regtype)$$,
  'a call takes only built-in types (the app''s role can''t reach common''s own)'
);
select is_empty(
  $$select p.oid::regprocedure::text || ' answers ' || p.prorettype::regtype::text
    from pg_catalog.pg_proc p
    where p.pronamespace = 'identity'::regnamespace and p.proname !~ '^_'
      and p.prorettype <> 'jsonb'::regtype$$,
  'and answers jsonb'
);

-- Trigger functions (fact 20): a deferred check fires at commit as whichever role commits, which can't read these tables.
select is_empty(
  $$select p.oid::regprocedure::text
    from pg_catalog.pg_proc p
    where p.pronamespace in ('identity'::regnamespace, 'common'::regnamespace) and p.prorettype = 'trigger'::regtype
      and p.proname !~ '^_'$$,
  'no trigger function is a call: each starts with an underscore'
);
select is_empty(
  $$select p.oid::regprocedure::text
    from pg_catalog.pg_proc p
    where p.pronamespace = 'identity'::regnamespace and p.prorettype = 'trigger'::regtype
      and not (p.prosecdef and p.proconfig @> array['search_path=""'])$$,
  'every trigger function in identity runs as its owner and trusts no search path'
);
select isnt_empty(
  $$select p.proname from pg_catalog.pg_proc p
    where p.pronamespace = 'identity'::regnamespace and p.prorettype = 'trigger'::regtype$$,
  '... and there are some, so that is not an empty promise'
);
select is_empty(
  $$select format('%s may run %s', coalesce(a.grantee::regrole::text, 'everyone'), p.oid::regprocedure)
    from pg_catalog.pg_proc p
    cross join lateral aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) a
    where p.pronamespace = 'identity'::regnamespace and p.prorettype = 'trigger'::regtype
      and a.grantee <> p.proowner$$,
  'and no role but its owner may run a trigger function'
);
select is_empty(
  $$select p.oid::regprocedure::text || ' has no comment'
    from pg_catalog.pg_proc p
    where p.pronamespace in ('identity'::regnamespace, 'common'::regnamespace)
      and coalesce(pg_catalog.obj_description(p.oid, 'pg_proc'), '') = ''$$,
  'every function in identity and common says in plain words what it is for (a comment on each)'
);

-- Tables: nobody has any right on them, and each is locked.
select is_empty(
  $$select format('%s on %s', coalesce(a.grantee::regrole::text, 'everyone'), c.oid::regclass)
    from pg_catalog.pg_class c
    cross join lateral aclexplode(coalesce(c.relacl, acldefault('r', c.relowner))) a
    where c.relnamespace in ('identity'::regnamespace, 'common'::regnamespace) and c.relkind in ('r', 'p', 'S', 'v', 'm')
      and a.grantee <> c.relowner$$,
  'no role has any right on any table of either schema'
);
select is_empty(
  $$select r.rolname || ' on ' || c.oid::regclass
    from pg_catalog.pg_class c cross join pg_catalog.pg_roles r
    where c.relnamespace in ('identity'::regnamespace, 'common'::regnamespace) and c.relkind = 'r'
      and r.rolname in ('hrizzup_app', 'anon', 'authenticated', 'service_role', 'supabase_auth_admin')
      and (pg_catalog.has_table_privilege(r.oid, c.oid, 'SELECT') or pg_catalog.has_table_privilege(r.oid, c.oid, 'INSERT')
           or pg_catalog.has_table_privilege(r.oid, c.oid, 'UPDATE') or pg_catalog.has_table_privilege(r.oid, c.oid, 'DELETE'))$$,
  'the app''s role and Supabase''s own can neither read nor write one'
);
select is_empty(
  $$select table_name from private.unprotected_tables()$$,
  'every table in the database has row-level security on'
);
select is(
  (select count(*)::integer from pg_catalog.pg_class c
   where c.relnamespace in ('identity'::regnamespace, 'common'::regnamespace) and c.relkind = 'r' and c.relrowsecurity),
  (select count(*)::integer from pg_catalog.pg_class c
   where c.relnamespace in ('identity'::regnamespace, 'common'::regnamespace) and c.relkind = 'r'),
  'including each table of identity and common'
);

-- What the app's role holds, exactly: use of identity (never of common) and execute on the six calls, nothing else.
select is(
  (select array[pg_catalog.has_schema_privilege('hrizzup_app', 'identity', 'USAGE')::text,
                pg_catalog.has_schema_privilege('hrizzup_app', 'common', 'USAGE')::text]),
  array['true', 'false'],
  'the app''s role may use schema identity and not schema common'
);

select is(
  (select count(*)::integer
   from pg_catalog.pg_proc p
   cross join lateral aclexplode(p.proacl) a
   where p.pronamespace in ('identity'::regnamespace, 'common'::regnamespace)
     and a.grantee = 'hrizzup_app'::regrole and a.privilege_type = 'EXECUTE'),
  (select count(*)::integer from pg_catalog.pg_proc p where p.pronamespace = 'identity'::regnamespace and p.proname !~ '^_'),
  'and it holds EXECUTE on exactly the calls: nothing granted that isn''t one, nothing left out'
);
select is(
  (select count(*)::integer
   from pg_catalog.pg_namespace n
   cross join lateral aclexplode(n.nspacl) a
   where n.nspname in ('identity', 'common') and a.grantee = 'hrizzup_app'::regrole),
  1,
  'and one right on the schemas: usage on identity'
);

select * from finish();
rollback;
