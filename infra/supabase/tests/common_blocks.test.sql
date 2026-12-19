-- Tests for migrations/*_identity_accounts.sql, schema `common` (docs/design/data-model.md, sections 4.1 and 5.2): the shared
-- building blocks of the new product are exact copies of the kept ones, and work. The copies are pinned equal to their
-- originals (the domains' constraints, `passes_code_checks`, `uuid7`, `_replay` and `_remember`) for as long as both
-- exist, so a later change to one can't leave the other behind unnoticed. Run by the Database check on every pull
-- request against a fresh database; everything runs in a transaction that is rolled back.
begin;
create extension if not exists pgtap with schema extensions;
set local search_path = extensions, public;

select plan(30);

-- A made-up request ID, different for each n.
create function pg_temp.req(n integer)
returns uuid
language sql
as $$ select ('00000000-0000-4000-8000-' || lpad(n::text, 12, '0'))::uuid $$;

-- The domains: same constraints, by name, with the same definitions once the schema names are swapped -------------------

select is(
  (select jsonb_object_agg(c.conname, replace(pg_get_constraintdef(c.oid), 'agreement.', 'common.'))
   from pg_constraint c where c.contypid = 'agreement.one_line'::regtype),
  (select jsonb_object_agg(c.conname, pg_get_constraintdef(c.oid))
   from pg_constraint c where c.contypid = 'common.one_line'::regtype),
  'common.one_line has the same constraints as agreement.one_line, by name and by definition'
);
select is(
  (select jsonb_object_agg(c.conname, replace(pg_get_constraintdef(c.oid), 'agreement.', 'common.'))
   from pg_constraint c where c.contypid = 'agreement.plain_text'::regtype),
  (select jsonb_object_agg(c.conname, pg_get_constraintdef(c.oid))
   from pg_constraint c where c.contypid = 'common.plain_text'::regtype),
  'common.plain_text has the same constraints as agreement.plain_text, by name and by definition'
);
select is(
  (select count(*)::integer from pg_constraint c where c.contypid in ('common.one_line'::regtype, 'common.plain_text'::regtype)),
  6,
  '... three each: the pattern, the code checks and the length'
);
select is(
  (select array[obj_description('common.one_line'::regtype, 'pg_type'), obj_description('common.plain_text'::regtype, 'pg_type')]),
  (select array[obj_description('agreement.one_line'::regtype, 'pg_type'), obj_description('agreement.plain_text'::regtype, 'pg_type')]),
  '... with the same comments'
);
select is(
  (select array[t.typbasetype::regtype::text, t.typnotnull::text, coalesce(t.typdefault, '')]
   from pg_type t where t.oid = 'common.one_line'::regtype),
  (select array[t.typbasetype::regtype::text, t.typnotnull::text, coalesce(t.typdefault, '')]
   from pg_type t where t.oid = 'agreement.one_line'::regtype),
  'the domain itself is the same (base type, null rule, default)'
);

-- The domains work as the originals do ------------------------------------------------------------------------------------

select lives_ok(
  $$select 'Zoë 🌸'::common.one_line, 'مرحبا بالعالم'::common.one_line, 'שלום עולם'::common.one_line$$,
  'common.one_line accepts emoji and right-to-left letters'
);
select throws_ok(
  $$select ('ab' || chr(8238) || 'cd')::common.one_line$$, '23514', null,
  'but refuses a direction-override character (U+202E)'
);
select throws_ok($$select 'ab '::common.one_line$$, '23514', null, 'a trailing space');
select throws_ok($$select E'ab\ncd'::common.one_line$$, '23514', null, 'a line break');
select lives_ok($$select E'ab\ncd'::common.plain_text$$, 'common.plain_text allows a line break inside');
select throws_ok($$select E'ab\n'::common.plain_text$$, '23514', null, 'but not at the end');

-- The functions: the same definitions -------------------------------------------------------------------------------------

select is(
  (select array[p.prosrc, p.provolatile::text, p.proisstrict::text, p.proparallel::text, p.proconfig::text, p.prosecdef::text]
   from pg_proc p where p.oid = 'common.passes_code_checks(text)'::regprocedure),
  (select array[p.prosrc, p.provolatile::text, p.proisstrict::text, p.proparallel::text, p.proconfig::text, p.prosecdef::text]
   from pg_proc p where p.oid = 'agreement.passes_code_checks(text)'::regprocedure),
  'common.passes_code_checks has the same source and settings as agreement.passes_code_checks'
);
select is(
  (select array[p.prosrc, p.provolatile::text, p.proisstrict::text, p.proparallel::text, p.proconfig::text, p.prosecdef::text]
   from pg_proc p where p.oid = 'common.uuid7()'::regprocedure),
  (select array[p.prosrc, p.provolatile::text, p.proisstrict::text, p.proparallel::text, p.proconfig::text, p.prosecdef::text]
   from pg_proc p where p.oid = 'social._uuid7()'::regprocedure),
  'common.uuid7 has the same source and settings as social._uuid7'
);
select is(
  (select replace(replace(p.prosrc, 'social.requests', 'common.requests'), 'HZS27', 'HZC01')
   from pg_proc p where p.oid = 'social._replay(uuid, uuid, text, jsonb)'::regprocedure),
  (select p.prosrc from pg_proc p where p.oid = 'common._replay(uuid, uuid, text, jsonb)'::regprocedure),
  'common._replay is social._replay on common.requests, answering HZC01'
);
select is(
  (select replace(p.prosrc, 'social.requests', 'common.requests')
   from pg_proc p where p.oid = 'social._remember(uuid, uuid, text, jsonb, jsonb)'::regprocedure),
  (select p.prosrc from pg_proc p where p.oid = 'common._remember(uuid, uuid, text, jsonb, jsonb)'::regprocedure),
  'common._remember is social._remember on common.requests'
);

-- uuid7 ---------------------------------------------------------------------------------------------------------------------

create temporary table made_ids on commit drop as
  select common.uuid7() as id from generate_series(1, 1000);
select is((select count(distinct id)::integer from made_ids), 1000, '1,000 common.uuid7() are all different');
select is(
  (select count(*)::integer from made_ids where uuid_extract_version(id) = 7 and (id::text ~ '^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$')),
  1000,
  '... all version 7, with the RFC variant'
);
select ok(
  (select bool_and(abs(extract(epoch from clock_timestamp())
                       - ('x' || left(replace(id::text, '-', ''), 12))::bit(48)::bigint / 1000.0) < 5)
   from made_ids),
  '... and their first 48 bits are the time now, in milliseconds'
);

-- Across milliseconds the order is the time's: ten IDs, a couple of milliseconds apart, sort the way they were made.
create temporary table spaced_ids (n integer, id uuid) on commit drop;
do $$
begin
  for i in 1..10 loop
    insert into spaced_ids values (i, common.uuid7());
    perform pg_sleep(0.003);
  end loop;
end;
$$;
select is(
  (select array_agg(n order by id) from spaced_ids),
  (select array_agg(n order by n) from spaced_ids),
  'IDs made in different milliseconds sort in the order they were made'
);
select ok(
  (select bool_and(left(a.id::text, 13) < left(b.id::text, 13)) from spaced_ids a join spaced_ids b on b.n = a.n + 1),
  '... by their first 48 bits alone'
);

-- common.requests: replay and remember ----------------------------------------------------------------------------------------

select is(
  common._replay(pg_temp.req(1), pg_temp.req(2), 'identity.create_account', '{"a": 1}'),
  null,
  'a request ID that was never used replays nothing'
);
select lives_ok(
  $$select common._remember(pg_temp.req(1), pg_temp.req(2), 'identity.create_account', '{"a": 1}', '{"made": true}')$$,
  'a write remembers its answer'
);
select is(
  common._replay(pg_temp.req(1), pg_temp.req(2), 'identity.create_account', '{"a": 1}'),
  '{"made": true}'::jsonb,
  'the same input under the same ID answers the stored result'
);
select is(
  common._replay(pg_temp.req(1), pg_temp.req(2), 'identity.create_account', '{"a": 1}'),
  common._replay(pg_temp.req(1), pg_temp.req(2), 'identity.create_account', '{"a":    1}'),
  '... however the input is spaced (it is hashed as jsonb)'
);
select throws_ok(
  $$select common._replay('00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000002', 'identity.create_account', '{"a": 2}')$$,
  'HZC01', 'This request ID was already used for a different request',
  'another input under the same ID is refused (HZC01)'
);
select throws_ok(
  $$select common._replay('00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000002', 'identity.rename_account', '{"a": 1}')$$,
  'HZC01', null,
  'and so is another call'
);
select is(
  common._replay(pg_temp.req(9), pg_temp.req(2), 'identity.create_account', '{"a": 1}'),
  null,
  'another actor with the same ID has its own: nothing to replay'
);
select throws_ok(
  $$insert into common.requests (actor, request_id, call, params_hash, result)
    values ('00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000003', 'create_account', '\x0000000000000000000000000000000000000000000000000000000000000001', '{}')$$,
  '23514', null,
  'a request''s call is a schema and a call, like identity.publish: a bare call name is refused'
);
select lives_ok(
  $$select common._remember('00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000002', 'identity.create_account', '{"a": 1}', '{"made": "again"}')$$,
  'remembering an ID twice replaces the answer (so the callers replay before and after their lock)'
);
select is(
  (select count(*)::integer from common.requests where actor = pg_temp.req(1)),
  1,
  '... and keeps one row'
);

select * from finish();
rollback;
