-- The studio's people (migrations/*_studio_people.sql): messages, a page made for somebody else, people who met, and what the page's
-- own calls know of them. What happens at the same moment is in tests/studio/races.test.ts.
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
select plan(484);
insert into auth.users (id, email, email_confirmed_at) select pg_temp.uid(n)::uuid, 'person' || n || '@studio.test', now() from generate_series(1, 20) n;

create function pg_temp.pub(who integer, browser integer, page integer, username text, replace boolean default false) returns text language sql as $$
  select format('studio.page_publish(gen_random_uuid(), %L, %s, %s, %L, %L, null)', pg_temp.pid(page), pg_temp.hq(browser), (select rev from studio.pages where id = pg_temp.pid(page)), username, replace) $$;
create function pg_temp.code22(n integer) returns text language sql as $$ select 'Secret' || lpad(n::text, 16, '0') $$;
create function pg_temp.code12(n integer) returns text language sql as $$ select 'Meet' || lpad(n::text, 8, '0') $$;
create function pg_temp.main(page integer) returns text language sql as $$ select id from studio.links where page_id = pg_temp.pid(page) and sort = 'main' $$;

-- What people do, in short: somebody signed in (`who`), a browser (`b`), or both.
create function pg_temp.send_sql(b integer, to_whom text, says text, name text default 'Ann', about text default null, reach text default null, to_name text default 'Mali''s bread') returns text language sql as $$
  select format('studio.talk_send(%s, %L, %L, %L, %L, %L, %L)', pg_temp.hq(b), to_whom, to_name, says, about, name, reach) $$;
create function pg_temp.pile(who integer, b integer default null) returns jsonb language sql as $$ select pg_temp.q(who, format('studio.talk_pile(%s)', pg_temp.hq(b))) $$;
create function pg_temp.talk_of(who integer, b integer default null, n integer default 0) returns jsonb language sql as $$ select pg_temp.pile(who, b) #> array['talks', n::text] $$;
create function pg_temp.fresh(who integer, b integer default null) returns jsonb language sql as $$ select pg_temp.q(who, format('studio.talk_new(%s)', pg_temp.hq(b))) -> 'fresh' $$;
create function pg_temp.leave_sql(b integer, code integer, line text, name text default 'Ann', day date default current_date, place text default null, reach text default null) returns text language sql as $$
  select format('studio.meet_leave(%s, %L, %L, %L, %L, %L, %L)', pg_temp.hq(b), pg_temp.code12(code), line, day, place, name, reach) $$;
create function pg_temp.set_sql(meeting text, what text, b integer default null) returns text language sql as $$ select format('studio.meet_set(%s, %L, %L)', pg_temp.hq(b), meeting, what) $$;
create function pg_temp.met(name text) returns jsonb language sql as $$ select pg_temp.q(null, format('studio.public_page(%L, null)', name)) -> 'met' $$;
create function pg_temp.notes(talk jsonb) returns text language sql as $$ select string_agg(case when (n ->> 'mine')::boolean then 'me: ' else 'they: ' end || (n ->> 'says'), ', ' order by (n ->> 'n')::int) from jsonb_array_elements(talk -> 'notes') n $$;

select pg_temp.start(1, null, 1, 'Mali''s bread');
select pg_temp.q(1, pg_temp.pub(1, null, 1, 'mali'));
select pg_temp.start(2, null, 2, 'Tom');
select pg_temp.q(2, pg_temp.pub(2, null, 2, 'tom'));
select pg_temp.start(4, null, 4, 'The shop', '{"kind": "business"}');
select pg_temp.q(4, pg_temp.pub(4, null, 4, 'the_shop'));
insert into identity.account_members (account_id, account_kind, user_id, role) select account_id, 'business', pg_temp.uid(5)::uuid, 'admin' from identity.usernames where name = 'the_shop';
insert into identity.account_members (account_id, account_kind, user_id, role) select account_id, 'business', pg_temp.uid(6)::uuid, 'editor' from identity.usernames where name = 'the_shop';
select pg_temp.q(1, format('studio.link_make(%L, null, ''k_000000000001'', ''For customers'', %L, ''{t_a}'', null, null)', pg_temp.pid(1), pg_temp.code22(1)));

-- A. Messages -----------------------------------------------------------------------------------------------------------------------
select is(pg_temp.q(null, 'studio.me()'), '{"me": null}', 'nobody signed in goes by no page');
select is(pg_temp.q(3, 'studio.me()'), '{"me": null}', 'nor does somebody without one');
select is(pg_temp.q(1, 'studio.me()'), '{"me": {"name": "Mali''s bread", "username": "mali"}}', 'whoever has one goes by it');
select is(pg_temp.q(5, 'studio.me()'), '{"me": {"name": "The shop", "username": "the_shop"}}', 'an admin goes by the shop''s');
select is(pg_temp.q(6, 'studio.me()'), '{"me": null}', 'an editor doesn''t');
select is((pg_temp.err(null, format('studio.talk_mine(%s, ''nobody_here'')', pg_temp.hq(1))))[1:2], array['P0002', 'page'], 'nobody has that page');
select is(pg_temp.q(null, format('studio.talk_mine(%s, ''Mali'')', pg_temp.hq(1))), '{"me": null, "own": false, "talk": null}', 'nothing was written yet');
select is(pg_temp.q(1, 'studio.talk_mine(null, ''mali'')') -> 'own', 'true', 'a page of one''s own');
select is((pg_temp.err(1, pg_temp.send_sql(null, 'mali', 'Hello me')))[1:2], array['22023', 'own'], 'isn''t written to');
select is(pg_temp.code(null, pg_temp.send_sql(null, 'mali', 'Hello')), '42501', 'somebody has to write it: a person or a browser');
select is((pg_temp.err(null, pg_temp.send_sql(1, 'mali', 'Hello', name => null)))[1:2], array['22023', 'name'], 'who has no page gives a name');
select is(pg_temp.code(null, pg_temp.send_sql(1, 'mali', x)), '22023', 'a message has 1 to 500 letters') from unnest(array['', '   ', repeat('a', 501), null]) x;
select is((select count(*)::int from studio.talks), 0, 'refused, nothing is left behind');

create temp table t1 as select pg_temp.q(null, pg_temp.send_sql(1, 'mali', 'Do you bake on Sunday?', about => 'Sourdough', reach => '081 234 5678')) -> 'talk' as a;
select is((select a - 'id' - 'last_at' - 'notes' from t1), '{"name": "Mali''s bread", "username": "mali", "reach": null, "turn": "theirs", "fresh": false, "blocked": false}', 'the writer reads whom they wrote to, and that it is their turn');
select is((select (a #> '{notes,0}') - 'at' from t1), '{"n": 1, "mine": true, "says": "Do you bake on Sunday?", "about": "Sourdough"}', 'and what they wrote, about what');
select ok((select a::text from t1) !~ (select account_id::text from identity.usernames where name = 'mali'), 'never whose account it is');
select is(pg_temp.q(null, pg_temp.send_sql(1, 'mali', 'Do you bake on Sunday?')) #>> '{talk,id}', (select a ->> 'id' from t1), 'sent again, since the answer was lost: the same');
select is((select count(*)::int from studio.messages), 1, 'and one message');
select is((pg_temp.err(null, pg_temp.send_sql(1, 'mali', 'And on Monday?')))[1:2], array['HZB05', 'turn'], 'then it is the other one''s turn');
select is(pg_temp.q(null, format('studio.talk_mine(%s, ''mali'')', pg_temp.hq(1))) #>> '{talk,turn}', 'theirs', 'which the writer is told before writing');
select is(pg_temp.fresh(1), 'true', 'the owner has something new');
select is(pg_temp.talk_of(1) - 'id' - 'last_at' - 'notes', '{"name": "Ann", "username": null, "reach": "081 234 5678", "turn": "mine", "fresh": true, "blocked": false}', 'who wrote, and how to reach them, for the owner alone');
select is(pg_temp.pile(1) -> 'meetings', '[]', 'and nobody met');
create function pg_temp.t1() returns text language sql as $$ select a ->> 'id' from t1 $$;
select pg_temp.q(1, format('studio.talk_seen(null, %L)', pg_temp.t1()));
select is(array[pg_temp.fresh(1), pg_temp.talk_of(1) -> 'fresh'], array['false', 'false']::jsonb[], 'looked at');
select is(pg_temp.talk_of(null, 1) ->> 'turn', 'theirs', 'the writer isn''t told');

-- Somebody else's talk is as gone as one that never was, for every call and everybody.
create temp table asks (name text, sql text);
insert into asks values ('talk_seen', 'studio.talk_seen(%s, %L)'), ('talk_answer', 'studio.talk_answer(%s, %L, ''Hi'')'), ('talk_block', 'studio.talk_block(%s, %L, true)'), ('talk_throw', 'studio.talk_throw(%s, %L)');
grant select on asks, t1 to public;
select is((pg_temp.err(w, format(a.sql, pg_temp.hq(b), pg_temp.t1())))[1:2], array['P0002', 'talk'], a.name || ', ' || what)
from asks a cross join (values (2, null::integer, 'somebody else'), (null, 2, 'another browser'), (null, null, 'nobody'), (2, 2, 'somebody else in another browser')) w(w, b, what);
select is((pg_temp.err(1, format(a.sql, pg_temp.hq(1), gen_random_uuid())))[1:2], array['P0002', 'talk'], a.name || ', one that never was') from asks a;
select is((pg_temp.refusal(pg_temp.uid(1), '00000000-0000-4000-8000-00000000abcd', format('select studio.talk_answer(null, %L, ''x'')::text', pg_temp.t1())))[1], '42501', 'an API key writes to nobody');
select is(pg_temp.pile(2) -> 'talks', '[]', 'nor does it lie in anybody else''s pile');

-- One message each, in turn.
select is(pg_temp.notes(pg_temp.q(1, format('studio.talk_answer(null, %L, ''Yes, from eight.'')', pg_temp.t1())) -> 'talk'), 'they: Do you bake on Sunday?, me: Yes, from eight.', 'the owner answers');
select is(pg_temp.q(1, format('studio.talk_answer(null, %L, ''Yes, from eight.'')', pg_temp.t1())) #> '{talk,notes,2}', null, 'sent again it is one answer');
select is((pg_temp.err(1, format('studio.talk_answer(null, %L, ''Or nine.'')', pg_temp.t1())))[1:2], array['HZB05', 'turn'], 'now it is the writer''s turn');
select is(pg_temp.fresh(null, 1), 'true', 'who finds the answer in the same browser');
select is(pg_temp.notes(pg_temp.q(null, pg_temp.send_sql(1, 'mali', 'Lovely!', name => null)) -> 'talk'), 'me: Do you bake on Sunday?, they: Yes, from eight., me: Lovely!', 'and writes back, without giving a name again');
select is(pg_temp.fresh(null, 1), 'false', 'writing is having looked');
select is((select reach from studio.talks where id = pg_temp.t1()::uuid), '081 234 5678', 'how to reach them stays');

-- Blocked: they go on as before, and nothing reaches the owner until it is taken back.
select pg_temp.q(1, format('studio.talk_answer(null, %L, ''See you.'')', pg_temp.t1()));
select pg_temp.q(1, format('studio.talk_block(null, %L, true)', pg_temp.t1()));
select is(pg_temp.talk_of(1) -> 'blocked', 'true', 'the owner blocked them');
select is(pg_temp.talk_of(null, 1) -> 'blocked', 'false', 'which they aren''t told');
select is(pg_temp.q(null, pg_temp.send_sql(1, 'mali', 'Rude words', name => null)) #>> '{talk,turn}', 'theirs', 'they write as before');
select is((pg_temp.err(null, pg_temp.send_sql(1, 'mali', 'More', name => null)))[1:2], array['HZB05', 'turn'], 'and are held to their turn as before');
select ok(pg_temp.talk_of(1)::text !~ 'Rude', 'the owner reads nothing of it');
select is(pg_temp.fresh(1), 'false', 'and hears nothing');
select is((pg_temp.err(1, format('studio.talk_answer(null, %L, ''x'')', pg_temp.t1())))[1:2], array['HZB05', 'blocked'], 'nobody answers whom they blocked');
select pg_temp.q(1, format('studio.talk_block(null, %L, true)', pg_temp.t1()));
select ok(pg_temp.talk_of(1)::text !~ 'Rude', 'blocking twice lets nothing in');
select pg_temp.q(1, format('studio.talk_block(null, %L, false)', pg_temp.t1()));
select ok(pg_temp.talk_of(1)::text ~ 'Rude', 'taken back, it arrives');
select is(pg_temp.code(1, format('studio.talk_block(null, %L, null)', pg_temp.t1())), '22023', 'blocked or not');

-- Thrown away: for one side, then for good.
select pg_temp.q(1, format('studio.talk_throw(null, %L)', pg_temp.t1()));
select is(pg_temp.pile(1) -> 'talks', '[]', 'gone for the owner');
select is(jsonb_array_length(pg_temp.talk_of(null, 1) -> 'notes'), 5, 'not for the writer');
select is((pg_temp.err(null, pg_temp.send_sql(1, 'mali', 'Again', name => null)))[1:2], array['HZB05', 'turn'], 'whose turn it is doesn''t change');
select pg_temp.q(null, format('studio.talk_throw(%s, %L)', pg_temp.hq(1), pg_temp.t1()));
select is((select count(*)::int from studio.messages), 0, 'thrown away by both, nothing is left of it');
select is((pg_temp.err(null, pg_temp.send_sql(1, 'mali', 'Again', name => null)))[1:2], array['HZB05', 'turn'], 'and nobody gets another turn by it');
select is(pg_temp.notes(pg_temp.q(1, format('studio.talk_answer(null, %L, ''Hello again.'')', pg_temp.t1())) -> 'talk'), 'me: Hello again.', 'the owner may still go on');
select is(pg_temp.notes(pg_temp.talk_of(null, 1)), 'they: Hello again.', 'and only that is there');

-- Somebody with a page writes as their page.
select is(pg_temp.q(2, 'studio.talk_mine(null, ''mali'')') -> 'me', '{"name": "Tom", "username": "tom"}', 'they are told so');
select is(pg_temp.q(2, pg_temp.send_sql(9, 'mali', 'Hi, neighbour', name => 'Somebody else')) #>> '{talk,turn}', 'theirs', 'Tom writes');
select is((select array[a ->> 'name', a ->> 'username'] from pg_temp.talk_of(1) a), array['Tom', 'tom'], 'and stands there with his page, whatever name was sent along');
select is(pg_temp.pile(null, 9) -> 'talks', '[]', 'what is written signed in isn''t the browser''s');
-- A business: whoever runs it.
select pg_temp.q(1, pg_temp.send_sql(null, 'the_shop', 'Do you need bread?', to_name => 'The shop'));
select is(array[jsonb_array_length(pg_temp.pile(4) -> 'talks'), jsonb_array_length(pg_temp.pile(5) -> 'talks'), jsonb_array_length(pg_temp.pile(6) -> 'talks')], array[1, 1, 0], 'its owner and its admin read it, an editor doesn''t');
select is(pg_temp.talk_of(5) ->> 'name', 'Mali''s bread', 'from whom');

-- By a private link: they are never told where the page stands.
select is(pg_temp.q(null, format('studio.talk_mine(%s, %L)', pg_temp.hq(3), pg_temp.code22(1))) -> 'talk', 'null', 'a private link''s page is written to by its code');
create temp table t2 as select pg_temp.q(null, pg_temp.send_sql(3, pg_temp.code22(1), 'Secretly', to_name => 'M.')) as a;
select is((select array[a #>> '{talk,name}', a #>> '{talk,username}'] from t2), array['M.', null], 'the name is the one on the link, and there is no address');
select ok((pg_temp.pile(null, 3)::text || (select a::text from t2)) !~* 'mali', 'nor is it anywhere else in what they read');
select is(pg_temp.talk_of(1) ->> 'name', 'Ann', 'the owner reads it like any other');
select pg_temp.q(1, format('studio.talk_answer(null, %L, ''Hello'')', (select a #>> '{talk,id}' from t2)));
select is(pg_temp.q(null, format('studio.talk_mine(%s, ''mali'')', pg_temp.hq(3))) -> 'talk', 'null', 'who guesses the address finds nothing there of what they wrote by the link');
select is((select array[a #>> '{talk,name}', a #>> '{talk,username}', a #>> '{talk,notes,0,says}'] from pg_temp.q(null, pg_temp.send_sql(3, 'mali', 'Found you')) a), array['Mali''s bread', 'mali', 'Found you'], 'written to the public page, it is another talk');
select is(pg_temp.notes(pg_temp.q(null, format('studio.talk_mine(%s, %L)', pg_temp.hq(3), pg_temp.code22(1))) -> 'talk'), 'me: Secretly, they: Hello', 'and the link goes on with its own');
select pg_temp.q(1, format('studio.link_set(%L, null, ''k_000000000001'', ''{"off": true}''::jsonb)', pg_temp.pid(1)));
select is((pg_temp.err(null, pg_temp.send_sql(4, pg_temp.code22(1), 'Hi')))[1:2], array['P0002', 'page'], 'a closed link reaches nobody');
select pg_temp.q(1, format('studio.link_set(%L, null, ''k_000000000001'', ''{"off": false}''::jsonb)', pg_temp.pid(1)));
select pg_temp.q(1, format('studio.link_set(%L, null, %L, ''{"off": true}''::jsonb)', pg_temp.pid(1), pg_temp.main(1)));
select is((pg_temp.err(null, pg_temp.send_sql(4, 'mali', 'Hi')))[1:2], array['P0002', 'page'], 'nor does a closed page');
select is(pg_temp.q(1, 'studio.me()'), '{"me": null}', 'whose owner goes by no page meanwhile');
select is(pg_temp.talk_of(null, 1) ->> 'username', null, 'and whose address isn''t told');
select pg_temp.q(1, format('studio.link_set(%L, null, %L, ''{"off": false}''::jsonb)', pg_temp.pid(1), pg_temp.main(1)));

-- Limits.
update studio.settings set talks_new_per_hour = 1;
select is((pg_temp.err(null, pg_temp.send_sql(3, 'tom', 'Hi')))[1:2], array['HZB02', 'talks_new'], 'so many new people in an hour');
update studio.talks set opened_at = now() - interval '2 hours' where from_hash = pg_temp.h(3);
update studio.settings set talks_new_per_hour = 5, talks_new_per_day = 1;
select is((pg_temp.err(null, pg_temp.send_sql(3, 'tom', 'Hi')))[1:2], array['HZB02', 'talks_new'], 'and in a day');
update studio.settings set talks_new_per_day = 20, talks_to_one_per_hour = 1;
select is((pg_temp.err(null, pg_temp.send_sql(4, 'mali', 'Hi')))[1:2], array['HZB02', 'talks_to_one'], 'a page gets so many from people without one');
select is(pg_temp.code(4, pg_temp.send_sql(null, 'mali', 'Hi from the shop')), 'ok', 'and always from people with one');
update studio.settings set talks_to_one_per_hour = 30;

-- Signing in brings along what the browser wrote.
select pg_temp.start(null, 1, 11, 'Ann''s page');
select pg_temp.q(3, format('studio.page_keep(%s)', pg_temp.hq(1)));
select is(pg_temp.pile(null, 1) -> 'talks', '[]', 'the browser alone has nothing any more');
select is(pg_temp.notes(pg_temp.talk_of(3)), 'they: Hello again.', 'whoever signed in there has it');
select pg_temp.q(3, pg_temp.pub(3, null, 11, 'ann'));
select is((select array[a ->> 'name', a ->> 'username'] from jsonb_array_elements(pg_temp.pile(1) -> 'talks') a where a ->> 'id' = pg_temp.t1()), array['Ann', null], 'a page made later isn''t told to those written to before');
select pg_temp.q(3, pg_temp.send_sql(null, 'mali', 'It is me'));
select is((select array[a ->> 'name', a ->> 'username'] from pg_temp.talk_of(1) a), array['Ann''s page', 'ann'], 'only by writing again, which says so');

-- B. People who met -------------------------------------------------------------------------------------------------------------------
select is(pg_temp.code(null, format('studio.meet_code(null, %L, false)', pg_temp.code12(1))), '42501', 'a code is somebody''s');
select is(pg_temp.q(7, format('studio.meet_code(null, %L, false)', pg_temp.code12(1))), '{"code": null}', 'who has no page yet has none');
select is(pg_temp.q(1, format('studio.meet_code(null, %L, false)', pg_temp.code12(1))), jsonb_build_object('code', pg_temp.code12(1), 'name', 'Mali''s bread', 'username', 'mali', 'kind', 'person'), 'the code Mali holds up');
select is(pg_temp.q(1, format('studio.meet_code(null, %L, false)', pg_temp.code12(2))) ->> 'code', pg_temp.code12(1), 'stays the same');
select is(pg_temp.q(1, format('studio.meet_code(null, %L, true)', pg_temp.code12(3))) ->> 'code', pg_temp.code12(3), 'until it is renewed');
select is(pg_temp.q(null, format('studio.meet_page(%L)', pg_temp.code12(1))), '{"found": false}', 'the old one is nobody''s');
select is(pg_temp.q(null, format('studio.meet_page(%L)', pg_temp.code12(3))), pg_temp.q(null, 'studio.public_page(''mali'', null)'), 'the new one opens the page everybody sees');
select is(pg_temp.q(5, format('studio.meet_code(null, %L, false)', pg_temp.code12(4))) ->> 'username', 'the_shop', 'the shop has its own');
select is(pg_temp.q(4, format('studio.meet_code(%L, %L, false)', pg_temp.pid(4), pg_temp.code12(5))) ->> 'code', pg_temp.code12(4), 'one for everybody who runs it, also asked for by its page');
select is(pg_temp.code(2, format('studio.meet_code(%L, %L, false)', pg_temp.pid(4), pg_temp.code12(5))), '42501', 'nobody asks for another''s');
select is(pg_temp.code(2, format('studio.meet_code(null, %L, false)', x)), '22023', 'a code has twelve letters and numbers') from unnest(array['short', null, pg_temp.code12(3)]) x;

select is((pg_temp.err(null, pg_temp.leave_sql(20, 1, 'Hi')))[1:2], array['P0002', 'code'], 'an old code takes no line');
select is((pg_temp.err(1, pg_temp.leave_sql(20, 3, 'Hi')))[1:2], array['22023', 'own'], 'nor does one''s own');
select is((pg_temp.err(null, pg_temp.leave_sql(20, 3, 'Hi', day => current_date + 3)))[1:2], array['22023', 'day'], 'on a day that has been');
select is((pg_temp.err(null, pg_temp.leave_sql(20, 3, 'Hi', name => null)))[1:2], array['22023', 'name'], 'by somebody with a name');
select is(pg_temp.code(null, pg_temp.leave_sql(20, 3, x)), '22023', 'with a line of 1 to 280 letters') from unnest(array['', ' ', repeat('x', 281), null]) x;
select is(pg_temp.q(null, pg_temp.leave_sql(20, 3, 'We shared a taxi', place => 'Chiang Mai', reach => 'ann@example.com')), '{"left": true}', 'Ann leaves a line');
select is(pg_temp.q(null, pg_temp.leave_sql(20, 3, 'We shared a taxi')), '{"left": true}', 'sent twice');
select is((select count(*)::int from studio.meetings), 1, 'it is one');
select is((pg_temp.err(null, pg_temp.leave_sql(20, 3, 'Another line')))[1:2], array['HZB02', 'meet_once'], 'one a day');
select is((pg_temp.pile(1) #> '{meetings,0}') - 'id', jsonb_build_object('name', 'Ann', 'username', null, 'reach', 'ann@example.com', 'line', 'We shared a taxi', 'day', current_date, 'place', 'Chiang Mai', 'state', 'waits', 'both', false, 'back', false), 'it waits with Mali');
select is(pg_temp.fresh(1), 'true', 'who is told');
select is(pg_temp.met('mali'), '[]', 'and stands nowhere yet');
select is(jsonb_array_length(pg_temp.pile(1) -> 'talks'), 7, 'nor is it a talk');
create function pg_temp.first_met(who integer) returns text language sql as $$ select pg_temp.pile(who) #>> '{meetings,0,id}' $$;
create temp table m1 as select pg_temp.first_met(1) as id;
select is((pg_temp.err(w, pg_temp.set_sql((select id from m1), 'shown')))[1:2], array['P0002', 'meeting'], 'nobody else says yes') from unnest(array[2, 4]) w;
select is(pg_temp.code(null, pg_temp.set_sql((select id from m1), 'shown', b)), 'P0002', 'nor does nobody, nor whoever left it before it is shown') from unnest(array[null, 20]) b;
select is(pg_temp.code(1, pg_temp.set_sql((select id from m1), 'waits')), '22023', 'shown, kept or away');
select is(pg_temp.q(1, pg_temp.set_sql((select id from m1), 'shown')) #> '{purges,0,names}', '["mali"]', 'Mali says yes');
select is(pg_temp.met('mali'), (select jsonb_build_array(jsonb_build_object('id', id, 'name', 'Ann', 'line', 'We shared a taxi', 'day', current_date, 'place', 'Chiang Mai')) from m1), 'and it stands on the page, without the way to reach her');
select is(pg_temp.q(null, format('studio.link_page(%L)', pg_temp.code22(1))) -> 'met', pg_temp.met('mali'), 'for the server of a private link too');
select is((select pg_temp.notes(a) || '/' || (a ->> 'turn') || '/' || (a ->> 'fresh') || '/' || (a ->> 'reach') from pg_temp.talk_of(1) a), 'they: We shared a taxi/mine/false/ann@example.com', 'and it is a talk Mali can answer');
select pg_temp.q(1, pg_temp.set_sql((select id from m1), 'kept'));
select is(pg_temp.met('mali'), '[]', 'taken off');
select is((select count(*)::int from studio.talks where met), 1, 'the talk is still one');
select pg_temp.q(1, pg_temp.set_sql((select id from m1), 'away'));
select is(pg_temp.pile(1) -> 'meetings', '[]', 'thrown away');
select is((select array[name::text, line, reach, place] from studio.meetings where id = (select id from m1)::uuid), array[null, null, null, null]::text[], 'nothing is left of it');
select is((pg_temp.err(1, pg_temp.set_sql((select id from m1), 'shown')))[1:2], array['P0002', 'meeting'], 'it can''t come back');
select is((pg_temp.err(null, pg_temp.leave_sql(20, 3, 'Another line')))[1:2], array['HZB02', 'meet_once'], 'and today''s line is still today''s');
select is(pg_temp.q(null, pg_temp.leave_sql(20, 3, 'We shared a taxi')), '{"left": true}', 'the same one sent again tells nothing of what became of it');

-- Two with pages: each says for their own, and either takes it off both.
select is(pg_temp.q(2, pg_temp.leave_sql(null, 3, 'We carried a piano', name => 'Whoever')), '{"left": true}', 'Tom leaves a line with Mali');
create temp table m2 as select pg_temp.first_met(1) as id;
select is((select array[a ->> 'name', a ->> 'username', a ->> 'both'] from (select pg_temp.pile(1) #> '{meetings,0}' as a) x), array['Tom', 'tom', 'true'], 'he stands there with his page');
select is(pg_temp.pile(2) -> 'meetings', '[]', 'he isn''t told anything before her yes');
select is((pg_temp.err(2, pg_temp.set_sql((select id from m2), 'shown')))[1:2], array['P0002', 'meeting'], 'nor can he say it for her');
select pg_temp.q(1, pg_temp.set_sql((select id from m2), 'shown'));
select is((pg_temp.pile(2) #> '{meetings,0}') - 'id', jsonb_build_object('name', 'Mali''s bread', 'username', 'mali', 'reach', null, 'line', 'We carried a piano', 'day', current_date, 'place', null, 'state', 'waits', 'both', true, 'back', true), 'then he is offered the same for his own page');
select is(pg_temp.q(2, pg_temp.set_sql((select id from m2), 'away')), '{"purges": []}', 'his no');
select is(jsonb_array_length(pg_temp.met('mali')), 1, 'only keeps it off his own');
select is(pg_temp.pile(2) #>> '{meetings,0,state}', 'kept', 'and it is still in his list');
select is(pg_temp.q(2, pg_temp.set_sql((select id from m2), 'shown')) #> '{purges,0,names}', '["tom"]', 'he says yes after all');
select is((select array[a ->> 'name', a ->> 'username', a ->> 'line'] from (select pg_temp.met('tom') -> 0 as a) x), array['Mali''s bread', 'mali', 'We carried a piano'], 'and she stands on his page');
select is((select array_agg(p -> 'names' order by p -> 'names') from jsonb_array_elements(pg_temp.q(1, pg_temp.set_sql((select id from m2), 'kept')) -> 'purges') p), array['["mali"]', '["tom"]']::jsonb[], 'she takes it off');
select is(array[pg_temp.met('mali'), pg_temp.met('tom'), pg_temp.pile(2) -> 'meetings'], array['[]', '[]', '[]']::jsonb[], 'and it is off both');
select is(jsonb_array_length(pg_temp.q(1, pg_temp.set_sql((select id from m2), 'shown')) -> 'purges'), 2, 'on again');
select is(jsonb_array_length(pg_temp.met('tom')), 1, 'for both: each had said yes');
select is(jsonb_array_length(pg_temp.q(2, pg_temp.set_sql((select id from m2), 'away')) -> 'purges'), 2, 'he throws it away');
select is(array[pg_temp.met('mali'), pg_temp.met('tom'), pg_temp.pile(1) -> 'meetings'], array['[]', '[]', '[]']::jsonb[], 'and it is gone from both');

-- A meeting waits for the page somebody makes after it.
select pg_temp.q(null, pg_temp.leave_sql(21, 3, 'You fixed my bike', name => 'Kay'));
select pg_temp.start(null, 21, 21, 'Kay''s bikes');
select pg_temp.q(7, pg_temp.pub(7, 21, 21, 'kay'));
select is((select array[a ->> 'name', a ->> 'username', a ->> 'both'] from (select pg_temp.pile(1) #> '{meetings,0}' as a) x), array['Kay''s bikes', 'kay', 'true'], 'publishing, signed in for the first time, is enough');
select pg_temp.q(1, pg_temp.set_sql(pg_temp.first_met(1), 'shown'));
select is(pg_temp.pile(7) #>> '{meetings,0,back}', 'true', 'and Kay is offered it back');
-- Whoever is blocked leaves lines that go nowhere, and isn't told.
select pg_temp.q(1, format('studio.talk_block(null, %L, true)', (select id from studio.talks where from_user = pg_temp.uid(2)::uuid and account_id = (select account_id from identity.usernames where name = 'mali'))));
update studio.meetings set made_at = now() - interval '3 days' where by_user = pg_temp.uid(2)::uuid;
select is(pg_temp.q(2, pg_temp.leave_sql(null, 3, 'Me again')), '{"left": true}', 'as if it had arrived');
select ok(pg_temp.pile(1)::text !~ 'Me again', 'it didn''t');
select is(pg_temp.q(2, pg_temp.leave_sql(null, 3, 'Me again')), '{"left": true}', 'sent twice it is as with anybody');
select is((pg_temp.err(2, pg_temp.leave_sql(null, 3, 'And again')))[1:2], array['HZB02', 'meet_once'], 'and it counts');
-- Limits.
update studio.settings set meets_new_per_hour = 1;
select is((pg_temp.err(null, pg_temp.leave_sql(20, 4, 'Hi')))[1:2], array['HZB02', 'meets_new'], 'so many lines in an hour');
update studio.settings set meets_new_per_hour = 30, meets_to_one_per_hour = 1;
select is((pg_temp.err(null, pg_temp.leave_sql(22, 3, 'Hi')))[1:2], array['HZB02', 'meets_to_one'], 'a code gets so many from people without a page');
update studio.settings set meets_to_one_per_hour = 100;
select is(studio._tidy() -> 'meetings', '1', 'the tidy takes what is left of the old one thrown away, not today''s');
-- Taken off its address, a code opens nothing.
select pg_temp.q(1, format('studio.page_hide(%L, null, true)', pg_temp.pid(1)));
select is(pg_temp.q(null, format('studio.meet_page(%L)', pg_temp.code12(3))), '{"found": false}', 'a page that is off');
select is((pg_temp.err(null, pg_temp.leave_sql(23, 3, 'Hi')))[1:2], array['P0002', 'code'], 'takes no lines');
select is(pg_temp.q(1, format('studio.meet_code(%L, %L, false)', pg_temp.pid(1), pg_temp.code12(9))), '{"code": null}', 'and has no code to hold up');
select ok((select a ->> 'username' is null and a ->> 'name' = 'Mali''s bread' from (select jsonb_array_elements(pg_temp.pile(7) -> 'meetings') a) x), 'who shows it keeps the name, without an address');
select pg_temp.q(1, format('studio.page_hide(%L, null, false)', pg_temp.pid(1)));

-- C. A page for somebody else ----------------------------------------------------------------------------------------------------------
create function pg_temp.give_sql(b integer, page integer, code integer, plain boolean default false, ends text default null) returns text language sql as $$
  select format('studio.gift_make(%L, %s, %L, %L, %L)', pg_temp.pid(page), pg_temp.hq(b), pg_temp.code22(code), plain, ends) $$;
create function pg_temp.keep_sql(code integer, rev bigint, username text, replace boolean default false, req integer default null, doc jsonb default null) returns text language sql as $$
  select format('studio.gift_keep(%L, %L, %s, %L::jsonb, %L, %L)', case when req is null then gen_random_uuid() else ('00000000-0000-4000-8000-' || lpad(req::text, 12, '0'))::uuid end, pg_temp.code22(code), rev,
    coalesce(doc, (select p.doc from studio.gifts g join studio.pages p on p.id = g.page_id where g.code = pg_temp.code22(keep_sql.code)), pg_temp.doc('Nothing')), username, replace) $$;
create function pg_temp.gift(code integer, who integer default null) returns jsonb language sql as $$ select pg_temp.q(who, format('studio.gift_page(%L)', pg_temp.code22(code))) $$;
select pg_temp.start(null, 30, 30, 'Nok');
select is((pg_temp.err(null, pg_temp.give_sql(30, 30, 30)))[1:2], array['22023', 'gift'], 'a gift is for somebody');

-- Nok's page, made by somebody in a browser: two pictures, one of them only in its history, some notes, a private link.
select pg_temp.start(null, 31, 31, 'Nok', jsonb_build_object('gift', '{"to": "Nok", "from": "Ann", "words": "I made you something."}'::jsonb));
select pg_temp.q(null, format('studio.file_add(%L, %s, %L, ''picture'', 500)', pg_temp.pid(31), pg_temp.hq(31), pg_temp.fid(n))) from generate_series(31, 32) n;
select pg_temp.q(null, format('studio.file_here(%L, %s, %L, 400, ''{"wide": 9}''::jsonb, array[''studio/%s/320''])', pg_temp.pid(31), pg_temp.hq(31), pg_temp.fid(n), pg_temp.fid(n))) from generate_series(31, 32) n;
select pg_temp.q(null, pg_temp.write_sql(31, 31, 0, pg_temp.doc('Nok', jsonb_build_object('gift', '{"to": "Nok", "from": "Ann"}'::jsonb, 'things', jsonb_build_array(pg_temp.fid(31)))), pg_temp.step('nok_1', 'Took out what I wrote about your mother')));
select pg_temp.q(null, format('studio.page_beside(%L, %s, ''{"notes": "a secret"}''::jsonb)', pg_temp.pid(31), pg_temp.hq(31)));
select pg_temp.q(null, format('studio.link_make(%L, %s, ''k_000000000031'', ''x'', %L, null, null, null)', pg_temp.pid(31), pg_temp.hq(31), pg_temp.code22(99)));
select pg_temp.q(null, format('studio.link_set(%L, %s, %L, ''{"hide": ["t_a"], "name": "Hidden"}''::jsonb)', pg_temp.pid(31), pg_temp.hq(31), pg_temp.main(31)));

select is((pg_temp.q(null, pg_temp.give_sql(31, 31, 31)) -> 'gift'), jsonb_build_object('code', pg_temp.code22(31), 'to', 'Nok', 'plain', false, 'ends_at', null, 'state', 'made'), 'a gift, with nobody signed in');
select is(pg_temp.q(null, pg_temp.give_sql(31, 31, 32)) #>> '{gift,code}', pg_temp.code22(31), 'asked again it is the same code');
select is((select sort from studio.pages where id = pg_temp.pid(31)), 'gift', 'the page is a gift');
select is(pg_temp.code(w, format('studio.gift_make(%L, %s, %L, false, null)', pg_temp.pid(31), pg_temp.hq(b), pg_temp.code22(33))), '42501', 'nobody else gives it') from (values (1, 1), (null, 1), (1, null)) x(w, b);
select is(pg_temp.code(w, format(q, pg_temp.pid(31), pg_temp.hq(b))), '42501', q) from (values (1, 1), (null, 1)) x(w, b) cross join unnest(array['studio.gift_back(%L, %s)', 'studio.versions_whole(%L, %s)']) q;
select is(pg_temp.code(1, format(q, pg_temp.pid(99), pg_temp.hq(1))), 'P0002', q) from unnest(array['studio.gift_back(%L, %s)', 'studio.versions_whole(%L, %s)', 'studio.gift_make(%L, %s, ''x'', false, null)']) q;
select is((pg_temp.gift(31)) - 'doc' - 'files' - 'stills' - 'link', jsonb_build_object('found', true, 'page', pg_temp.pid(31), 'rev', 1, 'plain', false, 'opened', false), 'whoever has the code opens the page as it is');
select is((select array_agg(k) from jsonb_object_keys(pg_temp.gift(31) -> 'files') k), array[pg_temp.fid(31)], 'with the files it shows, not those of its history');
select is(pg_temp.gift(31) -> 'link', '{"show": [], "hide": ["t_a"], "new_things": "show"}', 'and what the server has to take out first');
select ok(pg_temp.gift(31)::text !~ 'mother|secret|Hidden', 'and nothing of its history or what lies beside it');
select is(pg_temp.gift(n), '{"found": false}', 'a code nobody has') from unnest(array[32, 98]) n;
select is(pg_temp.q(null, format('studio.gift_open(%s, %L)', pg_temp.hq(31), pg_temp.code22(31))), '{}', 'the giver tries it out');
select is(pg_temp.q(null, format('studio.page_list(%s)', pg_temp.hq(31))) #>> '{pages,0,gift,state}', 'made', 'which isn''t opening it');
select pg_temp.q(null, format('studio.gift_open(%s, %L)', pg_temp.hq(32), pg_temp.code22(31)));
select is(pg_temp.q(null, format('studio.page_get(%L, %s)', pg_temp.pid(31), pg_temp.hq(31))) #>> '{gift,state}', 'opened', 'somebody else did');
select is((pg_temp.err(null, format('studio.gift_open(null, %L)', pg_temp.code22(98))))[1:2], array['P0002', 'gift'], 'nothing to open');
select is(pg_temp.code(8, pg_temp.pub(8, 31, 31, 'nok_page')), 'HZB06', 'it stands at nobody''s name before it is kept');
update studio.pages set touched_at = now() - interval '400 days' where id in (pg_temp.pid(31), pg_temp.pid(30));
select is(studio._tidy() -> 'drafts', '1', 'it waits for Nok however long, unlike a draft that was given to nobody');
select is(pg_temp.q(null, format('studio.page_list(%s)', pg_temp.hq(31))) #> '{pages,0,ends_at}', 'null', 'and has no end');
-- Taken back, and given again.
select is(pg_temp.q(null, format('studio.gift_back(%L, %s)', pg_temp.pid(31), pg_temp.hq(31))), '{}', 'taken back');
select is(pg_temp.gift(31), '{"found": false}', 'the code is nobody''s');
select is((pg_temp.err(null, format('studio.gift_back(%L, %s)', pg_temp.pid(31), pg_temp.hq(31))))[1:2], array['P0002', 'gift'], 'once');
select is(pg_temp.q(null, pg_temp.give_sql(31, 31, 34, ends => (now() - interval '1 second')::text)) #>> '{gift,state}', 'made', 'given again, under a new code, until a moment that has passed');
select is(pg_temp.gift(34), '{"found": false}', 'so it is closed');
select is((pg_temp.err(8, pg_temp.keep_sql(34, 1, 'nok_page')))[1:2], array['P0002', 'gift'], 'and can''t be kept');
select pg_temp.q(null, pg_temp.give_sql(31, 31, 35));
select is(pg_temp.gift(34) -> 'found', 'true', 'without an end it opens');

-- Kept: all of it or nothing.
select is(pg_temp.code(null, pg_temp.keep_sql(34, 1, 'nok_page')), '42501', 'kept by somebody signed in');
select is((pg_temp.err(8, pg_temp.keep_sql(98, 1, 'nok_page')))[1:2], array['P0002', 'gift'], 'with a code');
select is(pg_temp.q(8, pg_temp.keep_sql(34, 0, 'nok_page')), '{"ok": false, "rev": 1}', 'at the moment it was read');
select is(pg_temp.code(8, pg_temp.keep_sql(34, 1, 'nok_page', doc => x)), '22023', 'as a page, with nothing added') from unnest(array['{}', pg_temp.doc('Nok', jsonb_build_object('things', jsonb_build_array(pg_temp.fid(31), pg_temp.fid(32))))]) x;
select is((pg_temp.err(8, pg_temp.keep_sql(34, 1, 'mali')))[1:2], array['HZI01', 'taken'], 'not at somebody else''s name');
select is((select array[owner_hash = pg_temp.h(31), beside <> '{}', exists (select 1 from studio.steps s where s.page_id = p.id), exists (select 1 from studio.gifts g where g.page_id = p.id and g.kept_at is null)]
           from studio.pages p where id = pg_temp.pid(31)), array[true, true, true, true], 'refused, nothing has changed hands');
create temp table k1 as select pg_temp.q(8, pg_temp.keep_sql(34, 1, 'nok_page', req => 77)) as a;
select is((select array[a -> 'ok', a -> 'page', a #> '{live,username}', a -> 'made_account', a #> '{purges,0,names}'] from k1), array['true', to_jsonb(pg_temp.pid(31)), '"nok_page"', 'true', '["nok_page"]']::jsonb[], 'Nok keeps it, at a name');
select is((select a -> 'files' from k1), to_jsonb(array[pg_temp.fid(32)]), 'and the files that went with its history are named');
select is(pg_temp.q(8, pg_temp.keep_sql(34, 1, 'nok_page', req => 77)), (select a from k1), 'pressed twice it is the same');
select is(pg_temp.q(null, 'studio.public_page(''nok_page'', null)') #>> '{doc,gift,from}', 'Ann', 'it is Nok''s page now, and says from whom');
select is((select array[user_id::text, sort, started::text, beside::text, steps_bytes::text, owner_hash::text] from studio.pages where id = pg_temp.pid(31)), array[pg_temp.uid(8), 'mine', null, '{}', '0', null], 'nothing beside it came along');
select is((select count(*)::int from studio.steps where page_id = pg_temp.pid(31)), 0, 'nor its history, with what the giver took out');
select is((select array_agg(file_id) from studio.page_files where page_id = pg_temp.pid(31)), array[pg_temp.fid(31)], 'nor a picture only the history had');
select is((select array_agg(sort || '/' || name || '/' || cardinality(hide)) from studio.links where page_id = pg_temp.pid(31)), array['main/Everybody/0'], 'nor a link the giver knows, nor what they hid');
select is(pg_temp.q(null, format('studio.link_page(%L)', pg_temp.code22(99))), '{"found": false}', 'which opens nothing');
select is(pg_temp.code(null, format('studio.page_get(%L, %s)', pg_temp.pid(31), pg_temp.hq(31))), '42501', 'the giver has no part in it');
select is(pg_temp.q(null, format('studio.page_list(%s)', pg_temp.hq(31))) -> 'pages', '[]', 'nor is it in their list');
select is((pg_temp.q(null, format('studio.page_list(%s)', pg_temp.hq(31))) #> '{given,0}') - 'kept_at' - 'id', jsonb_build_object('gift', jsonb_build_object('code', pg_temp.code22(34), 'to', 'Nok', 'plain', false, 'ends_at', null, 'state', 'kept')), 'only that Nok kept it');
select is(pg_temp.gift(34), '{"found": false}', 'the code opens nothing for anybody');
select is(pg_temp.gift(34, 8), jsonb_build_object('found', false, 'kept', pg_temp.pid(31)), 'and leads Nok to the page');
select is((pg_temp.err(1, pg_temp.keep_sql(34, 1, 'other')))[1:2], array['P0002', 'gift'], 'nobody else keeps it now');
select is(pg_temp.q(8, 'studio.page_list(null)') #> '{pages,0,gift}', 'null', 'for Nok it is a page like any other');
select pg_temp.q(8, pg_temp.write_sql(null, 31, 1, pg_temp.doc('Nok and friends'), pg_temp.step('nok_2')));
select is((select count(*)::int from studio.steps where page_id = pg_temp.pid(31)), 1, 'that goes on from where it was');
select pg_temp.q(9, format('studio.page_keep(%s)', pg_temp.hq(31)));
select is(pg_temp.q(9, 'studio.page_list(null)') #>> '{given,0,gift,to}', 'Nok', 'the giver signs in: what they gave comes along');

-- Handed over plainly, from the address where it stands; kept without publishing; given on.
select is((pg_temp.err(4, format('studio.gift_make(%L, null, %L, false, null)', pg_temp.pid(4), pg_temp.code22(40))))[1:2], array['22023', 'gift'], 'a page without a name on it can only be handed over');
select is(pg_temp.q(4, pg_temp.give_sql(null, 4, 40, true)) #> '{gift,plain}', 'true', 'as it is');
select is(pg_temp.q(null, 'studio.public_page(''the_shop'', null)') -> 'found', 'true', 'it stands where it stood until then');
create temp table k2 as select pg_temp.q(10, pg_temp.keep_sql(40, 0, null)) as a;
select is((select array[a -> 'live', a #> '{purges,0,names}'] from k2), array['null', '["the_shop"]']::jsonb[], 'taken without publishing');
select is(pg_temp.q(null, 'studio.public_page(''the_shop'', null)'), '{"found": false, "reason": "unpublished"}', 'the shop''s address is empty');
select is((select count(*)::int from studio.versions where page_id = pg_temp.pid(4)), 0, 'nothing that was published before came along');
update studio.gifts set giver_yes = true, keeper_yes = true where page_id = pg_temp.pid(4);
select is(pg_temp.q(10, pg_temp.give_sql(null, 4, 41, true)) #> '{gift,state}', '"made"', 'given on, it is a new gift');
select is((select array[giver_yes, keeper_yes] from studio.gifts where page_id = pg_temp.pid(4)), array[false, false], 'which nobody has said yes to showing');
select is(pg_temp.gift(40), '{"found": false}', 'the first code stays dead');
select is(pg_temp.gift(41) -> 'found', 'true', 'the second one opens');
select is(pg_temp.q(4, 'studio.page_list(null)') -> 'given', '[]', 'the first giver has nothing to do with it');
select is(pg_temp.q(10, format('studio.page_delete(%L, null)', pg_temp.pid(4))) ->> 'deleted', pg_temp.pid(4), 'a page that is deleted');
select is(pg_temp.gift(41), '{"found": false}', 'takes its code along');
-- A page that stands somewhere isn't wrapped.
select pg_temp.q(2, pg_temp.write_sql(null, 2, 0, pg_temp.doc('Tom', '{"gift": {"to": "Kay", "from": "Tom"}}'), pg_temp.step('tom_1')));
select is((pg_temp.err(2, pg_temp.give_sql(null, 2, 42)))[1:2], array['HZB04', 'tom'], 'it has to be taken off first');

-- D. What the change before had left --------------------------------------------------------------------------------------------------------
-- A page that was taken off lets go of its address.
insert into identity.accounts (kind, display_name, claimed_at, created_at, created_by) values ('business', 'Tom''s', now(), now(), pg_temp.uid(2)::uuid);
insert into identity.account_members (account_id, account_kind, user_id, role) select id, 'business', pg_temp.uid(2)::uuid, 'owner' from identity.accounts where display_name = 'Tom''s';
insert into identity.usernames (name, account_id, state) select 'tom_shop', id, 'current' from identity.accounts where display_name = 'Tom''s';
select is((pg_temp.err(2, pg_temp.pub(2, null, 2, 'tom_shop')))[1:2], array['HZB04', 'tom'], 'one address for a page');
select pg_temp.q(2, format('studio.page_hide(%L, null, true)', pg_temp.pid(2)));
select is(pg_temp.q(2, pg_temp.pub(2, null, 2, 'tom_shop')) #>> '{live,username}', 'tom_shop', 'taken off the one, it can stand at another');
select is((select count(*)::int from studio.live where page_id = pg_temp.pid(2)), 1, 'at one');
select is((select l.name from studio.live l where page_id = pg_temp.pid(2)), 'Tom', 'and people read its name there');
-- An address is its owner's, whoever's page stands there.
insert into identity.account_members (account_id, account_kind, user_id, role) select id, 'business', pg_temp.uid(w)::uuid, r from identity.accounts, (values (11, 'admin'), (12, 'editor')) x(w, r) where display_name = 'Tom''s';
select is(pg_temp.code(w, 'studio.address_clear(''tom_shop'')'), c, what) from (values (12, '42501', 'an editor doesn''t empty it'), (1, 'HZI01', 'nor does somebody else'), (null, '42501', 'nor nobody')) x(w, c, what);
select is(pg_temp.q(11, 'studio.address_clear(''tom_shop'')') #> '{purge,names}', '["tom_shop"]', 'an admin does');
select is(pg_temp.q(null, 'studio.public_page(''tom_shop'', null)'), '{"found": false, "reason": "unpublished"}', 'nothing stands there');
select is(pg_temp.q(2, format('studio.page_get(%L, null)', pg_temp.pid(2))) ->> 'live', null, 'the page is still Tom''s');
select is((pg_temp.err(11, 'studio.address_clear(''tom_shop'')'))[1:2], array['P0002', 'live'], 'once');
-- Every version whole, in one trip.
select is((select array_agg(v ->> 'v' || (v #>> '{doc,name}') order by i) from jsonb_array_elements(pg_temp.q(3, format('studio.versions_whole(%L, null)', pg_temp.pid(11))) -> 'versions') with ordinality x(v, i)), array['1Ann''s page'], 'versions with their pages');
-- The name an account gets from a page's name.
select is(studio._account_name(name, 'Some_Name'), wanted, what) from (values
  ('  Mali''s   bread ', 'Mali''s bread', 'one space between words'),
  (E'Two\nlines\tand more', 'Two lines and more', 'one line'),
  (E'Zero\u200bwidth\u202e', 'Zerowidth', 'nothing hidden'),
  (E'The \U0001F468\u200D\U0001F469\u200D\U0001F467 family', E'The \U0001F468\u200D\U0001F469\u200D\U0001F467 family', 'what joins an emoji stays'),
  (E'A\u200Db', 'Ab', 'what joins nothing goes'),
  (E'\u200b \u200b', 'some_name', 'the username when nothing is left'),
  (null, 'some_name', 'or nothing was there'),
  (repeat('long ', 40), rtrim(repeat('long ', 16)), 'at most 80 letters')) x(name, wanted, what);

-- Stills by their names alone.
insert into studio.stills (name, page_id, state, wide, tall, wanted_at) values
  (repeat('a', 32), pg_temp.pid(11), 'here', 640, 480, now() - interval '3 days'),
  (repeat('b', 32), pg_temp.pid(2), 'here', 320, 200, now() - interval '3 hours'),
  (repeat('c', 32), pg_temp.pid(2), 'asked', null, null, now() - interval '3 days');
select is(pg_temp.q(null, format('studio.still_here(%L)', array[repeat('a', 32), repeat('b', 32), repeat('c', 32), repeat('d', 32), 'x'])),
  format('{"%s": [640, 480], "%s": [320, 200]}', repeat('a', 32), repeat('b', 32))::jsonb, 'those that are there, whosever page they are on');
select is((select array_agg(wanted_at > now() - interval '1 minute' order by name) from studio.stills where name in (repeat('a', 32), repeat('b', 32), repeat('c', 32))),
  array[true, true, false], 'one that is looked at counts as wanted');
select is((select count(*)::int from studio.stills where seen_at > now() - interval '1 minute' and name in (repeat('a', 32), repeat('b', 32))), 2, 'and as seen');
update studio.stills set wanted_at = now() - interval '3 hours', seen_at = now() - interval '3 hours' where name = repeat('a', 32);
update studio.stills set wanted_at = now() - interval '3 days', seen_at = now() - interval '25 hours' where name = repeat('b', 32);
select pg_temp.q(null, format('studio.still_here(%L)', array[repeat('a', 32), repeat('b', 32)]));
select is((select array_agg(wanted_at > now() - interval '1 minute' order by name) from studio.stills where name in (repeat('a', 32), repeat('b', 32))), array[false, true], 'once a day');
-- A draft never pushes out what visitors see.
update studio.settings set stills_per_page_max = 10;
create function pg_temp.want(which text) returns jsonb language sql as $$
  select pg_temp.q(2, format('studio.still_want(%L, null, %L::text[], 20)', pg_temp.pid(2), (select array_agg(md5(which || n)) from generate_series(1, 11) n)::text)) $$;
select pg_temp.want(which) from unnest(array['green', 'red', 'blue']) which;
select is((select array[count(*), count(*) filter (where name = repeat('b', 32)), count(*) filter (where name in (select md5('green' || n) from generate_series(1, 11) n))] from studio.stills where page_id = pg_temp.pid(2)), array[12, 1, 0]::bigint[], 'however often it asks for others');
update studio.stills set seen_at = now() - interval '3 days', wanted_at = now() - interval '3 days' where name = repeat('b', 32);
select pg_temp.want('white');
select is((select count(*)::int from studio.stills where name = repeat('b', 32)), 0, 'until nobody has seen it for two days');
update studio.settings set stills_per_page_max = 400;
select is(pg_temp.q(null, 'studio.still_here(array[]::text[])'), '{}', 'none asked, none said');
select is(pg_temp.code(null, format('studio.still_here(%L)', array_fill('a'::text, array[401]))), '22023', 'four hundred at most');

-- E. What one side never learns of the other, and what never comes along -------------------------------------------------------------------
select pg_temp.q(null, format('studio.page_start(%L, %s, ''mine'', %L::jsonb, null, null, ''{}''::text[])', pg_temp.pid(50 + n), pg_temp.hq(50 + n), pg_temp.doc('P' || n)::text)) from generate_series(13, 16) n;
select pg_temp.q(n, pg_temp.pub(n, 50 + n, 50 + n, 'p_' || n)) from generate_series(13, 16) n;
create function pg_temp.talk_id(who integer, name text) returns text language sql as $$ select t ->> 'id' from jsonb_array_elements(pg_temp.pile(who) -> 'talks') t where t ->> 'name' = talk_id.name $$;
create function pg_temp.act(who integer, call text, talk text, more text default '') returns jsonb language sql as $$ select pg_temp.q(who, format('studio.%s(null, %L%s)', call, talk, more)) $$;
-- Blocked on one side of a talk, somebody is blocked in whatever they begin.
select pg_temp.q(13, pg_temp.send_sql(null, 'p_14', 'Hello', to_name => 'P14'));
select pg_temp.act(14, 'talk_answer', pg_temp.talk_id(14, 'P13'), ', ''Buy this''');
select pg_temp.act(13, 'talk_seen', pg_temp.talk_id(13, 'P14'));
select pg_temp.act(13, 'talk_block', pg_temp.talk_id(13, 'P14'), ', true');
select is(pg_temp.q(14, pg_temp.send_sql(null, 'p_13', 'Buy that', to_name => 'P13')) #>> '{talk,notes,0,says}', 'Buy that', 'as if it had arrived');
select ok(pg_temp.pile(13)::text !~ 'Buy that', 'it didn''t');
select is(pg_temp.fresh(13), 'false', 'and nothing says so');
select pg_temp.q(13, format('studio.meet_code(null, %L, false)', pg_temp.code12(13)));
select is(pg_temp.q(14, pg_temp.leave_sql(null, 13, 'We met')), '{"left": true}', 'nor does a line');
select is(pg_temp.pile(13) -> 'meetings', '[]', 'which goes nowhere');
-- Thrown away while they were blocked, then let in again: what they wrote meanwhile arrives.
select pg_temp.q(15, pg_temp.send_sql(null, 'p_16', 'One', to_name => 'P16'));
create temp table t15 as select pg_temp.talk_id(16, 'P15') as id;
select pg_temp.act(16, 'talk_answer', (select id from t15), ', ''Two''');
select pg_temp.act(16, 'talk_block', (select id from t15), ', true');
select pg_temp.act(15, 'talk_answer', (select id from t15), ', ''Three''');
select pg_temp.act(16, 'talk_throw', (select id from t15));
select pg_temp.act(16, 'talk_block', (select id from t15), ', false');
select is(pg_temp.notes(pg_temp.talk_of(16)), 'they: Three', 'what they wrote while they were blocked');
-- Thrown away by one or by both, the same message sent again is answered alike.
select pg_temp.q(null, pg_temp.send_sql(60, 'p_15', 'Anybody there?', to_name => 'P15'));
select pg_temp.q(null, format('studio.talk_throw(%s, %L)', pg_temp.hq(60), pg_temp.talk_of(null, 60) ->> 'id'));
select pg_temp.act(15, 'talk_throw', pg_temp.talk_id(15, 'Ann'));
select is(pg_temp.q(null, pg_temp.send_sql(60, 'p_15', 'Anybody there?', to_name => 'P15')) #>> '{talk,turn}', 'theirs', 'though there is nothing left of it');
-- Nothing in a name turns the text around, or takes a second line.
select is(pg_temp.code(null, pg_temp.send_sql(61, 'p_15', x, name => y)), '22023', 'neither a name nor a message') from (values ('Hi', E'A\nB'), ('Hi', E'A\u202egnp.exe'), (E'A\u202egnp.exe', 'Ann'), (E'A\u0007', 'Ann')) v(x, y);
select is(pg_temp.code(null, pg_temp.send_sql(61, 'p_15', E'Two\nlines')), 'ok', 'a message may have lines');
select is(pg_temp.code(null, pg_temp.leave_sql(61, 13, x, name => y, place => z)), '22023', 'nor anything a page shows') from (values (E'A\u202eB', 'Ann', null), ('Hi', E'A\nB', null), ('Hi', 'Ann', E'A\u2066B')) v(x, y, z);
-- Somebody without a page takes their line off like anybody else.
select is(pg_temp.q(null, pg_temp.leave_sql(62, 13, 'I sold you a lamp', name => 'Bo')), '{"left": true}', 'Bo has no page');
create temp table m62 as select pg_temp.first_met(13) as id;
select is(pg_temp.pile(null, 62) -> 'meetings', '[]', 'and is told nothing before it is shown');
select pg_temp.q(13, pg_temp.set_sql((select id from m62), 'shown'));
select is((select array[a ->> 'line', a ->> 'state', a ->> 'back'] from (select pg_temp.pile(null, 62) #> '{meetings,0}' as a) x), array['I sold you a lamp', 'kept', 'true'], 'then it is there, with nothing to decide');
select is((pg_temp.err(null, pg_temp.set_sql((select id from m62), 'shown', 62)))[1:2], array['22023', 'page'], 'as there is no page it could stand on');
select is(pg_temp.code(null, pg_temp.set_sql((select id from m62), 'away', 63)), 'P0002', 'nobody else''s browser');
select is(pg_temp.q(null, pg_temp.set_sql((select id from m62), 'away', 62)) #> '{purges,0,names}', '["p_13"]', 'taken off');
select is(pg_temp.met('p_13'), '[]', 'and gone');
-- Who left a line and then makes a page is found by it on the page that shows it, whose copies are cleared.
select pg_temp.q(null, pg_temp.leave_sql(67, 13, 'We painted a wall', name => 'Cy'));
select pg_temp.q(13, pg_temp.set_sql(pg_temp.first_met(13), 'shown'));
select pg_temp.q(null, format('studio.page_start(%L, %s, ''mine'', %L::jsonb, null, null, ''{}''::text[])', pg_temp.pid(67), pg_temp.hq(67), pg_temp.doc('Cy''s walls')::text));
select is(pg_temp.q(17, pg_temp.pub(17, 67, 67, 'cy_walls')) #> '{purge,names}', '["cy_walls", "p_13"]', 'theirs and the one that shows them');
select is((select array[m ->> 'name', m ->> 'username'] from jsonb_array_elements(pg_temp.met('p_13')) m), array['Cy''s walls', 'cy_walls'], 'by their page');
-- A gift that waits stands nowhere, whichever way it is put there; one that has ended is a page like any other.
select pg_temp.q(15, pg_temp.write_sql(null, 65, 0, pg_temp.doc('P15', '{"gift": {"to": "Kay", "from": "P15"}}'), pg_temp.step('p15_1')));
select pg_temp.q(15, format('studio.page_hide(%L, null, true)', pg_temp.pid(65)));
select is(pg_temp.q(15, pg_temp.give_sql(null, 65, 65)) #>> '{gift,state}', 'made', 'taken off first');
select is((pg_temp.err(15, format('studio.page_hide(%L, null, false)', pg_temp.pid(65))))[1:2], array['P0002', 'live'], 'it isn''t put back');
select is(pg_temp.code(15, format('studio.page_back(%L, null, 1, ''p_15'', false)', pg_temp.pid(65))), 'HZB06', 'nor an older version');
select is(pg_temp.code(15, pg_temp.pub(15, null, 65, 'p_15')), 'HZB06', 'nor published');
update studio.gifts set ends_at = now() - interval '1 second' where page_id = pg_temp.pid(65);
select is(pg_temp.code(15, pg_temp.pub(15, null, 65, 'p_15')), 'ok', 'until its code opens nothing');
select pg_temp.start(null, 68, 68, 'Lou', '{"gift": {"to": "Lou", "from": "Ann"}}');
select pg_temp.q(null, pg_temp.give_sql(68, 68, 68, ends => (now() + interval '1 day')::text));
update studio.pages set touched_at = now() - interval '400 days' where id = pg_temp.pid(68);
select is(studio._tidy() -> 'drafts', '0', 'a draft that waits is kept');
update studio.gifts set ends_at = now() - interval '1 second' where page_id = pg_temp.pid(68);
select isnt(pg_temp.q(null, format('studio.page_list(%s)', pg_temp.hq(68))) #>> '{pages,0,ends_at}', null, 'one that has ended has an end itself');
select is(studio._tidy() -> 'drafts', '1', 'and goes');
-- What was switched off, and the page it was made from, stay with the giver.
select pg_temp.start(null, 69, 69, 'Mo', '{"gift": {"to": "Mo", "from": "Ann"}, "things": ["seen", "a secret"]}');
update studio.pages set made_from = pg_temp.pid(13 + 50) where id = pg_temp.pid(69);
select pg_temp.q(null, pg_temp.give_sql(69, 69, 69));
select is(pg_temp.q(18, pg_temp.keep_sql(69, 0, 'mo_page', doc => pg_temp.doc('Mo', '{"things": ["seen"]}'))) -> 'ok', 'true', 'kept as it was seen');
select ok(pg_temp.q(null, 'studio.public_page(''mo_page'', null)')::text !~ 'secret' and (select p.made_from is null and p.doc::text !~ 'secret' from studio.pages p where id = pg_temp.pid(69)), 'and nothing more');

-- F. A block is about a person --------------------------------------------------------------------------------------------------------------
insert into auth.users (id, email, email_confirmed_at) select pg_temp.uid(n)::uuid, 'person' || n || '@studio.test', now() from generate_series(31, 40) n;
select pg_temp.start(n, null, 70 + n, 'P' || n) from generate_series(31, 34) n;
select pg_temp.q(n, pg_temp.pub(n, null, 70 + n, 'p_' || n)) from generate_series(31, 34) n;
select pg_temp.q(31, format('studio.link_make(%L, null, ''k_000000000131'', ''For few'', %L, ''{}'', null, null)', pg_temp.pid(101), pg_temp.code22(131)));
create function pg_temp.blocked(who integer, b integer default null) returns jsonb language sql as $$ select jsonb_agg(t -> 'blocked') from jsonb_array_elements(pg_temp.pile(who, b) -> 'talks') t $$;
-- One browser with two talks: the page everybody sees, and a private link.
select pg_temp.q(null, pg_temp.send_sql(70, 'p_31', 'By the front door', name => 'Front', to_name => 'P31'));
select pg_temp.q(null, pg_temp.send_sql(70, pg_temp.code22(131), 'By the side door', name => 'Side', to_name => 'P31'));
select pg_temp.act(31, 'talk_block', pg_temp.talk_id(31, 'Front'), ', true');
select is(pg_temp.blocked(31), '[true, true]', 'blocked in the one talk, somebody is blocked in the other');
select pg_temp.act(31, 'talk_block', pg_temp.talk_id(31, 'Side'), ', false');
select is(pg_temp.blocked(31), '[false, false]', 'and let in again in both, from whichever');
-- Two who wrote to each other's pages.
select pg_temp.q(32, pg_temp.send_sql(null, 'p_31', 'Hello 31', to_name => 'P31'));
select pg_temp.q(31, pg_temp.send_sql(null, 'p_32', 'Hello 32', to_name => 'P32'));
create temp table t32 as select t.id::text as id, u.name as at from studio.talks t join identity.usernames u on u.account_id = t.account_id
  where (u.name = 'p_31' and t.from_user = pg_temp.uid(32)::uuid) or (u.name = 'p_32' and t.from_user = pg_temp.uid(31)::uuid);
create function pg_temp.t32(at_name text) returns text language sql as $$ select id from t32 where at = at_name $$;
grant select on t32 to public;
create function pg_temp.held(t studio.talks) returns jsonb language sql as $$ select jsonb_build_array(exists (select 1 from studio._blocks(t, 'owner')), exists (select 1 from studio._blocks(t, 'writer'))) $$;
select pg_temp.act(31, 'talk_block', pg_temp.t32('p_31'), ', true');
select is((select jsonb_object_agg(x.at, pg_temp.held(t)) from t32 x join studio.talks t on t.id = x.id::uuid),
  '{"p_31": [true, false], "p_32": [false, true]}', 'a block holds in the talk begun by the one and in the talk begun by the other, on the side of whoever blocked');
select pg_temp.act(32, 'talk_answer', pg_temp.t32('p_32'), ', ''Rude back''');
select ok(pg_temp.pile(31)::text !~ 'Rude back', 'so nothing comes by the older one');
select is(pg_temp.blocked(32), '[false, false]', 'and nothing tells them');
select is((pg_temp.err(31, pg_temp.send_sql(null, 'p_32', 'Hello again', to_name => 'P32')))[1:2], array['HZB05', 'blocked'], 'nobody writes to whom they blocked');
select pg_temp.act(31, 'talk_block', pg_temp.t32('p_32'), ', false');
select is((select count(*)::int from studio.talks t join t32 x on x.id::uuid = t.id where pg_temp.held(t) <> '[false, false]'), 0, 'taken back in the other one, it is gone from both');
select ok(pg_temp.pile(31)::text ~ 'Rude back', 'and what was written meanwhile arrives');
-- Blocked before there was a page.
select pg_temp.q(35, pg_temp.send_sql(null, 'p_33', 'No page yet', name => 'Gus', to_name => 'P33'));
select pg_temp.act(33, 'talk_answer', pg_temp.talk_id(33, 'Gus'), ', ''Then make one''');
select pg_temp.act(35, 'talk_block', pg_temp.talk_id(35, 'P33'), ', true');
select pg_temp.start(35, null, 105, 'P35');
select pg_temp.q(35, pg_temp.pub(35, null, 105, 'p_35'));
select is(pg_temp.q(33, pg_temp.send_sql(null, 'p_35', 'I found you', to_name => 'P35')) #>> '{talk,turn}', 'theirs', 'whom somebody blocked before they had a page writes to it as if nothing were');
select ok(pg_temp.pile(35)::text !~ 'I found you', 'and it arrives nowhere');
select is((select pg_temp.held(t) from studio.talks t join identity.usernames u on u.account_id = t.account_id where u.name = 'p_35'), '[true, false]', 'on their side alone');
-- A yes to a line from somebody who was blocked after leaving it.
select pg_temp.q(34, format('studio.meet_code(null, %L, false)', pg_temp.code12(34)));
select pg_temp.q(33, pg_temp.leave_sql(null, 34, 'We shared an umbrella'));
select pg_temp.q(34, pg_temp.send_sql(null, 'p_33', 'Was that you?', to_name => 'P33'));
select pg_temp.act(34, 'talk_block', pg_temp.talk_id(34, 'P33'), ', true');
select pg_temp.q(34, pg_temp.set_sql(pg_temp.first_met(34), 'shown'));
select is(array[pg_temp.blocked(34), pg_temp.pile(34) #> '{meetings,0,state}'], array['[true]', '"shown"']::jsonb[], 'the line stands on the page, and the talk it begins stays out of the pile');
select is((select pg_temp.held(t) from studio.talks t where t.met and t.from_user = pg_temp.uid(33)::uuid), '[true, false]', 'since it starts out blocked, on the side of whoever blocked');
select pg_temp.q(33, pg_temp.set_sql((select id::text from studio.meetings where line = 'We shared an umbrella'), 'away'));
-- What went by a private link counts for that link alone: a block tells nobody whose it is.
select pg_temp.q(null, pg_temp.send_sql(71, pg_temp.code22(131), 'Who is this?', name => 'Una', to_name => 'P31'));
select pg_temp.act(31, 'talk_answer', pg_temp.talk_id(31, 'Una'), ', ''Guess''');
select pg_temp.q(null, format('studio.talk_block(%s, %L, true)', pg_temp.hq(71), pg_temp.talk_of(null, 71) ->> 'id'));
select is(pg_temp.code(null, pg_temp.send_sql(71, 'p_31', 'Hi', name => 'Una', to_name => 'P31')), 'ok', 'whoever blocked them by a private link isn''t refused at the address');
select is(pg_temp.blocked(null, 71), '[false, true]', 'and the two stay apart');
select is((pg_temp.err(null, pg_temp.send_sql(71, pg_temp.code22(131), 'Hi', name => 'Una', to_name => 'P31')))[1:2], array['HZB05', 'blocked'], 'at the link they are');
-- The limit is one for each link, or a full address would tell whose link it is.
select pg_temp.q(null, pg_temp.send_sql(76, 'p_31', 'Hi'));
update studio.settings set talks_to_one_per_hour = (select count(*) from studio.talks t join identity.usernames u on u.account_id = t.account_id where u.name = 'p_31' and t.link_id is null and t.from_account is null);
select is((pg_temp.err(null, pg_temp.send_sql(72, 'p_31', 'Hi')))[1:2], array['HZB02', 'talks_to_one'], 'an address that has had its share');
select is(pg_temp.code(null, pg_temp.send_sql(72, pg_temp.code22(131), 'Hi')), 'ok', 'says nothing about the link');
select is((pg_temp.err(null, pg_temp.send_sql(73, pg_temp.code22(131), 'Hi')))[1:2], array['HZB02', 'talks_to_one'], 'which has a share of its own');
update studio.settings set talks_to_one_per_hour = 30;

-- Whichever talk it goes into, whatever somebody has become since, and whoever runs what. Each scene has people of its own, who say so
-- in their messages: `hears` is whether a person (or a browser) reads one.
insert into auth.users (id, email, email_confirmed_at) select pg_temp.uid(n)::uuid, 'person' || n || '@studio.test', now() from generate_series(41, 90) n;
update studio.settings set talks_new_per_hour = 1000, talks_new_per_day = 1000, talks_to_one_per_hour = 1000;
create function pg_temp.page_for(n integer) returns text language sql as $$
  select pg_temp.start(n, null, 200 + n, 'P' || n)::text;
  select 'p_' || n from pg_temp.q(n, pg_temp.pub(n, null, 200 + n, 'p_' || n)) $$;
create function pg_temp.say(who integer, b integer, to_whom text, says text) returns jsonb language sql as $$
  select pg_temp.q(who, pg_temp.send_sql(b, to_whom, says, name => 'Somebody', to_name => 'Page')) -> 'talk' $$;
create function pg_temp.answer(who integer, b integer, talk jsonb, says text) returns jsonb language sql as $$
  select pg_temp.q(who, format('studio.talk_answer(%s, %L, %L)', pg_temp.hq(b), talk ->> 'id', says)) -> 'talk' $$;
create function pg_temp.block(who integer, b integer, talk jsonb, on_ boolean default true) returns jsonb language sql as $$
  select pg_temp.q(who, format('studio.talk_block(%s, %L, %L)', pg_temp.hq(b), talk ->> 'id', on_)) $$;
create function pg_temp.hears(who integer, says text, b integer default null) returns boolean language sql as $$
  select pg_temp.pile(who, b)::text ~ hears.says $$;
create function pg_temp.flag(who integer, talk jsonb, b integer default null) returns jsonb language sql as $$
  select t -> 'blocked' from jsonb_array_elements(pg_temp.pile(who, b) -> 'talks') t where t ->> 'id' = talk ->> 'id' $$;
create function pg_temp.shop(name text, owner integer, page integer) returns void language sql as $$
  select pg_temp.start(owner, null, page, name, '{"kind": "business"}');
  select pg_temp.q(owner, pg_temp.pub(owner, null, page, name)) $$;
create function pg_temp.joins(who integer, shop text) returns void language sql as $$
  insert into identity.account_members (account_id, account_kind, user_id, role)
  select account_id, 'business', pg_temp.uid(who)::uuid, 'admin' from identity.usernames where name = shop $$;
create function pg_temp.leaves(who integer, shop text) returns void language sql as $$
  delete from identity.account_members m using identity.usernames u where u.name = shop and m.account_id = u.account_id and m.user_id = pg_temp.uid(who)::uuid $$;
create temp table said (k text primary key, t jsonb);
create function pg_temp.keep(k text, t jsonb) returns void language sql as $$ insert into said values (k, t) $$;
create function pg_temp.t(k text) returns jsonb language sql as $$ select t from said where said.k = t.k $$;

-- 41 blocks 42 at 42's page. What 42 wrote before they had one stays a guest's, whatever becomes of either.
select pg_temp.page_for(41);
select pg_temp.keep('a', pg_temp.say(42, null, 'p_41', 'a one'));
select pg_temp.answer(41, null, pg_temp.t('a'), 'a two');
select pg_temp.page_for(42);
select pg_temp.keep('a2', pg_temp.say(41, null, 'p_42', 'a three'));
select pg_temp.block(41, null, pg_temp.t('a2'));
select is(pg_temp.flag(41, pg_temp.t('a')), 'false', 'nobody is told that the one they blocked at a page is somebody they know without one');
select is(pg_temp.answer(42, null, pg_temp.t('a'), 'a four') ->> 'turn', 'theirs', 'who goes on there');
select is(array[pg_temp.hears(41, 'a four'), pg_temp.fresh(41) = 'true'], array[true, true], 'is still the guest they were, and heard as that');
select is((select array[t ->> 'blocked', t ->> 'username'] from jsonb_array_elements(pg_temp.pile(41) -> 'talks') t where t ->> 'id' = pg_temp.t('a') ->> 'id'), array['false', null], 'and nobody is told that this is the page they blocked');
select is(pg_temp.q(42, 'studio.talk_mine(null, ''p_41'')') -> 'talk', 'null', 'at the page of the one they wrote to, they begin anew as theirs');
select pg_temp.keep('a3', pg_temp.say(42, null, 'p_41', 'a five'));
select is(array[pg_temp.hears(41, 'a five'), pg_temp.t('a3') ->> 'id' = pg_temp.t('a') ->> 'id'], array[false, false], 'where nothing is heard of them');
select pg_temp.block(41, null, pg_temp.t('a2'), false);
select is(pg_temp.hears(41, 'a five'), true, 'until they are let in');
select pg_temp.block(41, null, pg_temp.t('a'));
select is(array[pg_temp.flag(41, pg_temp.t('a')), pg_temp.flag(41, pg_temp.t('a2')), pg_temp.flag(41, pg_temp.t('a3'))], array['true', 'false', 'false']::jsonb[], 'nor does blocking the guest say whose page it is');
-- 43 blocks 44 while 44 has no page, and has begun a talk at the page 44 made since.
select pg_temp.page_for(43);
select pg_temp.keep('b', pg_temp.say(44, null, 'p_43', 'b one'));
select pg_temp.answer(43, null, pg_temp.t('b'), 'b two');
select pg_temp.block(43, null, pg_temp.t('b'));
select pg_temp.page_for(44);
select is(pg_temp.code(43, pg_temp.send_sql(null, 'p_44', 'b three')), 'ok', 'whoever writes to a page isn''t told that they blocked its owner without knowing');
select pg_temp.keep('b2', pg_temp.q(43, 'studio.talk_mine(null, ''p_44'')') -> 'talk');
select pg_temp.answer(44, null, pg_temp.t('b'), 'b four');
select is(array[pg_temp.flag(43, pg_temp.t('b')), pg_temp.flag(43, pg_temp.t('b2'))], array['true', 'false']::jsonb[], 'nor are they told when that one goes on, because it isn''t heard');
select pg_temp.answer(44, null, pg_temp.t('b2'), 'b five');
select is(array[pg_temp.hears(43, 'b four'), pg_temp.hears(43, 'b five')], array[false, true], 'whoever writes to a page hears its answer');
select pg_temp.say(44, null, 'p_43', 'b six');
select is(pg_temp.hears(43, 'b six'), true, 'and is written to by that page');
-- 46 wrote signed in, and from a browser before signing in there. Signing in tells nobody that the two are one.
select pg_temp.page_for(45);
select pg_temp.keep('c', pg_temp.say(46, null, 'p_45', 'c one'));
select pg_temp.keep('c2', pg_temp.say(null, 80, 'p_45', 'c two'));
select pg_temp.answer(45, null, pg_temp.t('c2'), 'c three');
select pg_temp.block(45, null, pg_temp.t('c'));
select is(pg_temp.flag(45, pg_temp.t('c2')), 'false', 'a browser nobody signed in to is somebody else');
select pg_temp.q(46, format('studio.page_keep(%s)', pg_temp.hq(80)));
select pg_temp.answer(46, null, pg_temp.t('c2'), 'c four');
select is(array[pg_temp.hears(45, 'c four'), pg_temp.flag(45, pg_temp.t('c2')) = 'true'], array[true, false], 'and stays that for them when somebody signs in there');
-- The same the other way round: whom a browser blocked, and who blocked it, comes along, once.
select pg_temp.page_for(47);
select pg_temp.keep('d', pg_temp.say(null, 81, 'p_47', 'd one'));
select pg_temp.answer(47, null, pg_temp.t('d'), 'd two');
select pg_temp.block(null, 81, pg_temp.t('d'));
select pg_temp.block(47, null, pg_temp.t('d'));
select pg_temp.keep('d2', pg_temp.say(48, null, 'p_47', 'd three'));
select pg_temp.block(48, null, pg_temp.t('d2'));
select pg_temp.block(47, null, pg_temp.t('d2'));
select pg_temp.q(48, format('studio.page_keep(%s)', pg_temp.hq(81)));
select is((select array_agg((by_user = pg_temp.uid(48)::uuid)::int order by id) from studio.blocks where by_user in (pg_temp.uid(47)::uuid, pg_temp.uid(48)::uuid) or by_hash = pg_temp.h(81)), array[0, 1, 0],
  'whom a browser blocked is whom the person blocks from then on, once; who blocked them blocks the same two as before');
select is(array[pg_temp.flag(48, pg_temp.t('d')), pg_temp.flag(47, pg_temp.t('d'))], array['true', 'true']::jsonb[], 'on both sides');
-- A business: its blocks are its own, whoever of those who run it made them, and theirs stay theirs.
select pg_temp.page_for(49);
select pg_temp.shop('d_shop', 50, 350);
select pg_temp.joins(51, 'd_shop');
select pg_temp.keep('e', pg_temp.say(49, null, 'd_shop', 'e one'));
select pg_temp.keep('e2', pg_temp.say(51, null, 'p_49', 'e two'));
select is((select array[t ->> 'name', t ->> 'username'] from jsonb_array_elements(pg_temp.pile(49) -> 'talks') t where t ->> 'id' = pg_temp.t('e2') ->> 'id'), array['d_shop', 'd_shop'], '51 writes for the shop');
select pg_temp.answer(49, null, pg_temp.t('e2'), 'e three');
select pg_temp.block(51, null, pg_temp.t('e2'));
select is(pg_temp.flag(50, pg_temp.t('e')), 'false', 'whom they block there is theirs, not the shop''s');
select pg_temp.answer(50, null, pg_temp.t('e'), 'e four');
select pg_temp.answer(49, null, pg_temp.t('e'), 'e five');
select is(array[pg_temp.hears(50, 'e five'), pg_temp.hears(51, 'e five')], array[true, true], 'so the shop hears its customer, whoever looks');
select pg_temp.block(50, null, pg_temp.t('e'));
select is(pg_temp.flag(51, pg_temp.t('e')), 'true', 'what the shop blocks is blocked for all who run it');
select pg_temp.block(51, null, pg_temp.t('e'), false);
select is(array[pg_temp.flag(50, pg_temp.t('e')), pg_temp.flag(51, pg_temp.t('e2'))], array['false', 'true']::jsonb[], 'taken back at the shop, their own stays');
-- Who left the shop has no part in what they wrote for it, and changes nothing there.
select pg_temp.block(50, null, pg_temp.t('e'));
select pg_temp.leaves(51, 'd_shop');
select is((pg_temp.err(51, format(q, pg_temp.t('e2') ->> 'id')))[1:2], array['P0002', 'talk'], q) from unnest(array['studio.talk_block(null, %L, true)', 'studio.talk_answer(null, %L, ''x'')', 'studio.talk_seen(null, %L)', 'studio.talk_throw(null, %L)']) q;
select is(array[pg_temp.pile(51) #> '{talks,0,notes}', pg_temp.pile(51) #> '{talks,0,blocked}', pg_temp.fresh(51), pg_temp.q(51, 'studio.talk_mine(null, ''p_49'')') -> 'talk'], array['[]', 'true', 'false', 'null']::jsonb[], 'they don''t read it any more, only that they blocked somebody there');
select is(pg_temp.flag(50, pg_temp.t('e')), 'true', 'and the shop''s block stands');
select is((pg_temp.err(51, pg_temp.send_sql(null, 'p_49', 'e six')))[1:2], array['HZB05', 'blocked'], 'whom they blocked themselves stays blocked for them');
select is(array[pg_temp.block(51, null, pg_temp.t('e2'), false), pg_temp.pile(51) -> 'talks'], array['{}', '[]']::jsonb[], 'until they take it back, which they may');
select is(pg_temp.say(51, null, 'p_49', 'e six') ->> 'turn', 'theirs', 'and write as themselves');
select is(pg_temp.flag(50, pg_temp.t('e')), 'true', 'while the shop''s block still stands');
-- Whom somebody without a page blocked is no matter of the shop they join later, nor the other way round.
select pg_temp.page_for(52);
select pg_temp.shop('f_shop', 53, 353);
select pg_temp.keep('f', pg_temp.say(54, null, 'p_52', 'f one'));
select pg_temp.answer(52, null, pg_temp.t('f'), 'f two');
select pg_temp.block(54, null, pg_temp.t('f'));
select pg_temp.joins(54, 'f_shop');
select pg_temp.keep('f2', pg_temp.say(52, null, 'f_shop', 'f three'));
select is(pg_temp.hears(53, 'f three'), true, 'a customer whom somebody at the shop blocked for themselves reaches the shop');
select pg_temp.block(53, null, pg_temp.t('f2'));
select pg_temp.block(53, null, pg_temp.t('f2'), false);
select is(pg_temp.flag(54, pg_temp.t('f')), 'true', 'and what the shop does changes nothing for them');
-- They blocked for themselves, so it holds at the page of their own that they make later.
select pg_temp.page_for(54);
select pg_temp.say(52, null, 'p_54', 'f four');
select is(pg_temp.hears(54, 'f four'), false, 'blocked before there was a page, blocked at the page');
-- Two talks by one private link.
select pg_temp.page_for(55);
select pg_temp.q(55, format('studio.link_make(%L, null, ''k_000000000155'', ''For few'', %L, ''{}'', null, null)', pg_temp.pid(255), pg_temp.code22(155)));
select pg_temp.keep('g', pg_temp.say(56, null, pg_temp.code22(155), 'g one'));
select pg_temp.keep('g2', pg_temp.say(null, 82, pg_temp.code22(155), 'g two'));
select pg_temp.q(56, format('studio.page_keep(%s)', pg_temp.hq(82)));
select pg_temp.block(56, null, pg_temp.t('g'));
select pg_temp.answer(55, null, pg_temp.t('g2'), 'g three');
select is(pg_temp.hears(56, 'g three'), false, 'whoever is behind a link is blocked in all that went by it');
-- What a link's owner is blocked by there says nothing about them elsewhere, on either side and in either order.
select pg_temp.page_for(56);
select pg_temp.keep('g4', pg_temp.say(55, null, 'p_56', 'g four'));
select is(array[pg_temp.hears(56, 'g four'), pg_temp.flag(56, pg_temp.t('g4')) = 'true'], array[true, false], 'by their page they are somebody else');
select pg_temp.answer(56, null, pg_temp.t('g4'), 'g five');
select pg_temp.block(56, null, pg_temp.t('g4'));
select pg_temp.block(56, null, pg_temp.t('g'), false);
select is(array[pg_temp.flag(56, pg_temp.t('g')), pg_temp.flag(56, pg_temp.t('g2')), pg_temp.flag(56, pg_temp.t('g4'))], array['false', 'false', 'true']::jsonb[], 'letting in whoever is behind the link lets nobody else in');
select is(pg_temp.hears(56, 'g three'), true, 'and they are heard there');
select is((pg_temp.err(56, pg_temp.send_sql(null, 'p_55', 'g six')))[1:2], array['HZB05', 'blocked'], 'nobody begins to write to a page they blocked');
select is(pg_temp.answer(56, null, pg_temp.t('g2'), 'g seven') ->> 'turn', 'theirs', 'while the link goes on');
select pg_temp.answer(55, null, pg_temp.t('g2'), 'g eight');
select is(pg_temp.hears(56, 'g eight'), true, 'both ways');
-- A page that was blocked leaves a line: it goes nowhere, though its owner never wrote before.
select pg_temp.page_for(57);
select pg_temp.page_for(58);
select pg_temp.keep('h', pg_temp.say(57, null, 'p_58', 'h one'));
select pg_temp.block(57, null, pg_temp.t('h'));
select pg_temp.q(57, format('studio.meet_code(null, %L, false)', pg_temp.code12(57)));
select is(pg_temp.q(58, pg_temp.leave_sql(null, 57, 'h two')), '{"left": true}', 'as if it had arrived');
select is(pg_temp.pile(57) -> 'meetings', '[]', 'whoever leaves it');
-- Whoever left a line blocks the page before its yes: the talk that the yes begins is blocked for them.
select pg_temp.page_for(59);
select pg_temp.page_for(60);
select pg_temp.q(59, format('studio.meet_code(null, %L, false)', pg_temp.code12(59)));
select pg_temp.q(60, pg_temp.leave_sql(null, 59, 'i one'));
select pg_temp.keep('i', pg_temp.say(59, null, 'p_60', 'i two'));
select pg_temp.block(60, null, pg_temp.t('i'));
select pg_temp.q(59, pg_temp.set_sql(pg_temp.first_met(59), 'kept'));
select pg_temp.keep('i2', (select t from jsonb_array_elements(pg_temp.pile(59) -> 'talks') t where t::text ~ 'i one'));
select pg_temp.answer(59, null, pg_temp.t('i2'), 'i three');
select is(array[pg_temp.hears(60, 'i three'), pg_temp.flag(60, pg_temp.t('i2')) = 'true'], array[false, true], 'its answer isn''t heard');
-- Nothing is kept twice, and nothing of it is left once it is taken back.
select pg_temp.block(60, null, pg_temp.t('i'));
select is((select count(*)::int from studio.blocks where by_user = pg_temp.uid(60)::uuid), 1, 'blocked twice, it is once');
select pg_temp.block(60, null, pg_temp.t('i2'), false);
select is((select count(*)::int from studio.blocks where by_user = pg_temp.uid(60)::uuid), 0, 'taken back, nothing is left');
-- Two talks of somebody without a page: by the address and by a private link. Held in both, let in from either.
select pg_temp.page_for(61);
select pg_temp.q(61, format('studio.link_make(%L, null, ''k_000000000161'', ''For few'', %L, ''{}'', null, null)', pg_temp.pid(261), pg_temp.code22(161)));
select pg_temp.keep('j', pg_temp.say(62, null, pg_temp.code22(161), 'j one'));
select pg_temp.answer(61, null, pg_temp.t('j'), 'j two');
select pg_temp.keep('j2', pg_temp.say(62, null, 'p_61', 'j three'));
select pg_temp.block(61, null, pg_temp.t('j2'));
select pg_temp.answer(62, null, pg_temp.t('j'), 'j four');
select is(pg_temp.hears(61, 'j four'), false, 'held in the other talk too');
select pg_temp.block(61, null, pg_temp.t('j2'), false);
select is(pg_temp.hears(61, 'j four'), true, 'and there at once when they are let in');
-- Once they have a page, that page is somebody else to whoever blocked the guest.
select pg_temp.answer(61, null, pg_temp.t('j2'), 'j five');
select pg_temp.page_for(62);
select pg_temp.keep('j3', pg_temp.say(62, null, 'p_61', 'j six'));
select pg_temp.block(61, null, pg_temp.t('j2'));
select is(array[pg_temp.flag(61, pg_temp.t('j')), pg_temp.flag(61, pg_temp.t('j2')), pg_temp.flag(61, pg_temp.t('j3'))], array['true', 'true', 'false']::jsonb[], 'the guest is blocked in both, the page in neither');
select pg_temp.block(61, null, pg_temp.t('j'), false);
select is(array[pg_temp.flag(61, pg_temp.t('j')), pg_temp.flag(61, pg_temp.t('j2'))], array['false', 'false']::jsonb[], 'and let in again in both');
-- Whoever is behind a link wrote as their page before: blocking the link says nothing of that.
select pg_temp.keep('k', pg_temp.say(63, null, pg_temp.code22(161), 'k one'));
select pg_temp.page_for(63);
select pg_temp.keep('k2', pg_temp.say(61, null, 'p_63', 'k two'));
select pg_temp.block(63, null, pg_temp.t('k'));
select is(pg_temp.flag(63, pg_temp.t('k2')), 'false', 'a block by a link never points at a page they know');
-- A business that is blocked is blocked whoever writes for it, and they themselves aren't.
select pg_temp.page_for(64);
select pg_temp.shop('l_shop', 65, 365);
select pg_temp.joins(66, 'l_shop');
select pg_temp.joins(67, 'l_shop');
select pg_temp.keep('l', pg_temp.say(66, null, 'p_64', 'l one'));
select pg_temp.answer(64, null, pg_temp.t('l'), 'l two');
select pg_temp.keep('l2', pg_temp.say(67, null, 'p_64', 'l three'));
select pg_temp.answer(64, null, pg_temp.t('l2'), 'l four');
select pg_temp.keep('l3', pg_temp.say(64, null, 'l_shop', 'l five'));
select pg_temp.block(64, null, pg_temp.t('l3'));
select pg_temp.answer(66, null, pg_temp.t('l'), 'l six');
select is(array[pg_temp.flag(64, pg_temp.t('l')), pg_temp.flag(64, pg_temp.t('l2')), to_jsonb(pg_temp.hears(64, 'l six'))], array['true', 'true', 'false']::jsonb[], 'a shop blocked at its page is blocked in what its people write for it');
select pg_temp.block(64, null, pg_temp.t('l3'), false);
select is(pg_temp.hears(64, 'l six'), true, 'and heard at once when it is let in');
select pg_temp.answer(64, null, pg_temp.t('l'), 'l seven');
select pg_temp.block(64, null, pg_temp.t('l'));
select pg_temp.block(64, null, pg_temp.t('l2'));
select pg_temp.answer(67, null, pg_temp.t('l2'), 'l eight');
select is(pg_temp.hears(64, 'l eight'), false, 'whichever of them it was blocked for');
select pg_temp.block(64, null, pg_temp.t('l'), false);
select is(array[pg_temp.flag(64, pg_temp.t('l')), pg_temp.flag(64, pg_temp.t('l2')), to_jsonb(pg_temp.hears(64, 'l eight'))], array['false', 'false', 'true']::jsonb[], 'and let in as one shop: who writes for it is its own matter');
select pg_temp.block(64, null, pg_temp.t('l2'), false);
select pg_temp.block(64, null, pg_temp.t('l3'));
select pg_temp.page_for(66);
select pg_temp.say(66, null, 'p_64', 'l nine');
select is(pg_temp.hears(64, 'l nine'), true, 'who goes by a page of their own from then on is heard: the shop is blocked, not they');
-- Somebody who left it begins anew, under a name of their own.
select pg_temp.leaves(67, 'l_shop');
select isnt(pg_temp.say(67, null, 'p_64', 'l ten') ->> 'id', pg_temp.t('l2') ->> 'id', 'what they wrote for the shop isn''t theirs to go on with');
select is((select array[t ->> 'name', t ->> 'username'] from jsonb_array_elements(pg_temp.pile(64) -> 'talks') t where t::text ~ 'l ten'), array['Somebody', null], 'they begin under their own name');
-- A browser: whom it blocked and who blocked it, before and after somebody signs in there.
select pg_temp.keep('m', pg_temp.say(null, 83, 'p_61', 'm one'));
select pg_temp.block(null, 83, pg_temp.t('m'));
select pg_temp.answer(61, null, pg_temp.t('m'), 'm two');
select is(pg_temp.hears(null, 'm two', 83), false, 'a browser blocks like anybody');
select pg_temp.block(null, 83, pg_temp.t('m'), false);
select is(pg_temp.hears(null, 'm two', 83), true, 'and lets in');
select pg_temp.block(null, 83, pg_temp.t('m'));
select is(pg_temp.hears(null, 'm two', 83), true, 'blocked again, what was read stays');
select pg_temp.block(61, null, pg_temp.t('m'));
select pg_temp.q(61, format('studio.meet_code(null, %L, false)', pg_temp.code12(61)));
select pg_temp.q(null, pg_temp.leave_sql(83, 61, 'm three'));
select is(pg_temp.pile(61) -> 'meetings', '[]', 'a line from a browser that is blocked goes nowhere');
select pg_temp.q(68, format('studio.page_keep(%s)', pg_temp.hq(83)));
select is(array[pg_temp.flag(68, pg_temp.t('m')), pg_temp.flag(61, pg_temp.t('m'))], array['true', 'true']::jsonb[], 'signed in, both stand');
update studio.meetings set made_at = now() - interval '3 days' where by_user = pg_temp.uid(68)::uuid;
select pg_temp.q(68, pg_temp.leave_sql(83, 61, 'm four'));
select is(pg_temp.pile(61) -> 'meetings', '[]', 'nor does a line from whoever signs in there');
-- Whoever writes for a shop, then as themselves: two whom the other one knows apart. Letting the shop in leaves nothing behind.
select pg_temp.page_for(69);
select pg_temp.shop('n_shop', 70, 370);
select pg_temp.joins(71, 'n_shop');
select pg_temp.keep('n', pg_temp.say(70, null, 'p_69', 'n one'));
select pg_temp.answer(69, null, pg_temp.t('n'), 'n two');
select pg_temp.block(69, null, pg_temp.t('n'));
select pg_temp.page_for(70);
select isnt(pg_temp.say(70, null, 'p_69', 'n three') ->> 'id', pg_temp.t('n') ->> 'id', 'a talk stays with the page it was begun as');
select is(array[pg_temp.hears(69, 'n three'), pg_temp.flag(69, pg_temp.t('n')) = 'true'], array[true, true], 'whoever goes by their own page now is heard, the shop isn''t');
select pg_temp.keep('n2', pg_temp.say(71, null, 'p_69', 'n four'));
select is(pg_temp.hears(69, 'n four'), false, 'whoever writes for it');
select pg_temp.block(69, null, pg_temp.t('n'), false);
select is(array[pg_temp.hears(69, 'n four'), (select count(*) = 0 from studio.blocks where by_user = pg_temp.uid(69)::uuid)], array[true, true], 'let in, it is let in whole');
-- Nothing at all gets past a block: not how somebody can be reached, nor that they wrote just now, nor anything they begin.
select pg_temp.q(69, format('studio.link_make(%L, null, ''k_000000000169'', ''For few'', %L, ''{}'', null, null)', pg_temp.pid(269), pg_temp.code22(169)));
select pg_temp.keep('o', pg_temp.q(72, pg_temp.send_sql(null, 'p_69', 'o one', reach => 'o@mail.test')) -> 'talk');
select pg_temp.answer(69, null, pg_temp.t('o'), 'o two');
select pg_temp.block(69, null, pg_temp.t('o'));
create temp table before as select pg_temp.pile(69) as pile;
select pg_temp.q(72, pg_temp.send_sql(null, 'p_69', 'o three', reach => 'I know where you live'));
select pg_temp.say(72, null, pg_temp.code22(169), 'o four');
select is(pg_temp.pile(69), (select pile from before), 'whoever blocked them sees exactly what they saw before');
select pg_temp.block(69, null, pg_temp.t('o'), false);
select is(array[pg_temp.hears(69, 'o three'), pg_temp.hears(69, 'o four'), pg_temp.hears(69, 'o@mail.test')], array[true, true, true], 'and all of it once they are let in');
-- A page, and a browser its owner signs in at later. Blocking the browser says nothing about the page, and signing in or out frees nobody.
select pg_temp.page_for(73);
select pg_temp.keep('r', pg_temp.say(73, null, 'p_69', 'r one'));
select pg_temp.keep('r2', pg_temp.say(null, 84, 'p_69', 'r two'));
select pg_temp.answer(69, null, pg_temp.t('r2'), 'r three');
select pg_temp.q(73, format('studio.page_keep(%s)', pg_temp.hq(84)));
select pg_temp.block(69, null, pg_temp.t('r2'));
select is(array[pg_temp.flag(69, pg_temp.t('r')), pg_temp.flag(69, pg_temp.t('r2'))], array['false', 'true']::jsonb[], 'nobody finds out whose browser it was by blocking it');
select is(pg_temp.q(73, 'studio.talk_mine(null, ''p_69'')') #>> '{talk,id}', pg_temp.t('r') ->> 'id', 'they go on as their page in the talk they began as it');
select pg_temp.answer(69, null, pg_temp.t('r'), 'r seven');
select pg_temp.answer(73, null, pg_temp.t('r2'), 'r four');
select pg_temp.say(null, 84, 'p_69', 'r five');
select pg_temp.q(74, format('studio.page_keep(%s)', pg_temp.hq(84)));
select pg_temp.say(74, 84, pg_temp.code22(169), 'r six');
select is(array[pg_temp.hears(69, 'r four'), pg_temp.hears(69, 'r five'), pg_temp.hears(69, 'r six')], array[false, false, false], 'signed in, signed out, or signed in as somebody else without a page: that browser isn''t heard');
select is(pg_temp.say(73, null, 'p_69', 'r eight') ->> 'id', pg_temp.t('r') ->> 'id', 'what they send goes where they go on');
select is(pg_temp.hears(69, 'r eight'), true, 'their page is');
-- What was thrown away can still be let in again.
select pg_temp.page_for(75);
select pg_temp.keep('s', pg_temp.say(75, null, 'p_69', 's one'));
select pg_temp.block(69, null, pg_temp.t('s'));
select pg_temp.act(69, 'talk_throw', pg_temp.t('s') ->> 'id');
select is((select array[t -> 'notes', t -> 'blocked', t -> 'name'] from jsonb_array_elements(pg_temp.pile(69) -> 'talks') t where t ->> 'id' = pg_temp.t('s') ->> 'id'), array['[]', 'true', '"P75"']::jsonb[], 'whom somebody blocks stays in sight, without their words');
select pg_temp.block(69, null, pg_temp.t('s'), false);
select is(pg_temp.flag(69, pg_temp.t('s')), null, 'let in again, nothing of it is left to see');
select is(pg_temp.say(69, null, 'p_75', 's two') ->> 'turn', 'theirs', 'and they can be written to');
-- Blocked by one person, a browser is nobody special to the next.
select pg_temp.say(74, 84, 'p_75', 's three');
select is((select t.guest from studio.talks t join studio.messages m on m.talk_id = t.id where m.says = 's three'), sha256(convert_to('studio:guest:' || pg_temp.uid(74), 'UTF8')), 'whoever signs in is known by that where nobody blocked the browser');
-- Their page is off for a while: they go on in the talk they began as it.
update studio.live set off = true where page_id = pg_temp.pid(275);
select is(pg_temp.q(75, 'studio.talk_mine(null, ''p_69'')') #> '{talk,blocked}', 'false', 'a talk is still theirs while their page is off');
update studio.live set off = false where page_id = pg_temp.pid(275);
-- One person who wrote as a guest, for a shop and as their page is three. Each is blocked and let in alone, wherever it wrote.
select pg_temp.page_for(76);
select pg_temp.q(76, format('studio.link_make(%L, null, %L, ''For few'', %L, ''{}'', null, null)', pg_temp.pid(276), 'k_00000000' || n, pg_temp.code22(n))) from unnest(array[1761, 1762]) n;
select pg_temp.shop('u_shop', 78, 378);
select pg_temp.keep('u', pg_temp.say(77, null, 'p_76', 'u one'));
select pg_temp.keep('u2', pg_temp.say(77, null, pg_temp.code22(1761), 'u two'));
select pg_temp.answer(76, null, pg_temp.t(k), 'u three') from unnest(array['u', 'u2']) k;
select pg_temp.joins(77, 'u_shop');
select pg_temp.keep('u7', pg_temp.say(77, null, 'p_76', 'u four'));
select pg_temp.page_for(77);
select pg_temp.keep('u3', pg_temp.say(77, null, pg_temp.code22(1762), 'u six'));
select pg_temp.keep('u4', pg_temp.say(78, null, 'p_76', 'u seven'));
select pg_temp.answer(76, null, pg_temp.t('u4'), 'u eight');
select pg_temp.keep('u5', pg_temp.say(76, null, 'u_shop', 'u nine'));
create function pg_temp.flags(who integer, variadic ks text[]) returns text language sql as $$ select string_agg(left(pg_temp.flag(who, pg_temp.t(k))::text, 1), '' order by nth) from unnest(ks) with ordinality v (k, nth) $$;
select pg_temp.block(76, null, pg_temp.t('u3'));
select is(pg_temp.flags(76, 'u', 'u2', 'u3', 'u7', 'u4', 'u5'), 'fftfff', 'their page');
select pg_temp.block(76, null, pg_temp.t('u'));
select is(pg_temp.flags(76, 'u', 'u2', 'u3', 'u7', 'u4', 'u5'), 'tttfff', 'the guest they were, by the address and by a link');
select pg_temp.block(76, null, pg_temp.t('u4'));
select is(pg_temp.flags(76, 'u', 'u2', 'u3', 'u7', 'u4', 'u5'), 'tttttt', 'the shop, whoever writes for it and whoever began');
select pg_temp.answer(78, null, pg_temp.t('u4'), 'u ten');
select pg_temp.answer(78, null, pg_temp.t('u5'), 'u eleven');
select is(array[pg_temp.hears(76, 'u ten'), pg_temp.hears(76, 'u eleven')], array[false, false], 'in what it writes and in what it answers');
select pg_temp.block(76, null, pg_temp.t('u5'), false);
select is(array[pg_temp.hears(76, 'u ten'), pg_temp.hears(76, 'u eleven')], array[true, true], 'and all of it is there once it is let in');
select is(pg_temp.flags(76, 'u', 'u2', 'u3', 'u7', 'u4', 'u5'), 'tttfff', 'and nobody else is');
select pg_temp.block(76, null, pg_temp.t(k), false) from unnest(array['u2', 'u3']) k;
-- Whoever is behind a private link had written to them, as a guest and then as their page. Blocking the link says nothing of it.
select pg_temp.q(77, format('studio.link_make(%L, null, ''k_000000001771'', ''For few'', %L, ''{}'', null, null)', pg_temp.pid(277), pg_temp.code22(1771)));
select pg_temp.keep('u6', pg_temp.say(76, null, pg_temp.code22(1771), 'u twelve'));
select pg_temp.block(76, null, pg_temp.t('u6'));
select is((select array_agg(pg_temp.flag(76, pg_temp.t(k)) order by k) from unnest(array['u2', 'u3', 'u6']) k), array['false', 'false', 'true']::jsonb[], 'neither about the page nor about the guest');
-- A line from a browser that was blocked after leaving it, said yes to when somebody has signed in there.
select pg_temp.q(76, format('studio.meet_code(null, %L, false)', pg_temp.code12(76)));
select pg_temp.q(null, pg_temp.leave_sql(85, 76, 'v one'));
select pg_temp.keep('v', pg_temp.say(null, 85, pg_temp.code22(1761), 'v two'));
select pg_temp.block(76, null, pg_temp.t('v'));
select pg_temp.q(79, format('studio.page_keep(%s)', pg_temp.hq(85)));
select pg_temp.q(76, pg_temp.set_sql(pg_temp.first_met(76), 'kept'));
select is(pg_temp.pile(76) -> 'talks' @> '[{"notes": [{"says": "v one"}]}]', false, 'the talk it begins is blocked as the browser was');
-- Whoever wrote for a shop leaves a line as themselves: a yes to it begins a talk with them, whatever the shop wrote.
select pg_temp.shop('w_shop', 80, 380);
select pg_temp.say(80, null, 'p_76', 'w one');
select pg_temp.page_for(80);
select pg_temp.q(80, pg_temp.leave_sql(null, 76, 'w two'));
select pg_temp.q(76, pg_temp.set_sql(pg_temp.first_met(76), 'kept'));
select is(pg_temp.pile(76) -> 'talks' @> '[{"name": "P80", "notes": [{"says": "w two"}]}, {"name": "w_shop", "notes": [{"says": "w one"}]}]', true, 'two talks: the shop''s and theirs');
-- What isn't heard tells nothing: not that the browser somebody blocked is a page's owner's, nor the other way round.
insert into auth.users (id, email, email_confirmed_at) select pg_temp.uid(n)::uuid, 'person' || n || '@studio.test', now() from generate_series(91, 110) n;
select pg_temp.page_for(n) from generate_series(91, 93) n;
select pg_temp.q(91, format('studio.link_make(%L, null, ''k_000000001911'', ''For few'', %L, ''{}'', null, null)', pg_temp.pid(291), pg_temp.code22(1911)));
select pg_temp.keep('x', pg_temp.say(null, 86, 'p_91', 'x one'));
select pg_temp.answer(91, null, pg_temp.t('x'), 'x two');
select pg_temp.keep('x2', pg_temp.say(92, null, pg_temp.code22(1911), 'x three'));
select pg_temp.block(91, null, pg_temp.t('x'));
select pg_temp.q(92, format('studio.page_keep(%s)', pg_temp.hq(86)));
update before set pile = pg_temp.pile(91);
select is((select t from jsonb_array_elements((select pile from before) -> 'talks') t where t ->> 'id' = pg_temp.t('x') ->> 'id'), (select t from jsonb_array_elements(pg_temp.pile(91) -> 'talks') t where t ->> 'id' = pg_temp.t('x') ->> 'id'), 'signing in at a browser that was blocked changes nothing for whoever blocked it');
select is(pg_temp.say(92, null, 'p_91', 'x four') ->> 'turn', 'theirs', 'whoever has a page writes as that');
select is(array[pg_temp.hears(91, 'x four'), pg_temp.flag(91, pg_temp.t('x')) = 'true'], array[true, true], 'and nobody is told that the two are one');
select pg_temp.keep('y', pg_temp.say(null, 87, 'p_91', 'y one'));
select pg_temp.answer(91, null, pg_temp.t('y'), 'y two');
select pg_temp.keep('y2', pg_temp.say(93, null, pg_temp.code22(1911), 'y three'));
select pg_temp.block(91, null, pg_temp.t('y2'));
select pg_temp.q(93, format('studio.page_keep(%s)', pg_temp.hq(87)));
select pg_temp.answer(93, null, pg_temp.t('y'), 'y four');
select is(array[pg_temp.hears(91, 'y four'), pg_temp.flag(91, pg_temp.t('y')) = 'false', (select t ->> 'username' is null from jsonb_array_elements(pg_temp.pile(91) -> 'talks') t where t ->> 'id' = pg_temp.t('y') ->> 'id')], array[true, true, true], 'a page that was blocked is still only a guest where it was one');
-- A line that leads to a page now says nothing about the guest who left it.
select pg_temp.q(91, format('studio.meet_code(null, %L, false)', pg_temp.code12(91)));
select pg_temp.q(null, pg_temp.leave_sql(88, 91, 'z one'));
select pg_temp.keep('z', pg_temp.say(null, 88, pg_temp.code22(1911), 'z two'));
select pg_temp.block(91, null, pg_temp.t('z'));
select pg_temp.page_for(94);
select pg_temp.q(94, format('studio.page_keep(%s)', pg_temp.hq(88)));
select pg_temp.q(91, pg_temp.set_sql(pg_temp.first_met(91), 'kept'));
select is((select t -> 'blocked' from jsonb_array_elements(pg_temp.pile(91) -> 'talks') t where t::text ~ 'z one'), 'false', 'nor that this guest was blocked');
-- Whom somebody blocked can always be let in again, however much was written since and whoever is gone.
select pg_temp.page_for(95);
select pg_temp.shop('aa_shop', 96, 396);
select pg_temp.joins(97, 'aa_shop');
select pg_temp.keep('aa', pg_temp.say(97, null, 'p_95', 'aa one'));
select pg_temp.block(95, null, pg_temp.t('aa'));
insert into studio.talks (account_id, from_hash, guest, name, to_name, last_n) select u.account_id, pg_temp.h(1000 + n), pg_temp.h(1000 + n), 'Many', 'P95', 1 from identity.usernames u, generate_series(1, 120) n where u.name = 'p_95';
insert into studio.messages (talk_id, n, side, says) select id, 1, 'writer', 'Many' from studio.talks where name = 'Many';
select is(array[(select count(*) from jsonb_array_elements(pg_temp.pile(95) -> 'talks')), (select count(*) from jsonb_array_elements(pg_temp.pile(95) -> 'talks') t where t -> 'blocked' = 'true')], array[101, 1]::bigint[], 'a hundred talks, and whom they blocked besides');
create temp table older as select pg_temp.q(95, format('studio.talk_pile(null, %L)', pg_temp.pile(95) ->> 'older')) as pile;
select is((select array[jsonb_array_length(pile -> 'talks'), (pile ->> 'older' is null)::int, (select count(distinct t ->> 'id') from jsonb_array_elements((pile -> 'talks') || (pg_temp.pile(95) -> 'talks')) t)] from older), array[20, 1, 121]::bigint[], 'then the rest of them, and nobody twice');
insert into studio.blocks (by_user, of_guest) select pg_temp.uid(95)::uuid, t.guest from studio.talks t where t.name = 'Many';
select is(array[jsonb_array_length(pg_temp.pile(95) -> 'talks'), (pg_temp.pile(95) ->> 'older' is null)::int], array[121, 1], 'however many somebody blocks, all of them can be let in again');
delete from studio.blocks where by_user = pg_temp.uid(95)::uuid and of_guest is not null;
delete from auth.users where id = pg_temp.uid(97)::uuid;
select is((select count(*)::int from studio.blocks where by_user = pg_temp.uid(95)::uuid), 0, 'who wrote for the shop is gone, and with the only talk the block');
select pg_temp.say(96, null, 'p_95', 'aa two');
select is(pg_temp.hears(95, 'aa two'), true, 'so the shop begins anew');
select pg_temp.joins(98, 'aa_shop');
select pg_temp.keep('aa3', pg_temp.say(98, null, 'p_95', 'aa three'));
select pg_temp.block(95, null, pg_temp.t('aa3'));
delete from auth.users where id = pg_temp.uid(98)::uuid;
select is((select array_agg(t -> 'blocked') from jsonb_array_elements(pg_temp.pile(95) -> 'talks') t where t ->> 'username' = 'aa_shop'), array['true']::jsonb[], 'while another talk shows it, it stands');
-- A page that was blocked and is deleted: what it wrote is there, and nothing says blocked.
select pg_temp.page_for(99);
select pg_temp.keep('ab', pg_temp.say(99, null, 'p_95', 'ab one'));
select pg_temp.answer(95, null, pg_temp.t('ab'), 'ab two');
select pg_temp.block(95, null, pg_temp.t('ab'));
select pg_temp.answer(99, null, pg_temp.t('ab'), 'ab three');
select pg_temp.q(99, format('identity.delete_account(%L, %L)', gen_random_uuid(), (select account_id from identity.usernames where name = 'p_99')));
select is(array[pg_temp.hears(95, 'ab three'), pg_temp.flag(95, pg_temp.t('ab')) = 'false'], array[true, true], 'with a page its block goes, and nothing stays behind unseen');
select pg_temp.answer(95, null, pg_temp.t('ab'), 'ab four');
select pg_temp.block(95, null, pg_temp.t('ab'));
select is(array[pg_temp.hears(95, 'ab three'), pg_temp.flag(95, pg_temp.t('ab')) = 'true'], array[true, true], 'blocked anew, what they read before stays');
-- The same for whoever wrote: a page they blocked, or a link, that is gone.
select pg_temp.page_for(102);
select pg_temp.keep('ad', pg_temp.say(103, null, 'p_102', 'ad one'));
select pg_temp.block(103, null, pg_temp.t('ad'));
select pg_temp.answer(102, null, pg_temp.t('ad'), 'ad two');
delete from studio.blocks where by_user = pg_temp.uid(103)::uuid;
select is(array[pg_temp.hears(103, 'ad two'), pg_temp.flag(103, pg_temp.t('ad')) = 'false'], array[true, true], 'on the other side too');
-- Two write for a shop, and only one of them was ever heard. When that one's sign-in goes, the shop is somebody new.
select pg_temp.page_for(104);
select pg_temp.shop('ae_shop', 105, 405);
select pg_temp.joins(106, 'ae_shop');
select pg_temp.keep('ae', pg_temp.say(106, null, 'p_104', 'ae one'));
select pg_temp.block(104, null, pg_temp.t('ae'));
select pg_temp.say(105, null, 'p_104', 'ae two');
select is(pg_temp.hears(104, 'ae two'), false, 'whoever writes for a shop that is blocked isn''t heard');
delete from auth.users where id = pg_temp.uid(106)::uuid;
select is(array[pg_temp.hears(104, 'ae two'), pg_temp.pile(104)::text ~ '"blocked": true'], array[true, false], 'no block is left that nobody can see');
-- Letting one in lets in nobody else: at a page, at a shop, and for whoever wrote.
select pg_temp.shop('af_shop', 107, 407);
select pg_temp.page_for(108);
create function pg_temp.both_held(who integer, at text) returns void language sql as $$
  select pg_temp.keep(at || n, pg_temp.say(n, null, at, at || ' one')), pg_temp.answer(who, null, pg_temp.t(at || n), 'Yes?'), pg_temp.block(who, null, pg_temp.t(at || n)), pg_temp.answer(n, null, pg_temp.t(at || n), at || ' held ' || n) from (values (109), (110)) v (n) $$;
select pg_temp.both_held(107, 'af_shop');
select pg_temp.both_held(108, 'p_108');
create temp table untouched as select ctid as at, id from studio.talks where id in ((pg_temp.t('af_shop110') ->> 'id')::uuid, (pg_temp.t('p_108110') ->> 'id')::uuid);
select is(array[pg_temp.hears(who, at || ' held'), pg_temp.block(who, null, pg_temp.t(at || 109), false) is null, pg_temp.hears(who, at || ' held 109'), pg_temp.hears(who, at || ' held 110')], array[false, false, true, false], at || ': one is let in and heard, the other isn''t')
from (values (107, 'af_shop'), (108, 'p_108')) v (who, at);
select is((select count(*)::int from studio.talks t join untouched u on u.id = t.id and u.at = t.ctid), 2, 'nor is anything changed of the other');
select is(array[pg_temp.block(who, null, pg_temp.t(at || 109)) is null, pg_temp.hears(who, at || ' held 109')], array[false, true], 'blocked again, what was read stays') from (values (107, 'af_shop'), (108, 'p_108')) v (who, at);
select pg_temp.keep('ag' || n, pg_temp.say(103, null, 'p_' || n, 'ag one')), pg_temp.block(103, null, pg_temp.t('ag' || n)), pg_temp.answer(n, null, pg_temp.t('ag' || n), 'ag held ' || n) from (values (104), (108)) v (n);
insert into untouched select ctid, id from studio.talks where id = (pg_temp.t('ag108') ->> 'id')::uuid;
select is(array[pg_temp.hears(103, 'ag held'), pg_temp.block(103, null, pg_temp.t('ag104'), false) is null, pg_temp.hears(103, 'ag held 104'), pg_temp.hears(103, 'ag held 108')], array[false, false, true, false], 'and the same for whoever wrote');
select is((select count(*)::int from studio.talks t join untouched u on u.id = t.id and u.at = t.ctid where t.id = (pg_temp.t('ag108') ->> 'id')::uuid), 1, 'nor is anything changed of their other one');
select is(array[pg_temp.block(103, null, pg_temp.t('ag104')) is null, pg_temp.hears(103, 'ag held 104')], array[false, true], 'blocked again, what was read stays');
-- Where each blocks the other, what one lets in is not let in for the other.
insert into auth.users (id, email, email_confirmed_at) select pg_temp.uid(n)::uuid, 'person' || n || '@studio.test', now() from generate_series(128, 129) n;
select pg_temp.keep('av' || n, pg_temp.say(n, null, 'p_108', 'av one')), pg_temp.answer(108, null, pg_temp.t('av' || n), 'av two'), pg_temp.block(108, null, pg_temp.t('av' || n)), pg_temp.block(n, null, pg_temp.t('av' || n)) from (values (128), (129)) v (n);
update studio.talks set owner_blocked = 1, writer_blocked = 1 where id in ((pg_temp.t('av128') ->> 'id')::uuid, (pg_temp.t('av129') ->> 'id')::uuid);
select pg_temp.block(108, null, pg_temp.t('av128'), false), pg_temp.block(129, null, pg_temp.t('av129'), false);
select is((select array[owner_blocked, writer_blocked] from studio.talks where id = (pg_temp.t('av' || n) ->> 'id')::uuid), marks, n || ' of two who block each other') from (values (128, array[null, 1]), (129, array[1, null])) v (n, marks);
-- Whoever wrote as a page that is gone is somebody in that talk alone: not the guest they are elsewhere, nor the page they make next.
insert into auth.users (id, email, email_confirmed_at) select pg_temp.uid(n)::uuid, 'person' || n || '@studio.test', now() from generate_series(111, 125) n;
create function pg_temp.page_goes(who integer, at text) returns void language sql as $$
  select pg_temp.q(who, format('identity.delete_account(%L, %L)', gen_random_uuid(), (select account_id from identity.usernames where name = at))) $$;
select pg_temp.page_for(n) from generate_series(111, 112) n;
select pg_temp.keep('ah', pg_temp.say(112, null, 'p_111', 'ah one'));
select pg_temp.answer(111, null, pg_temp.t('ah'), 'ah two');
select pg_temp.page_goes(112, 'p_112');
select pg_temp.block(111, null, pg_temp.t('ah'));
select is(array[pg_temp.say(112, null, 'p_111', 'ah three') ->> 'id' = pg_temp.t('ah') ->> 'id', pg_temp.hears(111, 'ah three')], array[true, false], 'without a page they go on there, and are blocked there');
select pg_temp.shop('ah_shop', 112, 412);
select pg_temp.say(112, null, 'p_111', 'ah four');
select is(array[pg_temp.hears(111, 'ah four'), pg_temp.flag(111, pg_temp.t('ah')) = 'true'], array[true, true], 'their next page is somebody else');
select pg_temp.keep('ai', pg_temp.say(113, null, 'p_111', 'ai one'));
select pg_temp.block(111, null, pg_temp.t('ai'));
select pg_temp.shop('ai_shop', 113, 413);
select pg_temp.keep('ai2', pg_temp.say(113, null, 'p_111', 'ai two'));
select pg_temp.page_goes(113, 'ai_shop');
select is(pg_temp.flags(111, 'ai', 'ai2'), 'tf', 'a shop that is gone doesn''t tell which guest wrote for it');
select pg_temp.page_for(n) from generate_series(114, 115) n;
select pg_temp.keep('aj', pg_temp.say(115, null, 'p_114', 'aj one'));
select pg_temp.page_goes(115, 'p_115');
select pg_temp.block(114, null, pg_temp.t('aj'));
select is((select count(*)::int from studio.blocks where by_user = pg_temp.uid(114)::uuid), 1, 'one block');
select pg_temp.page_goes(114, 'p_114');
select is((select count(*)::int from studio.blocks where by_user = pg_temp.uid(114)::uuid), 0, 'which goes with the only talk that shows it');
-- Whoever is blocked finds nothing else than whoever isn't: what they go on as, then the page they make.
create function pg_temp.finds(who integer) returns jsonb language sql as $$
  select jsonb_build_object('mine', pg_temp.q(who, 'studio.talk_mine(null, ''p_111'')') #> '{talk,notes}' is null, 'pile', (
    select jsonb_agg(jsonb_build_array(t -> 'turn', t -> 'blocked', jsonb_array_length(t -> 'notes')) order by t -> 'notes' #> '{0,says}') from jsonb_array_elements(pg_temp.pile(who) -> 'talks') t)) $$;
select pg_temp.keep('ak' || n, pg_temp.say(n, null, 'p_111', 'ak one')), pg_temp.answer(111, null, pg_temp.t('ak' || n), 'ak two') from (values (116), (117)) v (n);
select pg_temp.block(111, null, pg_temp.t('ak116'));
select pg_temp.shop('ak_shop' || n, n, 300 + n), pg_temp.say(n, null, 'p_111', 'ak three') from (values (116), (117)) v (n);
select is(pg_temp.finds(116), pg_temp.finds(117), 'for a shop');
select pg_temp.page_for(n) from (values (116), (117)) v (n);
select is(pg_temp.finds(116), pg_temp.finds(117), 'then with a page');
select is(pg_temp.say(116, null, 'p_111', 'ak four') - 'id' - 'last_at' - 'notes' - 'username' - 'name', pg_temp.say(117, null, 'p_111', 'ak four') - 'id' - 'last_at' - 'notes' - 'username' - 'name', 'and when they write as it');
select pg_temp.leaves(n, 'ak_shop' || n) from (values (116), (117)) v (n);
select is(pg_temp.finds(116), pg_temp.finds(117), 'and after they left the shop');
create temp table before_ak as select pg_temp.pile(111) as pile;
select pg_temp.answer(116, null, pg_temp.t('ak116'), 'ak five');
select is(pg_temp.pile(111), (select pile from before_ak), 'what is held back isn''t told by the order either');
-- Whoever blocked a shop and runs it now hears it, and no longer once they leave.
select pg_temp.shop('al_shop', 118, 418);
select pg_temp.page_for(119);
select pg_temp.keep('al', pg_temp.say(118, null, 'p_119', 'al one'));
select pg_temp.answer(119, null, pg_temp.t('al'), 'al two');
select pg_temp.block(119, null, pg_temp.t('al'));
select pg_temp.answer(118, null, pg_temp.t('al'), 'al three');
select pg_temp.joins(123, 'al_shop');
select pg_temp.say(123, null, 'p_119', 'al four');
select is(array[pg_temp.hears(119, 'al three'), pg_temp.pile(119)::text ~ '123'], array[false, false], 'whoever writes for it');
select pg_temp.joins(119, 'al_shop');
select is(pg_temp.hears(119, 'al four'), true, 'what others write for a shop is read by those who run it');
select is(array[pg_temp.hears(119, 'al three'), pg_temp.flag(119, pg_temp.t('al')) = 'true'], array[true, false], 'what a shop writes to those who run it is read');
select is((select count(*)::int from jsonb_array_elements(pg_temp.pile(119) -> 'talks') t where t ->> 'id' = pg_temp.t('al') ->> 'id'), 1, 'once');
select pg_temp.leaves(119, 'al_shop');
select is(array[pg_temp.hears(119, 'al three'), pg_temp.flag(119, pg_temp.t('al')) = 'true'], array[false, true], 'the block was only waiting');
select pg_temp.q(118, format('studio.link_make(%L, null, ''k_000000004181'', ''For few'', %L, ''{}'', null, null)', pg_temp.pid(418), pg_temp.code22(4181)));
select pg_temp.keep('ao', pg_temp.say(119, null, pg_temp.code22(4181), 'ao one'));
select pg_temp.block(119, null, pg_temp.t('ao'));
select pg_temp.joins(119, 'al_shop');
select is((select array_agg(t ->> 'blocked') from jsonb_array_elements(pg_temp.pile(119) -> 'talks') t where t ->> 'id' = pg_temp.t('ao') ->> 'id'), array['false'], 'the same behind a link: they read it as the shop now');
select pg_temp.leaves(119, 'al_shop');
select pg_temp.joins(119, 'al_shop');
select pg_temp.act(119, 'talk_throw', pg_temp.t('ao') ->> 'id');
select is(pg_temp.flag(119, pg_temp.t('ao')), null, 'and thrown away as the shop, it is gone');
select pg_temp.leaves(119, 'al_shop');
-- Whoever wrote throws it away, signed in or not.
select pg_temp.keep('aq', pg_temp.say(125, null, 'p_119', 'aq one')), pg_temp.keep('aq2', pg_temp.say(null, 89, 'p_119', 'aq two'));
select pg_temp.act(125, 'talk_throw', pg_temp.t('aq') ->> 'id'), pg_temp.q(null, format('studio.talk_throw(%s, %L)', pg_temp.hq(89), pg_temp.t('aq2') ->> 'id'));
select is(array[pg_temp.pile(125) -> 'talks', pg_temp.pile(null, 89) -> 'talks'], array['[]', '[]']::jsonb[], 'and it is out of their sight');
-- What is held back changes nothing in sight, whoever blocked: a shop, a browser, and somebody at a link.
select pg_temp.q(107, format('studio.link_make(%L, null, ''k_000000004071'', ''For few'', %L, ''{}'', null, null)', pg_temp.pid(407), pg_temp.code22(4071)));
update before set pile = pg_temp.pile(107);
select pg_temp.keep('ar', pg_temp.say(110, null, pg_temp.code22(4071), 'ar one'));
select is(pg_temp.pile(107), (select pile from before), 'a shop');
select pg_temp.keep('as', pg_temp.say(null, 90, 'p_119', 'as one')), pg_temp.keep('as2', pg_temp.say(null, 90, 'p_111', 'as two'));
select pg_temp.block(null, 90, pg_temp.t('as'));
update before set pile = pg_temp.pile(null, 90);
select pg_temp.answer(119, null, pg_temp.t('as'), 'as three');
select is(pg_temp.pile(null, 90), (select pile from before), 'a browser');
select pg_temp.keep('at', pg_temp.say(124, null, pg_temp.code22(4181), 'at one')), pg_temp.keep('at2', pg_temp.say(124, null, 'p_111', 'at two'));
select pg_temp.block(124, null, pg_temp.t('at'));
update before set pile = pg_temp.pile(124);
select pg_temp.answer(118, null, pg_temp.t('at'), 'at three');
select is(pg_temp.pile(124), (select pile from before), 'somebody at a link');
-- Whoever is blocked themselves keeps whom they block, whoever else goes.
select pg_temp.block(107, null, pg_temp.t('af_shop110'));
select pg_temp.block(110, null, pg_temp.t('ar'));
select pg_temp.say(125, null, pg_temp.code22(4071), 'ar two');
delete from auth.users where id = pg_temp.uid(125)::uuid;
select is(pg_temp.flag(110, pg_temp.t('ar')), 'true', 'their block stands where they see it');
-- A mark that a block left behind holds nothing back, neither from being read nor from being thrown away.
select pg_temp.keep('am', pg_temp.say(120, null, 'p_119', 'am one'));
update studio.talks set owner_blocked = 0 where id = (pg_temp.t('am') ->> 'id')::uuid;
select is(pg_temp.hears(119, 'am one'), true, 'read');
select pg_temp.act(119, 'talk_throw', pg_temp.t('am') ->> 'id');
select is(pg_temp.hears(119, 'am one'), false, 'and thrown away');
-- A line left as a page is a talk with that page, though the same person wrote as a guest before, and nobody is told so.
select pg_temp.q(111, format('studio.meet_code(null, %L, false)', pg_temp.code12(111)));
select pg_temp.say(121, null, 'p_111', 'an one');
select pg_temp.page_for(121);
select pg_temp.q(121, pg_temp.leave_sql(null, 111, 'an two'));
select pg_temp.q(111, pg_temp.set_sql(pg_temp.first_met(111), 'kept'));
select is(pg_temp.pile(111) -> 'talks' @> '[{"name": "P121", "notes": [{"says": "an two"}]}, {"username": null, "notes": [{"says": "an one"}]}]', true, 'two talks');
select pg_temp.page_for(122);
select pg_temp.say(122, null, 'p_111', 'ap one');
select pg_temp.page_goes(122, 'p_122');
select pg_temp.q(122, pg_temp.leave_sql(null, 111, 'ap two'));
select pg_temp.q(111, pg_temp.set_sql(pg_temp.first_met(111), 'kept'));
select is(pg_temp.pile(111) -> 'talks' @> '[{"notes": [{"says": "ap one"}]}, {"notes": [{"says": "ap two"}]}]', true, 'nor that a page that is gone and somebody without one are the same');
-- Only the first yes begins a talk, whatever becomes of the page that left the line.
insert into auth.users (id, email, email_confirmed_at) select pg_temp.uid(n)::uuid, 'person' || n || '@studio.test', now() from generate_series(126, 127) n;
create function pg_temp.many_yeses(who integer, between_them text) returns bigint language plpgsql as $$
declare
  met text;
begin
  perform pg_temp.q(who, pg_temp.leave_sql(null, 111, 'au ' || who));
  met := pg_temp.first_met(111);
  perform pg_temp.q(111, pg_temp.set_sql(met, 'kept'));
  execute between_them;
  perform pg_temp.q(111, pg_temp.set_sql(met, x)) from unnest(array['shown', 'kept', 'shown']) x;
  return (select count(*) from studio.talks where from_user = pg_temp.uid(who)::uuid);
end $$;
select pg_temp.page_for(126);
select is(pg_temp.many_yeses(126, 'select pg_temp.page_goes(126, ''p_126'')'), 1::bigint, 'one that is gone');
select is(pg_temp.many_yeses(127, 'select pg_temp.page_for(127)'), 1::bigint, 'or one that came since');
-- Nor does a refusal tell that they wrote: it is the same before and after.
select pg_temp.page_for(100);
select pg_temp.keep('ac', pg_temp.say(101, null, 'p_100', 'ac one'));
select pg_temp.block(101, null, pg_temp.t('ac'));
select pg_temp.keep('ac2', to_jsonb((pg_temp.err(101, pg_temp.send_sql(null, 'p_100', 'ac two')))[1:2] || (pg_temp.err(101, format('studio.talk_answer(null, %L, ''ac two'')', pg_temp.t('ac') ->> 'id')))[1:2]));
select pg_temp.answer(100, null, pg_temp.t('ac'), 'ac three');
select is(array[pg_temp.t('ac2'), to_jsonb((pg_temp.err(101, pg_temp.send_sql(null, 'p_100', 'ac two')))[1:2] || (pg_temp.err(101, format('studio.talk_answer(null, %L, ''ac two'')', pg_temp.t('ac') ->> 'id')))[1:2])], array['["HZB05", "blocked", "HZB05", "blocked"]', '["HZB05", "blocked", "HZB05", "blocked"]']::jsonb[], 'whoever blocks somebody isn''t told by a refusal that they answered');
update studio.settings set talks_new_per_hour = 5, talks_new_per_day = 20, talks_to_one_per_hour = 30;

-- G. Keeping what a browser made, and giving ---------------------------------------------------------------------------------------------------
-- Somebody with a page signs in where they had left a line before: the page that shows it learns of theirs.
select pg_temp.q(32, format('studio.meet_code(null, %L, false)', pg_temp.code12(32)));
select pg_temp.q(null, pg_temp.leave_sql(74, 32, 'You lent me a pump', name => 'Somebody'));
select pg_temp.q(32, pg_temp.set_sql(pg_temp.first_met(32), 'shown'));
select is(pg_temp.q(34, format('studio.page_keep(%s)', pg_temp.hq(74))), '{"kept": [], "purge": {"account": null, "names": ["p_32"], "directory": false}}', 'keeping says whose copies to clear');
select is((select array[m ->> 'name', m ->> 'username'] from jsonb_array_elements(pg_temp.met('p_32')) m), array['P34', 'p_34'], 'where they stand with their page from then on');
select is(pg_temp.q(34, format('studio.page_keep(%s)', pg_temp.hq(74))) #> '{purge,names}', '[]', 'once');
-- A gift: its end, its pictures, and whoever gives it.
select pg_temp.start(null, 75, 107, 'Pia', '{"gift": {"to": "Pia", "from": "Ann"}}');
select isnt(pg_temp.q(null, format('studio.page_get(%L, %s)', pg_temp.pid(107), pg_temp.hq(75))) ->> 'ends_at', null, 'a draft in a browser has an end');
insert into studio.stills (page_id, name) values (pg_temp.pid(107), pg_temp.sname(107));
select pg_temp.q(null, pg_temp.give_sql(75, 107, 107));
select is(pg_temp.q(null, format('studio.page_get(%L, %s)', pg_temp.pid(107), pg_temp.hq(75))) ->> 'ends_at', null, 'once it is a gift that waits, it has none');
select pg_temp.q(36, format('studio.page_keep(%s)', pg_temp.hq(75)));
select is((pg_temp.err(36, pg_temp.keep_sql(107, 0, 'pia')))[1:2], array['22023', 'own'], 'nobody keeps what they gave themselves');
select is(pg_temp.gift(107) -> 'found', 'true', 'and it still waits');
create temp table pia as select pg_temp.q(37, pg_temp.keep_sql(107, 0, 'pia')) as a;
select is((select a -> 'ok' from pia), 'true', 'Pia keeps it');
select is((select count(*)::int from studio.stills where page_id = pg_temp.pid(107)), 0, 'without the pictures of how its giver had it');
select is((select a -> 'stills' from pia), jsonb_build_array(pg_temp.sname(107)), 'whose copies are to be cleared');

-- H. A sign-in that is deleted -----------------------------------------------------------------------------------------------------------------
select pg_temp.q(1, pg_temp.send_sql(null, 'kay', 'Before I go', to_name => 'Kay''s bikes'));
delete from auth.users where id = pg_temp.uid(1)::uuid;
select is(pg_temp.pile(7) -> 'talks', '[]', 'what they wrote to others goes along');
select is((select count(*)::int from studio.talks t where from_user = pg_temp.uid(1)::uuid), 0, 'all of it');
delete from auth.users where id = pg_temp.uid(9)::uuid;
select is((select array[by_user::text, by_hash::text] from studio.gifts where page_id = pg_temp.pid(31)), array[null, null]::text[], 'a gift stays with whoever kept it');
select * from finish();
rollback;
