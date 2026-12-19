-- Tests for migrations/*_identity_pages.sql, links (docs/design/data-model.md, sections 4.5, 5.3 and 6.5): adding a link (slug shapes,
-- the slugs the site keeps, taken slugs, the page's limit, titles), the root link that nothing may change, update_link and reordering
-- (the root stays at 0, the others dense from 1), and remove_link (its placements go, and a retry after it is gone answers the stored
-- answer). Run by the Database check on every pull request against a fresh database; everything runs in a transaction that is rolled back.
begin;
create extension if not exists pgtap with schema extensions;
set local search_path = extensions, public;

select plan(64);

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
select pg_temp.uid(n)::uuid, 'person' || n || '@identity-links.test', now() from generate_series(1, 6) n;
update identity.settings set accounts_per_day_max = 100, owned_accounts_max = 100;

create temporary table fx (name text primary key, id uuid) on commit drop;
create function pg_temp.f(name text)
returns text
language sql
as $$ select fx.id::text from fx where fx.name = f.name $$;

-- Sign-in 1 owns the business "link_shop" (page `page`, root link `root`); sign-in 2 is its admin and sign-in 3 its editor
-- (added directly); sign-in 4 is a stranger. Sign-in 5 owns "link_other" (`page2`, `root2`), another page.
create temporary table made on commit drop as
  select 1 as n, pg_temp.q(1, format('identity.create_account(%L, %L, %L, %L)', pg_temp.req(1), 'business', 'link_shop', 'Link Shop')) as a
  union all select 2, pg_temp.q(5, format('identity.create_account(%L, %L, %L, %L)', pg_temp.req(2), 'business', 'link_other', 'Link Other'));
insert into fx
select 'acct', (a #>> '{account,id}')::uuid from made where n = 1
union all select 'page', (a #>> '{page,id}')::uuid from made where n = 1
union all select 'root', (a #>> '{root_link,id}')::uuid from made where n = 1
union all select 'page2', (a #>> '{page,id}')::uuid from made where n = 2
union all select 'root2', (a #>> '{root_link,id}')::uuid from made where n = 2;
insert into identity.account_members (account_id, account_kind, user_id, role)
values (pg_temp.f('acct')::uuid, 'business', pg_temp.uid(2)::uuid, 'admin'),
       (pg_temp.f('acct')::uuid, 'business', pg_temp.uid(3)::uuid, 'editor');

-- The links this file adds, by slug.
create temporary table lk (slug text primary key, id uuid, ans jsonb) on commit drop;

-- Sign-in `who` adds a link to `page` (default: link_shop's).
create function pg_temp.add_link(slug text, title text default null, listed text default 'true', who integer default 1, page text default null)
returns jsonb
language plpgsql
as $$
declare
  ans jsonb;
begin
  ans := pg_temp.q(who, format('identity.add_link(%s, %L, %L, %L, %s)', pg_temp.rid(), coalesce(page, pg_temp.f('page')), slug, title, listed));
  insert into lk values (slug, (ans #>> '{link,id}')::uuid, ans);
  return ans;
end;
$$;
create function pg_temp.add_link_err(slug text, title text default null, listed text default 'true', who integer default 1, page text default null)
returns text[]
language sql
as $$ select pg_temp.err(who, format('identity.add_link(%s, %L, %L, %L, %s)', pg_temp.rid(), coalesce(page, pg_temp.f('page')), slug, title, listed)) $$;

create function pg_temp.lid(slug text)
returns text
language sql
as $$ select lk.id::text from lk where lk.slug = lid.slug $$;

-- The page's links as `slug:position`, in position order (the root link is `-`).
create function pg_temp.links_of(page text default null)
returns text
language sql
as $$
  select string_agg(coalesce(l.slug, '-') || ':' || l.position, ' ' order by l.position)
  from identity.links l where l.page_id = coalesce(page, pg_temp.f('page'))::uuid
$$;

create function pg_temp.draft_revision(page text default null)
returns integer
language sql
as $$ select p.draft_revision from identity.pages p where p.id = coalesce(page, pg_temp.f('page'))::uuid $$;

-- A draft revision remembered between two statements.
create temporary table mark (v integer) on commit drop;
insert into mark values (0);

-- Sign-in 1 changes a link.
create function pg_temp.upd(slug text, changes text)
returns jsonb
language sql
as $$ select pg_temp.q(1, format('identity.update_link(%s, %L, %L::jsonb)', pg_temp.rid(), pg_temp.lid(slug), changes)) $$;
create function pg_temp.upd_err(slug text, changes text)
returns text[]
language sql
as $$ select pg_temp.err(1, format('identity.update_link(%s, %L, %L::jsonb)', pg_temp.rid(), pg_temp.lid(slug), changes)) $$;

-- add_link --------------------------------------------------------------------------------------------------------------

select is(pg_temp.links_of(), '-:0', 'a new page has its root link only, at position 0');
update identity.settings set links_per_page_max = 100;
select pg_temp.add_link('work', 'Work');
select is(
  (select array_agg(k order by k) from lk, jsonb_object_keys(lk.ans -> 'link') k where lk.slug = 'work'),
  array['id', 'listed', 'position', 'slug'],
  'adding a link answers its ID, slug, listing and position'
);
select is(
  (select jsonb_build_object('link', (ans -> 'link') - 'id'::text, 'page_keys', (select array_agg(k) from jsonb_object_keys(ans -> 'page') k)) from lk where slug = 'work'),
  jsonb_build_object('link', jsonb_build_object('slug', 'work', 'listed', true, 'position', 1), 'page_keys', jsonb_build_array('draft_revision')),
  '... a listed link at the end, with the page''s draft revision beside it'
);
select is(
  (select ans -> 'purge' from lk where slug = 'work'),
  jsonb_build_object('account', null, 'names', '[]'::jsonb, 'directory', false),
  '... and a purge that clears nothing'
);
select pg_temp.add_link('dating', null, 'false');
select pg_temp.add_link('shop');
select is(pg_temp.links_of(), '-:0 work:1 dating:2 shop:3', 'each new link goes at the end');
select is(
  (select array_agg(l.listed order by l.position) from identity.links l where l.page_id = pg_temp.f('page')::uuid),
  array[true, true, false, true],
  'a link is listed unless it says not (and the root link always is)'
);
select is(
  (select l.slug || '/' || coalesce(l.title, '-') from identity.links l where l.id = pg_temp.lid('dating')::uuid), 'dating/-', 'a link may have no title'
);
select pg_temp.add_link('  Mixed-Case  ');
select is(
  (select l.slug from identity.links l where l.id = pg_temp.lid('  Mixed-Case  ')::uuid), 'mixed-case', 'a slug is trimmed and lower-cased'
);

select is(
  (select array_agg(distinct (pg_temp.add_link_err(s))[1]) from unnest(array['', '1abc', '-a', 'a-', 'a--b', 'a b', 'a_b', 'a.b', 'a/b', repeat('a', 31), 'äb', '%00']) s),
  array['22023'],
  'a slug that isn''t 1 to 30 lower-case letters, digits and hyphens, a letter first, with no hyphen at the end or twice in a row, gives 22023'
);
select is((pg_temp.err(1, format('identity.add_link(%s, %L, null, null, true)', pg_temp.rid(), pg_temp.f('page'))))[1], '22023', 'no slug gives 22023');
select is(
  (select array_agg((pg_temp.add_link_err(s, null, 'true', 5, pg_temp.f('page2')))[1] order by s) from unnest(array['a', repeat('a', 30), 'a1', 'my-work']) s),
  array['ok', 'ok', 'ok', 'ok'],
  'a one-letter slug, a 30-character slug, one with a digit and one with a hyphen are accepted'
);

select is((select count(*)::integer from identity.reserved_slugs), 32, 'the site keeps 32 slugs');
select is_empty(
  $$select r.slug from identity.reserved_slugs r
    where (pg_temp.add_link_err(r.slug, null, 'true', 5, pg_temp.f('page2')))[1:2] <> array['HZI08', 'reserved']$$,
  'each of them gives HZI08 reserved'
);
select is(
  (pg_temp.add_link_err(' CARD ', null, 'true', 5, pg_temp.f('page2')))[1:2], array['HZI08', 'reserved'],
  'and so does one in capitals with spaces round it'
);
select is(pg_temp.add_link_err('work'), array['HZI08', 'taken', null], 'a slug the page already has gives HZI08 taken');
select is(pg_temp.add_link_err('WORK '), array['HZI08', 'taken', null], '... whatever its case');
select is(
  (select count(*)::integer from identity.links l where l.page_id = pg_temp.f('page')::uuid), 5, 'and none of those refusals added a link'
);

select is(
  (select array_agg(coalesce((pg_temp.add_link_err('t' || o, t))[1], '-') order by o)
   from unnest(array[repeat('x', 61), 'two' || chr(10) || 'lines', '', ' lead']) with ordinality as u(t, o)),
  array['22023', '22023', '22023', '22023'],
  'a title over 60 characters, with a line break, empty or with a space at the start gives 22023'
);
select is(
  (select array_agg((pg_temp.add_link_err('u' || o, t, 'true', 5, pg_temp.f('page2')))[1] order by o)
   from unnest(array[repeat('x', 60), 'Zoë 🌸', 'שלום']) with ordinality as u(t, o)),
  array['ok', 'ok', 'ok'],
  'a title of 60 characters, one with an accent and an emoji, and one in Hebrew are accepted'
);

-- A page's limit counts the root link: the 21st link gives HZI06.
update identity.settings set links_per_page_max = 20;
select is(
  (select count(*)::integer from identity.links l where l.page_id = pg_temp.f('page2')::uuid), 8, 'the other page has its root link and 7 more');
select is(
  (select array_agg((pg_temp.add_link_err('more' || n, null, 'true', 5, pg_temp.f('page2')))[1] order by n) from generate_series(1, 12) n),
  array['ok', 'ok', 'ok', 'ok', 'ok', 'ok', 'ok', 'ok', 'ok', 'ok', 'ok', 'ok'],
  'it takes 12 more (the 20th link included)'
);
select is(
  pg_temp.add_link_err('one-too-many', null, 'true', 5, pg_temp.f('page2')), array['HZI06', 'links', null],
  'the 21st link gives HZI06 links'
);
select is(
  (select count(*)::integer from identity.links l where l.page_id = pg_temp.f('page2')::uuid), 20, '... and the page has its 20'
);

-- Roles
select is(
  array[(pg_temp.add_link_err('by-admin', null, 'true', 2))[1], (pg_temp.add_link_err('by-editor', null, 'true', 3))[1],
        (pg_temp.add_link_err('by-stranger', null, 'true', 4))[1],
        (pg_temp.refusal(null, null, format('select identity.add_link(%s, %L, %L, null, true)::text', pg_temp.rid(), pg_temp.f('page'), 'by-nobody')))[1],
        (pg_temp.refusal(pg_temp.uid(1), '00000000-0000-4000-8000-0000000c0001', format('select identity.add_link(%s, %L, %L, null, true)::text', pg_temp.rid(), pg_temp.f('page'), 'by-key')))[1],
        (pg_temp.err(1, format('identity.add_link(%s, %L, %L, null, true)', pg_temp.rid(), '00000000-0000-4000-8000-000000000099', 'ghost')))[1]],
  array['ok', 'ok', '42501', '42501', '42501', 'P0002'],
  'an admin and an editor may add a link; a stranger, nobody signed in and a key get 42501; a page that isn''t there P0002'
);
select is(
  (select array_agg(l.slug order by l.position) from identity.links l where l.page_id = pg_temp.f('page')::uuid and l.slug like 'by-%'),
  array['by-admin', 'by-editor'],
  '(the two that were allowed are the only ones added)'
);

-- Drafts: a link change raises the draft revision, and the answer says so.
update mark set v = pg_temp.draft_revision();
select is(
  (pg_temp.add_link('bumped') #>> '{page,draft_revision}')::integer, (select v from mark) + 1,
  'a link change raises the draft revision by one, and the answer says so'
);
select is(pg_temp.draft_revision(), (select v from mark) + 1, '... which is the page''s');
select pg_temp.add_link('bumped-again');
-- Tidy up to the links the next sections use.
select pg_temp.q(1, format('identity.remove_link(%s, %L)', pg_temp.rid(), pg_temp.lid(s))) from unnest(array['  Mixed-Case  ', 'bumped', 'bumped-again']) s;
select pg_temp.q(1, format('identity.remove_link(%s, %L)', pg_temp.rid(), l.id)) from identity.links l where l.page_id = pg_temp.f('page')::uuid and l.slug in ('by-admin', 'by-editor');
select is(pg_temp.links_of(), '-:0 work:1 dating:2 shop:3', 'the page is back to four links, dense');

-- The root link ----------------------------------------------------------------------------------------------------------------

select is(
  (select array_agg((pg_temp.err(1, format('identity.update_link(%s, %L, %L::jsonb)', pg_temp.rid(), pg_temp.f('root'), c)))[1] order by c)
   from unnest(array['{"slug": "home"}', '{"title": "Home"}', '{"listed": false}', '{"before_link_id": null}', '{"slug": "home", "title": "x"}']) c),
  array_fill('HZI07'::text, array[5]),
  'every change to the root link gives HZI07: its slug, title, listing and place'
);
select is(
  pg_temp.err(1, format('identity.remove_link(%s, %L)', pg_temp.rid(), pg_temp.f('root'))), array['HZI07', null, null], 'removing the root link gives HZI07'
);
select is(
  pg_temp.refused_by(format('insert into identity.links (page_id, slug, title, listed, position) values (%L, null, null, true, 0)', pg_temp.f('page'))),
  '23505/links_one_slug',
  'a second root link by a direct insert is refused (links_one_slug)'
);
select is(pg_temp.links_of(), '-:0 work:1 dating:2 shop:3', 'and the root link is as it was');

-- update_link ---------------------------------------------------------------------------------------------------------------------

select is(
  (select array_agg(k order by k) from jsonb_object_keys(pg_temp.upd('work', '{"title": "My work"}')) k),
  array['link', 'page', 'purge'],
  'an update answers the link, the page''s draft revision and the purge list'
);
select is(
  pg_temp.upd('work', '{"listed": true}') -> 'purge',
  jsonb_build_object('account', null, 'names', '[]'::jsonb, 'directory', false),
  '... which clears nothing, even for a listed link: visitors see the live version''s links until Publish'
);
select is((select l.title from identity.links l where l.id = pg_temp.lid('work')::uuid), 'My work', 'a title is changed ...');
select pg_temp.upd('work', '{"title": null}');
select is((select l.title from identity.links l where l.id = pg_temp.lid('work')::uuid), null, '... and cleared with null');
select is(
  (select jsonb_build_object('slug', ans #>> '{link,slug}', 'listed', ans #> '{link,listed}')
   from (select pg_temp.upd('work', '{"slug": " Jobs ", "listed": false}') as ans) x),
  jsonb_build_object('slug', 'jobs', 'listed', false),
  'a slug and a listing change together; the slug is trimmed and lower-cased'
);
select pg_temp.upd('work', '{"slug": "work", "listed": true}');
select is(pg_temp.upd_err('work', '{"slug": "dating"}'), array['HZI08', 'taken', null], 'a slug another link has gives HZI08 taken');
select is(pg_temp.upd_err('work', '{"slug": "card"}'), array['HZI08', 'reserved', null], 'a reserved slug gives HZI08 reserved');
select is(pg_temp.upd_err('work', '{"slug": "work"}'), array['ok', null, null], 'a link''s own slug is not taken');
select is(
  (select array_agg((pg_temp.upd_err('work', c))[1] order by c) from unnest(array[
     '{}', '[]', 'null', '"x"', '{"nope": 1}', '{"slug": null}', '{"slug": 5}', '{"slug": "-x"}', '{"title": 5}', '{"title": ""}',
     '{"title": "' || repeat('x', 61) || '"}', '{"listed": "yes"}', '{"listed": null}', '{"before_link_id": 5}', '{"before_link_id": "not-a-uuid"}']) c),
  array_fill('22023'::text, array[15]),
  'changes that aren''t an object of slug, title, listed and before_link_id, or hold a bad value, give 22023'
);

-- Ordering: the root stays at 0, the others are dense from 1.
select pg_temp.add_link('w4');
select is(pg_temp.links_of(), '-:0 work:1 dating:2 shop:3 w4:4', 'links in order');
select pg_temp.upd('w4', format('{"before_link_id": "%s"}', pg_temp.lid('dating')));
select is(pg_temp.links_of(), '-:0 work:1 w4:2 dating:3 shop:4', 'a link moved before another goes before it, the others shifting down');
select pg_temp.upd('work', '{"before_link_id": null}');
select is(pg_temp.links_of(), '-:0 w4:1 dating:2 shop:3 work:4', 'a link moved with no target goes last');
select pg_temp.upd('work', format('{"before_link_id": "%s"}', pg_temp.lid('work')));
select is(pg_temp.links_of(), '-:0 w4:1 dating:2 shop:3 work:4', 'a link moved before itself stays where it is');
select pg_temp.upd('shop', format('{"before_link_id": "%s"}', pg_temp.lid('w4')));
select is(pg_temp.links_of(), '-:0 shop:1 w4:2 dating:3 work:4', 'a link moved before the first non-root link goes to position 1, never 0');
select is(
  pg_temp.upd_err('shop', format('{"before_link_id": "%s"}', pg_temp.f('root'))), array['HZI07', null, null],
  'nothing goes before the root link (HZI07)'
);
select is(
  pg_temp.upd_err('shop', format('{"before_link_id": "%s"}', pg_temp.f('root2'))), array['P0002', null, null],
  'a link of another page to go before gives P0002'
);
select is(
  pg_temp.upd_err('shop', '{"before_link_id": "00000000-0000-4000-8000-000000000099"}'), array['P0002', null, null],
  'and a link that isn''t there gives P0002'
);
select is(pg_temp.links_of(), '-:0 shop:1 w4:2 dating:3 work:4', 'and those left the order as it was');
select is(
  (select count(*)::integer from identity.links l where l.page_id = pg_temp.f('page')::uuid and l.slug is null and l.position = 0), 1, '(one root link, at 0)'
);
select is(
  array[(pg_temp.err(2, format('identity.update_link(%s, %L, %L::jsonb)', pg_temp.rid(), pg_temp.lid('shop'), '{"title": "by admin"}')))[1],
        (pg_temp.err(3, format('identity.update_link(%s, %L, %L::jsonb)', pg_temp.rid(), pg_temp.lid('shop'), '{"title": "by editor"}')))[1],
        (pg_temp.err(4, format('identity.update_link(%s, %L, %L::jsonb)', pg_temp.rid(), pg_temp.lid('shop'), '{"title": "by stranger"}')))[1],
        (pg_temp.err(1, format('identity.update_link(%s, %L, %L::jsonb)', pg_temp.rid(), '00000000-0000-4000-8000-000000000099', '{"title": "x"}')))[1]],
  array['ok', 'ok', '42501', 'P0002'],
  'an admin and an editor may change a link, a stranger gets 42501, no such link P0002'
);

-- remove_link -------------------------------------------------------------------------------------------------------------------------

-- w4 and shop each hold elements; one element is on both.
create temporary table el (n text primary key, id uuid) on commit drop;
insert into el
select n, (pg_temp.q(1, format('identity.add_element(%s, %L, %L, 1, %L, null, %L, null)', pg_temp.rid(), pg_temp.f('page'), 'audio/' || n, 'for_visitors', l)) #>> '{element,id}')::uuid
from (values ('x1', pg_temp.lid('w4')), ('x2', pg_temp.lid('w4')), ('x3', pg_temp.lid('shop'))) v(n, l);
select pg_temp.q(1, format('identity.place_element(%s, %L, %L, null)', pg_temp.rid(), pg_temp.lid('shop'), (select id from el where n = 'x1')));
select is(
  (select count(*)::integer from identity.placements p where p.link_id = pg_temp.lid('w4')::uuid), 2, 'one link holds two placements'
);
create temporary table removed on commit drop as
  select pg_temp.q(1, format('identity.remove_link(%L, %L)', pg_temp.req(500), pg_temp.lid('w4'))) as a;
select is(
  (select a - 'page' from removed),
  jsonb_build_object('link', jsonb_build_object('id', pg_temp.lid('w4')), 'removed', true, 'purge', jsonb_build_object('account', null, 'names', '[]'::jsonb, 'directory', false)),
  'removing a link answers its ID, removed: true and a purge that clears nothing'
);
select is(
  (select count(*)::integer from identity.placements p where p.link_id = pg_temp.lid('w4')::uuid), 0, 'its placements go with it'
);
select is(
  (select count(*)::integer from identity.page_elements e where e.id in (select id from el)), 3,
  'but the elements stay on the page, and on their other links'
);
select is(
  (select count(*)::integer from identity.placements p where p.link_id = pg_temp.lid('shop')::uuid), 2, '(shop still holds x3 and x1)'
);
select is(pg_temp.links_of(), '-:0 shop:1 dating:2 work:3', 'the links after it are renumbered, dense from 1');
select is(
  (select ((a -> 'page') ->> 'draft_revision')::integer from removed), pg_temp.draft_revision(), 'the answer carries the draft revision'
);
select is(
  pg_temp.q(1, format('identity.remove_link(%L, %L)', pg_temp.req(500), pg_temp.lid('w4'))) = (select a from removed),
  true,
  'a retry with the same request ID after the link is gone answers the stored answer, not P0002'
);
select is(
  pg_temp.err(1, format('identity.remove_link(%s, %L)', pg_temp.rid(), pg_temp.lid('w4'))), array['P0002', null, null],
  'a new request for the gone link gives P0002'
);
select is(
  array[(pg_temp.err(3, format('identity.remove_link(%s, %L)', pg_temp.rid(), pg_temp.lid('work'))))[1],
        (pg_temp.err(4, format('identity.remove_link(%s, %L)', pg_temp.rid(), pg_temp.lid('dating'))))[1]],
  array['ok', '42501'],
  'an editor may remove a link, a stranger gets 42501'
);
select is(pg_temp.links_of(), '-:0 shop:1 dating:2', 'and the page is left with its root link and two more, dense');
select is(
  pg_temp.code(1, format('identity.update_link(%s, %L, %L::jsonb)', pg_temp.rid(), pg_temp.lid('work'), '{"title": "x"}')), 'P0002',
  'a removed link can''t be changed (P0002)'
);

select * from finish();
rollback;
