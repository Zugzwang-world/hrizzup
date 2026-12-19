-- Tests for migrations/*_identity_pages.sql, placements (docs/design/data-model.md, sections 4.5, 4.7 and 6.4): the order of a link's
-- elements after every move (exact orders, dense from 0), one element on two links with its own position and layout, layouts,
-- taking an element off a link, the draft revision (a for-you element's placement never raises it), a removed element that can't be
-- placed, the table's own checks (a placement never crosses pages), roles and replays. Run by the Database check on every pull request
-- against a fresh database; everything runs in a transaction that is rolled back.
begin;
create extension if not exists pgtap with schema extensions;
set local search_path = extensions, public;

select plan(61);

-- Runs one query as the app's own role, signed in as `account` (null: nobody), with `api_key` as the key that signed the
-- request (null: none), and gives back its one value as text.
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

-- What a query as the app's role fails with: {SQLSTATE, detail, hint}, or {ok, null, null}.
create function pg_temp.refusal(account text, api_key text, query text)
returns text[]
language plpgsql
as $$
declare
  state text;
  info text;
  hint text;
begin
  perform pg_temp.as_app(account, api_key, query);
  return array['ok', null, null];
exception when others then
  get stacked diagnostics state = returned_sqlstate, info = pg_exception_detail, hint = pg_exception_hint;
  reset role;
  perform set_config('hrizzup.api_key', '', true);
  return array[state, nullif(info, ''), nullif(hint, '')];
end;
$$;

-- The SQLSTATE, a slash and the constraint a statement fails with ('ok' when it doesn't): for the table's own checks.
create function pg_temp.refused_by(query text)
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
  return sqlstate || '/' || coalesce(cn, '');
end;
$$;

create function pg_temp.uid(n integer)
returns text
language sql
as $$ select '00000000-0000-4000-8000-0000000b' || lpad(n::text, 4, '0') $$;

create function pg_temp.req(n integer)
returns text
language sql
as $$ select '00000000-0000-4000-8000-' || lpad(n::text, 12, '0') $$;

-- Sign-in `who` runs one call (a query with a jsonb value) as the app's role: its answer.
create function pg_temp.q(who integer, query text)
returns jsonb
language sql
as $$ select pg_temp.as_app(pg_temp.uid(who), null, 'select (' || query || ')::text')::jsonb $$;

-- What it fails with: {SQLSTATE, detail, hint}, or {ok, null, null}.
create function pg_temp.err(who integer, query text)
returns text[]
language sql
as $$ select pg_temp.refusal(pg_temp.uid(who), null, 'select (' || query || ')::text') $$;

create function pg_temp.code(who integer, query text)
returns text
language sql
as $$ select (pg_temp.err(who, query))[1] $$;

-- A fresh request ID as SQL text.
create function pg_temp.rid()
returns text
language sql
as $$ select quote_literal(gen_random_uuid()::text) $$;

insert into auth.users (id, email, email_confirmed_at)
select pg_temp.uid(n)::uuid, 'person' || n || '@identity-placements.test', now() from generate_series(1, 6) n;
update identity.settings set accounts_per_day_max = 100, owned_accounts_max = 100;

create temporary table fx (name text primary key, id uuid) on commit drop;
create function pg_temp.f(name text)
returns text
language sql
as $$ select fx.id::text from fx where fx.name = f.name $$;

-- Sign-in 1 owns the business "place_shop" (page `page`, root link `root`); sign-in 2 is its admin and sign-in 3 its editor
-- (added directly); sign-in 4 is a stranger. Sign-in 5 owns "place_other" (`page2`, `root2`), another page.
create temporary table made on commit drop as
  select 1 as n, pg_temp.q(1, format('identity.create_account(%L, %L, %L, %L)', pg_temp.req(1), 'business', 'place_shop', 'Place Shop')) as a
  union all select 2, pg_temp.q(5, format('identity.create_account(%L, %L, %L, %L)', pg_temp.req(2), 'business', 'place_other', 'Place Other'));
insert into fx
select 'acct', (a #>> '{account,id}')::uuid from made where n = 1
union all select 'page', (a #>> '{page,id}')::uuid from made where n = 1
union all select 'root', (a #>> '{root_link,id}')::uuid from made where n = 1
union all select 'page2', (a #>> '{page,id}')::uuid from made where n = 2
union all select 'root2', (a #>> '{root_link,id}')::uuid from made where n = 2;
insert into identity.account_members (account_id, account_kind, user_id, role)
values (pg_temp.f('acct')::uuid, 'business', pg_temp.uid(2)::uuid, 'admin'),
       (pg_temp.f('acct')::uuid, 'business', pg_temp.uid(3)::uuid, 'editor');
create temporary table second on commit drop as
  select (pg_temp.q(1, format('identity.add_link(%s, %L, %L, %L, true)', pg_temp.rid(), pg_temp.f('page'), 'second', 'Second')) #>> '{link,id}')::uuid as id;
insert into fx select 'second', id from second;

-- The elements this file adds, by the name its key ends with (audio/<name>).
create temporary table els (n text primary key, id uuid) on commit drop;

-- Sign-in `who` adds the element audio/<name> to `page` (default: the first page's), on `link` (default: its root).
create function pg_temp.add(name text, kind text default 'for_visitors', link text default null, who integer default 1, page text default null)
returns void
language plpgsql
as $$
declare
  ans jsonb;
begin
  ans := pg_temp.q(who, format('identity.add_element(%s, %L, %L, 1, %L, null, %L, null)', pg_temp.rid(),
                               coalesce(page, pg_temp.f('page')), 'audio/' || name, kind, link));
  insert into els values (name, (ans #>> '{element,id}')::uuid);
end;
$$;

create function pg_temp.id(name text)
returns text
language sql
as $$ select e.id::text from els e where e.n = id.name $$;

-- Sign-in `who` puts an element on a link before another (null: last); the answer.
create function pg_temp.place(link text, name text, before_name text default null, who integer default 1)
returns jsonb
language sql
as $$
  select pg_temp.q(who, format('identity.place_element(%s, %L, %L, %L)', pg_temp.rid(), pg_temp.f(link), pg_temp.id(name), pg_temp.id(before_name)))
$$;
create function pg_temp.place_err(link text, name text, before_name text default null, who integer default 1)
returns text[]
language sql
as $$
  select pg_temp.err(who, format('identity.place_element(%s, %L, %L, %L)', pg_temp.rid(), pg_temp.f(link), pg_temp.id(name), pg_temp.id(before_name)))
$$;
create function pg_temp.unplace(link text, name text, who integer default 1)
returns jsonb
language sql
as $$ select pg_temp.q(who, format('identity.unplace_element(%s, %L, %L)', pg_temp.rid(), pg_temp.f(link), pg_temp.id(name))) $$;

-- The element names on a link, in position order, and their positions.
create function pg_temp.order_of(link text)
returns text
language sql
as $$
  select coalesce(string_agg(substr(e.element_key, 7), ' ' order by p.position), '')
  from identity.placements p join identity.page_elements e on e.id = p.element_id where p.link_id = pg_temp.f(link)::uuid
$$;
create function pg_temp.positions(link text)
returns text
language sql
as $$ select coalesce(string_agg(p.position::text, ',' order by p.position), '') from identity.placements p where p.link_id = pg_temp.f(link)::uuid $$;

create function pg_temp.layout_of(link text, name text)
returns jsonb
language sql
as $$ select p.layout from identity.placements p where p.link_id = pg_temp.f(link)::uuid and p.element_id = pg_temp.id(name)::uuid $$;

create function pg_temp.draft_revision(page text default null)
returns integer
language sql
as $$ select p.draft_revision from identity.pages p where p.id = coalesce(page, pg_temp.f('page'))::uuid $$;

-- A draft revision remembered between two statements.
create temporary table mark (v integer) on commit drop;
insert into mark values (0);

-- Order ---------------------------------------------------------------------------------------------------------------------

select pg_temp.add(n) from unnest(array['a', 'b', 'c', 'd', 'e']) n;
select is(pg_temp.order_of('root') || ' / ' || pg_temp.positions('root'), 'a b c d e / 0,1,2,3,4', 'five elements on the root link, in order');

select pg_temp.place('root', 'b');
select is(pg_temp.order_of('root') || ' / ' || pg_temp.positions('root'), 'a c d e b / 0,1,2,3,4', 'moving b to the end gives a c d e b, dense');
select pg_temp.place('root', 'd', 'a');
select is(pg_temp.order_of('root') || ' / ' || pg_temp.positions('root'), 'd a c e b / 0,1,2,3,4', 'then d before a gives d a c e b');
select pg_temp.place('root', 'a', 'b');
select is(pg_temp.order_of('root') || ' / ' || pg_temp.positions('root'), 'd c e a b / 0,1,2,3,4', 'then a before b gives d c e a b');
select pg_temp.unplace('root', 'c');
select is(pg_temp.order_of('root') || ' / ' || pg_temp.positions('root'), 'd e a b / 0,1,2,3', 'then taking c off gives d e a b, dense');
select pg_temp.place('root', 'b');
select is(pg_temp.order_of('root') || ' / ' || pg_temp.positions('root'), 'd e a b / 0,1,2,3', 'moving the last element to the end leaves the order as it is');
select pg_temp.place('root', 'd');
select is(pg_temp.order_of('root') || ' / ' || pg_temp.positions('root'), 'e a b d / 0,1,2,3', 'moving the first to the end');
select pg_temp.place('root', 'd', 'e');
select is(pg_temp.order_of('root') || ' / ' || pg_temp.positions('root'), 'd e a b / 0,1,2,3', 'and back before the first (position 0)');
select pg_temp.place('root', 'c', 'a');
select is(pg_temp.order_of('root') || ' / ' || pg_temp.positions('root'), 'd e c a b / 0,1,2,3,4', 'an element that was taken off comes back where it is put');

-- The answer
create temporary table placed on commit drop as select pg_temp.place('root', 'c') as a;
select is(
  (select array_agg(k order by k) from placed, jsonb_object_keys(placed.a) k),
  array['link_id', 'page', 'placements', 'purge'],
  'the answer holds the link, the element IDs in order, the page''s draft revision and the purge list'
);
select is(
  (select a -> 'purge' from placed),
  jsonb_build_object('account', null, 'names', '[]'::jsonb, 'directory', false),
  '... the purge clearing nothing, as for any draft change'
);
create temporary table moved on commit drop as select pg_temp.place('root', 'c', 'd') as a;
select is(
  (select a -> 'placements' from moved),
  (select jsonb_agg(p.element_id order by p.position) from identity.placements p where p.link_id = pg_temp.f('root')::uuid),
  '... the IDs being the link''s elements in position order'
);
select is(pg_temp.order_of('root'), 'c d e a b', '(c is first now)');

-- Placing an element before itself changes nothing, not even the draft revision.
update mark set v = pg_temp.draft_revision();
select pg_temp.place('root', 'a', 'a');
select is(pg_temp.order_of('root') || ' / ' || pg_temp.draft_revision()::text, 'c d e a b / ' || (select v from mark)::text,
          'an element placed before itself changes nothing, and the draft revision stays');

-- Refusals
select is(
  pg_temp.err(1, format('identity.place_element(%s, %L, %L, %L)', pg_temp.rid(), pg_temp.f('root'), pg_temp.id('a'), '00000000-0000-4000-8000-000000000099')),
  array['P0002', null, null],
  'a "before" that isn''t an element gives P0002'
);
select pg_temp.add('onwork', link => pg_temp.f('second'));
select is(pg_temp.place_err('root', 'a', 'onwork'), array['P0002', null, null], 'a "before" element that isn''t on this link gives P0002');
select pg_temp.add('foreign', 'for_visitors', null, 5, pg_temp.f('page2'));
select is(pg_temp.place_err('root', 'foreign'), array['P0002', null, null], 'an element of another page gives P0002');
select is(
  pg_temp.err(1, format('identity.place_element(%s, %L, %L, null)', pg_temp.rid(), pg_temp.f('root2'), pg_temp.id('a'))), array['P0002', null, null],
  'a link of another page gives P0002'
);
select is(
  pg_temp.err(1, format('identity.place_element(%s, %L, %L, null)', pg_temp.rid(), '00000000-0000-4000-8000-000000000099', pg_temp.id('a'))),
  array['P0002', null, null],
  'and a link that isn''t there gives P0002'
);
select is(pg_temp.order_of('root'), 'c d e a b', 'and none of those moved anything');

-- One element on two links, each time at its own position and with its own layout.
select is(pg_temp.order_of('second'), 'onwork', 'the second link holds one element');
select pg_temp.place('second', 'a');
select is(pg_temp.order_of('root') || ' | ' || pg_temp.order_of('second'), 'c d e a b | onwork a', 'an element may be on two links at once');
select is(pg_temp.positions('root') || ' | ' || pg_temp.positions('second'), '0,1,2,3,4 | 0,1', '... each link dense');
select is(
  (select (pg_temp.q(1, format('identity.set_placement_layout(%s, %L, %L, %L::jsonb)', pg_temp.rid(), pg_temp.f('root'), pg_temp.id('a'), '{"width": 2, "region": "main"}'))) #>> '{page,draft_revision}')::integer,
  pg_temp.draft_revision(),
  'setting a layout answers the page''s draft revision'
);
select pg_temp.q(1, format('identity.set_placement_layout(%s, %L, %L, %L::jsonb)', pg_temp.rid(), pg_temp.f('second'), pg_temp.id('a'), '{"width": 1}'));
select is(
  array[pg_temp.layout_of('root', 'a'), pg_temp.layout_of('second', 'a')],
  array['{"width": 2, "region": "main"}'::jsonb, '{"width": 1}'::jsonb],
  'each placement has its own layout'
);
select pg_temp.place('second', 'a', 'onwork');
select is(pg_temp.order_of('root') || ' | ' || pg_temp.order_of('second'), 'c d e a b | a onwork', 'moving it on one link leaves the other as it was');
select is(
  array[pg_temp.layout_of('root', 'a'), pg_temp.layout_of('second', 'a')],
  array['{"width": 2, "region": "main"}'::jsonb, '{"width": 1}'::jsonb],
  '... and a move keeps its layout'
);
select is(
  (select array_agg(k order by k) from jsonb_object_keys(pg_temp.q(1, format('identity.set_placement_layout(%s, %L, %L, %L::jsonb)', pg_temp.rid(), pg_temp.f('root'), pg_temp.id('a'), '{}'))) k),
  array['element_id', 'link_id', 'page', 'purge'],
  'the layout call answers the link, the element, the draft revision and the purge list, and not the layout'
);
select is(pg_temp.layout_of('root', 'a'), '{}'::jsonb, '(it set the layout to an empty object)');
select pg_temp.unplace('second', 'a');
select is(pg_temp.order_of('root') || ' | ' || pg_temp.order_of('second'), 'c d e a b | onwork', 'taking it off one link leaves it on the other');
select pg_temp.place('root', 'a', 'c');
select is(pg_temp.order_of('root'), 'a c d e b', '(a moved to the front)');

-- Layouts: an object of at most 2,048 bytes.
create function pg_temp.layout_size(bytes integer)
returns text
language sql
as $$ select jsonb_build_object('k', repeat('x', bytes - octet_length(jsonb_build_object('k', '')::text)))::text $$;
select is(octet_length(pg_temp.layout_size(2048)), 2048, '(the test''s own measure: its layout is exactly 2,048 bytes)');
select is(
  (select array_agg((pg_temp.err(1, format('identity.set_placement_layout(%s, %L, %L, %L::jsonb)', pg_temp.rid(), pg_temp.f('root'), pg_temp.id('a'), l)))[1] order by o)
   from unnest(array[pg_temp.layout_size(2049), '[]', '"x"', '1', 'null']) with ordinality as t(l, o)),
  array['22023', '22023', '22023', '22023', '22023'],
  'a layout of 2,049 bytes, an array, a string, a number or JSON null gives 22023'
);
select is(
  pg_temp.err(1, format('identity.set_placement_layout(%s, %L, %L, null)', pg_temp.rid(), pg_temp.f('root'), pg_temp.id('a'))), array['22023', null, null],
  'no layout gives 22023'
);
select is(
  (pg_temp.err(1, format('identity.set_placement_layout(%s, %L, %L, %L::jsonb)', pg_temp.rid(), pg_temp.f('root'), pg_temp.id('a'), pg_temp.layout_size(2048))))[1],
  'ok',
  'a layout of exactly 2,048 bytes is accepted'
);
select is(
  pg_temp.refused_by(format('update identity.placements set layout = %L::jsonb where element_id = %L', pg_temp.layout_size(2049), pg_temp.id('a'))),
  '23514/placements_layout',
  'and the table refuses one of 2,049 bytes by itself (placements_layout)'
);
select is(
  (pg_temp.err(1, format('identity.set_placement_layout(%s, %L, %L, %L::jsonb)', pg_temp.rid(), pg_temp.f('second'), pg_temp.id('a'), '{"w": 1}')))[1],
  'P0002',
  'a layout for an element that isn''t on that link gives P0002'
);
select is(
  (pg_temp.err(1, format('identity.set_placement_layout(%s, %L, %L, %L::jsonb)', pg_temp.rid(), pg_temp.f('root2'), pg_temp.id('a'), '{"w": 1}')))[1],
  'P0002',
  'and one on a link of another page gives P0002'
);

-- Taking an element off a link
select is(
  (select array_agg(k order by k) from jsonb_object_keys(pg_temp.unplace('root', 'e')) k),
  array['link_id', 'page', 'placements', 'purge'],
  'taking an element off a link answers as placing does'
);
select is(pg_temp.order_of('root') || ' / ' || pg_temp.positions('root'), 'a c d b / 0,1,2,3', '... and the link is dense');
select is(
  (select count(*)::integer from identity.page_elements e where e.id = pg_temp.id('e')::uuid), 1, '... the element stays on the page'
);
select is(
  pg_temp.err(1, format('identity.unplace_element(%s, %L, %L)', pg_temp.rid(), pg_temp.f('root'), pg_temp.id('e'))), array['P0002', null, null],
  'taking off one that isn''t on the link gives P0002'
);
select pg_temp.place('root', 'e');

-- Draft revisions: a for-you element's placement never raises it, a public one's does.
select pg_temp.add('mine', 'for_you', link => pg_temp.f('second'));
update mark set v = pg_temp.draft_revision();
select pg_temp.place('second', 'mine');
select pg_temp.q(1, format('identity.set_placement_layout(%s, %L, %L, %L::jsonb)', pg_temp.rid(), pg_temp.f('second'), pg_temp.id('mine'), '{"w": 3}'));
select pg_temp.place('second', 'mine', 'onwork');
select pg_temp.unplace('second', 'mine');
select is(pg_temp.draft_revision(), (select v from mark), 'placing, laying out, moving and unplacing a for-you element never raise the draft revision');
select pg_temp.place('second', 'onwork', 'onwork');
select pg_temp.place('second', 'onwork');
select is(pg_temp.draft_revision(), (select v from mark) + 1, 'moving a public element raises it by one');
select pg_temp.unplace('second', 'onwork');
select is(pg_temp.draft_revision(), (select v from mark) + 2, 'taking one off a link raises it by one');
select pg_temp.q(1, format('identity.set_placement_layout(%s, %L, %L, %L::jsonb)', pg_temp.rid(), pg_temp.f('root'), pg_temp.id('a'), '{"w": 5}'));
select is(pg_temp.draft_revision(), (select v from mark) + 3, 'and so does a layout');

-- A removed element can't be placed
select pg_temp.add('r', 'for_visitors', null, 5, pg_temp.f('page2'));
select pg_temp.q(5, format('identity.publish(%s, %L, %s)', pg_temp.rid(), pg_temp.f('page2'), pg_temp.draft_revision(pg_temp.f('page2'))));
select pg_temp.q(5, format('identity.remove_element(%s, %L)', pg_temp.rid(), pg_temp.id('r')));
select is(
  (select e.removed_at is not null from identity.page_elements e where e.id = pg_temp.id('r')::uuid), true, 'a live element that was removed is marked removed'
);
select is(
  pg_temp.err(5, format('identity.place_element(%s, %L, %L, null)', pg_temp.rid(), pg_temp.f('root2'), pg_temp.id('r'))), array['HZI10', 'removed', null],
  'placing it gives HZI10 removed'
);
select is(
  (select count(*)::integer from identity.placements p where p.element_id = pg_temp.id('r')::uuid), 0, '... and it stays off every link'
);

-- The table's own rules
select is(
  pg_temp.refused_by(format('insert into identity.placements (link_id, element_id, page_id, position) values (%L, %L, %L, 9)',
                            pg_temp.f('root'), pg_temp.id('foreign'), pg_temp.f('page'))),
  '23503/placements_element',
  'a placement of another page''s element on this page''s link, by a direct insert, is refused (placements_element)'
);
select is(
  pg_temp.refused_by(format('insert into identity.placements (link_id, element_id, page_id, position) values (%L, %L, %L, 9)',
                            pg_temp.f('root'), pg_temp.id('foreign'), pg_temp.f('page2'))),
  '23503/placements_link',
  '... and with the other page named, the link is refused (placements_link)'
);
select is(
  pg_temp.refused_by(format('insert into identity.placements (link_id, element_id, page_id, position) values (%L, %L, %L, 0)',
                            pg_temp.f('root'), pg_temp.id('mine'), pg_temp.f('page'))),
  '23505/placements_order',
  'two placements at one position of a link are refused (placements_order)'
);
select is(
  pg_temp.refused_by(format('insert into identity.placements (link_id, element_id, page_id, position) values (%L, %L, %L, -1)',
                            pg_temp.f('root'), pg_temp.id('mine'), pg_temp.f('page'))),
  '23514/placements_position',
  'and a negative position (placements_position)'
);
select is(
  pg_temp.refused_by(format('insert into identity.placements (link_id, element_id, page_id, position) values (%L, %L, %L, 7)',
                            pg_temp.f('root'), pg_temp.id('a'), pg_temp.f('page'))),
  '23505/placements_pkey',
  'an element twice on one link is refused (the primary key)'
);

-- Roles and replays
select is(
  array[(pg_temp.place_err('root', 'b', 'a', 2))[1], (pg_temp.place_err('root', 'b', 'a', 3))[1], (pg_temp.place_err('root', 'b', 'a', 4))[1],
        (pg_temp.refusal(null, null, format('select identity.place_element(%s, %L, %L, null)::text', pg_temp.rid(), pg_temp.f('root'), pg_temp.id('b'))))[1],
        (pg_temp.refusal(pg_temp.uid(1), '00000000-0000-4000-8000-0000000c0001', format('select identity.place_element(%s, %L, %L, null)::text', pg_temp.rid(), pg_temp.f('root'), pg_temp.id('b'))))[1]],
  array['ok', 'ok', '42501', '42501', '42501'],
  'an admin and an editor may place an element; a stranger, nobody signed in and a key get 42501'
);
select is(pg_temp.order_of('root'), 'b a c d e', '(and only the allowed ones moved it)');
select is(
  (pg_temp.err(4, format('identity.unplace_element(%s, %L, %L)', pg_temp.rid(), pg_temp.f('root'), pg_temp.id('b'))))[1], '42501',
  'a stranger can''t take one off either'
);
select is(
  (pg_temp.err(4, format('identity.set_placement_layout(%s, %L, %L, %L::jsonb)', pg_temp.rid(), pg_temp.f('root'), pg_temp.id('b'), '{}')))[1], '42501',
  'or lay one out'
);
create temporary table first_try on commit drop as
  select pg_temp.q(1, format('identity.place_element(%L, %L, %L, %L)', pg_temp.req(700), pg_temp.f('root'), pg_temp.id('e'), pg_temp.id('b'))) as a;
select pg_temp.place('root', 'c', 'b');
select is(
  pg_temp.q(1, format('identity.place_element(%L, %L, %L, %L)', pg_temp.req(700), pg_temp.f('root'), pg_temp.id('e'), pg_temp.id('b'))) = (select a from first_try),
  true,
  'the same request ID answers the same, even after the order has changed since'
);
select is(pg_temp.order_of('root'), 'e c b a d', '... and moves nothing again');
select is(
  pg_temp.err(1, format('identity.place_element(%L, %L, %L, %L)', pg_temp.req(700), pg_temp.f('root'), pg_temp.id('a'), pg_temp.id('b'))),
  array['HZC01', null, null],
  'another input under that request ID is refused (HZC01)'
);

select * from finish();
rollback;
