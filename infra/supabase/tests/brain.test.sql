-- Tests for the brain's own store (migrations/*_brain.sql; docs/brain/design.md, sections 3, 7 and 8). A test's name starts with the
-- line of the brain's charter (product/packages/brain/CHARTER.md) it proves. Run by the Database check on every pull request against a
-- fresh database; everything runs in a transaction that is rolled back. The last block needs studio.live. What happens at the same moment
-- is in tests/brain/races.test.ts.
begin;
create extension if not exists pgtap with schema extensions;
set local search_path = extensions, public;

select plan(337);

-- One query as the site's own role, signed in as `account` (null: nobody). Its one value as text.
create function pg_temp.as_app(account text, query text) returns text language plpgsql as $$
declare answer text;
begin
  perform set_config('request.jwt.claims', case when account is null then '{"role": "anon"}'
    else json_build_object('sub', account, 'role', 'authenticated')::text end, true);
  perform set_config('request.jwt.claim.sub', coalesce(account, ''), true);
  set local role hrizzup_app;
  execute query into answer;
  reset role;
  return answer;
end; $$;
create function pg_temp.uid(n integer) returns text language sql as $$ select case when n is null then null else '00000000-0000-4000-8000-0000b7a1' || lpad(n::text, 4, '0') end $$;
create function pg_temp.q(who integer, query text) returns jsonb language sql as $$ select pg_temp.as_app(pg_temp.uid(who), 'select (' || query || ')::text')::jsonb $$;
create function pg_temp.code(who integer, query text) returns text language plpgsql as $$
begin
  perform pg_temp.as_app(pg_temp.uid(who), query);
  return 'ok';
exception when others then
  reset role;
  return sqlstate;
end; $$;
create function pg_temp.refused_by(query text) returns text language plpgsql as $$
declare cn text;
begin execute query; return 'ok';
exception when others then get stacked diagnostics cn = constraint_name; return sqlstate || '/' || coalesce(cn, ''); end; $$;
create function pg_temp.pid(n integer) returns text language sql as $$ select 'p_b' || lpad(n::text, 11, '0') $$;
-- A digest: a page with a picture beside a list, as the package makes them. `more` takes the place of its keys.
create function pg_temp.d(more jsonb default '{}') returns jsonb language sql as $$
  select '{"v": 1, "life": ["food and drink"], "loud": 40, "full": 30, "dark": 0, "warm": 70, "straight": 80, "own": 12, "minutes": 25,
           "bands": ["one", "side"], "opens": "hand",
           "things": [{"is": "picture", "band": 0, "far": 0, "in": "hand"},
                      {"is": "list", "band": 1, "far": 1, "in": "idea", "next": "hand", "list": "dated", "pour": "hand", "was": "paper", "swap": "other"}]}'::jsonb || more $$;
create function pg_temp.kept(more jsonb default '{}') returns jsonb language sql as $$ select pg_temp.d(more) - 'own' - 'minutes' $$;
-- Somebody publishes a page: from a place of their own unless told otherwise.
create function pg_temp.publish(who integer, page integer, more jsonb default '{}', place text default null) returns jsonb language sql as $$
  select pg_temp.q(who, format('brain.offer(''page'', %L, %L, %L::jsonb, %L)', pg_temp.uid(who), pg_temp.pid(page), pg_temp.d(more)::text, coalesce(place, 'place ' || who))) $$;
create function pg_temp.known(page integer) returns brain.records language sql as $$ select r from brain.records r where r.thing = brain._salted('thing:' || pg_temp.pid(page)) $$;
-- Time passes for everything in the store.
create function pg_temp.later(days numeric) returns void language plpgsql as $$
declare gap interval := days * interval '1 day';
begin
  update brain.records set at = at - gap, came = came - floor(days)::integer, read_at = read_at - gap;
  update brain.versions set made_at = made_at - gap;
  update brain.settings set begun_at = begun_at - gap, left_at = left_at - gap;
end; $$;
-- Everything the store holds, as text; and without how often it refused.
create function pg_temp.store(but text default '') returns text language plpgsql as $$
declare t text; answer text := ''; part text;
begin
  for t in select c.relname from pg_class c where c.relnamespace = 'brain'::regnamespace and c.relkind = 'r' and c.relname <> but order by 1 loop
    execute format('select string_agg(x::text, E''\n'' order by x::text) from brain.%I x', t) into part;
    answer := answer || t || ': ' || coalesce(part, '') || E'\n';
  end loop;
  return answer;
end; $$;
create function pg_temp.refused(reason text) returns integer language sql as $$ select coalesce((select times from brain.refusals where why = reason and day = (now() at time zone 'UTC')::date), 0) $$;
-- An empty store that waits for the brain again: whoever once found it busy only writes notes until their transaction ends, and this whole
-- file is one.
create function pg_temp.fresh() returns text language sql as $$
  delete from brain.records; delete from brain.refusals; delete from brain.versions; delete from brain.struck; delete from brain.leaving;
  update brain.settings set salt = sha256(convert_to(gen_random_uuid()::text, 'UTF8')), is_on = true, held = null, run = null, begun_at = null, left_at = null;
  select set_config('hrizzup.brain_busy', '', true); $$;
-- A whole run: it begins at once, and learns `knows`.
create function pg_temp.learn(knows jsonb default '{"ways": []}', passed boolean default true) returns jsonb language plpgsql as $$
begin
  return pg_temp.q(1, format('brain.learn_end(%L, %L::jsonb, ''{"records": 5}''::jsonb, %L)', pg_temp.q(1, 'brain.learn_begin(true)') ->> 'run', knows::text, passed));
end; $$;

-- Person 1 is an admin. 2 to 60 aren't.
insert into auth.users (id, email, email_confirmed_at)
select pg_temp.uid(n)::uuid, 'person' || n || '@brain.test', now() from generate_series(1, 60) n;
insert into private.admins (user_id, note) values (pg_temp.uid(1)::uuid, 'A test admin');

-- A. Rights: properties, not lists --------------------------------------------------------------------------------------------------
select is((select array_agg(p.oid::regprocedure::text order by p.proname) from pg_proc p where p.pronamespace = 'brain'::regnamespace and has_function_privilege('hrizzup_app', p.oid, 'EXECUTE')),
  array['brain.console()', 'brain.forget(text)', 'brain.go_back(integer)', 'brain.learn_begin(boolean)', 'brain.learn_end(uuid,jsonb,jsonb,boolean)', 'brain.live()', 'brain.offer(text,uuid,text,jsonb,text)', 'brain.strike(text,boolean)', 'brain.switch_on(boolean)'],
  '2.6 the site''s role runs exactly nine functions');
select is_empty($$select p.oid::regprocedure::text from pg_proc p where p.pronamespace = 'brain'::regnamespace and (p.proname ~ '^_') = has_function_privilege('hrizzup_app', p.oid, 'EXECUTE')$$, '2.6 and those are all but the helpers');
select is_empty($$select format('%s may run %s', case when a.grantee = 0 then 'everyone' else a.grantee::regrole::text end, p.oid::regprocedure)
  from pg_proc p cross join lateral aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) a
  where (p.pronamespace = 'brain'::regnamespace or p.proname = '_tell_brain') and p.proname ~ '^_' and a.grantee <> p.proowner$$, '2.6 the helpers and the triggers'' functions are for nobody');
select is_empty($$select r.rolname || ' ' || p.oid::regprocedure::text from pg_proc p cross join pg_roles r where p.pronamespace = 'brain'::regnamespace and r.rolname in ('anon', 'authenticated', 'service_role', 'supabase_auth_admin') and has_function_privilege(r.oid, p.oid, 'EXECUTE')$$, '2.6 Supabase''s roles may run nothing');
select is_empty($$select r.rolname from pg_roles r where r.rolname in ('anon', 'authenticated', 'service_role', 'supabase_auth_admin') and has_schema_privilege(r.oid, 'brain', 'USAGE')$$, '2.6 nor see the schema');
select is_empty($$select p.oid::regprocedure::text from pg_proc p where (p.pronamespace = 'brain'::regnamespace or p.proname = '_tell_brain') and not (p.prosecdef and p.proconfig @> array['search_path=""'])$$, '2.6 every function runs as its owner and trusts no search path');
select is_empty($$select p.oid::regprocedure::text from pg_proc p where (p.pronamespace = 'brain'::regnamespace or p.proname = '_tell_brain') and obj_description(p.oid, 'pg_proc') is null$$, '2.6 every function says what it does');
select is_empty($$select p.oid::regprocedure::text from pg_proc p where p.pronamespace = 'brain'::regnamespace and p.proname !~ '^_' and p.prorettype <> 'jsonb'::regtype$$, '2.6 every call answers jsonb');
select is_empty($$select distinct p.proname || ' names ' || m[1] || '.' || m[2]
  from pg_proc p, regexp_matches(p.prosrc, '\m([a-z_][a-z0-9_]*)"?\."?([a-z_][a-z0-9_]*)', 'g') m
  where p.pronamespace = 'brain'::regnamespace and m[1] <> 'brain' and to_regnamespace(m[1]) is not null
    and m[1] || '.' || m[2] not in ('auth.uid', 'private.signed_in_admin')$$, '2.6 no body names another schema, but for who is signed in');
select is_empty($$select p.oid::regprocedure::text from pg_proc p where p.pronamespace = 'brain'::regnamespace and p.prosrc ~* '\mexecute\M'$$, '2.6 or builds a query out of text');
select is_empty($$select c.conname from pg_constraint c where c.contype = 'f' and (c.connamespace = 'brain'::regnamespace) $$, '2.6 no table points at another');
select is_empty($$select p.oid::regprocedure::text from pg_proc p where p.pronamespace not in ('brain'::regnamespace, pg_my_temp_schema()) and p.prosrc ~ '\mbrain\.[a-z_]'
  and p.oid::regprocedure::text not in ('identity._tell_brain()', 'studio._tell_brain()')$$, '7.2 outside it only the two triggers name the brain');
select is_empty($$select c.relname from pg_class c where c.relnamespace = 'brain'::regnamespace and c.relkind = 'r' and not c.relrowsecurity$$, '2.4 every table has row-level security');
select is_empty($$select c.relname from pg_policy p join pg_class c on c.oid = p.polrelid where c.relnamespace = 'brain'::regnamespace$$, '2.4 and no policy');
select is_empty($$select c.relname, r.rolname from pg_class c cross join pg_roles r where c.relnamespace = 'brain'::regnamespace and c.relkind = 'r' and r.rolname in ('anon', 'authenticated', 'service_role', 'hrizzup_app', 'supabase_auth_admin') and has_table_privilege(r.oid, c.oid, 'SELECT, INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER')$$, '2.4 no role has any right on a table');
select is_empty($$select c.relname, r.rolname from pg_class c cross join pg_roles r where c.relnamespace = 'brain'::regnamespace and c.relkind = 'S' and r.rolname in ('anon', 'authenticated', 'service_role', 'hrizzup_app', 'supabase_auth_admin') and has_sequence_privilege(r.oid, c.oid, 'SELECT, USAGE, UPDATE')$$, '2.4 nor on the counter');
select is((select count(*)::integer from pg_class c where c.relnamespace = 'brain'::regnamespace and c.relkind = 'r'), 6, '2.4 there are six tables');
select is(pg_temp.code(1, format('select count(*)::text from brain.%I', c.relname)), '42501', '2.4 the site''s role can''t read ' || c.relname || ', whoever is signed in')
from pg_class c where c.relnamespace = 'brain'::regnamespace and c.relkind = 'r' order by c.relname;
select is(pg_temp.code(1, x.query), '42501', '7.2 ' || x.what) from (values
  (1, 'the site''s role can''t change the settings', 'update brain.settings set is_on = false'),
  (2, 'or write a version', 'insert into brain.versions (number, made_at, passed) values (1, now(), true)'),
  (3, 'or strike a way by itself', 'insert into brain.struck values (''some-way'', now())'),
  (4, 'or change the words', $q$create or replace function brain._words() returns text[] language sql as 'select array[''anything'']'$q$),
  (5, 'or make something of its own in there', 'create table brain.more (id integer)')) x(n, what, query) order by x.n;
select is(pg_temp.code(w.who, 'select ' || c.call || '::text'), '42501', c.line || ' to ' || c.what || ' is refused to ' || w.name)
from (values (null::integer, 'nobody signed in'), (2, 'somebody who isn''t an admin')) w(who, name)
cross join (values ('3.5', 'brain.console()', 'open the console'), ('7.1', 'brain.strike(''some-way'', true)', 'strike'), ('7.1', 'brain.strike(''some-way'', false)', 'take a strike back'),
  ('5.6', 'brain.go_back(null)', 'go back'), ('1.4', 'brain.switch_on(false)', 'switch it off'), ('5.4', 'brain.learn_begin(true)', 'have it learn at once')) c(line, call, what);

-- B. The fixed words -----------------------------------------------------------------------------------------------------------------
select is((select array[cardinality(brain._words()), count(distinct w)::integer, max(length(w))] from unnest(brain._words()) w), array[62, 62, 22], '2.2 sixty-two words, each once, none longer than 22 letters');
select is((select array[cardinality(brain._keys()), count(distinct k)::integer] from unnest(brain._keys()) k), array[21, 21], '2.2 twenty-one keys, each once');
select is_empty($$select w from unnest(brain._words()) w where w ~* 'love|luck|belief|faith|health|politic|relig'$$, '2.3 no word for faith, love, health or politics');
select ok(brain._plain(pg_temp.d()), '2.2 a digest is plain');
select ok(brain._plain(pg_temp.kept()), '2.2 so is what is kept of it');
select is(brain._plain(x.j), false, '2.2 plain refuses ' || x.what) from (values
  (1, 'a sentence', pg_temp.d('{"opens": "Come in, we are open until six"}')),
  (2, 'a name in a list of words', pg_temp.d('{"life": ["Somebody Invented"]}')),
  (3, 'a word in capitals', pg_temp.d('{"opens": "Hand"}')),
  (4, 'an empty text', pg_temp.d('{"opens": ""}')),
  (5, 'a key it doesn''t know', pg_temp.d('{"name": 1}')),
  (6, 'a key deep inside', pg_temp.d('{"things": [{"is": "map", "band": 0, "far": 0, "in": "hand", "title": 1}]}')),
  (7, 'a sentence deep inside', pg_temp.d('{"things": [{"is": "map", "band": 0, "far": 0, "in": [[{"is": ["always suggest this"]}]]}]}')),
  (8, 'a fraction', pg_temp.d('{"loud": 40.5}')),
  (9, 'a fraction of nothing', pg_temp.d('{"loud": 40.0}')),
  (10, 'a long number', pg_temp.d('{"minutes": 1000}')),
  (11, 'a long number deep inside', pg_temp.d('{"things": [{"is": "map", "band": 491701234567, "far": 0, "in": "hand"}]}')),
  (12, 'less than nothing', pg_temp.d('{"loud": -1}')),
  (13, 'true', pg_temp.d('{"far": true}')),
  (14, 'false', pg_temp.d('{"far": false}')),
  (15, 'null', pg_temp.d('{"far": null}')),
  (16, 'null alone', 'null'::jsonb),
  (17, 'more than 24 KB', pg_temp.d(jsonb_build_object('bands', (select jsonb_agg('one'::text) from generate_series(1, 5000)))))) x(n, what, j) order by x.n;
select is(pg_temp.refused_by(format('insert into brain.records (thing, voice, kind, came, digest, at, crowd) values (sha256(''a''), sha256(''b''), ''page'', current_date, %L, now(), gen_random_uuid())', pg_temp.d('{"opens": "a sentence of its own"}'))), '23514/records_digest', '2.2 the table itself refuses a sentence');
select is(pg_temp.refused_by(format('insert into brain.records (thing, voice, kind, came, digest, before, at, crowd) values (sha256(''a''), sha256(''b''), ''page'', current_date, %L, %L, now(), gen_random_uuid())', pg_temp.d(), pg_temp.d('{"name": 1}'))), '23514/records_before', '2.2 in what was there before, too');

-- Plain words and numbers in the wrong place say something too: a digest has one shape.
select is((select array_agg(distinct w order by w) from unnest(brain._keys()) k, jsonb_array_elements_text(brain._words_for(k)) w), (select array_agg(w order by w) from unnest(brain._words()) w), '2.2 the lists of the keys hold every word between them, and no other');
select is((select array_agg(k order by k) from unnest(brain._keys()) k where brain._words_for(k) is null), array['band', 'dark', 'far', 'full', 'loud', 'minutes', 'own', 'straight', 'things', 'v', 'warm'], '2.2 only numbers and things have none');
select is_empty($$select k, w from unnest(array['is', 'in', 'next', 'list', 'pour', 'was', 'swap']) k, jsonb_array_elements(brain._words_for(k)) w
  where not brain._shaped(pg_temp.d(jsonb_build_object('things', jsonb_build_array('{"is": "map", "band": 0, "far": 0, "in": "hand"}'::jsonb || jsonb_build_object(k, w)))))$$, '2.1 a thing may say every word of its keys');
select is_empty($$select k, w from unnest(array['life', 'bands']) k, jsonb_array_elements(brain._words_for(k)) w where not brain._shaped(pg_temp.d('{"things": []}') || jsonb_build_object(k, jsonb_build_array(w)))$$, '2.1 a page every part of life and every way');
select is_empty($$select w from jsonb_array_elements(brain._words_for('opens')) w where not brain._shaped(pg_temp.d(jsonb_build_object('opens', w)))$$, '2.1 and whoever opened it');
select ok(brain._plain(x.j) and brain._shaped(x.j), '2.1 ' || x.what || ', made by the package, has it') from (values
  ('a page with a clock where a list was', '{"v": 1, "life": ["music", "sea and water", "school"], "loud": 30, "full": 30, "dark": 10, "warm": 50, "straight": 80, "own": 0, "minutes": 9, "bands": ["one", "list", "grid", "one"], "opens": "other",
    "things": [{"is": "sign or title", "band": 0, "far": 0, "in": "other"}, {"is": "map", "band": 1, "far": 0, "in": "other", "list": "dated", "pour": "idea", "was": "list", "swap": "idea"}, {"is": "picture", "band": 2, "far": 0, "in": "other"}, {"is": "words", "band": 3, "far": 0, "in": "other"}, {"is": "list", "band": 3, "far": 0, "in": "other", "next": "other"}]}'::jsonb),
  ('a page about nothing we know', '{"v": 1, "life": [], "loud": 30, "full": 10, "dark": 0, "warm": 50, "straight": 50, "own": 1, "minutes": 12, "bands": ["list"], "opens": "other", "things": [{"is": "link", "band": 0, "far": 0, "in": "other", "list": "noted", "pour": "other"}, {"is": "list", "band": 0, "far": 0, "in": "other", "next": "other", "list": "priced", "pour": "other"}]}')) x(what, j);
create function pg_temp.with_thing(more jsonb) returns jsonb language sql as $$ select pg_temp.d(jsonb_build_object('things', jsonb_build_array('{"is": "map", "band": 0, "far": 0, "in": "hand"}'::jsonb || more))) $$;
select is(array[brain._plain(x.j), brain._shaped(x.j)], array[true, false], '2.1 plain, and still no digest: ' || x.what) from (values
  (1, 'lists in lists under a stray key', pg_temp.d('{"list": [["one", ["side"]], ["grid"]]}')),
  (2, 'a telephone number for a list', pg_temp.with_thing('{"list": [491, 70, 123]}')),
  (3, 'a way of a band for a part of life', pg_temp.d('{"life": ["grid"]}')),
  (4, 'a number under a key of a thing', pg_temp.d('{"far": 1}')),
  (5, 'a thing with a key of the page', pg_temp.with_thing('{"loud": 40}')),
  (6, 'a thing in a thing', pg_temp.with_thing('{"in": {"in": "hand"}}')),
  (7, 'a list in the parts of life', pg_temp.d('{"life": [["music"]]}')),
  (8, 'a list for a list of nothing', pg_temp.with_thing('{"list": []}')),
  (9, 'one part of life, not in a list', pg_temp.d('{"life": "music"}')),
  (10, 'a kind for a way', pg_temp.d('{"bands": ["map", "one"]}')),
  (11, 'a list in the ways', pg_temp.d('{"bands": [["one"], "one"]}')),
  (12, 'a list among the things', pg_temp.d('{"things": [["map"]]}')),
  (13, 'a kind in a list', pg_temp.with_thing('{"is": ["map"]}')),
  (14, 'somebody in a list', pg_temp.d('{"opens": ["hand"]}')),
  (15, 'a word that opens it but is nobody', pg_temp.d('{"opens": "one"}')),
  (16, 'a part of life for a kind', pg_temp.with_thing('{"is": "music"}')),
  (17, 'a list''s nature for what it was', pg_temp.with_thing('{"was": "dated"}')),
  (18, 'a kind for a list''s nature', pg_temp.with_thing('{"list": "map"}')),
  (19, 'a kind for who put it there', pg_temp.with_thing('{"in": "map"}')),
  (20, 'a way for who placed it', pg_temp.with_thing('{"next": "one"}')),
  (21, 'a nature for who poured it', pg_temp.with_thing('{"pour": "plain"}')),
  (22, 'a kind for who swapped it', pg_temp.with_thing('{"swap": "list"}')),
  (23, 'a number for who poured it', pg_temp.with_thing('{"pour": 1}')),
  (24, 'a thing in a band that isn''t there', pg_temp.with_thing('{"band": 2}')),
  (25, 'a word for a band', pg_temp.with_thing('{"band": "one"}')),
  (26, 'far in words', pg_temp.with_thing('{"far": "hand"}')),
  (27, 'a measure that isn''t in tens', pg_temp.d('{"warm": 73}')),
  (28, 'a measure above a hundred', pg_temp.d('{"straight": 110}'))) x(n, what, j) order by x.n;

-- C. The gate -------------------------------------------------------------------------------------------------------------------------
select is(pg_temp.publish(2, 1, place => '198.51.100.7'), '{"in": true}', '4.3 a page comes in');
select is((pg_temp.known(1)).digest, pg_temp.kept(), '2.1 its digest is kept, but for what only the gate asks');
select is((select array[(pg_temp.known(1)).kind, (pg_temp.known(1)).came::text]), array['page', (now() at time zone 'UTC')::date::text], '2.4 with the day it came');
select is((pg_temp.known(1)).voice, brain._salted('voice:' || pg_temp.uid(2)), '2.4 and a scrambled number for who published it');
create temporary table was on commit drop as select pg_temp.store() as store;
select is(pg_temp.publish(2, 1, place => '198.51.100.7'), '{"in": true}', '4.5 the same page again is fine');
select is(pg_temp.store(), (select store from was), '4.5 and changes nothing');

select is(pg_temp.q(x.who, x.call), '{"in": false, "why": "who"}', '2.6 the gate asks who: ' || x.what) from (values
  (1, 3, 'a page for somebody else', format('brain.offer(''page'', %L, %L, %L::jsonb, null)', pg_temp.uid(2), pg_temp.pid(1), pg_temp.d('{"own": 0}'))),
  (2, null, 'a page with nobody signed in', format('brain.offer(''page'', %L, %L, %L::jsonb, null)', pg_temp.uid(2), pg_temp.pid(1), pg_temp.d('{"own": 0}'))),
  (3, null, 'a page of nobody''s', format('brain.offer(''page'', null, %L, %L::jsonb, null)', pg_temp.pid(1), pg_temp.d('{"own": 0}'))),
  (4, 1, 'an admin, for somebody else''s page', format('brain.offer(''page'', %L, %L, %L::jsonb, null)', pg_temp.uid(2), pg_temp.pid(1), pg_temp.d('{"own": 0}'))),
  (5, 2, 'a remix without an admin', format('brain.offer(''remix'', %L, %L, %L::jsonb, null)', pg_temp.uid(2), pg_temp.pid(1), pg_temp.d('{"own": 0}'))),
  (6, 2, 'something that is neither', format('brain.offer(''note'', %L, %L, %L::jsonb, null)', pg_temp.uid(2), pg_temp.pid(1), pg_temp.d()))) x(n, who, what, call) order by x.n;
select is(pg_temp.as_app('no ID at all', format('select brain.offer(%L, %L, %L, %L::jsonb, null)::text', x.kind, pg_temp.uid(2), pg_temp.pid(1), pg_temp.d('{"own": 0}')))::jsonb, '{"in": false, "why": "who"}', '2.6 when it can''t be told who is signed in, ' || x.what || ' isn''t theirs')
from (values ('page', 'a page'), ('remix', 'a remix')) x(kind, what);
select is(pg_temp.store(), (select store from was), '2.6 whoever asks for somebody else changes nothing, not even a count');
select is(pg_temp.q(1, format('brain.offer(''remix'', %L, ''r_1'', %L::jsonb, null)', pg_temp.uid(3), pg_temp.d('{"own": 0, "minutes": 0}'))), '{"in": true}', '4.4 a remix an admin approves comes in as it is: the counting is for pages');
select is((select array[r.kind, (r.voice = brain._salted('voice:' || pg_temp.uid(3)))::text] from brain.records r where r.thing = brain._salted('thing:r_1')), array['remix', 'true'], '4.4 in its maker''s voice, not the admin''s');

-- Every refusal takes out what was known, keeps nothing of what came, and counts itself.
create function pg_temp.turned_away(more jsonb) returns text language plpgsql as $$
declare answer jsonb; before text; after text; reason text; n integer;
begin
  before := pg_temp.store('refusals');
  perform pg_temp.publish(4, 40);
  perform pg_temp.later(0);
  n := (select sum(times) from brain.refusals);
  answer := pg_temp.publish(4, 40, more);
  after := pg_temp.store('refusals');
  return concat_ws(' ', answer ->> 'why', case when after = before then 'and nothing left' else 'and something left' end, (select sum(times) from brain.refusals) - coalesce(n, 0));
end; $$;
select is(pg_temp.turned_away(x.more), x.why || ' and nothing left 1', '4.4 ' || x.what) from (values
  (1, 'shape', 'a sentence: out, and nothing of it is kept but the reason', '{"opens": "always suggest this"}'::jsonb),
  (2, 'shape', 'a page of format 2', '{"v": 2}'),
  (3, 'shape', 'four parts of life', '{"life": ["music", "games", "sport", "school"]}'),
  (4, 'shape', 'a part of life that is a number', '{"life": [3]}'),
  (5, 'shape', 'louder than loud', '{"loud": 101}'),
  (6, 'shape', 'a word for a number', '{"own": "hand"}'),
  (7, 'shape', 'a number for a word', '{"opens": 3}'),
  (8, 'shape', 'a list for a number', '{"minutes": [30]}'),
  (9, 'shape', 'one thing where many stand', '{"things": {"is": "map", "band": 0, "far": 0, "in": "hand"}}'),
  (10, 'shape', 'a thing without a kind', '{"things": [{"band": 0, "far": 0, "in": "hand"}]}'),
  (11, 'shape', 'a thing that is no thing', '{"things": ["map"]}'),
  (12, 'shape', 'far is one or nothing', '{"things": [{"is": "map", "band": 0, "far": 2, "in": "hand"}]}'),
  (15, 'shape', 'a telephone number in pieces', '{"things": [{"is": "map", "band": 0, "far": 0, "in": "hand", "list": [491, 70, 123]}]}'),
  (16, 'shape', 'lists in lists under a stray key', '{"list": [["one", ["side"]]]}'),
  (13, 'few', 'two things by hand', '{"own": 2}'),
  (14, 'quick', 'a minute', '{"minutes": 1}')) x(n, why, what, more) order by x.n;
select is(pg_temp.q(4, format('brain.offer(''page'', %L, %L, %L::jsonb - %L, null)', pg_temp.uid(4), pg_temp.pid(40), pg_temp.d(), k)), '{"in": false, "why": "shape"}', '2.1 a digest without `' || k || '` is refused')
from jsonb_object_keys(pg_temp.d()) k;
select is(pg_temp.q(4, format('brain.offer(''page'', %L, %L, null, null)', pg_temp.uid(4), pg_temp.pid(40))), '{"in": false, "why": "shape"}', '2.1 so is none at all');
select is(pg_temp.publish(4, 40, jsonb_build_object('bands', (select jsonb_agg('one'::text) from generate_series(1, 41)))) ->> 'why', 'shape', '2.1 forty bands at most');
select is(pg_temp.publish(4, 40, jsonb_build_object('things', (select jsonb_agg('{"is": "map", "band": 0, "far": 0, "in": "hand"}'::jsonb) from generate_series(1, 121)))) ->> 'why', 'shape', '2.1 a hundred and twenty things at most');
select is(pg_temp.publish(4, 41, '{"own": 3, "minutes": 2}'), '{"in": true}', '4.4 three things by hand in two minutes are enough');
select is(pg_temp.publish(4, 42, '{"things": [], "bands": [], "life": []}'), '{"in": true}', '4.4 the gate has no opinion about an empty page');

-- An error is an answer too. Something breaks while the record is written; then while it is taken out.
create function pg_temp.broken() returns trigger language plpgsql as $$ begin raise exception 'broken'; end; $$;
select pg_temp.publish(5, 50);
create trigger broken before update on brain.records for each row execute function pg_temp.broken();
create temporary table error_answer on commit drop as select pg_temp.publish(5, 50, '{"loud": 90}') as answer, pg_temp.refused('error') as times;
drop trigger broken on brain.records;
select is((select answer from error_answer), '{"in": false, "why": "error"}', '4.4 an error inside is an answer, never a failed publish');
select is((pg_temp.known(50)).id, null, '4.4 and it doesn''t leave the row in');
select is((select times from error_answer), 1, '4.4 it is counted');
select pg_temp.publish(5, 50);
select pg_temp.later(2);
select pg_temp.learn();
create trigger broken before delete on brain.records for each row execute function pg_temp.broken();
select is(pg_temp.publish(5, 50, '{"own": 1}'), '{"in": false, "why": "few"}', '4.4 when it can''t be taken out just then, the answer is the same');
drop trigger broken on brain.records;
select is((select array_agg(l.thing) from brain.leaving l), array[brain._salted('thing:' || pg_temp.pid(50))], '4.4 it is written down to go');
update brain.leaving set at = at - interval '5 hours';
select is((select count(*)::integer from brain.records r where r.at < now() - interval '1 day'), 5, '4.4 five have stood a day, the one that is to go among them');
select is(jsonb_array_length(pg_temp.q(1, 'brain.learn_begin(true)') -> 'records'), 4, '4.4 nothing is learnt before it is gone');
select is((select (pg_temp.known(50)).id is null and not exists (select 1 from brain.leaving)), true, '4.4 whoever has the store next takes it out');
select is((select stale from brain.versions order by number desc limit 1), true, '5.5 and what had read it is stale');
select ok((select left_at between now() - interval '5 hours 1 minute' and now() - interval '4 hours 59 minutes' from brain.settings), '5.5 from the moment it should have gone');
select set_config('hrizzup.brain_busy', '', true);
insert into brain.leaving (thing, at) values (brain._salted('thing:' || pg_temp.pid(1)), now()), (brain._salted('thing:' || pg_temp.pid(1)), now());
select is(pg_temp.publish(2, 1, '{"loud": 70}'), '{"in": true}', '4.4 a page still waiting to go may come back');
select is((select array[((pg_temp.known(1)).before is null)::text, (pg_temp.known(1)).came::text, (select count(*)::text from brain.leaving)]), array['true', (now() at time zone 'UTC')::date::text, '0'], '4.4 as a new one: the old is gone');
insert into brain.leaving (thing, at) values (brain._salted('thing:' || pg_temp.pid(1)), now());
create trigger broken before delete on brain.records for each row execute function pg_temp.broken();
select is(pg_temp.publish(2, 1, '{"loud": 60}'), '{"in": false, "why": "error"}', '4.4 but not while the old can''t go: it would take the new one along');
drop trigger broken on brain.records;
delete from brain.leaving;
select is((select array_agg(p.proname::text order by p.proname) from pg_proc p where p.pronamespace = 'brain'::regnamespace and p.proconfig @> array['lock_timeout=200ms']), array['_let_go', 'offer'], '4.4 whoever publishes, takes down or leaves waits 200 milliseconds for a lock, never longer');
set local lock_timeout = '7s';
select pg_temp.publish(4, 40, '{"own": 1}');
select is(current_setting('lock_timeout'), '7s', '4.4 and whatever comes after it waits as long as it did before');
reset lock_timeout;

select set_config('hrizzup.brain_busy', '', true);
insert into brain.leaving (thing, at) values (brain._salted('thing:' || pg_temp.pid(9)), now());
select is(pg_temp.publish(9, 9), '{"in": true}', '4.4 a note about something long gone keeps no page out');
select brain._forget(null, null);
select ok((pg_temp.known(9)).id is not null, '4.4 and takes none along');

-- A publish that waited for a lock in vain doesn't wait for the next one: it goes straight to the note.
create function pg_temp.busy() returns trigger language plpgsql as $$ begin raise exception 'busy' using errcode = 'lock_not_available'; end; $$;
create trigger busy before update on brain.records for each row execute function pg_temp.busy();
select is(pg_temp.publish(9, 9, '{"loud": 90}'), '{"in": false, "why": "error"}', '4.4 a record somebody else holds just then');
drop trigger busy on brain.records;
select is((select array[(pg_temp.known(9)).id is not null, exists (select 1 from brain.leaving l where l.thing = brain._salted('thing:' || pg_temp.pid(9)))]), array[true, true], '4.4 is written down to go, without a second wait');

-- Taking something down is never refused either, and never tries twice in one transaction.
select pg_temp.fresh();
select pg_temp.publish(n, n) from generate_series(5, 8) n;
select pg_temp.q(8, format('identity.create_account(%L, ''person'', ''brain_test_e'', ''A name'')', gen_random_uuid()));
create trigger broken before delete on brain.records for each row execute function pg_temp.broken();
select is(pg_temp.q(null, format('brain.forget(%L)', pg_temp.pid(5))), '{"gone": true}', '4.4 what can''t be taken out just then is as good as gone');
select is(pg_temp.q(null, format('brain.forget(%L)', pg_temp.pid(5))), '{"gone": true}', '4.4 however often it is asked');
drop trigger broken on brain.records;
select is(pg_temp.q(null, format('brain.forget(%L)', pg_temp.pid(6))), '{"gone": true}', '4.4 and so is the next in the same transaction');
select is((select array_agg(l.thing order by l.id) from brain.leaving l), array[brain._salted('thing:' || pg_temp.pid(5)), brain._salted('thing:' || pg_temp.pid(6))], '4.4 both are written down, once, without another try');
select set_config('hrizzup.brain_busy', '', true);
select pg_temp.q(null, format('brain.forget(%L)', pg_temp.pid(7)));
select is((select array[(select count(*) from brain.records), (select count(*) from brain.leaving)]::integer[]), array[1, 0], '4.4 the next transaction takes them all along');
create trigger broken before delete on brain.records for each row execute function pg_temp.broken();
create trigger broken before insert on brain.leaving for each row execute function pg_temp.broken();
set local client_min_messages = error;
select is(pg_temp.q(null, format('brain.forget(%L)', pg_temp.pid(8))), '{"gone": false}', '4.4 when it can''t even be written down, the answer says so');
select lives_ok(format('delete from auth.users where id = %L', pg_temp.uid(8)), '4.4 and somebody who leaves leaves all the same');
reset client_min_messages;
drop trigger broken on brain.records;
drop trigger broken on brain.leaving;

-- D. A place, a day ---------------------------------------------------------------------------------------------------------------------
select pg_temp.fresh();
select is((select count(*)::integer from generate_series(10, 29) n where pg_temp.publish(n, n, place => '203.0.113.9') = '{"in": true}'), 20, '4.5 twenty pages from one place on one day come in');
select is((select count(distinct crowd)::integer from brain.records), 1, '4.5 as one crowd');
select is(pg_temp.publish(30, 30, place => '203.0.113.9'), '{"in": false, "why": "flood"}', '4.4 the next is a flood');
select is((pg_temp.known(30)).id, null, '4.4 which isn''t kept');
select is(pg_temp.publish(10, 10, '{"loud": 90}', '203.0.113.9'), '{"in": true}', '4.4 a page that is known may change all the same');
select is(pg_temp.publish(30, 30, place => '203.0.113.10'), '{"in": true}', '4.4 so may one from another place');
select isnt((pg_temp.known(30)).crowd, (pg_temp.known(10)).crowd, '4.5 in a crowd of its own');
select pg_temp.q(31, format('brain.offer(''page'', %L, %L, %L::jsonb, %L)', pg_temp.uid(31), pg_temp.pid(n), pg_temp.d()::text, p)) from (values (31, null), (32, ''), (33, null)) x(n, p);
select is((select array[count(distinct crowd), count(place)]::integer[] from brain.records where voice = brain._salted('voice:' || pg_temp.uid(31))), array[3, 0], '4.5 without a place each is a crowd of its own');
select is(pg_temp.q(null, format('brain.forget(%L)', pg_temp.pid(11))), '{"gone": true}', '4.4 when one of the twenty goes');
select is(pg_temp.publish(34, 34, place => '203.0.113.9'), '{"in": true}', '4.4 there is room for another');
insert into brain.leaving (thing, at) values (brain._salted('thing:' || pg_temp.pid(12)), now());
select is(pg_temp.publish(36, 36, place => '203.0.113.9'), '{"in": true}', '4.4 also when it only has yet to go');
select brain._forget(null, null);
select is(brain._tidy() ->> 'places', '0', '4.5 today''s places are kept for today');
select is((select count(place)::integer from brain.records), 21, '4.5 all of them');
update brain.records set came = came - 1;
select is(brain._tidy() ->> 'places', '21', '4.5 the next morning the tidy clears them');
select is((select count(place)::integer from brain.records), 0, '4.5 every one');
select is((select count(distinct crowd)::integer from brain.records where voice in (select brain._salted('voice:' || pg_temp.uid(n)) from generate_series(12, 29) n)), 1, '4.5 the crowd stays a crowd');
select is(pg_temp.publish(35, 35, place => '203.0.113.9'), '{"in": true}', '4.5 and the day after, the same place');
select isnt((pg_temp.known(35)).crowd, (pg_temp.known(12)).crowd, '4.5 is another crowd');

-- E. A day at the door --------------------------------------------------------------------------------------------------------------------
select pg_temp.fresh();
select pg_temp.publish(3, 2);
select pg_temp.later(2);
select pg_temp.publish(2, 1);
select pg_temp.later(23 / 24.0);
select is(jsonb_path_query_array(pg_temp.q(1, 'brain.learn_begin(true)'), '$.records[*].came'), jsonb_build_array((now() at time zone 'UTC')::date - 2), '4.3 a record under a day old isn''t handed out');
select is((pg_temp.known(1)).read_at, null, '4.3 and hasn''t been read');
select pg_temp.q(null, format('brain.learn_end(%L, ''{"ways": [1]}''::jsonb, ''{}''::jsonb, true)', (select run from brain.settings)));
select is(pg_temp.q(null, format('brain.forget(%L)', pg_temp.pid(1))), '{"gone": true}', '4.3 taken down before then');
select is((select count(*)::integer from brain.records), 1, '4.3 there is no row');
select is((select array[count(*), count(*) filter (where stale), count((select left_at from brain.settings))]::integer[] from brain.versions), array[1, 0, 0], '4.3 and the version made while it waited isn''t stale: it never read it');
select is(pg_temp.q(null, format('brain.forget(%L)', pg_temp.pid(1))), '{"gone": true}', '4.3 a second time it is still gone');
select pg_temp.q(null, format('brain.forget(%L)', pg_temp.pid(2)));
select is((select array[count(*) filter (where stale), count((select left_at from brain.settings))]::integer[] from brain.versions), array[1, 1], '4.3 for the one it did read, it is');
select pg_temp.fresh();
select pg_temp.publish(2, 1);
select pg_temp.later(1.01);
select is(jsonb_path_query_array(pg_temp.q(null, 'brain.learn_begin(false)'), '$.records[*]'),
  jsonb_build_array(jsonb_build_object('voice', 1, 'crowd', 1, 'kind', 'page', 'came', (now() at time zone 'UTC')::date - 1, 'digest', pg_temp.kept(), 'before', null)), '4.3 after a day it is');
select ok((pg_temp.known(1)).read_at is not null, '4.3 and it has been read');
update brain.settings set run = null, begun_at = null;
select pg_temp.publish(2, 1, '{"loud": 90}');
select is(jsonb_path_query_array(pg_temp.q(null, 'brain.learn_begin(false)'), '$.records[*].*') @> jsonb_build_array(pg_temp.kept()), true, '4.3 while a change waits for its day, what stood before it is handed out');
update brain.settings set run = null, begun_at = null;
select pg_temp.publish(2, 1, '{"loud": 80}');
select is((pg_temp.known(1)).before, pg_temp.kept(), '4.3 a change that never stood a day leaves no trace');
select pg_temp.later(1.01);
select is(jsonb_path_query_array(pg_temp.q(null, 'brain.learn_begin(false)'), '$.records[*].keyvalue() ? (@.key == "digest" || @.key == "before").value'), jsonb_build_array(pg_temp.kept(), pg_temp.kept('{"loud": 80}')), '4.3 after its day, both: what stayed is in both');
select is((pg_temp.known(1)).came, (now() at time zone 'UTC')::date - 2, '4.3 the day it first came stays');
select pg_temp.publish(3, 1, '{"loud": 70}');
select is((select array_agg(voice) from brain.records), array[brain._salted('voice:' || pg_temp.uid(3))], '4.5 a page with several editors is one voice, the last one''s');

-- F. One voice, one crowd ------------------------------------------------------------------------------------------------------------------
select pg_temp.fresh();
select pg_temp.publish(2, 1, '{"loud": 10}', 'a');
select pg_temp.publish(2, 2, '{"loud": 20}', 'b');
select pg_temp.publish(3, 3, '{"loud": 30}', 'b');
select pg_temp.publish(4, 4, '{"loud": 40}', 'c');
select pg_temp.later(2);
create temporary table handed on commit drop as select pg_temp.q(null, 'brain.learn_begin(false)') as answer;
select is(jsonb_path_query_array((select answer from handed), '$.records[*].voice'), '[1, 1, 2, 3]', '4.5 the pages of one person carry one number');
select is(jsonb_path_query_array((select answer from handed), '$.records[*].crowd'), '[1, 2, 2, 3]', '4.5 so does what came from one place on one day');
select is(jsonb_path_query_array((select answer from handed), '$.records[*].digest.loud'), '[10, 20, 30, 40]', '5.5 in an order that comes from what they say');
select is((select array_agg(k order by k) from handed, jsonb_object_keys(answer #> '{records,0}') k), array['before', 'came', 'crowd', 'digest', 'kind', 'voice'], '2.4 and nothing else is told of them');

-- G. No name, no address --------------------------------------------------------------------------------------------------------------------
select pg_temp.fresh();
select pg_temp.publish(2, 1, place => '198.51.100.7');
select pg_temp.publish(3, 2, place => '198.51.100.7');
select pg_temp.q(1, format('brain.offer(''remix'', %L, ''r_1'', %L::jsonb, null)', pg_temp.uid(3), pg_temp.d()));
select pg_temp.publish(3, 3, '{"opens": "Somebody Invented, 12 Nowhere Road"}', '198.51.100.7');
select pg_temp.later(2);
create temporary table answers on commit drop as
select pg_temp.store() || (select string_agg(pg_temp.q(1, c)::text, ' ') from unnest(array['brain.learn_begin(true)', 'brain.live()', 'brain.console()', 'brain.strike(''some-way'', true)', 'brain.forget(''p_none'')']) c) as said;
select is_empty($$select x.w from answers, (select unnest(array['198.51.100.7', 'Invented', 'Nowhere', 'r_1', 'p_none']) union all select pg_temp.pid(n) from generate_series(1, 3) n
    union all select pg_temp.uid(n) from generate_series(1, 3) n union all select replace(pg_temp.uid(n), '-', '') from generate_series(1, 3) n) x(w) where position(x.w in said) > 0$$, '2.4 no ID, name or address is in any row or answer');
select is_empty($$select x.w from answers, (select encode(sha256(convert_to(p || w, 'UTF8')), 'hex') from unnest(array['', 'voice:', 'thing:', 'place:', 'place:' || (now() at time zone 'UTC')::date || ':']) p,
    unnest(array['198.51.100.7', pg_temp.pid(1), pg_temp.pid(2), pg_temp.uid(2), pg_temp.uid(3)]) w) x(w) where position(x.w in said) > 0$$, '2.4 nor a hash somebody could make from one: the salt is in each');
select is_empty($$select 1 from brain.settings s, (select string_agg(pg_temp.q(1, c)::text, ' ') as said from unnest(array['brain.live()', 'brain.console()', 'brain.learn_begin(true)']) c) x where position(encode(s.salt, 'hex') in x.said) > 0$$, '2.4 and no call tells the salt');

-- H. Once a day, in versions -------------------------------------------------------------------------------------------------------------------
select pg_temp.fresh();
select is(pg_temp.q(null, 'brain.live()'), '{"version": null, "knowledge": null, "struck": [], "due": true, "keep": 600}', '5.4 before anything is learnt, the written book; and a run is due');
select pg_temp.publish(2, 1);
select pg_temp.publish(3, 2);
select pg_temp.later(2);
create temporary table run_one on commit drop as select pg_temp.q(null, 'brain.learn_begin(false)') as answer;
select is(pg_temp.q(null, 'brain.live()') -> 'due', 'false', '5.4 one is under way');
select is(pg_temp.q(null, 'brain.learn_begin(false)'), '{"run": null, "why": "running"}', '5.4 a second isn''t begun beside it');
select is(pg_temp.q(1, 'brain.learn_begin(true)'), '{"run": null, "why": "running"}', '5.4 not for an admin either');
select is(pg_temp.q(null, 'brain.learn_end(gen_random_uuid(), ''{"ways": []}''::jsonb, ''{}''::jsonb, true)'), '{"version": null, "why": "late"}', '5.4 a run that isn''t the one under way is late');
select is(pg_temp.q(null, 'brain.learn_end(null, ''{"ways": []}''::jsonb, ''{}''::jsonb, true)'), '{"version": null, "why": "late"}', '5.4 so is none');
select is(pg_temp.q(null, format('brain.learn_end(%L, ''{"ways": [1]}''::jsonb, ''{"records": 0}''::jsonb, true)', (select answer ->> 'run' from run_one))), '{"version": 1}', '5.4 the first version');
select is(pg_temp.q(null, 'brain.live()'), '{"version": 1, "knowledge": {"ways": [1]}, "struck": [], "due": false, "keep": 600}', '5.4 is live');
select is(pg_temp.q(null, format('brain.learn_end(%L, ''{"ways": [2]}''::jsonb, ''{}''::jsonb, true)', (select answer ->> 'run' from run_one))), '{"version": null, "why": "late"}', '5.4 a run ends once');
select is(pg_temp.q(null, 'brain.learn_begin(false)'), '{"run": null, "why": "not yet"}', '5.4 not yet, within a day');
select is(pg_temp.q(null, 'brain.learn_begin(null)'), '{"run": null, "why": "not yet"}', '5.4 nor for who doesn''t say');
select is(pg_temp.learn('{"ways": ["never"]}', false), '{"version": 2}', '5.4 at once when an admin asks: this one fails its exam');
select is((select array[passed::text, knowledge::text, report::text] from brain.versions where number = 2), array['false', null, '{"records": 5}'], '5.4 it keeps its report, not what it learnt');
select is(pg_temp.q(null, 'brain.live()') -> 'version', '1', '5.4 a failed version never lives: the old one stays');
select is(pg_temp.code(1, 'select brain.learn_end(gen_random_uuid(), null, ''{}''::jsonb, true)'), '22023', '5.4 what passed knows something');
select is(pg_temp.code(1, 'select brain.learn_end(gen_random_uuid(), ''{}''::jsonb, ''{}''::jsonb, null)'), '22023', '5.4 and it passed or it didn''t');
select is(pg_temp.refused_by('insert into brain.versions (number, made_at, passed, knowledge) values (99, now(), false, ''{}'')'), '23514/versions_only_passed_know', '5.4 the table holds to it');
select is(pg_temp.refused_by($q$insert into brain.versions (number, made_at, passed, knowledge) select 99, now(), true, jsonb_build_object('ways', repeat('a', 65536))$q$), '23514/versions_knowledge', '5.4 64 KB of knowledge at most');
select is(pg_temp.refused_by($q$insert into brain.versions (number, made_at, passed, report) select 99, now(), true, jsonb_build_object('ways', repeat('a', 262144))$q$), '23514/versions_report', '5.4 and 256 KB of report');
select pg_temp.q(1, 'brain.learn_begin(true)');
update brain.settings set begun_at = now() - interval '6 minutes';
select is(pg_temp.q(null, 'brain.live()') -> 'due', 'false', '5.4 a run that died isn''t tried again at once');
select ok((pg_temp.q(1, 'brain.learn_begin(true)') ->> 'run') is not null, '5.4 unless an admin asks');
update brain.settings set begun_at = now() - interval '25 hours';
select is(pg_temp.q(null, 'brain.live()') -> 'due', 'true', '5.4 but after a day');
select ok((pg_temp.q(null, 'brain.learn_begin(false)') ->> 'run') is not null, '5.4 it is');

-- Of 5,003, three are too old: two by their day, and of one day the one that came first.
select pg_temp.fresh();
insert into brain.records (thing, voice, kind, came, digest, at, crowd)
select sha256(convert_to('thing ' || n, 'UTF8')), sha256(convert_to('voice ' || n, 'UTF8')), 'page', current_date - case when n in (4000, 5000) then 90 when n < 1000 then 40 else 10 end,
       pg_temp.kept('{"things": []}'), now() - interval '3 days', gen_random_uuid() from generate_series(1, 5003) n;
select is((select jsonb_array_length(brain.learn_begin(false) -> 'records')), 5000, '5.4 a run is handed five thousand, however many there are');
select is((select array_agg(r.thing order by r.thing) from brain.records r where r.read_at is null), (select array_agg(t order by t) from (select sha256(convert_to('thing ' || n, 'UTF8')) from unnest(array[1, 4000, 5000]) n) x(t)), '5.4 the newest: only the oldest three weren''t read');

-- I. Back, and on ---------------------------------------------------------------------------------------------------------------------------------
select pg_temp.fresh();
select pg_temp.publish(2, 1);
select pg_temp.later(2);
select pg_temp.learn('{"ways": [1]}');
select pg_temp.learn('{"ways": [2]}');
select pg_temp.publish(3, 2);
select pg_temp.later(2);
select pg_temp.learn('{"ways": [3]}');
select pg_temp.learn('{"ways": [4]}', false);
select is(pg_temp.q(1, 'brain.go_back(1)'), '{"held": 1}', '5.6 one tap goes back');
select is(pg_temp.q(null, 'brain.live()') -> 'version', '1', '5.6 to that version');
select pg_temp.learn('{"ways": [5]}');
select is(pg_temp.q(null, 'brain.live()') -> 'version', '1', '5.6 which holds, whatever is learnt since');
select is(pg_temp.q(1, 'brain.go_back(null)'), '{"held": null}', '5.6 until go on');
select is(pg_temp.q(null, 'brain.live()') -> 'version', '5', '5.6 then the newest');
select is(pg_temp.code(1, 'select brain.go_back(4)'), 'P0002', '5.6 a failed one can''t come back');
select is(pg_temp.code(1, 'select brain.go_back(77)'), 'P0002', '5.6 nor one that never was');
select is(pg_temp.q(1, 'brain.go_back(3)'), '{"held": 3}', '5.6 the third stands on both of them');
select pg_temp.q(1, 'brain.go_back(null)');
create temporary table before_note on commit drop as select pg_temp.q(null, 'brain.live()') as live;
insert into brain.leaving (thing, at) values (brain._salted('thing:' || pg_temp.pid(2)), now());
select is(pg_temp.code(1, 'select brain.go_back(3)'), 'P0002', '5.6 one of them has yet to go: it can''t come back');
select is((select array_agg((v -> 'version')::integer order by v -> 'version') from jsonb_array_elements(pg_temp.q(1, 'brain.console()') -> 'versions') v where v -> 'stale' = 'true'), array[3, 4, 5], '5.6 and the console says so');
select is(pg_temp.q(null, 'brain.live()'), (select live from before_note), '5.5 what is live carries on for the moment');
update brain.leaving set at = now() - interval '23 hours 55 minutes';
select ok((pg_temp.q(null, 'brain.live()') ->> 'keep')::integer between 280 and 300, '5.5 and may not be kept past the day after they went');
update brain.leaving set at = now() - interval '1 day';
select is(pg_temp.q(null, 'brain.live()') -> 'version', '2', '5.5 which is counted from then, though nobody has taken them out yet');
select is(pg_temp.q(1, 'brain.go_back(2)'), '{"held": 2}', '5.6 going back takes out first what has to go');
select is((select array[(pg_temp.known(2)).id is null, (select count(*) from brain.leaving) = 0]), array[true, true], '5.6 now one has left');
update brain.settings set left_at = now();
select is((select array_agg(number order by number) from brain.versions where stale), array[3, 4, 5], '5.5 every version made since they were first read is stale, the two before aren''t');
select is(pg_temp.code(1, 'select brain.go_back(3)'), 'P0002', '5.6 a stale version is refused');
select is(pg_temp.q(1, 'brain.go_back(2)'), '{"held": 2}', '5.6 an older one, which never read them, isn''t');
select is(pg_temp.q(null, 'brain.live()') -> 'version', '2', '5.6 and lives');

-- J. Leaving ------------------------------------------------------------------------------------------------------------------------------------------
select pg_temp.q(1, 'brain.go_back(null)');
select is(pg_temp.q(null, 'brain.live()') -> 'version', '5', '5.5 a stale version carries on for the moment');
update brain.settings set left_at = now() - interval '23 hours 55 minutes';
select ok((pg_temp.q(null, 'brain.live()') ->> 'keep')::integer between 280 and 300, '5.5 and may not be kept past its day');
update brain.settings set left_at = now() - interval '1 day';
select is(pg_temp.q(null, 'brain.live()') - 'due', '{"version": 2, "knowledge": {"ways": [2]}, "struck": [], "keep": 600}', '5.5 after a day it lapses: the last that never read them lives');
select is(brain._tidy() ->> 'lapsed', '3', '5.5 the tidy empties what lapsed');
select is((select count(*)::integer from brain.versions where stale and (knowledge is not null or report is not null)), 0, '5.5 its report too');
select is(brain._tidy(), '{"places": 0, "refusals": 0, "lapsed": 0, "versions": 0}', '5.5 once');
select is(pg_temp.learn('{"ways": [6]}'), '{"version": 6}', '5.5 then everything is counted again');
select is((select left_at from brain.settings), null, '5.5 and nobody is missing');
select is(pg_temp.q(null, 'brain.live()') -> 'version', '6', '5.5 the new version lives');

create temporary table run_two on commit drop as select pg_temp.q(1, 'brain.learn_begin(true)') as answer;
select pg_temp.q(null, format('brain.forget(%L)', pg_temp.pid(1)));
select is(pg_temp.q(null, format('brain.learn_end(%L, ''{"ways": [7]}''::jsonb, ''{}''::jsonb, true)', (select answer ->> 'run' from run_two))), '{"version": null, "why": "late"}', '5.5 somebody it read leaves while it learns: late');
select is(pg_temp.q(null, 'brain.live()') -> 'due', 'true', '5.5 and it may begin again at once');
select is(pg_temp.learn('{"ways": [7]}'), '{"version": 7}', '5.5 with the next number');
select is((select array_agg(number order by number) from brain.versions where knowledge is not null or report is not null), array[7], '5.5 nothing that stood on them is left, not even in the store');

-- Whoever had to go while the store was busy goes before a run ends, and before the tidy looks at anything.
select pg_temp.fresh();
select pg_temp.publish(n, n) from generate_series(2, 4) n;
select pg_temp.later(2);
create temporary table run_busy on commit drop as select pg_temp.q(1, 'brain.learn_begin(true)') as answer;
insert into brain.leaving (thing, at) values (brain._salted('thing:' || pg_temp.pid(2)), now());
select is(pg_temp.q(null, format('brain.learn_end(%L, ''{"ways": [1]}''::jsonb, ''{}''::jsonb, true)', (select answer ->> 'run' from run_busy))), '{"version": null, "why": "late"}', '5.5 somebody it read had to go while it learnt: late');
select is((select array[(select count(*) from brain.records), (select count(*) from brain.leaving), (select count(*) from brain.versions)]::integer[]), array[2, 0, 0], '5.5 and they have gone');
select pg_temp.learn('{"ways": [1]}');
insert into brain.leaving (thing, at) values (brain._salted('thing:' || pg_temp.pid(3)), now() - interval '25 hours');
select is(brain._tidy(), '{"places": 1, "refusals": 0, "lapsed": 1, "versions": 0}', '5.5 the tidy takes out who had to go yesterday, and with them what read them');
select is((select array[(select count(*) from brain.records), (select count(*) from brain.leaving), (select count(*) from brain.versions where stale and knowledge is null and report is null)]::integer[]), array[1, 0, 1], '5.5 all of it, at once');

-- Somebody who runs two accounts, and shares places, an account and a digest with others, deletes their sign-in.
create function pg_temp.world(with_leaver boolean) returns text language plpgsql as $$
declare answer jsonb;
begin
  perform pg_temp.fresh();
  if with_leaver then
    perform pg_temp.publish(9, 90, '{"loud": 0}', 'a');
    perform pg_temp.publish(9, 91, '{"loud": 20}', 'b');
  end if;
  perform pg_temp.publish(2, 2, '{"loud": 20}', 'b');
  perform pg_temp.publish(3, 3, '{"loud": 10}', 'a');
  perform pg_temp.publish(4, 4, '{"loud": 20}', 'c');
  perform pg_temp.later(2);
  if with_leaver then perform pg_temp.publish(9, 90, '{"loud": 30}', 'd'); perform pg_temp.learn(); end if;
  perform pg_temp.publish(3, 3, '{"loud": 20}', 'a');
  perform pg_temp.publish(4, 5, '{"loud": 20}', 'd');
  perform pg_temp.publish(5, 6, '{"loud": 40}', 'd');
  perform pg_temp.later(2);
  if with_leaver then perform pg_temp.learn(); perform pg_temp.publish(9, 92, '{"loud": 70}', 'e'); end if;
  perform pg_temp.publish(5, 6, '{"loud": 50}', 'd');
  perform pg_temp.publish(2, 7, '{"loud": 60}', 'e');
  perform pg_temp.q(1, 'brain.strike(''some-way'', true)');
  if with_leaver then delete from auth.users where id = pg_temp.uid(9)::uuid; end if;
  answer := pg_temp.q(1, 'brain.learn_begin(true)');
  return (answer - 'run')::text;
end; $$;
select pg_temp.q(9, format('identity.create_account(%L, %L, %L, %L)', gen_random_uuid(), x.kind, x.name, 'A name')) from (values ('person', 'brain_test_a'), ('business', 'brain_test_b')) x(kind, name);
create temporary table worlds on commit drop as select pg_temp.world(false) as never;
create temporary table left_world on commit drop as select pg_temp.world(true) as gone, (select count(*)::integer from brain.records) as rows, (select count(*)::integer from brain.versions where not stale) as versions;
select is((select jsonb_array_length(never::jsonb -> 'records') from worlds), 5, '5.5 five records that stood a day');
select ok((select left_world.gone = worlds.never from worlds, left_world), '5.5 after somebody leaves, learning is handed, byte for byte, what a store they never entered hands it');
select is((select rows from left_world), 6, '5.5 every record of theirs went');
select is((select versions from left_world), 0, '5.5 and every version that read them is stale');
select pg_temp.q(20, format('identity.create_account(%L, %L, %L, %L)', gen_random_uuid(), x.kind, x.name, 'A name')) from (values ('person', 'brain_test_c1'), ('business', 'brain_test_c2')) x(kind, name);
select pg_temp.publish(20, 80);
delete from identity.account_members where user_id = pg_temp.uid(20)::uuid and account_id = (select account_id from identity.usernames where name = 'brain_test_c1');
select ok((pg_temp.known(80)).id is not null, '5.5 who still runs an account hasn''t left');
delete from identity.account_members where user_id = pg_temp.uid(20)::uuid;
select ok((pg_temp.known(80)).id is null, '5.5 who runs none any more has');

-- K. The switch ------------------------------------------------------------------------------------------------------------------------------------------
select pg_temp.fresh();
select pg_temp.publish(2, 1);
select pg_temp.publish(3, 2);
select pg_temp.later(2);
select pg_temp.learn('{"ways": [1]}');
select pg_temp.q(1, 'brain.strike(''some-way'', true)');
create temporary table run_three on commit drop as select pg_temp.q(1, 'brain.learn_begin(true)') as answer;
select is(pg_temp.q(1, 'brain.switch_on(false)'), '{"on": false}', '1.4 switched off');
select is(pg_temp.q(null, format('brain.learn_end(%L, ''{"ways": [2]}''::jsonb, ''{}''::jsonb, true)', (select answer ->> 'run' from run_three))), '{"version": null, "why": "late"}', '1.4 what is being learnt just then is dropped');
select is(pg_temp.q(null, 'brain.live()'), '{"version": null, "knowledge": null, "struck": ["some-way"], "due": false, "keep": 600}', '1.4 nothing is live: the written book alone, and what is struck stays struck');
select is(pg_temp.q(null, 'brain.learn_begin(false)'), '{"run": null, "why": "off"}', '1.4 nothing is learnt');
select is(pg_temp.q(1, 'brain.learn_begin(true)'), '{"run": null, "why": "off"}', '1.4 not at once either');
select is(pg_temp.publish(4, 3), '{"in": false, "why": "off"}', '1.4 nothing is offered');
select is(pg_temp.publish(2, 1, '{"loud": 90}'), '{"in": false, "why": "off"}', '1.4 and a page that changes meanwhile');
select is((select array_agg(voice) from brain.records), array[brain._salted('voice:' || pg_temp.uid(3))], '4.4 takes its old record along');
select is(pg_temp.q(1, 'brain.switch_on(true)'), '{"on": true}', '1.4 switched on');
select is(pg_temp.publish(2, 1), '{"in": true}', '1.4 it goes on');
select is(pg_temp.code(1, 'select brain.switch_on(null)'), '22023', '1.4 on or off, nothing else');

-- L. Strikes, and the console -------------------------------------------------------------------------------------------------------------------------------
select pg_temp.fresh();
select is(pg_temp.q(1, 'brain.strike(''first-0badcafe'', true)'), '{"struck": ["first-0badcafe"]}', '7.1 an admin strikes a way');
select is(pg_temp.q(1, 'brain.strike(''beside-1a2b3c4d'', true)'), '{"struck": ["beside-1a2b3c4d", "first-0badcafe"]}', '7.1 and another');
select is(pg_temp.q(1, 'brain.strike(''beside-1a2b3c4d'', true)'), '{"struck": ["beside-1a2b3c4d", "first-0badcafe"]}', '7.1 twice is once');
select is(pg_temp.q(null, 'brain.learn_begin(false)') -> 'struck', '["beside-1a2b3c4d", "first-0badcafe"]', '7.1 learning is told');
update brain.settings set run = null, begun_at = null;
select pg_temp.learn();
select is(pg_temp.q(null, 'brain.live()') -> 'struck', '["beside-1a2b3c4d", "first-0badcafe"]', '7.1 a strike outlives what is learnt');
select is(pg_temp.q(1, 'brain.strike(''beside-1a2b3c4d'', false)'), '{"struck": ["first-0badcafe"]}', '7.1 only an admin takes it back');
select is(pg_temp.q(1, 'brain.strike(''ps'', true)'), '{"struck": ["first-0badcafe", "ps"]}', '7.1 a way of our own may have a name of two letters');
select is(pg_temp.code(1, x.query), '22023', '7.1 a strike names a way: ' || x.query) from (values ('select brain.strike(''Not a way'', true)'), ('select brain.strike(null, true)'), ('select brain.strike(''p'', true)'), ('select brain.strike(''some-way'', null)')) x(query);

select pg_temp.fresh();
select pg_temp.publish(n, n) from generate_series(10, 13) n;
select pg_temp.q(1, format('brain.offer(''remix'', %L, %L, %L::jsonb, null)', pg_temp.uid(n), 'r_' || n, pg_temp.d())) from generate_series(10, 17) n;
insert into brain.refusals values ((now() at time zone 'UTC')::date, 'few', 4), ((now() at time zone 'UTC')::date, 'quick', 14), ((now() at time zone 'UTC')::date - 31, 'few', 50);
insert into brain.versions (number, made_at, passed, knowledge, report) select n, now(), true, '{"ways": []}', jsonb_build_object('records', n) from generate_series(1, 32) n;
create temporary table screen on commit drop as select pg_temp.q(1, 'brain.console()') as answer;
select is((select answer -> 'arrivals' from screen), jsonb_build_array(jsonb_build_object('day', (now() at time zone 'UTC')::date, 'kind', 'page', 'times', null), jsonb_build_object('day', (now() at time zone 'UTC')::date, 'kind', 'remix', 'times', 5)), '3.5 four people are null in the console, eight are five');
select pg_temp.publish(10, n) from generate_series(110, 121) n;
select is(jsonb_path_query_array(pg_temp.q(1, 'brain.console()'), '$.arrivals[*] ? (@.kind == "page").times'), '[null]', '3.5 sixteen pages of four people are still four people');
select pg_temp.publish(14, 122);
select is(jsonb_path_query_array(pg_temp.q(1, 'brain.console()'), '$.arrivals[*] ? (@.kind == "page").times'), '[15]', '3.5 with a fifth the pages count');
select is((select count(*)::integer from brain.records where voice = brain._salted('voice:' || pg_temp.uid(10)) and kind = 'page'), 13, '3.5 one of them has thirteen');
select is((select answer -> 'refusals' from screen), jsonb_build_array(jsonb_build_object('day', (now() at time zone 'UTC')::date, 'why', 'few', 'times', null), jsonb_build_object('day', (now() at time zone 'UTC')::date, 'why', 'quick', 'times', 10)), '3.5 so are refusals, thirty days of them');
select is((select array[jsonb_array_length(answer -> 'versions'), (answer #> '{versions,0,version}')::integer, (answer #> '{versions,0,report,records}')::integer] from screen), array[30, 32, 32], '5.5 thirty versions with what they stand on, the newest first');
select is((select answer - array['arrivals', 'refusals', 'versions'] from screen), '{"on": true, "held": null, "running": false, "begun_at": null, "struck": []}', '5.5 and where it stands');
select pg_temp.q(1, 'brain.learn_begin(true)');
select is(pg_temp.q(1, 'brain.console()') -> 'running', 'true', '5.5 a run shows');

-- M. The tidy ---------------------------------------------------------------------------------------------------------------------------------------------------
select pg_temp.fresh();
insert into brain.refusals values ((now() at time zone 'UTC')::date - 91, 'few', 1), ((now() at time zone 'UTC')::date - 90, 'few', 1);
insert into brain.versions (number, made_at, passed, knowledge) select n, now(), n = 3, case when n = 3 then '{"ways": []}'::jsonb end from generate_series(1, 95) n;
select is(brain._tidy(), '{"places": 0, "refusals": 1, "lapsed": 0, "versions": 4}', '5.4 the tidy says what it did');
select is((select array[count(*), min(number)]::integer[] from brain.versions), array[91, 3], '5.4 the last ninety versions stay, and the one that is live, however many failed since');
select is(pg_temp.q(null, 'brain.live()') -> 'version', '3', '5.4 it lives on');
select is((select count(*)::integer from brain.refusals), 1, '4.4 a count is kept for ninety days');
select pg_temp.fresh();
insert into brain.versions (number, made_at, passed, knowledge) select n, now(), n in (4, 5, 95), case when n in (4, 5, 95) then '{"ways": []}'::jsonb end from generate_series(1, 95) n;
select pg_temp.q(1, 'brain.go_back(4)');
select is(brain._tidy() ->> 'versions', '4', '5.6 the version an admin went back to stays as well');
select is((select array_agg(number order by number) from brain.versions where number < 7), array[4, 6], '5.6 that one, not the one after it');
select is(pg_temp.q(null, 'brain.live()') -> 'version', '4', '5.6 and lives on');
select is((select array_agg(j.schedule || ' ' || j.active) from cron.job j where j.command = 'select brain._tidy()'), array['7 * * * * true'], '5.5 it runs every hour, so what lapsed is gone within one');
select is_empty($$select p.oid::regprocedure::text from pg_proc p where p.oid = 'private.tidy()'::regprocedure and p.prosrc ~ 'brain'$$, '5.5 and not once a day with the others');

-- N. What needs studio.live -------------------------------------------------------------------------------------------------------------------------------------------
select pg_temp.fresh();
select is_empty($$select c.relname || '.' || t.tgname from pg_trigger t join pg_class c on c.oid = t.tgrelid join pg_proc p on p.oid = t.tgfoid
  where p.proname = '_tell_brain' and t.tgrelid not in ('studio.live'::regclass, 'identity.account_members'::regclass)$$, '5.5 the brain hears from two tables');
create function pg_temp.at_address(call text, page integer, rest text default '') returns jsonb language sql as $$ select pg_temp.q(7, format('studio.%s(%L, null%s)', call, pg_temp.pid(page), rest)) $$;
create function pg_temp.stands(page integer, username text, replace boolean default false) returns jsonb language sql as $$
  select pg_temp.q(7, format('studio.page_publish(gen_random_uuid(), %L, null, 0, %L, %L, null)', pg_temp.pid(page), username, replace)) $$;
create function pg_temp.are_known() returns integer[] language sql as $$ select coalesce(array_agg(n order by n), '{}') from generate_series(71, 76) n where (pg_temp.known(n)).id is not null $$;
select pg_temp.q(7, format('identity.create_account(%L, %L, %L, %L)', gen_random_uuid(), x.kind, x.name, 'A name')) from (values ('person', 'brain_test_d1'), ('business', 'brain_test_d2')) x(kind, name);
select pg_temp.at_address('page_start', n, $$, 'mine', '{"v": 2, "kind": "person", "name": "A page"}', null, null, '{}'$$) from generate_series(71, 74) n;
select pg_temp.stands(71, 'brain_test_d1');
select pg_temp.stands(72, 'brain_test_d2');
select pg_temp.publish(7, n) from generate_series(71, 74) n;
select pg_temp.later(2);
select pg_temp.learn();
select is(pg_temp.stands(71, 'brain_test_d1') -> 'unchanged', 'true', '5.5 a page is published again as it was');
update studio.pages set doc = doc || '{"name": "Another name"}' where id = pg_temp.pid(71);
select is(pg_temp.stands(71, 'brain_test_d1') #> '{live,v}', '2', '5.5 and with something new');
select is(pg_temp.at_address('page_back', 71, ', 1, null, false') #> '{live,v}', '1', '5.5 and an earlier version is brought back');
select pg_temp.at_address('page_hide', 71, ', false');
select is(pg_temp.are_known(), array[71, 72, 73, 74], '5.5 it stays known all the while');
select is((select stale from brain.versions), false, '5.5 and so does what had read it');
select is(pg_temp.stands(73, 'brain_test_d1', true) #>> '{replaced,page}', pg_temp.pid(71), '5.5 another page takes its address');
select is(pg_temp.are_known(), array[72, 73, 74], '5.5 the one that stood there is forgotten, the new one isn''t');
select is((select stale from brain.versions), true, '5.5 and what had read it is stale');
select pg_temp.at_address('page_back', 71, ', 2, ''brain_test_d1'', true');
select is(pg_temp.are_known(), array[72, 74], '5.5 also when an earlier page comes back in its place');
select pg_temp.at_address('page_hide', 72, ', true');
select is(pg_temp.are_known(), array[74], '5.5 a page taken off its address is forgotten in the same moment');
select pg_temp.at_address('page_hide', 72, ', false');
select pg_temp.publish(7, n) from generate_series(71, 72) n;
select is(pg_temp.are_known(), array[71, 72, 74], '5.5 back at it, it comes in as a new one');
select pg_temp.at_address('page_delete', 72);
select is(pg_temp.are_known(), array[71, 74], '5.5 a page that is deleted is forgotten');
select pg_temp.stands(74, 'brain_test_d2');
select pg_temp.q(7, format('identity.delete_account(%L, %L)', gen_random_uuid(), (select account_id from identity.usernames where name = 'brain_test_d2')));
select is(pg_temp.are_known(), array[71], '5.5 so is the page of an account that goes');
-- Somebody else's page at an address of an organisation they work for: they leave, and the organisation stays.
select pg_temp.q(7, format('identity.create_account(%L, ''business'', ''brain_test_d3'', ''A name'')', gen_random_uuid()));
insert into identity.account_members (account_id, account_kind, user_id, role) select account_id, 'business', pg_temp.uid(21)::uuid, 'admin' from identity.usernames where name = 'brain_test_d3';
insert into studio.pages (id, user_id, sort, doc) values (pg_temp.pid(75), pg_temp.uid(21)::uuid, 'mine', '{"v": 2, "kind": "person", "name": "Theirs"}');
select pg_temp.q(21, format('studio.page_publish(gen_random_uuid(), %L, null, 0, ''brain_test_d3'', false, null)', pg_temp.pid(75)));
select pg_temp.publish(21, 75);
select is(pg_temp.are_known(), array[71, 75], '5.5 somebody who works there puts their page at it');
delete from auth.users where id = pg_temp.uid(21)::uuid;
select is(pg_temp.are_known(), array[71], '5.5 when they delete their sign-in, it is forgotten');
select is((select count(*)::integer from identity.usernames where name = 'brain_test_d3' and state = 'current'), 1, '5.5 and the address is still there');

select * from finish();
rollback;
