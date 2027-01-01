-- Tests for migrations/*_studio_drafts.sql (docs/design/studio-database.md): who may do what, whose a draft is, steps, files, stills, the
-- trash and the daily tidy. Run by the Database check on every pull request.
begin;
create extension if not exists pgtap with schema extensions;
set local search_path = extensions, public;

-- One query as the app's own role: signed in as `account` (null: nobody), with an API key's ID (null: none). Its one value as text.
create function pg_temp.as_app(account text, api_key text, query text) returns text language plpgsql as $$
declare answer text;
begin
  perform set_config('request.jwt.claims', case when account is null then '{"role": "anon"}'
    else json_build_object('sub', account, 'role', 'authenticated')::text end, true);
  perform set_config('request.jwt.claim.sub', coalesce(account, ''), true);
  perform set_config('hrizzup.api_key', coalesce(api_key, ''), true);
  set local role hrizzup_app;
  execute query into answer;
  reset role;
  perform set_config('hrizzup.api_key', '', true);
  return answer;
end; $$;
create function pg_temp.refusal(account text, api_key text, query text) returns text[] language plpgsql as $$
declare state text; info text; hint text;
begin
  perform pg_temp.as_app(account, api_key, query);
  return array['ok', null, null];
exception when others then
  get stacked diagnostics state = returned_sqlstate, info = pg_exception_detail, hint = pg_exception_hint;
  reset role;
  perform set_config('hrizzup.api_key', '', true);
  return array[state, nullif(info, ''), nullif(hint, '')];
end; $$;
create function pg_temp.uid(n integer) returns text language sql as $$ select case when n is null then null else '00000000-0000-4000-8000-0000005d' || lpad(n::text, 4, '0') end $$;
create function pg_temp.q(who integer, query text) returns jsonb language sql as $$ select pg_temp.as_app(pg_temp.uid(who), null, 'select (' || query || ')::text')::jsonb $$;
create function pg_temp.err(who integer, query text) returns text[] language sql as $$ select pg_temp.refusal(pg_temp.uid(who), null, 'select (' || query || ')::text') $$;
create function pg_temp.code(who integer, query text) returns text language sql as $$ select (pg_temp.err(who, query))[1] $$;
create function pg_temp.refused_by(query text) returns text language plpgsql as $$
declare cn text;
begin execute query; return 'ok';
exception when others then get stacked diagnostics cn = constraint_name; return sqlstate || '/' || coalesce(cn, ''); end; $$;
-- A browser's secret, as its hash; as SQL text (null: none).
create function pg_temp.h(n integer) returns bytea language sql as $$ select case when n is null then null else sha256(convert_to('browser ' || n, 'UTF8')) end $$;
create function pg_temp.hq(n integer) returns text language sql as $$ select case when n is null then 'null::bytea' else quote_literal(pg_temp.h(n)::text) || '::bytea' end $$;
-- A page's ID, a file's, a document's, a still's name.
create function pg_temp.pid(n integer) returns text language sql as $$ select 'p_' || lpad(n::text, 12, '0') $$;
create function pg_temp.fid(n integer) returns text language sql as $$ select 'f_' || lpad(n::text, 16, '0') $$;
create function pg_temp.did(n integer) returns text language sql as $$ select 'd_' || lpad(n::text, 16, '0') $$;
create function pg_temp.sname(n integer) returns text language sql as $$ select lpad(to_hex(n), 32, '0') $$;
create function pg_temp.doc(name text, more jsonb default '{}') returns jsonb language sql as $$
  select jsonb_build_object('v', 2, 'kind', 'person', 'name', name, 'line', '', 'things', '[]'::jsonb) || more $$;
create function pg_temp.start(who integer, browser integer, page integer, name text default 'A page', more jsonb default '{}', files text default '{}') returns jsonb language sql as $$
  select pg_temp.q(who, format('studio.page_start(%L, %s, ''mine'', %L::jsonb, null, null, %L::text[])', pg_temp.pid(page), pg_temp.hq(browser), pg_temp.doc(name, more)::text, files)) $$;
create function pg_temp.step(ref text, says text default 'Changed the name', ops jsonb default '[{"do": "set", "at": "name", "to": "x"}]', more jsonb default '{}') returns jsonb language sql as $$
  select jsonb_build_object('ref', ref, 'who', 'hand', 'says', says, 'ops', ops, 'back', '[{"do": "set", "at": "name", "to": "y"}]'::jsonb) || more $$;
create function pg_temp.write_sql(browser integer, page integer, was bigint, doc jsonb, variadic steps jsonb[]) returns text language sql as $$
  select format('studio.steps_write(%L, %s, %s, %L::jsonb, %L::jsonb)', pg_temp.pid(page), pg_temp.hq(browser), was, doc::text, to_jsonb(steps)::text) $$;
select plan(221);

insert into auth.users (id, email, email_confirmed_at)
select pg_temp.uid(n)::uuid, 'person' || n || '@studio.test', now() from generate_series(1, 9) n;

-- A. Rights: properties, not lists ------------------------------------------------------------------------------------------------
select is_empty($$select w from unnest(array['page_start', 'page_get', 'page_list', 'page_keep', 'page_beside', 'page_delete', 'steps_write', 'steps_since', 'steps_list', 'steps_pick', 'files_known', 'file_add', 'file_here', 'still_want', 'still_done', 'trash_take', 'trash_done']) w where not exists (select 1 from pg_proc p where p.pronamespace = 'studio'::regnamespace and p.proname = w)$$, 'the seventeen calls are there');
select is_empty($$select p.oid::regprocedure::text from pg_proc p where p.pronamespace = 'studio'::regnamespace and p.proname !~ '^_' and not has_function_privilege('hrizzup_app', p.oid, 'EXECUTE')$$, 'the app''s role may run every call');
select is_empty($$select p.oid::regprocedure::text from pg_proc p where p.pronamespace = 'studio'::regnamespace and p.proname ~ '^_' and has_function_privilege('hrizzup_app', p.oid, 'EXECUTE')$$, 'and no helper');
select is_empty($$select r.rolname || p.oid::regprocedure::text from pg_proc p cross join pg_roles r where p.pronamespace = 'studio'::regnamespace and r.rolname in ('anon', 'authenticated', 'service_role') and has_function_privilege(r.oid, p.oid, 'EXECUTE')$$, 'Supabase''s roles may run nothing');
select is_empty($$select r.rolname from pg_roles r where r.rolname in ('anon', 'authenticated', 'service_role', 'supabase_auth_admin') and has_schema_privilege(r.oid, 'studio', 'USAGE')$$, 'nor see the schema');
select is_empty($$select p.oid::regprocedure::text from pg_proc p where p.pronamespace = 'studio'::regnamespace and p.proname !~ '^_' and (not p.prosecdef or p.prorettype <> 'jsonb'::regtype)$$, 'every call runs as its owner and answers jsonb');
select is_empty($$select p.oid::regprocedure::text from pg_proc p where p.pronamespace = 'studio'::regnamespace and coalesce(array_to_string(p.proconfig, ','), '') !~ 'search_path=("")?$'$$, 'every function trusts no search path');
select is_empty($$select p.oid::regprocedure::text from pg_proc p cross join lateral unnest(p.proargtypes) a join pg_type t on t.oid = a where p.pronamespace = 'studio'::regnamespace and p.proname !~ '^_' and t.typnamespace <> 'pg_catalog'::regnamespace$$, 'every call takes built-in types only');
select is_empty($$select p.oid::regprocedure::text from pg_proc p where p.pronamespace = 'studio'::regnamespace and p.prorettype = 'trigger'::regtype and not p.prosecdef$$, 'every trigger function runs as its owner');
select is_empty($$select c.relname from pg_class c where c.relnamespace = 'studio'::regnamespace and c.relkind = 'r' and not c.relrowsecurity$$, 'every table has row-level security');
select is_empty($$select c.relname from pg_policy p join pg_class c on c.oid = p.polrelid where c.relnamespace = 'studio'::regnamespace$$, 'and no policy');
select is_empty($$select c.relname, r.rolname from pg_class c cross join pg_roles r where c.relnamespace = 'studio'::regnamespace and c.relkind = 'r' and r.rolname in ('anon', 'authenticated', 'service_role', 'hrizzup_app') and has_table_privilege(r.oid, c.oid, 'SELECT, INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER')$$, 'and no rights for any role');
select is_empty($$select c.conrelid::regclass::text || ' ' || c.conname from pg_constraint c where c.contype = 'f' and c.connamespace = 'studio'::regnamespace
  and not exists (select 1 from pg_index i where i.indrelid = c.conrelid and i.indpred is null and c.conkey @> array[i.indkey[0]])
  and not exists (select 1 from pg_index i where i.indrelid = c.conrelid and i.indkey[0] = c.conkey[1] and pg_get_expr(i.indpred, i.indrelid) like '%IS NOT NULL%')$$, 'every foreign key has an index');
select is_empty($$select p.oid::regprocedure::text from pg_proc p where p.pronamespace = 'studio'::regnamespace and obj_description(p.oid, 'pg_proc') is null$$, 'every function says what it does');
select is((select count(*)::int from identity.usernames where state = 'reserved' and name in ('market', 'messages', 'gift', 'meet')), 4, 'the four words are kept');

-- B. Starting -----------------------------------------------------------------------------------------------------------------------
select is(pg_temp.start(null, 1, 1, 'Mali'), '{"id": "p_000000000001", "rev": 0}', 'a browser starts a draft');
select is(pg_temp.start(null, 1, 1, 'Something else'), '{"id": "p_000000000001", "rev": 0}', 'the same ID again starts nothing');
select is((select doc ->> 'name' from studio.pages where id = pg_temp.pid(1)), 'Mali', 'and changes nothing');
select is(pg_temp.code(null, format('studio.page_start(%L, %s, ''mine'', %L::jsonb, null, null, null)', pg_temp.pid(1), pg_temp.hq(2), pg_temp.doc('X')::text)), '22023', 'somebody else''s ID can''t be taken');
select is(pg_temp.start(1, 1, 2, 'Tom'), '{"id": "p_000000000002", "rev": 0}', 'a signed-in person starts a page');
select is((select array[user_id::text, owner_hash::text] from studio.pages where id = pg_temp.pid(2)), array[pg_temp.uid(1), null], 'it is theirs, not the browser''s');
select is(pg_temp.code(null, format('studio.page_start(%L, null, ''mine'', %L::jsonb, null, null, null)', pg_temp.pid(3), pg_temp.doc('X')::text)), '42501', 'nobody, without a secret, starts nothing');
select is(pg_temp.code(null, format('studio.page_start(%L, ''\x00''::bytea, ''mine'', %L::jsonb, null, null, null)', pg_temp.pid(3), pg_temp.doc('X')::text)), '22023', 'a secret is a 32-byte hash');
select is(pg_temp.code(null, format('studio.page_start(%L, %s, ''example'', %L::jsonb, null, null, null)', pg_temp.pid(3), pg_temp.hq(1), pg_temp.doc('X')::text)), '22023', 'an example is nobody''s to start');
select is(pg_temp.code(null, format('studio.page_start(%L, %s, ''mine'', ''{"v": 1}''::jsonb, null, null, null)', pg_temp.pid(3), pg_temp.hq(1))), '22023', 'format 2 only');
select is(pg_temp.code(null, format('studio.page_start(%L, %s, ''mine'', %L::jsonb, null, null, null)', pg_temp.pid(3), pg_temp.hq(1), pg_temp.doc('X', jsonb_build_object('line', repeat('a', 410000)))::text)), '22023', 'nothing over the limit');
select is(pg_temp.code(null, format('studio.page_start(%L, %s, ''mine'', %L::jsonb, ''[]''::jsonb, null, null)', pg_temp.pid(3), pg_temp.hq(1), pg_temp.doc('X')::text)), '22023', 'the answers are an object');
select is((pg_temp.refusal(pg_temp.uid(1), '00000000-0000-4000-8000-00000000abcd', format('select studio.page_get(%L, null)::text', pg_temp.pid(2))))[1], '42501', 'a request signed with a key is refused');
update studio.settings set drafts_per_browser_max = 2, pages_per_person_max = 2;
select pg_temp.start(null, 1, 4);
select is(pg_temp.err(null, format('studio.page_start(%L, %s, ''mine'', %L::jsonb, null, null, null)', pg_temp.pid(5), pg_temp.hq(1), pg_temp.doc('X')::text)), array['HZB01', 'drafts', '2'], 'a browser has so many drafts');
select pg_temp.start(1, 1, 6);
select is(pg_temp.err(1, format('studio.page_start(%L, %s, ''mine'', %L::jsonb, null, null, null)', pg_temp.pid(7), pg_temp.hq(1), pg_temp.doc('X')::text)), array['HZB01', 'pages', '2'], 'a person has so many pages');
update studio.settings set drafts_per_browser_max = 20, pages_per_person_max = 50, drafts_per_hour_max = 2;
select is(pg_temp.err(null, format('studio.page_start(%L, %s, ''mine'', %L::jsonb, null, null, null)', pg_temp.pid(8), pg_temp.hq(8), pg_temp.doc('X')::text)), array['HZB02', 'drafts_per_hour', null], 'the brake on unsigned drafts, whoever asks');
select is(pg_temp.start(2, 8, 8), '{"id": "p_000000000008", "rev": 0}', 'never holds back somebody signed in');
update studio.settings set drafts_per_hour_max = 2000;

-- C. Nobody reads or changes another's: every call, five strangers -------------------------------------------------------------------
create temp table calls (name text, sql text);
insert into calls values
  ('page_get', 'studio.page_get(%1$L, %2$s)'), ('page_beside', 'studio.page_beside(%1$L, %2$s, ''{"no": []}''::jsonb)'), ('page_delete', 'studio.page_delete(%1$L, %2$s)'),
  ('steps_write', 'studio.steps_write(%1$L, %2$s, 0, ''{"v": 2}''::jsonb, ''[{"ref": "abcd", "who": "hand", "says": "x", "ops": [], "back": []}]''::jsonb)'),
  ('steps_since', 'studio.steps_since(%1$L, %2$s, 0)'), ('steps_list', 'studio.steps_list(%1$L, %2$s, null, 10)'), ('steps_pick', 'studio.steps_pick(%1$L, %2$s, ''{1}'')'),
  ('file_add', 'studio.file_add(%1$L, %2$s, ''f_9999999999999999'', ''picture'', 10)'),
  ('file_here', 'studio.file_here(%1$L, %2$s, ''f_9999999999999999'', 10, ''{}''::jsonb, ''{studio/f_9999999999999999/320}'')'),
  ('still_want', 'studio.still_want(%1$L, %2$s, ''{}'', 1)');
grant select on calls to public;
select is((select count(*)::int from calls), (select count(*)::int from pg_proc p where p.pronamespace = 'studio'::regnamespace and p.proname !~ '^_' and p.proargnames[1] = 'page' and p.proargnames[2] = 'owner' and p.proname <> 'page_start' and p.proname in (select name from calls)), 'the list below is of calls that exist');
select is(pg_temp.code(null, format(c.sql, pg_temp.pid(1), pg_temp.hq(2))), '42501', c.name || ': another browser') from calls c;
select is(pg_temp.code(3, format(c.sql, pg_temp.pid(1), pg_temp.hq(null))), '42501', c.name || ': somebody signed in, without this browser''s secret') from calls c;
select is(pg_temp.code(3, format(c.sql, pg_temp.pid(2), pg_temp.hq(1))), '42501', c.name || ': another person, in the browser it was made in') from calls c;
select is(pg_temp.code(null, format(c.sql, pg_temp.pid(2), pg_temp.hq(1))), '42501', c.name || ': nobody signed in, in the browser it was made in') from calls c;
select is(pg_temp.code(null, format(c.sql, pg_temp.pid(1), pg_temp.hq(null))), '42501', c.name || ': nobody at all') from calls c;
select is(pg_temp.code(1, format(c.sql, pg_temp.pid(99), pg_temp.hq(1))), 'P0002', c.name || ': there is no such page') from calls c;
select is((select count(*)::int from studio.pages where id like 'p\_0000000%'), 5, 'and nothing went');

-- D. Reading, listing, keeping ----------------------------------------------------------------------------------------------------------
select is(pg_temp.q(null, format('studio.page_get(%L, %s)', pg_temp.pid(1), pg_temp.hq(1))) - array['ends_at', 'made_at', 'touched_at'], jsonb_build_object('id', pg_temp.pid(1), 'sort', 'mine', 'rev', 0, 'doc', pg_temp.doc('Mali'), 'started', null, 'made_from', null, 'beside', '{}'::jsonb, 'kept', false, 'live', null, 'gift', null, 'files', '{}'::jsonb, 'stills', '{}'::jsonb), 'its owner reads all of it');
update studio.pages set touched_at = now() - interval '20 days' where id = pg_temp.pid(1);
select pg_temp.q(null, format('studio.page_get(%L, %s)', pg_temp.pid(1), pg_temp.hq(1)));
select ok((select touched_at > now() - interval '1 minute' from studio.pages where id = pg_temp.pid(1)), 'opening a draft counts as touching it');
select is(jsonb_path_query_array(pg_temp.q(null, format('studio.page_list(%s)', pg_temp.hq(1))), '$.pages[*].id'), '["p_000000000001", "p_000000000004"]', 'a browser lists its drafts, last touched first');
select is(jsonb_path_query_array(pg_temp.q(1, format('studio.page_list(%s)', pg_temp.hq(1))), '$.pages[*].kept'), '[false, true, false, true]', 'a person lists their pages, and this browser''s drafts');
select is(pg_temp.q(null, 'studio.page_list(null)'), '{"pages": [], "given": []}', 'nobody lists nothing');
select is(pg_temp.code(null, format('studio.page_keep(%s)', pg_temp.hq(1))), '42501', 'keeping needs somebody signed in');
select is(pg_temp.q(3, format('studio.page_keep(%s)', pg_temp.hq(1))), '{"kept": ["p_000000000001", "p_000000000004"], "purge": {"account": null, "names": [], "directory": false}}', 'they take this browser''s drafts');
select is(pg_temp.code(null, format('studio.page_get(%L, %s)', pg_temp.pid(1), pg_temp.hq(1))), '42501', 'and the browser''s secret opens them no more');
select is(pg_temp.q(3, format('studio.page_get(%L, null)', pg_temp.pid(1))) -> 'ends_at', 'null', 'a kept page has no end');
select is(pg_temp.q(3, format('studio.page_keep(%s)', pg_temp.hq(1))), '{"kept": [], "purge": {"account": null, "names": [], "directory": false}}', 'a second time there is nothing to take');
select is(pg_temp.q(3, format('studio.page_beside(%L, null, ''{"no": ["idea_1"], "seen": true}''::jsonb)', pg_temp.pid(1))), '{"beside": {"no": ["idea_1"], "seen": true}}', 'something is remembered beside a page');
select is(pg_temp.q(3, format('studio.page_beside(%L, null, ''{"no": ["idea_1", "idea_2"], "seen": null}''::jsonb)', pg_temp.pid(1))), '{"beside": {"no": ["idea_1", "idea_2"]}}', 'a key takes the place of the old one, null takes it away');
select is(pg_temp.q(3, format('studio.page_get(%L, null)', pg_temp.pid(1))) -> 'beside', '{"no": ["idea_1", "idea_2"]}', 'its owner reads it');
select is((select rev from studio.pages where id = pg_temp.pid(1)), 0::bigint, 'and the page itself hasn''t changed');
select is((pg_temp.err(3, format('studio.page_beside(%L, null, %L::jsonb)', pg_temp.pid(1), jsonb_build_object('no', repeat('a', 17000))::text)))[1:2], array['HZB01', 'beside_bytes'], 'there is only so much room');
select is(pg_temp.code(3, format('studio.page_beside(%L, null, ''[]''::jsonb)', pg_temp.pid(1))), '22023', 'and it is an object');

-- E. Steps ------------------------------------------------------------------------------------------------------------------------------
select pg_temp.start(null, 5, 20, 'Zero');
select is(pg_temp.q(null, pg_temp.write_sql(5, 20, 0, pg_temp.doc('One'), pg_temp.step('ref_0001'))), '{"ok": true, "rev": 1, "refs": {"ref_0001": 1}}', 'a step is written');
select is(pg_temp.q(null, pg_temp.write_sql(5, 20, 0, pg_temp.doc('Never'), pg_temp.step('ref_0001'))), '{"ok": true, "rev": 1, "refs": {"ref_0001": 1}}', 'sent again, it answers its old number');
select is(pg_temp.q(null, pg_temp.write_sql(5, 20, 0, pg_temp.doc('Never'), pg_temp.step('ref_0002'))), jsonb_build_object('ok', false, 'rev', 1, 'refs', '{}'::jsonb, 'doc', pg_temp.doc('One'), 'files', '{}'::jsonb), 'worked out from an old revision it isn''t written: the page as it is comes back');
select is(pg_temp.q(null, pg_temp.write_sql(5, 20, 1, pg_temp.doc('Never'), pg_temp.step('ref_0001'), pg_temp.step('ref_0002'))) - 'doc', '{"ok": false, "rev": 1, "refs": {"ref_0001": 1}, "files": {}}', 'half of it known: nothing is written, and it says which half');
select is(pg_temp.q(null, pg_temp.write_sql(5, 20, 1, pg_temp.doc('Three'), pg_temp.step('ref_0002'), pg_temp.step('ref_0003', 'Took back', '[]', '{"undoes": 1, "of": "g_1", "who": "ai", "name": "Claude"}'))), '{"ok": true, "rev": 3, "refs": {"ref_0002": 2, "ref_0003": 3}}', 'two at once get two numbers, in order');
select is((select array[doc ->> 'name', rev::text] from studio.pages where id = pg_temp.pid(20)), array['Three', '3'], 'and the document is the last one');
select is(pg_temp.code(null, pg_temp.write_sql(5, 20, 3, pg_temp.doc('X'), pg_temp.step('ref_0004', more => '{"who": "robot"}'))), '22023', 'a step is a hand''s, the code''s or an AI''s');
select is(pg_temp.code(null, pg_temp.write_sql(5, 20, 3, pg_temp.doc('X'), pg_temp.step('ref_0004', more => '{"undoes": 9}'))), '22023', 'it can''t take back one that comes later');
select is(pg_temp.code(null, pg_temp.write_sql(5, 20, 3, pg_temp.doc('X'), pg_temp.step('ref_0004', more => '{"undoes": "x"}'))), '22023', 'nor something that is no number');
select is(pg_temp.code(null, pg_temp.write_sql(5, 20, 3, pg_temp.doc('X'), pg_temp.step('ref_0004') - 'says')), '22023', 'it says what it did');
select is(pg_temp.code(null, pg_temp.write_sql(5, 20, 3, pg_temp.doc('X'), pg_temp.step('ref_0004'), pg_temp.step('ref_0004'))), '22023', 'one ref once');
select is(pg_temp.code(null, format('studio.steps_write(%L, %s, 3, %L::jsonb, ''[]''::jsonb)', pg_temp.pid(20), pg_temp.hq(5), pg_temp.doc('X'))), '22023', 'no steps is no write');
select is(pg_temp.code(null, format('studio.steps_write(%L, %s, 3, %L::jsonb, (select jsonb_agg(jsonb_build_object(''ref'', ''r'' || i || ''xxx'', ''who'', ''hand'', ''says'', ''x'', ''ops'', ''[]''::jsonb, ''back'', ''[]''::jsonb)) from generate_series(1, 201) i))', pg_temp.pid(20), pg_temp.hq(5), pg_temp.doc('X'))), '22023', 'at most 200 at once');
select is((pg_temp.err(null, pg_temp.write_sql(5, 20, 3, pg_temp.doc('X', jsonb_build_object('line', repeat('a', 410000))), pg_temp.step('ref_0004'))))[1:2], array['HZB01', 'page_bytes'], 'a page has an end');
select is((pg_temp.err(null, pg_temp.write_sql(5, 20, 3, pg_temp.doc('X'), pg_temp.step('ref_0004', ops => jsonb_build_array(repeat('a', 830000))))))[1:2], array['HZB01', 'step_bytes'], 'so has a step');
select is((select array[doc ->> 'name', rev::text] from studio.pages where id = pg_temp.pid(20)), array['Three', '3'], 'nothing refused left a trace');

select is(pg_temp.q(null, format('studio.steps_since(%L, %s, 3)', pg_temp.pid(20), pg_temp.hq(5))), '{"rev": 3, "steps": []}', 'nothing new');
select is(jsonb_path_query_array(pg_temp.q(null, format('studio.steps_since(%L, %s, 1)', pg_temp.pid(20), pg_temp.hq(5))), '$.steps[*].ref'), '["ref_0002", "ref_0003"]', 'what is new, oldest first');
select ok((pg_temp.q(null, format('studio.steps_since(%L, %s, 1)', pg_temp.pid(20), pg_temp.hq(5))) #> '{steps,1}') ?& array['n', 'ref', 'who', 'name', 'says', 'ops', 'back', 'of', 'undoes', 'at'], 'whole');
select ok(pg_temp.q(null, format('studio.steps_since(%L, %s, 7)', pg_temp.pid(20), pg_temp.hq(5))) ? 'doc', 'a number that never was gets the page');
select ok(pg_temp.q(null, format('studio.steps_since(%L, %s, null)', pg_temp.pid(20), pg_temp.hq(5))) ? 'doc', 'so does none');
select is(jsonb_path_query_array(pg_temp.q(null, format('studio.steps_list(%L, %s, 3, 1)', pg_temp.pid(20), pg_temp.hq(5))), '$.steps[*].n'), '[2]', 'the history a page at a time, newest first');
select ok(not (pg_temp.q(null, format('studio.steps_list(%L, %s, null, null)', pg_temp.pid(20), pg_temp.hq(5))) #> '{steps,0}') ? 'ops', 'its lines only');
select is(jsonb_path_query_array(pg_temp.q(null, format('studio.steps_pick(%L, %s, ''{1,3,99}'')', pg_temp.pid(20), pg_temp.hq(5))), '$.steps[*].n'), '[3, 1]', 'whole steps by number; one that isn''t kept is left out');
select ok((pg_temp.q(null, format('studio.steps_list(%L, %s, null, null, true)', pg_temp.pid(20), pg_temp.hq(5))) #> '{steps,2}') ?& array['ops', 'back'], 'or the history whole');
select pg_temp.start(null, 5, 21, 'Heavy');
do $$ begin for i in 1..5 loop perform pg_temp.q(null, pg_temp.write_sql(5, 21, i - 1, pg_temp.doc('Heavy ' || i), pg_temp.step('whole_' || i, ops => jsonb_build_array(repeat('a', 800000))))); end loop; end $$;
select is(jsonb_path_query_array(pg_temp.q(null, format('studio.steps_list(%L, %s, null, null, true)', pg_temp.pid(21), pg_temp.hq(5))), '$.steps[*].n'), '[5, 4, 3, 2]', 'whole ones until three megabytes are full');
select is(jsonb_path_query_array(pg_temp.q(null, format('studio.steps_list(%L, %s, 2, null, true)', pg_temp.pid(21), pg_temp.hq(5))), '$.steps[*].n'), '[1]', 'and the rest the next time');
select pg_temp.q(null, format('studio.page_delete(%L, %s)', pg_temp.pid(21), pg_temp.hq(5)));
select pg_temp.start(null, 5, 22, 'Long');
do $$ begin for b in 0..1 loop perform pg_temp.q(null, format('studio.steps_write(%L, %s, %s, %L::jsonb, (select jsonb_agg(jsonb_build_object(''ref'', ''longest_%s_'' || i, ''who'', ''hand'', ''says'', ''x'', ''ops'', ''[]''::jsonb, ''back'', ''[]''::jsonb) order by i) from generate_series(1, 150) i))', pg_temp.pid(22), pg_temp.hq(5), b * 150, pg_temp.doc('Long'), b)); end loop; end $$;
select is(jsonb_array_length(pg_temp.q(null, format('studio.steps_list(%L, %s, null, 2000, true)', pg_temp.pid(22), pg_temp.hq(5))) -> 'steps'), 300, 'a long history whole, in one trip');
select pg_temp.q(null, format('studio.page_delete(%L, %s)', pg_temp.pid(22), pg_temp.hq(5)));

-- Folding: by count, by weight; the newest write always stays; the page's counter stays true.
update studio.settings set steps_kept = 10;
do $$ begin for i in 4..30 loop perform pg_temp.q(null, pg_temp.write_sql(5, 20, i - 1, pg_temp.doc('Step ' || i), pg_temp.step('fold_' || lpad(i::text, 4, '0')))); end loop; end $$;
select is((select array[min(n), max(n), count(*)] from studio.steps where page_id = pg_temp.pid(20)), array[21, 30, 10]::bigint[], 'the oldest are folded into the page');
select is((select steps_bytes from studio.pages where id = pg_temp.pid(20)), (select sum(bytes) from studio.steps where page_id = pg_temp.pid(20))::bigint, 'the counter holds what is kept');
select ok(pg_temp.q(null, format('studio.steps_since(%L, %s, 5)', pg_temp.pid(20), pg_temp.hq(5))) ? 'doc', 'somebody far behind gets the page');
select ok(pg_temp.q(null, format('studio.steps_since(%L, %s, 20)', pg_temp.pid(20), pg_temp.hq(5))) ? 'steps', 'somebody at the edge gets the steps');
select ok(pg_temp.q(null, format('studio.steps_since(%L, %s, 19)', pg_temp.pid(20), pg_temp.hq(5))) ? 'doc', 'one further gets the page');
update studio.settings set steps_kept = 2000, steps_bytes_max = 65536;
select is(pg_temp.q(null, pg_temp.write_sql(5, 20, 30, pg_temp.doc('Heavy'), pg_temp.step('heavy_01', ops => jsonb_build_array(repeat('a', 60000))))) ->> 'rev', '31', 'a heavy step');
select is(pg_temp.q(null, pg_temp.write_sql(5, 20, 31, pg_temp.doc('Heavier'), pg_temp.step('heavy_02', ops => jsonb_build_array(repeat('a', 90000))))) ->> 'rev', '32', 'and a heavier');
select is((select array_agg(n) from studio.steps where page_id = pg_temp.pid(20)), array[32]::bigint[], 'the older ones make room, the newest write stays however heavy');
select is((select steps_bytes from studio.pages where id = pg_temp.pid(20)), (select sum(bytes) from studio.steps where page_id = pg_temp.pid(20))::bigint, 'the counter still holds what is kept');
update studio.settings set steps_bytes_max = 4194304;

-- F. Files ------------------------------------------------------------------------------------------------------------------------------
create function pg_temp.add(who integer, browser integer, page integer, file text, bytes bigint default 1000, sort text default 'picture') returns text[] language plpgsql as $$
begin
  return pg_temp.err(who, format('studio.file_add(%L, %s, %L, %L, %s)', pg_temp.pid(page), pg_temp.hq(browser), file, sort, bytes));
end $$;
create function pg_temp.here(who integer, browser integer, page integer, file text, bytes bigint default 1000) returns text[] language plpgsql as $$
begin
  return pg_temp.err(who, format('studio.file_here(%L, %s, %L, %s, ''{"wide": 10}''::jsonb, array[%L])', pg_temp.pid(page), pg_temp.hq(browser), file, bytes, 'studio/' || file || '/320'));
end $$;
select is(pg_temp.q(null, format('studio.file_add(null, %s, %L, ''picture'', 5000)', pg_temp.hq(6), pg_temp.fid(1))), jsonb_build_object('file', pg_temp.fid(1), 'state', 'coming'), 'a picture comes before the page');
select is(pg_temp.q(null, format('studio.file_add(null, %s, %L, ''picture'', 5000)', pg_temp.hq(6), pg_temp.fid(1))), jsonb_build_object('file', pg_temp.fid(1), 'state', 'coming'), 'announced twice, once');
select is((pg_temp.add(null, 7, null, pg_temp.fid(1)))[1], '22023', 'another browser can''t announce the same');
select is((pg_temp.here(null, 7, null, pg_temp.fid(1)))[1], 'P0002', 'nor say it is here');
select is(pg_temp.code(null, format('studio.file_add(null, null, %L, ''picture'', 5000)', pg_temp.fid(2))), '42501', 'before a page it needs a browser');
select is((pg_temp.add(null, 6, null, pg_temp.did(2)))[1], '22023', 'a document''s ID is a document''s');
select is(pg_temp.code(null, format('studio.file_here(null, %s, %L, 700, ''{"wide": 10}''::jsonb, array[''studio/f_other/320''])', pg_temp.hq(6), pg_temp.fid(1))), '22023', 'its objects lie under its own ID');
select is(pg_temp.q(null, format('studio.file_here(null, %s, %L, 700, ''{"wide": 10}''::jsonb, array[''studio/%s/320''])', pg_temp.hq(6), pg_temp.fid(1), pg_temp.fid(1))), jsonb_build_object('file', pg_temp.fid(1), 'sort', 'picture', 'state', 'here', 'bytes', 700, 'facts', '{"wide": 10}'::jsonb), 'it is here');
select is(pg_temp.q(null, format('studio.file_here(null, %s, %L, 999, ''{"wide": 99}''::jsonb, array[''studio/%s/99''])', pg_temp.hq(6), pg_temp.fid(1), pg_temp.fid(1))) -> 'facts', '{"wide": 10}', 'said twice, the first stands');
select is(pg_temp.code(null, format('studio.page_start(%L, %s, ''mine'', %L::jsonb, null, null, array[%L])', pg_temp.pid(30), pg_temp.hq(7), pg_temp.doc('X')::text, pg_temp.fid(1))), 'P0002', 'another browser can''t start a page with it');
select ok(not exists (select 1 from studio.pages where id = pg_temp.pid(30)), 'and no page is left behind');
select pg_temp.start(null, 6, 30, 'With a picture', jsonb_build_object('things', jsonb_build_array(jsonb_build_object('picture', pg_temp.fid(1)))), array[pg_temp.fid(1)]::text);
select is(pg_temp.q(null, format('studio.page_get(%L, %s)', pg_temp.pid(30), pg_temp.hq(6))) -> 'files', jsonb_build_object(pg_temp.fid(1), '{"sort": "picture", "wide": 10, "bytes": 700, "state": "here"}'::jsonb), 'the page has it');
select is((select sent_by from studio.files where id = pg_temp.fid(1)), null, 'and it waits no longer');
-- A document names a file: the page holds it, and only one its owner may use.
select pg_temp.add(null, 8, null, pg_temp.fid(20)), pg_temp.here(null, 8, null, pg_temp.fid(20)), pg_temp.add(null, 8, null, pg_temp.fid(21)), pg_temp.here(null, 8, null, pg_temp.fid(21)), pg_temp.add(null, 8, null, pg_temp.fid(22));
select is(pg_temp.q(null, format('studio.files_known(%s, %L)', pg_temp.hq(8), array[pg_temp.fid(20), pg_temp.fid(22), pg_temp.fid(1), pg_temp.fid(99)]::text)), jsonb_build_object('files', jsonb_build_object(pg_temp.fid(20), '{"sort": "picture", "wide": 10, "bytes": 1000, "state": "here"}'::jsonb, pg_temp.fid(22), '{"sort": "picture", "bytes": 1000, "state": "coming"}'::jsonb)), 'of these files, the ones that are the asker''s to use, here or still coming');
select is(pg_temp.q(null, format('studio.files_known(null, %L)', array[pg_temp.fid(20)]::text)), '{"files": {}}', 'nobody knows none');
select is(pg_temp.code(null, format('studio.files_known(%s, (select array_agg(''f_'' || i) from generate_series(1, 501) i))', pg_temp.hq(8))), '22023', 'at most 500 at once');
select pg_temp.start(null, 8, 33, 'Named', jsonb_build_object('things', jsonb_build_array(jsonb_build_object('picture', pg_temp.fid(20)))));
select ok(exists (select 1 from studio.page_files where page_id = pg_temp.pid(33) and file_id = pg_temp.fid(20)), 'a page holds what its document names, without being told');
select is((pg_temp.err(null, format('studio.page_start(%L, %s, ''mine'', %L::jsonb, null, null, null)', pg_temp.pid(34), pg_temp.hq(7), pg_temp.doc('X', jsonb_build_object('things', jsonb_build_array(pg_temp.fid(20))))::text)))[1:2], array['P0002', 'file'], 'a stranger can''t name it');
select is(pg_temp.q(null, pg_temp.write_sql(8, 33, 0, pg_temp.doc('Two'), pg_temp.step('names_01', ops => jsonb_build_array(jsonb_build_object('to', pg_temp.fid(21)))))) ->> 'rev', '1', 'a step names a file that waited');
select ok(exists (select 1 from studio.page_files where page_id = pg_temp.pid(33) and file_id = pg_temp.fid(21)), 'and it comes onto the page');
select pg_temp.start(null, 8, 35, 'Another of theirs');
select is(pg_temp.q(null, pg_temp.write_sql(8, 35, 0, pg_temp.doc('X'), pg_temp.step('names_02', ops => jsonb_build_array(jsonb_build_object('to', pg_temp.fid(20)))))) ->> 'rev', '1', 'from another page of the same owner too');
select pg_temp.start(null, 7, 36, 'A stranger''s');
select is((pg_temp.err(null, pg_temp.write_sql(7, 36, 0, pg_temp.doc('X'), pg_temp.step('names_03', ops => jsonb_build_array(jsonb_build_object('to', pg_temp.fid(20)))))))[1:2], array['P0002', 'file'], 'never from a stranger''s');
select is((select rev from studio.pages where id = pg_temp.pid(36)), 0::bigint, 'and then nothing is written');
select pg_temp.q(null, format('studio.page_delete(%L, %s)', pg_temp.pid(n), pg_temp.hq(b))) from (values (33, 8), (35, 8), (36, 7)) x(n, b);
delete from studio.files where id = pg_temp.fid(22);
delete from studio.trash;
select is((pg_temp.add(null, 6, 30, pg_temp.fid(3), 21000000))[1:2], array['HZB01', 'file_bytes'], '20 MB a file');
update studio.settings set files_waiting_max = 1;
select pg_temp.add(null, 6, null, pg_temp.fid(4));
select is((pg_temp.add(null, 6, null, pg_temp.fid(5)))[1:2], array['HZB01', 'files_waiting'], 'so many wait for a page');
update studio.settings set files_waiting_max = 40;
delete from studio.files where id = pg_temp.fid(4);

-- The room of one person: what only the history names makes way, oldest first; what the page shows never does.
update studio.settings set person_bytes_max = 1048576;
select is(pg_temp.add(null, 6, 30, pg_temp.fid(10), 500000), array['ok', null, null], 'a file on the page');
select pg_temp.here(null, 6, 30, pg_temp.fid(10), 500000);
select is(pg_temp.add(null, 6, 30, pg_temp.fid(11), 500000), array['ok', null, null], 'and another');
select pg_temp.here(null, 6, 30, pg_temp.fid(11), 500000);
select is((pg_temp.add(null, 6, 30, pg_temp.fid(12), 500000))[1:2], array['HZB01', 'person_bytes'], 'no room: both were sent within the hour');
update studio.files set created_at = now() - interval '3 hours' where id = pg_temp.fid(10);
update studio.files set created_at = now() - interval '2 hours' where id in (pg_temp.fid(11), pg_temp.fid(1));
select is(pg_temp.add(null, 6, 30, pg_temp.fid(12), 500000), array['ok', null, null], 'later the oldest that the page doesn''t show makes way');
select is((select array_agg(id order by id) from studio.files where id in (pg_temp.fid(1), pg_temp.fid(10), pg_temp.fid(11), pg_temp.fid(12))), array[pg_temp.fid(1), pg_temp.fid(11), pg_temp.fid(12)], 'only that one, and not the one on the page');
select is((select array_agg(path) from studio.trash), array['studio/' || pg_temp.fid(10) || '/320'], 'its object is left to the trash');

-- The room holds however a file comes: sent signed out under another secret each time and then placed, or announced as one byte.
select pg_temp.start(4, null, 36);
select pg_temp.add(null, 100 + n, null, pg_temp.fid(70 + n), 500000) from generate_series(1, 3) n;
select pg_temp.here(null, 100 + n, null, pg_temp.fid(70 + n), 500000) from generate_series(1, 3) n;
create function pg_temp.place(browser integer, was bigint, file integer) returns text[] language sql as $$
  select (pg_temp.err(4, pg_temp.write_sql(browser, 36, was, pg_temp.doc('A page', jsonb_build_object('picture', pg_temp.fid(file))),
    pg_temp.step('place_' || file, 'Placed a picture', jsonb_build_array(jsonb_build_object('do', 'set', 'at', 'picture', 'to', pg_temp.fid(file)))))))[1:2] $$;
select is(array[(pg_temp.place(101, 0, 71))[1], (pg_temp.place(102, 1, 72))[1]], array['ok', 'ok'], 'two pictures from two browsers come onto one person''s page');
select is(pg_temp.place(103, 2, 73), array['HZB01', 'person_bytes'], 'the third doesn''t fit: whoever sent it, it is the owner''s room');
select is(pg_temp.add(4, null, 36, pg_temp.fid(74), 1), array['ok', null, null], 'one is announced as a single byte');
select is((pg_temp.here(4, null, 36, pg_temp.fid(74), 500000))[1:2], array['HZB01', 'person_bytes'], 'what arrives counts, not what was said');
select is((pg_temp.here(4, null, 36, pg_temp.fid(74), 20971521))[1:2], array['HZB01', 'file_bytes'], 'and nothing bigger than a file may be is ever here');
update studio.settings set person_bytes_max = 104857600;
select is(pg_temp.place(103, 2, 73), array['ok', null], 'with more room it does');
update studio.settings set person_bytes_max = 1048576;
select is(pg_temp.start(4, null, 37, 'Another', jsonb_build_object('picture', pg_temp.fid(71))) ->> 'rev', '0', 'who holds more than fits still puts their own picture on another page: nothing grows');
select is((pg_temp.add(4, null, 37, pg_temp.fid(75), 10))[1:2], array['HZB01', 'person_bytes'], 'and nothing new comes');
update studio.settings set person_bytes_max = 104857600;

-- A file goes with the last page that holds it; one owner's pages share, strangers' don't, an example lends to everybody.
select is(pg_temp.start(null, 6, 31, 'A copy', files => array[pg_temp.fid(1)]::text) ->> 'rev', '0', 'a second page of the same browser takes the picture too');
select is(pg_temp.code(null, format('studio.page_start(%L, %s, ''mine'', %L::jsonb, null, null, array[%L])', pg_temp.pid(32), pg_temp.hq(7), pg_temp.doc('X')::text, pg_temp.fid(1))), 'P0002', 'a stranger''s page can''t');
select is(pg_temp.q(null, format('studio.page_delete(%L, %s)', pg_temp.pid(30), pg_temp.hq(6))), jsonb_build_object('deleted', pg_temp.pid(30), 'files', jsonb_build_array(pg_temp.fid(11), pg_temp.fid(12)), 'stills', '[]'::jsonb, 'purge', '{"account": null, "names": [], "directory": false}'::jsonb), 'a page goes with what only it held');
select ok(exists (select 1 from studio.files where id = pg_temp.fid(1)), 'the shared picture stays');
insert into studio.pages (id, sort, doc) values (pg_temp.pid(40), 'example', pg_temp.doc('An example'));
insert into studio.files (id, sort, state, bytes, objects) values (pg_temp.fid(40), 'picture', 'here', 5, array['studio/' || pg_temp.fid(40) || '/320']);
insert into studio.page_files values (pg_temp.pid(40), pg_temp.fid(40));
select is(pg_temp.start(null, 7, 41, 'From an example', files => array[pg_temp.fid(40)]::text) ->> 'rev', '0', 'an example lends its pictures');
select is(pg_temp.code(null, format('studio.page_get(%L, %s)', pg_temp.pid(40), pg_temp.hq(7))), '42501', 'but is nobody''s to open');
select is(pg_temp.add(null, 7, 41, pg_temp.did(1), 9000, 'doc'), array['ok', null, null], 'a document is a file');
select is((pg_temp.here(null, 7, 31, pg_temp.fid(1)))[1], '42501', 'a page is asked for first');

-- G. Stills -----------------------------------------------------------------------------------------------------------------------------
create function pg_temp.want(take integer, variadic names integer[]) returns jsonb language sql as $$
  select pg_temp.q(null, format('studio.still_want(%L, %s, %L::text[], %s)', pg_temp.pid(41), pg_temp.hq(7), (select array_agg(pg_temp.sname(n)) from unnest(names) n)::text, take)) $$;
select is(jsonb_array_length(pg_temp.want(2, 1, 2, 3) -> 'make'), 2, 'the caller is given two to make');
select is(pg_temp.want(8, 1, 2, 3), jsonb_build_object('make', jsonb_build_array(pg_temp.sname(3)), 'here', '{}'::jsonb), 'the next caller the one nobody is making');
select is(pg_temp.want(8, 1, 2, 3) -> 'make', '[]', 'a third none');
select is(pg_temp.q(null, format('studio.still_done(%L, 300, 200)', pg_temp.sname(1))), jsonb_build_object('name', pg_temp.sname(1)), 'one is there');
select is(pg_temp.want(8, 1, 2, 3) -> 'here', jsonb_build_object(pg_temp.sname(1), '[300, 200]'::jsonb), 'with its size');
update studio.stills set asked_at = now() - interval '3 minutes' where name = pg_temp.sname(2);
select is(pg_temp.want(8, 1, 2, 3) -> 'make', jsonb_build_array(pg_temp.sname(2)), 'one that was given up is given out again');
select is(pg_temp.code(null, format('studio.still_done(%L, 300, 200)', pg_temp.sname(77))), 'P0002', 'one nobody asked for can''t be done');
select is(pg_temp.code(null, format('studio.still_done(%L, null, 200)', pg_temp.sname(2))), '22023', 'it has a size');
select is(pg_temp.code(null, format('studio.still_want(%L, %s, ''{nothex}'', 1)', pg_temp.pid(41), pg_temp.hq(7))), '22023', 'a name is a name');
select is(pg_temp.q(null, format('studio.still_want(%L, %s, %L, 8)', pg_temp.pid(31), pg_temp.hq(6), array[pg_temp.sname(1), pg_temp.sname(3)]::text)), '{"here": {}, "make": []}', 'another page''s still is not told of');
update studio.settings set stills_per_page_max = 10;
do $$ begin perform pg_temp.want(20, variadic array(select generate_series(100, 111))); end $$;
select is((select count(*)::int from studio.stills where page_id = pg_temp.pid(41)), 12, 'those wanted now stay, the older ones go');
select ok(exists (select 1 from studio.trash where path = 'studio/still/' || pg_temp.sname(1) || '.webp'), 'to the trash');
select is(pg_temp.want(1, 1) -> 'make', jsonb_build_array(pg_temp.sname(1)), 'wanted again, it is made again');
select ok(not exists (select 1 from studio.trash where path = 'studio/still/' || pg_temp.sname(1) || '.webp'), 'and comes out of the trash');
update studio.trash set taken_at = now() where path = 'studio/still/' || pg_temp.sname(2) || '.webp';
select is(pg_temp.want(1, 2) -> 'make', '[]', 'one that is being removed right now waits');
update studio.settings set stills_per_page_max = 400;

-- H. The trash ----------------------------------------------------------------------------------------------------------------------------
update studio.trash set taken_at = null;
select is(jsonb_array_length(pg_temp.q(null, 'studio.trash_take(1)') -> 'paths'), 1, 'one is taken');
select is(jsonb_array_length(pg_temp.q(null, 'studio.trash_take(200)') -> 'paths'), (select count(*)::int - 1 from studio.trash), 'the others by the next');
select is(pg_temp.q(null, 'studio.trash_take(200)'), '{"paths": []}', 'none twice');
update studio.trash set taken_at = now() - interval '11 minutes' where path = (select min(path) from studio.trash);
select is(jsonb_array_length(pg_temp.q(null, 'studio.trash_take(200)') -> 'paths'), 1, 'one that was given up is taken again');
select is(pg_temp.q(null, format('studio.trash_done(%L)', (select array_agg(path) from studio.trash)::text)) ->> 'done', (select count(*)::text from studio.trash), 'they are done');
select ok(true);

-- I. The daily tidy --------------------------------------------------------------------------------------------------------------------------
update studio.pages set touched_at = now() - interval '31 days' where id in (pg_temp.pid(1), pg_temp.pid(31));
update studio.pages set touched_at = now() - interval '29 days' where id = pg_temp.pid(20);
insert into studio.files (id, sort, bytes, sent_by, created_at) values (pg_temp.fid(50), 'picture', 5, pg_temp.h(9), now() - interval '25 hours'), (pg_temp.fid(51), 'picture', 5, pg_temp.h(9), now() - interval '23 hours');
insert into studio.files (id, sort, state, objects, bytes, sent_by, created_at) values (pg_temp.fid(52), 'picture', 'here', '{a}', 5, pg_temp.h(9), now() - interval '25 hours');
update studio.files set created_at = now() - interval '40 days' where id = pg_temp.fid(40);
select is(private.tidy() -> 'studio' ->> 'drafts', '1', 'one quiet draft goes');
select is((select array_agg(id order by id) from studio.pages where id in (pg_temp.pid(1), pg_temp.pid(20), pg_temp.pid(31), pg_temp.pid(40))), array[pg_temp.pid(1), pg_temp.pid(20), pg_temp.pid(40)], 'never one somebody kept, one still young, or an example');
select is((select array_agg(id order by id) from studio.files where id in (pg_temp.fid(1), pg_temp.fid(40), pg_temp.fid(50), pg_temp.fid(51), pg_temp.fid(52))), array[pg_temp.fid(40), pg_temp.fid(51)], 'its picture goes with it, and files a day old on no page; one on a page stays');
select is(private.tidy() -> 'studio' ->> 'drafts', '0', 'a second run finds nothing');

-- J. A person who goes takes everything ------------------------------------------------------------------------------------------------------
select pg_temp.add(3, null, 1, pg_temp.fid(60));
select pg_temp.here(3, null, 1, pg_temp.fid(60));
delete from studio.trash;
delete from auth.users where id = pg_temp.uid(3)::uuid;
select ok(not exists (select 1 from studio.pages where id in (pg_temp.pid(1), pg_temp.pid(4))), 'their pages go with the sign-in');
select ok(exists (select 1 from studio.trash where path like '%' || pg_temp.fid(60) || '%'), 'and their pictures'' objects are left to the trash');

select * from finish();
rollback;
