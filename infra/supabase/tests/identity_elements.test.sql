-- Tests for migrations/*_identity_pages.sql, elements (docs/design/data-model.md, sections 4.6 to 4.8, 6.2 and 6.5): adding an element
-- (where it lands, key and version shapes, kinds), the settings envelope (names, sizes, the safe CSS values), the page's element
-- limit, update_element (revisions, the draft revision, switching a live element between for-you and public), removing (an element
-- the live version doesn't show is deleted at once, one it shows stays live until the next publish), and set_shown. Run by the
-- Database check on every pull request against a fresh database; everything runs in a transaction that is rolled back.
begin;
create extension if not exists pgtap with schema extensions;
set local search_path = extensions, public;

select plan(111);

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
select pg_temp.uid(n)::uuid, 'person' || n || '@identity-elements.test', now() from generate_series(1, 6) n;
update identity.settings set accounts_per_day_max = 100, owned_accounts_max = 100;

create temporary table fx (name text primary key, id uuid) on commit drop;
create function pg_temp.f(name text)
returns text
language sql
as $$ select fx.id::text from fx where fx.name = f.name $$;

-- Sign-in 1 owns the business "shop_one" (page `page`, root link `root`); sign-in 2 is its admin and sign-in 3 its editor
-- (added directly); sign-in 4 is a stranger. Sign-in 5 owns "shop_two" (`page2`) and sign-in 6 "shop_three" (`page3`).
create temporary table made on commit drop as
  select 1 as n, pg_temp.q(1, format('identity.create_account(%L, %L, %L, %L)', pg_temp.req(1), 'business', 'shop_one', 'Shop One')) as a
  union all select 2, pg_temp.q(5, format('identity.create_account(%L, %L, %L, %L)', pg_temp.req(2), 'business', 'shop_two', 'Shop Two'))
  union all select 3, pg_temp.q(6, format('identity.create_account(%L, %L, %L, %L)', pg_temp.req(3), 'business', 'shop_three', 'Shop Three'));
insert into fx
select 'acct', (a #>> '{account,id}')::uuid from made where n = 1
union all select 'page', (a #>> '{page,id}')::uuid from made where n = 1
union all select 'root', (a #>> '{root_link,id}')::uuid from made where n = 1
union all select 'page2', (a #>> '{page,id}')::uuid from made where n = 2
union all select 'page3', (a #>> '{page,id}')::uuid from made where n = 3;
insert into identity.account_members (account_id, account_kind, user_id, role)
values (pg_temp.f('acct')::uuid, 'business', pg_temp.uid(2)::uuid, 'admin'),
       (pg_temp.f('acct')::uuid, 'business', pg_temp.uid(3)::uuid, 'editor');
insert into fx select 'root2', l.id from identity.links l where l.page_id = pg_temp.f('page2')::uuid and l.slug is null;

-- The elements this file adds, by the name its key ends with (audio/<name>), and the answer that made each.
create temporary table els (n text primary key, id uuid, ans jsonb) on commit drop;

-- Sign-in `who` adds the element audio/<name> to `page` (default: shop one's), on `link` (default: its root), before `before_name`.
create function pg_temp.add(name text, kind text default 'for_visitors', link text default null, before_name text default null,
                            settings text default null, who integer default 1, page text default null)
returns jsonb
language plpgsql
as $$
declare
  ans jsonb;
begin
  ans := pg_temp.q(who, format('identity.add_element(%s, %L, %L, 1, %L, %L::jsonb, %L, %L)', pg_temp.rid(),
                               coalesce(page, pg_temp.f('page')), 'audio/' || name, kind, settings, link,
                               (select e.id from els e where e.n = before_name)));
  insert into els values (name, (ans #>> '{element,id}')::uuid, ans);
  return ans;
end;
$$;

-- What `who` is refused with, or `{ok, null, null}`, when it adds an element with this key, kind, version (SQL text) and
-- settings to `page` (default: shop one's). Nothing is remembered.
create function pg_temp.add_err(key text, kind text default 'for_visitors', version text default '1', settings text default null,
                                who integer default 1, page text default null)
returns text[]
language sql
as $$
  select pg_temp.err(who, format('identity.add_element(%s, %L, %L, %s, %L, %L::jsonb, null, null)', pg_temp.rid(),
                                 coalesce(page, pg_temp.f('page')), key, version, kind, settings))
$$;

-- The element names on a link, in position order, and their positions.
create function pg_temp.order_of(link text)
returns text
language sql
as $$
  select coalesce(string_agg(substr(e.element_key, 7), ' ' order by p.position), '')
  from identity.placements p join identity.page_elements e on e.id = p.element_id where p.link_id = link::uuid
$$;
create function pg_temp.positions(link text)
returns text
language sql
as $$ select coalesce(string_agg(p.position::text, ',' order by p.position), '') from identity.placements p where p.link_id = link::uuid $$;

create function pg_temp.id(name text)
returns text
language sql
as $$ select e.id::text from els e where e.n = id.name $$;

create function pg_temp.draft_revision(page text default null)
returns integer
language sql
as $$ select p.draft_revision from identity.pages p where p.id = coalesce(page, pg_temp.f('page'))::uuid $$;

create function pg_temp.revision(name text)
returns integer
language sql
as $$ select e.revision from identity.page_elements e where e.id = pg_temp.id(name)::uuid $$;

-- Sign-in 1 changes an element, from the revision it has now (or the one given, as SQL text: `null` for none).
create function pg_temp.upd(name text, changes text, revision text default null, who integer default 1)
returns jsonb
language sql
as $$
  select pg_temp.q(who, format('identity.update_element(%s, %L, %s, %L::jsonb)', pg_temp.rid(), pg_temp.id(name),
                               coalesce(revision, pg_temp.revision(name)::text), changes))
$$;
create function pg_temp.upd_err(name text, changes text, revision text default null)
returns text[]
language sql
as $$
  select pg_temp.err(1, format('identity.update_element(%s, %L, %s, %L::jsonb)', pg_temp.rid(), pg_temp.id(name),
                               coalesce(revision, pg_temp.revision(name)::text), changes))
$$;

-- Sign-in `who` publishes the page as it is now.
create function pg_temp.publish(who integer default 1, page text default null)
returns jsonb
language sql
as $$
  select pg_temp.q(who, format('identity.publish(%s, %L, %s)', pg_temp.rid(), coalesce(page, pg_temp.f('page')),
                               pg_temp.draft_revision(page)))
$$;

-- What a visitor gets at an address (nobody signed in).
create function pg_temp.visit(username text default 'shop_one', link text default null)
returns jsonb
language sql
as $$ select pg_temp.as_app(null, null, format('select identity.public_page(%L, %L)::text', username, link))::jsonb $$;

-- The element names of a visit, in order.
create function pg_temp.seen(username text default 'shop_one', link text default null)
returns text
language sql
as $$
  select coalesce(string_agg(substr(x ->> 'element', 7), ' ' order by o), '')
  from jsonb_array_elements(pg_temp.visit(username, link) -> 'elements') with ordinality as t(x, o)
$$;

-- Removes (through the call) every element with this key, so the links stay dense.
create function pg_temp.clear(key text, who integer default 1)
returns void
language sql
as $$
  select pg_temp.q(who, format('identity.remove_element(%s, %L)', pg_temp.rid(), e.id)) from identity.page_elements e where e.element_key = key
$$;

-- A draft revision remembered between two statements.
create temporary table mark (v integer) on commit drop;
insert into mark values (0);

-- add_element -----------------------------------------------------------------------------------------------------

select pg_temp.add('a');
select pg_temp.add('b');
select pg_temp.add('c');
select is(pg_temp.order_of(pg_temp.f('root')), 'a b c', 'elements added without a place land at the end of the root link, in order');
select is(pg_temp.positions(pg_temp.f('root')), '0,1,2', '... at positions 0 to n-1');

select pg_temp.add('d', before_name => 'b');
select is(pg_temp.order_of(pg_temp.f('root')), 'a d b c', 'an element added before another goes before it');
select is(pg_temp.positions(pg_temp.f('root')), '0,1,2,3', '... and the link stays dense');

create temporary table work_link on commit drop as
  select pg_temp.q(1, format('identity.add_link(%s, %L, %L, %L, %L)', pg_temp.rid(), pg_temp.f('page'), 'work', 'Work', true)) as a;
insert into fx select 'work', (a #>> '{link,id}')::uuid from work_link;
select pg_temp.add('e', link => pg_temp.f('work'));
select is(pg_temp.order_of(pg_temp.f('work')), 'e', 'an element added on a given link lands on it');
select is(pg_temp.order_of(pg_temp.f('root')), 'a d b c', '... and the root link is as it was');

select pg_temp.add('f', 'for_you');
select is(
  (select array_agg(k order by k) from els, jsonb_object_keys(els.ans) k where n = 'f'),
  array['element', 'page', 'placement', 'purge'],
  'the answer holds the element, its placement, the page''s draft revision and the purge list, and nothing else'
);
select is(
  (select ans -> 'purge' from els where n = 'f'),
  jsonb_build_object('account', null, 'names', '[]'::jsonb, 'directory', false),
  '... the purge clearing nothing, as for any draft change'
);
select is(
  (select jsonb_build_object('element_keys', (select array_agg(k order by k) from jsonb_object_keys(ans -> 'element') k),
                             'revision', ans #> '{element,revision}',
                             'placement_keys', (select array_agg(k order by k) from jsonb_object_keys(ans -> 'placement') k),
                             'position', ans #> '{placement,position}')
   from els where n = 'f'),
  jsonb_build_object('element_keys', jsonb_build_array('id', 'revision'), 'revision', 1,
                     'placement_keys', jsonb_build_array('link_id', 'position'), 'position', 4),
  '... the element by its ID and revision 1, the placement by its link and position'
);

select is(
  pg_temp.err(1, format('identity.add_element(%s, %L, %L, 1, %L, null, %L, null)', pg_temp.rid(), pg_temp.f('page'), 'audio/x', 'for_you', pg_temp.f('root2'))),
  array['P0002', null, null],
  'a link of another page gives P0002'
);
select is(
  pg_temp.err(1, format('identity.add_element(%s, %L, %L, 1, %L, null, null, %L)', pg_temp.rid(), pg_temp.f('page'), 'audio/x', 'for_you', pg_temp.id('e'))),
  array['P0002', null, null],
  'a "before" element that isn''t on the link gives P0002'
);
select is(pg_temp.order_of(pg_temp.f('root')), 'a d b c f', 'and neither left anything behind');

select is(
  (select array_agg(distinct (pg_temp.add_err(k))[1]) from unnest(array[
     'Audio/x', 'nocategory', 'a/b/c', 'a//b', 'a/b-', '-a/b', 'a/b_c', 'a b/c', '', repeat('a', 50) || '/' || repeat('b', 50)]) k),
  array['22023'],
  'a key that isn''t category/slug in lower-case letters, digits and hyphens, or is over 100 characters, gives 22023'
);
select is(
  (pg_temp.err(1, format('identity.add_element(%s, %L, null, 1, %L, null, null, null)', pg_temp.rid(), pg_temp.f('page'), 'for_you')))[1],
  '22023',
  'no key gives 22023'
);
select is(pg_temp.add_err('custom/x'), array['HZI10', 'custom_later', null], 'a custom/ key gives HZI10 custom_later');
select is((pg_temp.add_err('audio/' || repeat('b', 50) || '-' || repeat('c', 44)))[1], '22023', 'a key of 101 characters gives 22023');
select is(
  (pg_temp.add_err('audio/' || repeat('b', 50) || '-' || repeat('c', 43), 'for_you', '1', null, 6, pg_temp.f('page3')))[1], 'ok',
  'a key of exactly 100 characters is accepted'
);
select is(
  (select array_agg((pg_temp.add_err('audio/v', 'for_you', v))[1] order by v) from unnest(array['0', '10000', 'null', '-1']) v),
  array['22023', '22023', '22023', '22023'],
  'versions 0, 10000, none and -1 give 22023'
);
select is(
  (select array_agg((pg_temp.add_err('audio/v' || v, 'for_you', v::text, null, 6, pg_temp.f('page3')))[1] order by v) from unnest(array[1, 9999]) v),
  array['ok', 'ok'],
  'versions 1 and 9999 are accepted'
);
select is(
  array[(pg_temp.add_err('audio/k', 'private'))[1], (pg_temp.add_err('audio/k', null))[1]],
  array['22023', '22023'],
  'an unknown kind, or none, gives 22023'
);
select is(pg_temp.add_err('audio/k', 'with_visitors'), array['HZI10', 'not_with_visitors', null],
          'with_visitors gives HZI10 not_with_visitors until the shared store exists');

select pg_temp.add('stored', 'for_visitors', settings => '{"tokens": {"--ik-accent": "#112233"}, "slots": {"note": "zq-marker-9"}}');
select is(
  (select e.settings -> 'slots' ->> 'note' from identity.page_elements e where e.id = pg_temp.id('stored')::uuid),
  'zq-marker-9',
  'the element keeps its settings'
);
select is(
  (select position('zq-marker-9' in ans::text) from els where n = 'stored'),
  0,
  'the answer holds none of them'
);
select is(
  (select count(*)::integer from common.requests r where r.result::text like '%zq-marker-9%'),
  0,
  'and nor does the stored request in common.requests (it keeps the element''s ID and revision only)'
);
select pg_temp.clear('audio/stored');

-- Roles and replays.
select is(
  (select array_agg(pg_temp.code(n, format('identity.add_element(%s, %L, %L, 1, %L, null, null, null)', pg_temp.rid(), pg_temp.f('page'), 'audio/role', 'for_you')) order by n)
   from unnest(array[2, 3, 1]) n),
  array['ok', 'ok', 'ok'],
  'an owner, an admin and an editor may all add one'
);
select pg_temp.clear('audio/role');
select is(
  array[pg_temp.code(4, format('identity.add_element(%s, %L, %L, 1, %L, null, null, null)', pg_temp.rid(), pg_temp.f('page'), 'audio/role', 'for_you')),
        (pg_temp.refusal(null, null, format('select identity.add_element(%s, %L, %L, 1, %L, null, null, null)::text', pg_temp.rid(), pg_temp.f('page'), 'audio/role', 'for_you')))[1],
        (pg_temp.refusal(pg_temp.uid(1), '00000000-0000-4000-8000-0000000c0001', format('select identity.add_element(%s, %L, %L, 1, %L, null, null, null)::text', pg_temp.rid(), pg_temp.f('page'), 'audio/role', 'for_you')))[1]],
  array['42501', '42501', '42501'],
  'a stranger, nobody signed in, and a key all get 42501'
);
select is(
  pg_temp.err(1, format('identity.add_element(%s, %L, %L, 1, %L, null, null, null)', pg_temp.rid(), '00000000-0000-4000-8000-000000000099', 'audio/role', 'for_you')),
  array['P0002', null, null],
  'a page that doesn''t exist gives P0002'
);
select is(
  pg_temp.q(1, format('identity.add_element(%L, %L, %L, 1, %L, null, null, null)', pg_temp.req(300), pg_temp.f('page'), 'audio/replay', 'for_you'))
  = pg_temp.q(1, format('identity.add_element(%L, %L, %L, 1, %L, null, null, null)', pg_temp.req(300), pg_temp.f('page'), 'audio/replay', 'for_you')),
  true,
  'the same request ID answers the same'
);
select is(
  (select count(*)::integer from identity.page_elements e where e.element_key = 'audio/replay'), 1, '... and the element was added once'
);
select is(
  pg_temp.err(1, format('identity.add_element(%L, %L, %L, 1, %L, null, null, null)', pg_temp.req(300), pg_temp.f('page'), 'audio/other', 'for_you')),
  array['HZC01', null, null],
  'another input under that request ID is refused (HZC01)'
);
select pg_temp.clear('audio/replay');
select is(pg_temp.order_of(pg_temp.f('root')), 'a d b c f', '(the root link is as it was)');

-- The settings envelope -----------------------------------------------------------------------------------------------------

create function pg_temp.tok(v text)
returns boolean
language sql
as $$ select identity._settings_ok(jsonb_build_object('tokens', jsonb_build_object('--ik-x', v), 'slots', '{}'::jsonb)) $$;
create function pg_temp.tokens(n integer)
returns boolean
language sql
as $$ select identity._settings_ok(jsonb_build_object('tokens', coalesce((select jsonb_object_agg('--ik-t' || i, '1') from generate_series(1, n) i), '{}'::jsonb), 'slots', '{}'::jsonb)) $$;
create function pg_temp.slots(n integer)
returns boolean
language sql
as $$ select identity._settings_ok(jsonb_build_object('tokens', '{}'::jsonb, 'slots', coalesce((select jsonb_object_agg('s' || i, i) from generate_series(1, n) i), '{}'::jsonb))) $$;

select is(identity._settings_ok('{"tokens": {}, "slots": {}}'), true, 'empty tokens and slots are settings');
select is_empty(
  $$select s::text from unnest(array[
      '{"tokens": {}}'::jsonb,
      '{"slots": {}}',
      '{"tokens": {}, "slots": {}, "extra": 1}',
      '{"tokens": [], "slots": {}}',
      '{"tokens": {}, "slots": []}',
      '{"tokens": null, "slots": {}}',
      '[]', 'null', '"x"', '1', '{}']) s
    where identity._settings_ok(s)$$,
  'a missing tokens or slots, an extra key, tokens or slots that aren''t objects, and a value that isn''t an object are refused'
);
select is(
  array[identity._settings_ok(null)::text, pg_temp.tokens(0)::text, pg_temp.tokens(40)::text, pg_temp.tokens(41)::text],
  array['false', 'true', 'true', 'false'],
  'no settings are refused; 40 tokens are accepted and 41 are refused'
);
select is(
  array[pg_temp.slots(60)::text, pg_temp.slots(61)::text], array['true', 'false'], '60 slots are accepted and 61 are refused'
);
select is_empty(
  $$select name from unnest(array['--ik-', 'ik-a', '--ik-A', '--ik-a--b', '--ik-a-', '--ik-a b', '-ik-a', '--ik-a_b', '--ik-' || repeat('a', 44), '']) name
    where identity._settings_ok(jsonb_build_object('tokens', jsonb_build_object(name, '1'), 'slots', '{}'::jsonb))$$,
  'a token name that isn''t --ik-, then lower-case letters and digits in hyphen-separated parts, or is over 48 characters, is refused'
);
select is(
  identity._settings_ok(jsonb_build_object('tokens', jsonb_build_object('--ik-' || repeat('a', 43), '1', '--ik-a-b-1', '2'), 'slots', '{}'::jsonb)),
  true,
  'a token name of exactly 48 characters, and one with hyphen-separated parts, are accepted'
);
select is_empty(
  $$select name from unnest(array['Slot', '1a', 'a-b', '_a', 'a b', repeat('a', 41), '']) name
    where identity._settings_ok(jsonb_build_object('tokens', '{}'::jsonb, 'slots', jsonb_build_object(name, 1)))$$,
  'a slot name that isn''t a letter then letters, digits and underscores, or is over 40 characters, is refused'
);
select is(
  identity._settings_ok(jsonb_build_object('tokens', '{}'::jsonb, 'slots',
    jsonb_build_object(repeat('a', 40), 1, 'a_b2', '[1, 2]'::jsonb, 'x', '{"deep": [1, {"a": null}]}'::jsonb, 'y', 'null'::jsonb))),
  true,
  'a slot name of exactly 40 characters is accepted, and a slot''s value is any JSON'
);
select is(array[pg_temp.tok(repeat('a', 200))::text, pg_temp.tok(repeat('a', 201))::text], array['true', 'false'],
          'a token value of 200 characters is accepted and of 201 is refused');
select is_empty(
  $$select v::text from unnest(array['1'::jsonb, 'true', 'null', '{}', '[]', '{"a": 1}']) v
    where identity._settings_ok(jsonb_build_object('tokens', jsonb_build_object('--ik-x', v), 'slots', '{}'::jsonb))$$,
  'a token value that isn''t a string is refused'
);
select is_empty(
  $$select v from unnest(array['url(x)', 'URL(x)', 'url (x)', 'image-set(x)', '-webkit-image-set(x)', 'cross-fade(x)', 'element(#a)',
        'paint(x)', 'src(x)', 'expression(x)', 'a; b', 'a } b', 'a { b', '<b>', 'a > b', 'a\b', '/* c */', 'a // b', 'a:b',
        'a !important', '@import', '"abc', '''abc', 'rgb(1 2 3', 'a)b(', '"\2665"', '"> "', 'calc(1px', ')', '', 'a' || chr(10) || 'b',
        'caf' || chr(233)]) v
    where pg_temp.tok(v)$$,
  'every unsafe value is refused: a fetching function, ; { } < > \ : @ !, a comment, //, a quote or parenthesis that doesn''t close, an escape, a line break, a letter outside ASCII'
);
select is_empty(
  $$select v from unnest(array['rgb(1 2 3 / 50%)', '"Comic Sans MS", cursive', 'clamp(1rem, 2vw, 3rem)', 'calc((1px + 2px) * 3)', '"a(b"',
        'var(--ik-accent)', 'linear-gradient(90deg, #fff 0%, #000 100%)', '0.3s', '-2px', 'heart', '''Fira Code'', monospace', '"a)b"']) v
    where not pg_temp.tok(v)$$,
  'and each value a library token really holds is accepted (a colour, a font stack, clamp, calc, a gradient, a time, a length, a choice''s name)'
);
select is(
  (select array_agg(identity._css_value_ok(v)::text order by o) from unnest(array['url(x)', 'ok', null]) with ordinality as t(v, o)),
  array['false', 'true', 'false'],
  '_css_value_ok says the same for one value, and false for none'
);
select is(
  (select array_agg(identity._css_balanced(v)::text order by o)
   from unnest(array['"a(b"', 'a(b)', '(a(b)c)', '"a', 'a)', '(a', ')(', '''a"b''', '"a''b"', 'a"b', null]) with ordinality as t(v, o)),
  array['true', 'true', 'true', 'false', 'false', 'false', 'false', 'true', 'true', 'false', 'false'],
  '_css_balanced reads quotes and parentheses left to right: strings hold parentheses and the other quote, and none ahead, or a level below zero, is false'
);

-- The sizes through the call: 22023 for an envelope breach, HZI06 element_too_big over 32 KB.
create function pg_temp.sized(bytes integer)
returns text
language sql
as $$
  select jsonb_build_object('tokens', '{}'::jsonb, 'slots', jsonb_build_object('s', repeat('x', bytes - octet_length(jsonb_build_object('tokens', '{}'::jsonb, 'slots', jsonb_build_object('s', ''))::text))))::text
$$;
select is(octet_length(pg_temp.sized(32768)), 32768, '(the test''s own measure: its settings are exactly 32,768 bytes)');
select is(pg_temp.add_err('audio/big', 'for_you', '1', pg_temp.sized(32768), 6, pg_temp.f('page3')), array['ok', null, null],
          'settings of exactly 32,768 bytes are accepted');
select is((pg_temp.add_err('audio/big2', 'for_you', '1', pg_temp.sized(32769), 6, pg_temp.f('page3')))[1:2], array['HZI06', 'element_too_big'],
          'settings of 32,769 bytes give HZI06 element_too_big');
select is(
  pg_temp.add_err('audio/bad', 'for_you', '1', '{"tokens": {"--ik-x": "url(a)"}, "slots": {}}', 6, pg_temp.f('page3')),
  array['22023', null, null],
  'settings that break the envelope give 22023 (an unsafe token value)'
);
select is((pg_temp.add_err('audio/bad', 'for_you', '1', '{"tokens": {}}', 6, pg_temp.f('page3')))[1], '22023', '... a missing slots');
select is((pg_temp.add_err('audio/bad', 'for_you', '1', 'null', 6, pg_temp.f('page3')))[1], '22023', '... a settings value of JSON null');

-- The element limit ---------------------------------------------------------------------------------------------------------------

update identity.settings set elements_per_page_max = 3;
select pg_temp.add('p1', 'for_you', page => pg_temp.f('page2'), who => 5);
select pg_temp.add('p2', 'for_you', page => pg_temp.f('page2'), who => 5);
select pg_temp.add('p3', 'for_visitors', page => pg_temp.f('page2'), who => 5);
select is(
  pg_temp.err(5, format('identity.add_element(%s, %L, %L, 1, %L, null, null, null)', pg_temp.rid(), pg_temp.f('page2'), 'audio/p4', 'for_you')),
  array['HZI06', 'elements', null],
  'with the limit at 3, a fourth element gives HZI06 elements (for-you ones count)'
);
select pg_temp.q(5, format('identity.remove_element(%s, %L)', pg_temp.rid(), pg_temp.id('p1')));
select is(
  pg_temp.code(5, format('identity.add_element(%s, %L, %L, 1, %L, null, null, null)', pg_temp.rid(), pg_temp.f('page2'), 'audio/p4', 'for_you')),
  'ok',
  'removing one makes room'
);
select pg_temp.publish(5, pg_temp.f('page2'));
select is(
  pg_temp.q(5, format('identity.remove_element(%s, %L)', pg_temp.rid(), pg_temp.id('p3'))) ->> 'removed',
  'at_publish',
  'an element the live version shows is marked removed (it stays live until the next publish)'
);
select is(
  pg_temp.code(5, format('identity.add_element(%s, %L, %L, 1, %L, null, null, null)', pg_temp.rid(), pg_temp.f('page2'), 'audio/p5', 'for_you')),
  'ok',
  '... and no longer counts against the limit'
);
select is(
  pg_temp.code(5, format('identity.add_element(%s, %L, %L, 1, %L, null, null, null)', pg_temp.rid(), pg_temp.f('page2'), 'audio/p6', 'for_you')),
  'HZI06',
  '... while the others still do'
);
update identity.settings set elements_per_page_max = 250;

-- update_element --------------------------------------------------------------------------------------------------------------------

-- Page one holds a d b c f on its root link and e on work.
select is(pg_temp.revision('a'), 1, 'a new element is at revision 1');
select is(
  (pg_temp.upd('a', '{"settings": {"tokens": {"--ik-accent": "#abcdef"}, "slots": {"note": "one"}}}')) #>> '{element,revision}',
  '2',
  'a change from the revision the caller saw gives revision + 1'
);
select is(
  pg_temp.upd_err('a', '{"settings": {"tokens": {}, "slots": {}}}', '1'),
  array['HZI05', '2', null],
  'a stale revision gives HZI05, with the current revision as its detail'
);
select is(
  (pg_temp.upd_err('a', '{"settings": {"tokens": {}, "slots": {}}}', 'null'))[1],
  '22023',
  'no revision gives 22023'
);
select is(
  (select e.settings from identity.page_elements e where e.id = pg_temp.id('a')::uuid),
  '{"tokens": {"--ik-accent": "#abcdef"}, "slots": {"note": "one"}}'::jsonb,
  'and neither overwrote anything'
);
select is(
  (select array_agg(k order by k) from jsonb_object_keys(pg_temp.upd('a', '{"version": 2}')) k),
  array['element', 'page', 'purge'],
  'the answer holds the element, the page''s draft revision and the purge list'
);
select is(
  (select e.element_version from identity.page_elements e where e.id = pg_temp.id('a')::uuid), 2, 'a version change is applied'
);
select is(
  (select array_agg((pg_temp.upd_err('a', c))[1] order by c) from unnest(array[
     '{}', '[]', '"x"', 'null', '{"nope": 1}', '{"version": 0}', '{"version": 10000}', '{"version": 1.5}', '{"version": "2"}',
     '{"kind": "private"}', '{"kind": 5}', '{"settings": null}', '{"settings": {"tokens": {}}}',
     '{"settings": {"tokens": {"--ik-x": "url(y)"}, "slots": {}}}']) c),
  array_fill('22023'::text, array[14]),
  'changes that aren''t an object of settings, version and kind, or hold a bad value, give 22023'
);
select is(pg_temp.upd_err('a', '{"kind": "with_visitors"}'), array['HZI10', 'not_with_visitors', null], 'a change to with_visitors gives HZI10 until the shared store exists');
select is(
  (pg_temp.upd_err('a', jsonb_build_object('settings', pg_temp.sized(32769)::jsonb)::text))[1:2],
  array['HZI06', 'element_too_big'],
  'settings over 32 KB give HZI06 element_too_big'
);
select is(pg_temp.revision('a'), 3, 'none of those refusals changed the revision');

-- A for-you element's changes never raise the draft revision; any change from or to a public kind does.
update mark set v = pg_temp.draft_revision();
select pg_temp.upd('f', '{"settings": {"tokens": {}, "slots": {"private": "x"}}}');
select is(pg_temp.draft_revision(), (select v from mark), 'changing a for-you element leaves the draft revision alone');
select is(
  (pg_temp.upd('b', '{"settings": {"tokens": {}, "slots": {"note": "y"}}}') #>> '{page,draft_revision}')::integer,
  (select v from mark) + 1,
  'changing a public element raises it by one, and the answer says so'
);
update mark set v = pg_temp.draft_revision();
select is(
  (pg_temp.upd('f', '{"kind": "for_visitors"}') #>> '{page,draft_revision}')::integer, (select v from mark) + 1,
  'so does switching a for-you element to a public kind'
);
select is(
  (pg_temp.upd('f', '{"kind": "for_you"}') #>> '{page,draft_revision}')::integer, (select v from mark) + 2,
  '... and switching one back to for-you'
);
select is(
  pg_temp.upd('f', '{"kind": "for_visitors"}') -> 'purge',
  '{"account": null, "names": [], "directory": false}'::jsonb,
  'switching an element the live version doesn''t show purges nothing'
);
select pg_temp.upd('f', '{"kind": "for_you"}');

-- set_shown, before anything is live ----------------------------------------------------------------------------------------------------

update mark set v = pg_temp.draft_revision();
select pg_temp.q(1, format('identity.set_shown(%s, %L, false)', pg_temp.rid(), pg_temp.id('c')));
select is(pg_temp.draft_revision(), (select v from mark), 'hiding an element never raises the draft revision');
select is((select e.shown from identity.page_elements e where e.id = pg_temp.id('c')::uuid), false, '... and hides it');
select is(
  pg_temp.q(1, format('identity.set_shown(%s, %L, true)', pg_temp.rid(), pg_temp.id('c'))),
  jsonb_build_object('element', jsonb_build_object('id', pg_temp.id('c'), 'shown', true),
                     'purge', jsonb_build_object('account', null, 'names', '[]'::jsonb, 'directory', false)),
  'showing it again answers the element and, for one the live version doesn''t show, an empty purge'
);
select is(
  array[pg_temp.code(3, format('identity.set_shown(%s, %L, false)', pg_temp.rid(), pg_temp.id('c'))),
        pg_temp.code(4, format('identity.set_shown(%s, %L, false)', pg_temp.rid(), pg_temp.id('c'))),
        pg_temp.code(1, format('identity.set_shown(%s, %L, null)', pg_temp.rid(), pg_temp.id('c'))),
        pg_temp.code(1, format('identity.set_shown(%s, %L, false)', pg_temp.rid(), '00000000-0000-4000-8000-000000000099'))],
  array['ok', '42501', '22023', 'P0002'],
  'an editor may hide, a stranger gets 42501, no value gets 22023 and no such element P0002'
);
select pg_temp.q(1, format('identity.set_shown(%s, %L, true)', pg_temp.rid(), pg_temp.id('c')));

-- The live page: switching between for-you and public applies at once ---------------------------------------------------------------------

select is(pg_temp.publish() #>> '{version,number}', '1', 'the first publish makes version 1');
select is(pg_temp.seen(), 'a d b c', 'a visitor sees the public elements of the root link, not the for-you one');
select is(pg_temp.seen('shop_one', 'work'), 'e', '... and the work link''s own');
create temporary table live_settings on commit drop as
  select (pg_temp.visit() -> 'elements' -> 0 -> 'settings') as published;
select is(
  pg_temp.upd('a', '{"kind": "for_you"}') -> 'purge',
  jsonb_build_object('account', pg_temp.f('acct'), 'names', jsonb_build_array('shop_one'), 'directory', false),
  'switching a live element to for-you answers the account''s purge'
);
select is(pg_temp.seen(), 'd b c', '... and a visitor no longer sees it, with no publish');
select is(
  (pg_temp.upd('a', '{"settings": {"tokens": {}, "slots": {"note": "typed after"}}}')) -> 'purge',
  '{"account": null, "names": [], "directory": false}'::jsonb,
  'changing it while it is for-you purges nothing'
);
select is(
  pg_temp.upd('a', '{"kind": "for_visitors"}') -> 'purge',
  jsonb_build_object('account', pg_temp.f('acct'), 'names', jsonb_build_array('shop_one'), 'directory', false),
  'switching it back to a public kind answers the purge again'
);
select is(pg_temp.seen(), 'a d b c', '... and a visitor sees it again');
select is(
  (pg_temp.visit() -> 'elements' -> 0 -> 'settings'), (select published from live_settings),
  'with its published settings, not what was typed meanwhile'
);
select is((pg_temp.visit() -> 'elements' -> 0 ->> 'version'), '2', '... and its published version');

-- set_shown on the live page ------------------------------------------------------------------------------------------------------------------

select is(
  pg_temp.q(1, format('identity.set_shown(%s, %L, false)', pg_temp.rid(), pg_temp.id('d'))) -> 'purge',
  jsonb_build_object('account', pg_temp.f('acct'), 'names', jsonb_build_array('shop_one'), 'directory', false),
  'hiding an element the live version shows purges the account'
);
select is(pg_temp.seen(), 'a b c', '... and it is gone from the live page at once');
select is(
  pg_temp.q(1, format('identity.set_shown(%s, %L, false)', pg_temp.rid(), pg_temp.id('d'))) -> 'purge',
  '{"account": null, "names": [], "directory": false}'::jsonb,
  'hiding it again, which changes nothing, purges nothing'
);
update mark set v = pg_temp.draft_revision();
select pg_temp.q(1, format('identity.set_shown(%s, %L, true)', pg_temp.rid(), pg_temp.id('d')));
select is(pg_temp.draft_revision(), (select v from mark), 'showing it never raises the draft revision either');
select is(pg_temp.seen(), 'a d b c', '... and it is back on the live page with no publish');

-- Removing -------------------------------------------------------------------------------------------------------------------------------------

-- Not live: deleted at once, with its placements, and the links stay dense.
select pg_temp.add('g', before_name => 'b');
select pg_temp.q(1, format('identity.place_element(%s, %L, %L, null)', pg_temp.rid(), pg_temp.f('work'), pg_temp.id('g')));
select is(pg_temp.order_of(pg_temp.f('root')), 'a d g b c f', 'a new element is on the root link before b ...');
select is(pg_temp.order_of(pg_temp.f('work')), 'e g', '... and on the work link');
select is(
  pg_temp.q(1, format('identity.remove_element(%L, %L)', pg_temp.req(400), pg_temp.id('g'))),
  jsonb_build_object('element', jsonb_build_object('id', pg_temp.id('g')), 'removed', 'deleted',
                     'page', jsonb_build_object('draft_revision', pg_temp.draft_revision()),
                     'purge', jsonb_build_object('account', null, 'names', '[]'::jsonb, 'directory', false)),
  'removing an element the live version doesn''t show answers deleted, with a purge that clears nothing'
);
select is(
  (select count(*)::integer from identity.page_elements e where e.id = pg_temp.id('g')::uuid)
  + (select count(*)::integer from identity.placements p where p.element_id = pg_temp.id('g')::uuid),
  0,
  '... the element and its placements are gone'
);
select is(
  array[pg_temp.order_of(pg_temp.f('root')), pg_temp.positions(pg_temp.f('root')), pg_temp.order_of(pg_temp.f('work')), pg_temp.positions(pg_temp.f('work'))],
  array['a d b c f', '0,1,2,3,4', 'e', '0'],
  '... and every link it was on stays dense'
);
select is(
  pg_temp.q(1, format('identity.remove_element(%L, %L)', pg_temp.req(400), pg_temp.id('g')))
  = jsonb_build_object('element', jsonb_build_object('id', pg_temp.id('g')), 'removed', 'deleted',
                       'page', jsonb_build_object('draft_revision', pg_temp.draft_revision()),
                       'purge', jsonb_build_object('account', null, 'names', '[]'::jsonb, 'directory', false)),
  true,
  'a retry with the same request ID after the element is gone answers the stored answer'
);
select is(
  pg_temp.err(1, format('identity.remove_element(%s, %L)', pg_temp.rid(), pg_temp.id('g'))),
  array['P0002', null, null],
  'a new request for the gone element gives P0002'
);

-- Live: marked removed, off every link in the draft, still on the live page, hidden at once, gone at the next publish.
select is(
  pg_temp.q(1, format('identity.remove_element(%s, %L)', pg_temp.rid(), pg_temp.id('e'))),
  jsonb_build_object('element', jsonb_build_object('id', pg_temp.id('e')), 'removed', 'at_publish',
                     'page', jsonb_build_object('draft_revision', pg_temp.draft_revision()),
                     'purge', jsonb_build_object('account', null, 'names', '[]'::jsonb, 'directory', false)),
  'removing an element the live version shows answers at_publish, and clears nothing: a visitor still sees it until Publish'
);
select is(
  (select e.removed_at is not null from identity.page_elements e where e.id = pg_temp.id('e')::uuid), true, '... the element is marked removed'
);
select is(pg_temp.order_of(pg_temp.f('work')), '', '... and it is off every link in the draft');
select is(pg_temp.seen('shop_one', 'work'), 'e', '... but a visitor still sees it');
select is(
  pg_temp.q(1, format('identity.set_shown(%s, %L, false)', pg_temp.rid(), pg_temp.id('e'))) -> 'purge' ->> 'account',
  pg_temp.f('acct'),
  'it can still be hidden, and that purges the account'
);
select is(pg_temp.seen('shop_one', 'work'), '', '... and then a visitor does not see it');
select is(
  pg_temp.upd_err('e', '{"version": 2}', '1'), array['HZI10', 'removed', null], 'a removed element can''t be changed (HZI10 removed)'
);
select is(
  (pg_temp.q(1, format('identity.remove_element(%s, %L)', pg_temp.rid(), pg_temp.id('e'))) ->> 'removed'), 'at_publish',
  'removing a removed element answers as it is'
);
select is(
  jsonb_path_exists(pg_temp.q(1, format('identity.draft(%L)', pg_temp.f('page'))),
                    format('$.elements[*] ? (@.id == "%s" && @.removed_at != null)', pg_temp.id('e'))::jsonpath),
  true,
  'the draft still lists it, as removed'
);
select pg_temp.publish();
select is(
  (select count(*)::integer from identity.page_elements e where e.id = pg_temp.id('e')::uuid), 0, 'the next publish deletes it'
);

-- An unpublish deletes them too, and the page then answers unpublished.
select pg_temp.q(1, format('identity.remove_element(%s, %L)', pg_temp.rid(), pg_temp.id('d')));
select is(
  (select e.removed_at is not null from identity.page_elements e where e.id = pg_temp.id('d')::uuid), true, 'another live element is marked removed'
);
select pg_temp.q(1, format('identity.unpublish(%s, %L)', pg_temp.rid(), pg_temp.f('page')));
select is(
  (select count(*)::integer from identity.page_elements e where e.id = pg_temp.id('d')::uuid), 0, 'and unpublishing deletes it'
);
select is(pg_temp.visit() ->> 'reason', 'unpublished', '... and the page answers unpublished');

select * from finish();
rollback;
