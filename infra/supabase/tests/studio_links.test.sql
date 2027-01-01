-- The studio's published pages (migrations/*_studio_live.sql): publishing, versions, what stands at an address, the links a page
-- is seen through, and that every closed door answers the same. What happens at the same moment is in tests/studio/races.test.ts.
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
select plan(160);
insert into auth.users (id, email, email_confirmed_at)
select pg_temp.uid(n)::uuid, 'person' || n || '@studio.test', case when n = 9 then null else now() end from generate_series(1, 9) n;

create function pg_temp.pub(who integer, browser integer, page integer, rev bigint, username text, replace boolean default false, req integer default null, says text default null) returns text language sql as $$
  select format('studio.page_publish(%L, %L, %s, %s, %L, %L, %L)', case when req is null then gen_random_uuid() else ('00000000-0000-4000-8000-' || lpad(req::text, 12, '0'))::uuid end, pg_temp.pid(page), pg_temp.hq(browser), rev, username, replace, says) $$;
create function pg_temp.name_step(browser integer, who integer, page integer, was bigint, name text) returns jsonb language sql as $$
  select pg_temp.q(who, pg_temp.write_sql(browser, page, was, pg_temp.doc(name), pg_temp.step('s' || page || '_' || was || '_x'))) $$;
create function pg_temp.main(page integer) returns text language sql as $$ select id from studio.links where page_id = pg_temp.pid(page) and sort = 'main' $$;
create function pg_temp.code22(n integer) returns text language sql as $$ select 'Secret' || lpad(n::text, 16, '0') $$;

-- A. Publishing -----------------------------------------------------------------------------------------------------------------------
select pg_temp.start(null, 1, 1, 'Mali''s bread');
select is((select count(*)::int from studio.links where page_id = pg_temp.pid(1) and sort = 'main' and new_things = 'show'), 1, 'a new page has its main link, which shows everything');
select is(pg_temp.code(null, pg_temp.pub(null, 1, 1, 0, 'mali')), '42501', 'publishing needs somebody signed in');
select is(pg_temp.q(1, pg_temp.pub(1, 1, 1, 5, 'mali')), '{"ok": false, "rev": 0}', 'the draft has moved on: nothing is published');
select is((pg_temp.err(1, pg_temp.pub(1, 1, 1, 0, 'market')))[1:2], array['HZI01', 'reserved'], 'a kept word');
select is(pg_temp.code(9, pg_temp.pub(9, 1, 1, 0, 'mali')), 'HZI04', 'an unconfirmed address');
select is((select array[user_id::text, owner_hash::text] from studio.pages where id = pg_temp.pid(1)), array[null, pg_temp.h(1)::text], 'refused, nothing has changed hands');
select is(pg_temp.q(null, 'studio.public_page(''mali'', null)'), '{"found": false, "reason": "no_name"}', 'nobody has the name');
create temp table a1 as select pg_temp.q(1, pg_temp.pub(1, 1, 1, 0, 'Mali', req => 1, says => 'First')) as a;
select is((select a - 'live' - 'purge' from a1), '{"ok": true, "unchanged": false, "made_account": true, "replaced": null}', 'published, with an account made in the same step');
select is((select (a -> 'live') - 'at' - 'account' from a1), '{"username": "mali", "v": 1, "rev": 0, "off": false}', 'at its address');
select is((select a -> 'purge' from a1), (select jsonb_build_object('account', account_id, 'names', '["mali"]'::jsonb, 'directory', false) from identity.usernames where name = 'mali'), 'its copies are cleared by its account and its name');
select is((select array[user_id::text, owner_hash::text] from studio.pages where id = pg_temp.pid(1)), array[pg_temp.uid(1), null], 'publishing keeps the page');
select is((select kind || ' ' || display_name from identity.accounts a join identity.usernames u on u.account_id = a.id where u.name = 'mali'), 'person Mali''s bread', 'the account has the page''s kind and name');
select is(pg_temp.q(1, pg_temp.pub(1, 1, 1, 0, 'Mali', req => 1)), (select a from a1), 'the same request again gets the same answer');
select is(pg_temp.code(1, pg_temp.pub(1, 1, 1, 0, 'other', req => 1)), 'HZC01', 'and may not mean something else');
select is((select count(*)::int from studio.versions where page_id = pg_temp.pid(1)), 1, 'one version');
select is(pg_temp.q(1, pg_temp.pub(1, 1, 1, 0, 'mali')) - 'live' - 'purge', '{"ok": true, "unchanged": true, "made_account": false, "replaced": null}', 'nothing new to publish');
select is((select count(*)::int from studio.versions where page_id = pg_temp.pid(1)), 1, 'makes no version');
select is(pg_temp.refused_by('update studio.versions set says = ''x'''), '23514/versions_never_change', 'a version never changes');
select is(pg_temp.code(2, pg_temp.pub(2, 1, 1, 0, 'tom')), '42501', 'somebody else can''t publish it');

select pg_temp.name_step(null, 1, 1, 0, 'Second');
select is(pg_temp.q(1, pg_temp.pub(1, null, 1, 1, 'mali')) #> '{live,v}', '2', 'a second version');
select is((select array_agg(live ->> 'v' || '/' || (live ->> 'rev')) from (select pg_temp.q(1, 'studio.page_list(null)') #> '{pages,0,live}' as live) x), array['2/1'], 'the list says where it stands');

-- Another page at the same address; one page at two addresses; other people's.
select pg_temp.start(1, null, 2, 'The new shop');
select is(pg_temp.err(1, pg_temp.pub(1, null, 2, 0, 'mali')), array['HZB03', pg_temp.pid(1), null], 'another page stands there: it asks first');
select is(pg_temp.q(1, pg_temp.pub(1, null, 2, 0, 'mali', true)) -> 'replaced', jsonb_build_object('page', pg_temp.pid(1), 'v', 2), 'told to replace it, it does, and says what stood there');
select is(pg_temp.q(null, 'studio.public_page(''mali'', null)') #>> '{doc,name}', 'The new shop', 'visitors see the new one');
select is(pg_temp.q(1, format('studio.page_back(%L, null, 2, ''mali'', true)', pg_temp.pid(1))) #> '{replaced,page}', to_jsonb(pg_temp.pid(2)), 'one tap brings the old one back');
select is(pg_temp.q(null, 'studio.public_page(''MALI '', null)') #>> '{doc,name}', 'Second', 'and visitors see it, however the name is written');
select is(pg_temp.q(1, format('studio.page_back(%L, null, 1, null, null)', pg_temp.pid(1))) #> '{live,v}', '1', 'an earlier version, where it stands');
select is(pg_temp.q(null, 'studio.public_page(''mali'', null)') #>> '{doc,name}', 'Mali''s bread', 'is what visitors see');
select is((pg_temp.err(1, format('studio.page_back(%L, null, 9, null, null)', pg_temp.pid(1))))[1:2], array['P0002', 'version'], 'only one that is kept');
select is(pg_temp.code(1, format('studio.page_back(%L, null, 1, null, null)', pg_temp.pid(2))), '22023', 'a page that stands nowhere needs an address');
select is(pg_temp.err(1, pg_temp.pub(1, null, 1, 1, 'mali_two')), array['HZI03', 'person_account', null], 'one personal account for a sign-in');
insert into identity.accounts (kind, display_name, claimed_at, created_at, created_by) values ('business', 'Shop', now(), now(), pg_temp.uid(1)::uuid);
insert into identity.account_members (account_id, account_kind, user_id, role) select id, 'business', pg_temp.uid(1)::uuid, 'owner' from identity.accounts where display_name = 'Shop';
insert into identity.account_members (account_id, account_kind, user_id, role) select id, 'business', pg_temp.uid(3)::uuid, 'editor' from identity.accounts where display_name = 'Shop';
insert into identity.usernames (name, account_id, state) select 'shop', id, 'current' from identity.accounts where display_name = 'Shop';
select is(pg_temp.err(1, pg_temp.pub(1, null, 1, 1, 'shop')), array['HZB04', 'mali', null], 'one page stands at one address');
select pg_temp.start(2, null, 3, 'Tom');
select is((pg_temp.err(2, pg_temp.pub(2, null, 3, 0, 'mali', true)))[1:2], array['HZI01', 'taken'], 'nobody publishes at somebody else''s address');
select pg_temp.start(3, null, 4, 'Editor');
select is(pg_temp.code(3, pg_temp.pub(3, null, 4, 0, 'shop')), '42501', 'nor does an editor');

-- What was changed and changed back is nothing new, and it is seen that nothing waits.
select pg_temp.q(2, pg_temp.pub(2, null, 3, 0, 'tom'));
select pg_temp.q(2, pg_temp.write_sql(null, 3, 0, pg_temp.doc('Tommy'), pg_temp.step('tom_1')));
select pg_temp.q(2, pg_temp.write_sql(null, 3, 1, pg_temp.doc('Tom'), pg_temp.step('tom_2')));
select is((select array[a ->> 'unchanged', a #>> '{live,v}', a #>> '{live,rev}'] from (select pg_temp.q(2, pg_temp.pub(2, null, 3, 2, 'tom')) as a) x), array['true', '1', '2'], 'the same page again: no version, and the draft has nothing left to publish');
select is(pg_temp.code(2, pg_temp.pub(2, null, 3, 2, 'tom', says => repeat('x', 201))), '22023', 'what changed is said in 200 characters');

-- Taken off, and opened again.
select is(pg_temp.q(1, format('studio.page_hide(%L, null, true)', pg_temp.pid(1))) #> '{live,off}', 'true', 'taken off');
select is(pg_temp.q(null, 'studio.public_page(''mali'', null)'), '{"found": false, "reason": "unpublished"}', 'the address is as if nothing had been published');
select is((select (a - 'live' - 'purge') || jsonb_build_object('off', a #> '{live,off}') from (select pg_temp.q(1, format('studio.page_hide(%L, null, false)', pg_temp.pid(1))) as a) x), '{"off": false}', 'and opened again');
select is(pg_temp.code(2, format('studio.page_hide(%L, null, true)', pg_temp.pid(1))), '42501', 'by its owner alone');
select is((pg_temp.err(1, format('studio.page_hide(%L, null, true)', pg_temp.pid(2))))[1:2], array['P0002', 'live'], 'a page that stands nowhere can''t be taken off');

-- Versions: the newest are kept, the live one always.
update studio.settings set versions_kept = 3;
do $$ begin for i in 1..5 loop perform pg_temp.name_step(null, 1, 1, i, 'V' || i); perform pg_temp.q(1, pg_temp.pub(1, null, 1, i + 1, 'mali')); end loop; end $$;
select is(jsonb_path_query_array(pg_temp.q(1, format('studio.page_versions(%L, null)', pg_temp.pid(1))), '$.versions[*].v'), '[7, 6, 5]', 'the newest are kept');
select is(pg_temp.q(1, format('studio.page_versions(%L, null)', pg_temp.pid(1))) #> '{live,v}', '7', 'and it says which is live');
select ok(not (pg_temp.q(1, format('studio.page_versions(%L, null)', pg_temp.pid(1))) #> '{versions,0}') ? 'doc', 'one line each');
select is((select array[a ->> 'v', a ->> 'rev', a #>> '{doc,name}'] from (select pg_temp.q(1, format('studio.page_version(%L, null, 5)', pg_temp.pid(1))) as a) x), (select array[v.v::text, v.rev::text, v.doc ->> 'name'] from studio.versions v where v.page_id = pg_temp.pid(1) and v.v = 5), 'one of them whole');
select is((pg_temp.err(1, format('studio.page_version(%L, null, 4)', pg_temp.pid(1))))[1:2], array['P0002', 'version'], 'only one that is kept');
savepoint s;
delete from studio.versions where page_id = pg_temp.pid(1) and v = 7;
select is(pg_temp.refused_by('set constraints all immediate'), '23503/live_version', 'the database refuses to let go of the live one');
rollback to s;

-- Files: a version holds what was known of the files its document names, and holds on to them.
select pg_temp.q(1, format('studio.file_add(%L, null, %L, ''picture'', 500)', pg_temp.pid(2), pg_temp.fid(1)));
select pg_temp.q(1, format('studio.file_here(%L, null, %L, 400, ''{"wide": 9}''::jsonb, array[''studio/%s/320''])', pg_temp.pid(2), pg_temp.fid(1), pg_temp.fid(1)));
select pg_temp.q(1, format('studio.file_add(%L, null, %L, ''picture'', 500)', pg_temp.pid(2), pg_temp.fid(2)));
select pg_temp.q(1, pg_temp.write_sql(null, 2, 0, pg_temp.doc('Shop', jsonb_build_object('things', jsonb_build_array(pg_temp.fid(1), pg_temp.fid(2), pg_temp.fid(3)))), pg_temp.step('files_1')));
select pg_temp.q(1, pg_temp.pub(1, null, 2, 1, 'shop'));
select is((select files from studio.versions where page_id = pg_temp.pid(2) order by v desc limit 1), jsonb_build_object(pg_temp.fid(1), '{"sort": "picture", "wide": 9, "bytes": 400}'::jsonb), 'those that are there; not one still coming, nor one that isn''t the page''s');
select pg_temp.q(1, format('studio.file_here(%L, null, %L, 300, ''{"wide": 7}''::jsonb, array[''studio/%s/320''])', pg_temp.pid(2), pg_temp.fid(2), pg_temp.fid(2)));
select is((select array[a ->> 'unchanged', a #>> '{live,v}'] from (select pg_temp.q(1, pg_temp.pub(1, null, 2, 1, 'shop')) as a) x), array['false', '3'], 'a picture that has arrived since is something new, though the page names it as before');
select is((select array_agg(k order by k) from studio.versions v cross join lateral jsonb_object_keys(v.files) k where v.page_id = pg_temp.pid(2) and v.v = 3), array[pg_temp.fid(1), pg_temp.fid(2)], 'and visitors get it');
select pg_temp.q(1, pg_temp.write_sql(null, 2, 1, pg_temp.doc('Shop without'), pg_temp.step('files_2')));
update studio.files set created_at = now() - interval '2 hours';
update studio.settings set person_bytes_max = 1048576;
select is(pg_temp.code(1, format('studio.file_add(%L, null, %L, ''picture'', 1048500)', pg_temp.pid(2), pg_temp.fid(4))), 'HZB01', 'a picture in a version that is kept never makes way');
update studio.settings set person_bytes_max = 104857600;

-- B. Links -------------------------------------------------------------------------------------------------------------------------------
create temp table strangers (name text, sql text);
insert into strangers values ('links_list', 'studio.links_list(%1$L, %2$s)'), ('link_make', 'studio.link_make(%1$L, %2$s, ''k_000000000099'', ''x'', ''Secret0000000000000099'', null, null, null)'),
  ('link_set', 'studio.link_set(%1$L, %2$s, ''k_000000000099'', ''{"off": true}''::jsonb)'), ('link_drop', 'studio.link_drop(%1$L, %2$s, ''k_000000000099'')'), ('page_versions', 'studio.page_versions(%1$L, %2$s)'), ('page_version', 'studio.page_version(%1$L, %2$s, 1)'), ('page_back', 'studio.page_back(%1$L, %2$s, 1, null, null)'), ('page_hide', 'studio.page_hide(%1$L, %2$s, true)');
grant select on strangers to public;
select is(pg_temp.code(2, format(s.sql, pg_temp.pid(1), pg_temp.hq(1))), '42501', s.name || ': another person, in the browser it was made in') from strangers s;
select is(pg_temp.code(null, format(s.sql, pg_temp.pid(1), pg_temp.hq(1))), '42501', s.name || ': nobody signed in') from strangers s;
select is(pg_temp.code(1, format(s.sql, pg_temp.pid(99), pg_temp.hq(1))), 'P0002', s.name || ': there is no such page') from strangers s;

create function pg_temp.make(n integer, page integer default 1, ends text default null) returns jsonb language sql as $$
  select pg_temp.q(1, format('studio.link_make(%L, null, %L, %L, %L, ''{t_a,t_b}'', ''{}'', %L)', pg_temp.pid(page), 'k_' || lpad(n::text, 12, '0'), 'For customers', pg_temp.code22(n), ends)) $$;
create function pg_temp.set_link(link text, changes jsonb, page integer default 1) returns jsonb language sql as $$
  select pg_temp.q(1, format('studio.link_set(%L, null, %L, %L::jsonb)', pg_temp.pid(page), link, changes)) $$;
create function pg_temp.set_code(link text, changes jsonb) returns text language sql as $$
  select pg_temp.code(1, format('studio.link_set(%L, null, %L, %L::jsonb)', pg_temp.pid(1), link, changes)) $$;
select is((pg_temp.make(1) -> 'link') - 'made_at', jsonb_build_object('id', 'k_000000000001', 'sort', 'private', 'name', 'For customers', 'code', pg_temp.code22(1), 'show', '["t_a", "t_b"]'::jsonb, 'hide', '[]'::jsonb, 'new_things', 'hide', 'ends_at', null, 'off', false), 'a private link: new things stay off');
select is(pg_temp.make(1) #>> '{link,id}', 'k_000000000001', 'sent twice, made once');
select is((select count(*)::int from studio.links where page_id = pg_temp.pid(1)), 2, 'the main one and this one');
select is(pg_temp.set_link('k_000000000001', '{"show": ["t_c", "l_x/i_3"], "hide": ["t_a"]}') #> '{link,show}', '["l_x/i_3", "t_b", "t_c"]', 'switched on');
select is((select hide from studio.links where id = 'k_000000000001'), '{t_a}', 'switched off');
select is(pg_temp.set_link('k_000000000001', '{"show": ["t_a"]}') #> '{link,hide}', '[]', 'and on again');
select is(pg_temp.set_link('k_000000000001', '{"show": ["t_z"], "hide": ["t_z"]}') #> '{link,hide}', '["t_z"]', 'both at once is off');
select is(pg_temp.set_link('k_000000000001', '{"name": "For Anna", "new_things": "show"}') #>> '{link,name}', 'For Anna', 'a name');
select is(pg_temp.set_link('k_000000000001', '{"name": "For Anna"}') -> 'purge', '{"account": null, "names": [], "directory": false}', 'a private link has no copies to clear');
select is(pg_temp.set_link(pg_temp.main(1), '{"hide": ["t_a"]}') #> '{purge,names}', '["mali"]', 'the main one has');
select is(pg_temp.set_code('k_000000000001', '{"show": ["a b"]}'), '22023', 'a switch is an ID');
select is(pg_temp.set_code('k_000000000001', '{"show": "t_a"}'), '22023', 'in a list');
select is(pg_temp.set_code('k_000000000001', '{"show": [null]}'), '22023', 'not nothing, which would empty the other list');
select is(pg_temp.set_code('k_000000000001', '{"hide": ["t_a", null]}'), '22023', 'in neither of them');
select is((select array[show, hide]::text from (select array_to_string(show, ',') as show, array_to_string(hide, ',') as hide from studio.links where id = 'k_000000000001') x), (select array[show, hide]::text from (select 'l_x/i_3,t_a,t_b,t_c' as show, 't_z' as hide) x), 'and both are as they were');
select is(pg_temp.set_code('k_000000000001', '{"ends_at": "infinity-1"}'), '22023', 'no odd moment');
select is(pg_temp.set_code('k_000000000001', '{"off": "maybe"}'), '22023', 'open or closed, nothing else');
select is(pg_temp.code(1, format('studio.link_make(%L, null, ''k_000000000003'', ''x'', %L, array[[''t_a''], [''t_b'']], null, null)', pg_temp.pid(1), pg_temp.code22(3))), '22023', 'switches in one row');
select is(pg_temp.set_code('k_000000000001', '{"colour": "red"}'), '22023', 'nothing else can be set');
select is(pg_temp.set_code('k_000000000001', '{"ends_at": "soon"}'), '22023', 'an end is a moment');
select is(pg_temp.set_code('k_000000000001', '{"code": null}'), '22023', 'a private link keeps a code');
select is(pg_temp.set_code('k_000000000001', '{"name": null}'), '22023', 'and a name');
select is(pg_temp.set_code(pg_temp.main(1), '{"code": "Secret0000000000000050"}'), '22023', 'the main one gets no code');
select is(pg_temp.set_code(pg_temp.main(1), '{"ends_at": "2030-01-01"}'), '22023', 'and no end');
select is((pg_temp.err(1, format('studio.link_drop(%L, null, %L)', pg_temp.pid(1), pg_temp.main(1))))[1:2], array['P0002', 'link'], 'and can''t be dropped');
select is((pg_temp.err(1, format('studio.link_set(%L, null, ''k_000000000001'', ''{}''::jsonb)', pg_temp.pid(2))))[1:2], array['P0002', 'link'], 'a link is looked for on its own page only');
select is(pg_temp.code(1, format('studio.link_make(%L, null, ''k_000000000002'', ''x'', %L, null, null, null)', pg_temp.pid(1), pg_temp.code22(1))), '22023', 'a code is one link''s');
select is(pg_temp.code(1, format('studio.link_make(%L, null, ''k_000000000002'', ''x'', ''short'', null, null, null)', pg_temp.pid(1))), '22023', 'and long');
update studio.settings set private_links_max = 1;
select is(pg_temp.err(1, format('studio.link_make(%L, null, ''k_000000000002'', ''x'', %L, null, null, null)', pg_temp.pid(1), pg_temp.code22(2))), array['HZB01', 'links', '1'], 'so many links');
update studio.settings set private_links_max = 50;

-- C. What visitors' pages are drawn from ------------------------------------------------------------------------------------------------------
create function pg_temp.open(n integer) returns jsonb language sql as $$ select pg_temp.q(null, format('studio.link_page(%L)', pg_temp.code22(n))) $$;
select is((select array_agg(k order by k) from jsonb_object_keys(pg_temp.q(null, 'studio.public_page(''mali'', null)')) k), array['account', 'doc', 'files', 'format', 'found', 'link', 'met', 'page', 'published_at', 'stills', 'v'], 'the main page, for the server');
select is(pg_temp.q(null, 'studio.public_page(''mali'', null)') -> 'link', jsonb_build_object('id', pg_temp.main(1), 'show', '[]'::jsonb, 'hide', '["t_a"]'::jsonb, 'new_things', 'show'), 'with what its link hides');
select is((select array_agg(k order by k) from jsonb_object_keys(pg_temp.open(1)) k), array['doc', 'files', 'format', 'found', 'link', 'met', 'page', 'stills'], 'a private link names no account, no version and no date');
select ok(pg_temp.open(1)::text !~ 'mali|For Anna|Secret|username', 'nor its own name or code');
select is(pg_temp.open(1) #>> '{doc,name}', 'V5', 'it opens the live version');
-- Every closed door is the same answer.
select is(pg_temp.open(77), '{"found": false}', 'a code nobody has');
select is(pg_temp.q(null, 'studio.link_page(''x'')'), '{"found": false}', 'something that is no code');
select is(pg_temp.q(null, 'studio.link_page(null)'), '{"found": false}', 'nothing');
select is(pg_temp.set_link('k_000000000001', jsonb_build_object('ends_at', now() - interval '1 second')) #>> '{link,off}', 'false', 'its end has passed');
select is(pg_temp.open(1), '{"found": false}', 'ended');
select pg_temp.set_link('k_000000000001', '{"ends_at": "2100-01-01T00:00:00Z", "off": true}');
select is(pg_temp.open(1), '{"found": false}', 'closed');
select pg_temp.set_link('k_000000000001', jsonb_build_object('off', false, 'code', pg_temp.code22(5)));
select is(pg_temp.open(1), '{"found": false}', 'renewed: the old address is nobody''s');
select is(pg_temp.open(5) -> 'found', 'true', 'and the new one opens');
select pg_temp.q(1, format('studio.page_hide(%L, null, true)', pg_temp.pid(1)));
select is(pg_temp.open(5), '{"found": false}', 'the page is taken off');
select pg_temp.q(1, format('studio.page_hide(%L, null, false)', pg_temp.pid(1)));
select pg_temp.set_link(pg_temp.main(1), '{"off": true}');
select is(pg_temp.q(null, 'studio.public_page(''mali'', null)'), '{"found": false, "reason": "unpublished"}', 'the main link closed');
select is(pg_temp.open(5) -> 'found', 'true', 'private ones still open');
select pg_temp.set_link(pg_temp.main(1), '{"off": false}');
select is(pg_temp.q(1, format('studio.link_drop(%L, null, ''k_000000000001'')', pg_temp.pid(1))), '{"dropped": "k_000000000001"}', 'dropped');
select is(pg_temp.open(5), '{"found": false}', 'gone');
select pg_temp.make(6);
select pg_temp.start(1, null, 5, 'Third page');
select pg_temp.q(1, pg_temp.pub(1, null, 5, 0, 'mali', true));
select is(pg_temp.open(6), '{"found": false}', 'a page that was replaced: its private links close with it');
select pg_temp.make(7, 5);
select is(pg_temp.open(7) #>> '{doc,name}', 'Third page', 'the new page has its own');

-- Without a page of the studio, the answer is identity's, whatever it is.
select is(pg_temp.q(null, format('studio.public_page(%L, %L)', n, w)), pg_temp.q(null, format('identity.public_page(%L, %L)', n, w)), format('as identity answers: %s / %s', n, w))
from (values ('nobody_here', null), ('market', null), ('x', null), ('nobody_here', 'word')) as t(n, w);
insert into identity.accounts (kind, display_name, claimed_at, created_at, created_by) values ('business', 'Old', now(), now(), pg_temp.uid(4)::uuid);
insert into identity.account_members (account_id, account_kind, user_id, role) select id, 'business', pg_temp.uid(4)::uuid, 'owner' from identity.accounts where display_name = 'Old';
insert into identity.usernames (name, account_id, state) select 'new_name', id, 'current' from identity.accounts where display_name = 'Old';
insert into identity.usernames (name, account_id, state, held_until) select 'old_name', id, 'held', now() + interval '1 day' from identity.accounts where display_name = 'Old';
select is(pg_temp.q(null, 'studio.public_page(''old_name'', null)'), '{"found": false, "redirect": {"username": "new_name", "link": null}}', 'a held name leads on');

-- Somebody who was taken off an account can no longer show anything more at its address, and may still take their own page away.
insert into identity.account_members (account_id, account_kind, user_id, role) select id, 'business', pg_temp.uid(5)::uuid, 'admin' from identity.accounts where display_name = 'Old';
select pg_temp.start(5, null, 6, 'By an admin');
select is(pg_temp.q(5, pg_temp.pub(5, null, 6, 0, 'new_name')) -> 'ok', 'true', 'an admin of a business publishes at its address');
create temp table asks (what text, sql text);
insert into asks select * from (values
  ('publishing', pg_temp.pub(5, null, 6, 0, 'new_name')),
  ('an earlier version', format('studio.page_back(%L, null, 1, null, null)', pg_temp.pid(6))),
  ('opening it again', format('studio.page_hide(%L, null, false)', pg_temp.pid(6))),
  ('showing more', format('studio.link_set(%L, null, %L, ''{"show": ["t_a"]}''::jsonb)', pg_temp.pid(6), pg_temp.main(6))),
  ('opening the main link', format('studio.link_set(%L, null, %L, ''{"off": false}''::jsonb)', pg_temp.pid(6), pg_temp.main(6)))) x;
grant select on asks to public;
select is(pg_temp.code(5, a.sql), 'ok', a.what || ', while they run it') from asks a where a.what <> 'publishing';
update identity.account_members m set role = 'editor' from identity.accounts a where a.id = m.account_id and a.display_name = 'Old' and m.user_id = pg_temp.uid(5)::uuid;
select is(pg_temp.code(5, a.sql), '42501', a.what || ', made an editor') from asks a;
delete from identity.account_members m using identity.accounts a where a.id = m.account_id and a.display_name = 'Old' and m.user_id = pg_temp.uid(5)::uuid;
select is(pg_temp.code(5, format('studio.link_set(%L, null, %L, %L::jsonb)', pg_temp.pid(6), pg_temp.main(6), x)), '22023', 'and nothing else passes for a no: ' || x)
from unnest(array['{"off": "false"}', '{"off": 0}', '{"off": "no"}', '{"off": null}']) x;
select is(array_agg(distinct (pg_temp.err(5, a.sql))[1]), array['42501', 'HZI01'], 'all of it, taken off the account') from asks a;
select is(pg_temp.code(5, format('studio.link_set(%L, null, %L, ''{"hide": ["t_b"], "off": true}''::jsonb)', pg_temp.pid(6), pg_temp.main(6))), 'ok', 'showing less is theirs to do');
select is(pg_temp.q(5, format('studio.page_hide(%L, null, true)', pg_temp.pid(6))) #> '{live,off}', 'true', 'and so is taking it off');

-- D. Who listens to studio.live hears of every page that stops standing at its address (the brain forgets by it) -------------------------
create temp table told (n serial, page_id text);
create function pg_temp.tell() returns trigger language plpgsql as $$ begin insert into pg_temp.told (page_id) values (old.page_id); return null; end $$;
create trigger told_gone after delete on studio.live for each row execute function pg_temp.tell();
create trigger told_other after update of page_id on studio.live for each row when (old.page_id <> new.page_id) execute function pg_temp.tell();
select pg_temp.q(1, format('studio.page_back(%L, null, 7, ''mali'', true)', pg_temp.pid(1)));
select pg_temp.q(1, format('studio.page_back(%L, null, 6, null, null)', pg_temp.pid(1)));
select is((select array_agg(page_id order by n) from told), array[pg_temp.pid(5)], 'a page that is replaced, not one that shows another version');
select pg_temp.q(1, format('studio.page_back(%L, null, 1, ''mali'', true)', pg_temp.pid(5)));
delete from told;

-- E. A page that goes ------------------------------------------------------------------------------------------------------------------------------
select is(pg_temp.q(1, format('studio.page_delete(%L, null)', pg_temp.pid(5))) #> '{purge,names}', '["mali"]', 'its copies are cleared');
select is((select array_agg(page_id) from told), array[pg_temp.pid(5)], 'who listens hears that it is gone');
select is(pg_temp.open(7), '{"found": false}', 'its links are nobody''s');
select is(pg_temp.q(null, 'studio.public_page(''mali'', null)'), '{"found": false, "reason": "unpublished"}', 'its address is empty');
-- A page of format 1 that stood at the address never comes back when the studio's page goes.
create temp table f1 as select pg_temp.q(6, 'identity.create_account(gen_random_uuid(), ''business'', ''format_one'', ''One'')') as a;
grant select on f1 to public;
select is((select pg_temp.q(6, format('identity.publish(gen_random_uuid(), %L, %s)', x.id, x.draft_revision)) ->> 'unchanged'
           from identity.pages x where x.account_id = (select (a #>> '{account,id}')::uuid from f1)), 'false', 'a page of format 1');
select is(pg_temp.q(null, 'studio.public_page(''format_one'', null)') -> 'found', 'true', 'is seen');
select pg_temp.start(6, null, 7, 'Format two');
select is((pg_temp.err(6, pg_temp.pub(6, null, 7, 0, 'format_one')))[1:2], array['HZB03', 'format 1'], 'it is asked about like any other page');
update identity.accounts a set listed = true where a.id = (select (a #>> '{account,id}')::uuid from f1);
create temp table took as select pg_temp.q(6, pg_temp.pub(6, null, 7, 0, 'format_one', true)) as a;
select is((select a -> 'ok' from took), 'true', 'a page of the studio takes its place');
select is((select a #> '{purge,directory}' from took), 'true', 'and the public list hears that one is gone');
select is((select pg_temp.q(6, format('identity.publish(gen_random_uuid(), %L, %s)', x.id, x.draft_revision)) ->> 'unchanged'
           from identity.pages x where x.account_id = (select (a #>> '{account,id}')::uuid from f1)), 'false', 'put back by its own call');
select is(pg_temp.q(6, format('studio.page_back(%L, null, 1, null, true)', pg_temp.pid(7))) #> '{purge,directory}', 'true', 'it goes again with the next version');
select pg_temp.q(6, format('studio.page_delete(%L, null)', pg_temp.pid(7)));
select is(pg_temp.q(null, 'studio.public_page(''format_one'', null)'), '{"found": false, "reason": "unpublished"}', 'and when that is deleted, the old one doesn''t come back');
set constraints all immediate;
select ok(true, 'and nothing is left pointing at it');
select * from finish();
rollback;
