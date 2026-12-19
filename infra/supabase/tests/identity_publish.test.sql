-- Tests for migrations/*_identity_pages.sql, publishing (docs/design/data-model.md, sections 4.6, 4.12, 6.4 and 6.5): the snapshot
-- exactly as the format says (every kind, shown and hidden, removed, placed and unplaced, on three links), revisions and repeats (a stale
-- draft revision, an unchanged draft), pruning old versions, the size limit, the table's own rules for versions, who may publish and
-- unpublish, putting a page back online, and the purge list (which changes lists visitors see). Run by the Database check on every
-- pull request against a fresh database; everything runs in a transaction that is rolled back.
begin;
create extension if not exists pgtap with schema extensions;
set local search_path = extensions, public;

select plan(77);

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
select pg_temp.uid(n)::uuid, 'person' || n || '@identity-publish.test', now() from generate_series(1, 6) n;
update identity.settings set accounts_per_day_max = 100, owned_accounts_max = 100;

create temporary table fx (name text primary key, id uuid) on commit drop;
create function pg_temp.f(name text)
returns text
language sql
as $$ select fx.id::text from fx where fx.name = f.name $$;

-- Sign-in 1 owns the business "pub_shop" (page `page`, root link `root`); sign-in 2 is its admin and sign-in 3 its editor (added
-- directly); sign-in 4 is a stranger. Sign-in 5 owns "pub_prune" (`page2`), and sign-in 6 "pub_big" (`page3`).
create temporary table made on commit drop as
  select 1 as n, pg_temp.q(1, format('identity.create_account(%L, %L, %L, %L)', pg_temp.req(1), 'business', 'pub_shop', 'Pub Shop')) as a
  union all select 2, pg_temp.q(5, format('identity.create_account(%L, %L, %L, %L)', pg_temp.req(2), 'business', 'pub_prune', 'Pub Prune'))
  union all select 3, pg_temp.q(6, format('identity.create_account(%L, %L, %L, %L)', pg_temp.req(3), 'business', 'pub_big', 'Pub Big'));
insert into fx
select 'acct', (a #>> '{account,id}')::uuid from made where n = 1
union all select 'page', (a #>> '{page,id}')::uuid from made where n = 1
union all select 'root', (a #>> '{root_link,id}')::uuid from made where n = 1
union all select 'acct2', (a #>> '{account,id}')::uuid from made where n = 2
union all select 'page2', (a #>> '{page,id}')::uuid from made where n = 2
union all select 'acct3', (a #>> '{account,id}')::uuid from made where n = 3
union all select 'page3', (a #>> '{page,id}')::uuid from made where n = 3;
insert into identity.account_members (account_id, account_kind, user_id, role)
values (pg_temp.f('acct')::uuid, 'business', pg_temp.uid(2)::uuid, 'admin'),
       (pg_temp.f('acct')::uuid, 'business', pg_temp.uid(3)::uuid, 'editor'),
       (pg_temp.f('acct3')::uuid, 'business', pg_temp.uid(3)::uuid, 'editor'),
       (pg_temp.f('acct3')::uuid, 'business', pg_temp.uid(2)::uuid, 'admin');

-- Elements and links by name.
create temporary table els (n text primary key, id uuid) on commit drop;
create function pg_temp.add(name text, kind text default 'for_visitors', link text default null, settings text default null,
                            who integer default 1, page text default null)
returns void
language plpgsql
as $$
declare
  ans jsonb;
begin
  ans := pg_temp.q(who, format('identity.add_element(%s, %L, %L, 1, %L, %L::jsonb, %L, null)', pg_temp.rid(),
                               coalesce(page, pg_temp.f('page')), 'audio/' || name, kind, settings, link));
  insert into els values (name, (ans #>> '{element,id}')::uuid);
end;
$$;
create function pg_temp.id(name text)
returns text
language sql
as $$ select e.id::text from els e where e.n = id.name $$;

create function pg_temp.draft_revision(page text default null)
returns integer
language sql
as $$ select p.draft_revision from identity.pages p where p.id = coalesce(page, pg_temp.f('page'))::uuid $$;

-- Sign-in `who` publishes the page from the revision it has now (or the one given, as SQL text), and what that gives.
create function pg_temp.pub(who integer default 1, page text default null, revision text default null)
returns jsonb
language sql
as $$
  select pg_temp.q(who, format('identity.publish(%s, %L, %s)', pg_temp.rid(), coalesce(page, pg_temp.f('page')),
                               coalesce(revision, pg_temp.draft_revision(page)::text)))
$$;
create function pg_temp.pub_err(who integer default 1, page text default null, revision text default null)
returns text[]
language sql
as $$
  select pg_temp.err(who, format('identity.publish(%s, %L, %s)', pg_temp.rid(), coalesce(page, pg_temp.f('page')),
                                 coalesce(revision, pg_temp.draft_revision(page)::text)))
$$;
create function pg_temp.unpub(who integer default 1, page text default null)
returns jsonb
language sql
as $$ select pg_temp.q(who, format('identity.unpublish(%s, %L)', pg_temp.rid(), coalesce(page, pg_temp.f('page')))) $$;

-- Sign-in `who` changes the page's layout to something new (a change Publish can show).
create function pg_temp.touch(page text default null, who integer default 1)
returns jsonb
language sql
as $$
  select pg_temp.q(who, format('identity.update_page(%s, %L, %s, %L::jsonb)', pg_temp.rid(), coalesce(page, pg_temp.f('page')),
                               (select p.settings_revision from identity.pages p where p.id = coalesce(page, pg_temp.f('page'))::uuid),
                               jsonb_build_object('layout', jsonb_build_object('t', clock_timestamp()::text))::text))
$$;

create function pg_temp.visit(username text default 'pub_shop', link text default null)
returns jsonb
language sql
as $$ select pg_temp.as_app(null, null, format('select identity.public_page(%L, %L)::text', username, link))::jsonb $$;

create function pg_temp.versions(page text default null)
returns text
language sql
as $$ select coalesce(string_agg(v.number::text, ',' order by v.number), '') from identity.page_versions v where v.page_id = coalesce(page, pg_temp.f('page'))::uuid $$;

create function pg_temp.live_number(page text default null)
returns integer
language sql
as $$ select v.number from identity.pages p join identity.page_versions v on v.id = p.live_version_id where p.id = coalesce(page, pg_temp.f('page'))::uuid $$;

-- A draft revision remembered between two statements.
create temporary table mark (v integer) on commit drop;
insert into mark values (0);

-- The snapshot ------------------------------------------------------------------------------------------------------------------

-- The draft: root holds a (layout w 2), b (hidden), c (for you), e (removed before the second publish), then f (with_visitors, made
-- directly: no call makes one yet); work (titled) holds x and a; private (not listed) holds b; d is on no link.
select pg_temp.q(1, format('identity.add_link(%s, %L, %L, %L, true)', pg_temp.rid(), pg_temp.f('page'), 'work', 'Work'));
select pg_temp.q(1, format('identity.add_link(%s, %L, %L, null, false)', pg_temp.rid(), pg_temp.f('page'), 'private'));
insert into fx select 'work', l.id from identity.links l where l.page_id = pg_temp.f('page')::uuid and l.slug = 'work';
insert into fx select 'private', l.id from identity.links l where l.page_id = pg_temp.f('page')::uuid and l.slug = 'private';
select pg_temp.add('a', 'for_visitors', null, '{"tokens": {"--ik-accent": "#ff0000"}, "slots": {"title": "Alpha"}}');
select pg_temp.add('b');
select pg_temp.add('c', 'for_you', null, '{"tokens": {}, "slots": {"secret": "for-you-marker-1"}}');
select pg_temp.add('e');
select pg_temp.add('x', 'for_visitors', pg_temp.f('work'));
select pg_temp.add('d');
select pg_temp.q(1, format('identity.place_element(%s, %L, %L, null)', pg_temp.rid(), pg_temp.f('work'), pg_temp.id('a')));
select pg_temp.q(1, format('identity.place_element(%s, %L, %L, null)', pg_temp.rid(), pg_temp.f('private'), pg_temp.id('b')));
select pg_temp.q(1, format('identity.unplace_element(%s, %L, %L)', pg_temp.rid(), pg_temp.f('root'), pg_temp.id('d')));
select pg_temp.q(1, format('identity.set_shown(%s, %L, false)', pg_temp.rid(), pg_temp.id('b')));
select pg_temp.q(1, format('identity.set_placement_layout(%s, %L, %L, %L::jsonb)', pg_temp.rid(), pg_temp.f('root'), pg_temp.id('a'), '{"w": 2}'));
create temporary table page_update on commit drop as
  select pg_temp.q(1, format('identity.update_page(%s, %L, 1, %L::jsonb)', pg_temp.rid(), pg_temp.f('page'),
    '{"theme": {"element": "themes/theme-diner-retro", "version": 1, "settings": {"tokens": {"--ik-bg": "#111111"}, "slots": {}}}, "layout": {"regions": ["main", "side"]}}')) as a;
select is(
  (select a from page_update),
  jsonb_build_object('page', jsonb_build_object('id', pg_temp.f('page'), 'settings_revision', 2, 'draft_revision', pg_temp.draft_revision()),
                     'purge', jsonb_build_object('account', null, 'names', '[]'::jsonb, 'directory', false)),
  'changing the page''s theme and layout answers its revisions and a purge that clears nothing, as any draft change does'
);

create temporary table first_publish on commit drop as select pg_temp.pub() as a;
select is(first_publish.a #>> '{version,number}', '1', 'the first publish makes version 1') from first_publish;
select is(
  (select array_agg(k order by k) from first_publish, jsonb_object_keys(first_publish.a) k),
  array['purge', 'unchanged', 'version'],
  'its answer holds the version, whether it was unchanged and the purge list'
);
select is(
  (select array_agg(k order by k) from first_publish, jsonb_object_keys(first_publish.a -> 'version') k),
  array['number', 'published_at'],
  '... the version being its number and its time'
);
select is(
  (select a -> 'purge' from first_publish),
  jsonb_build_object('account', pg_temp.f('acct'), 'names', jsonb_build_array('pub_shop'), 'directory', true),
  'the first publish of a listed account''s page purges the account, its name and the lists (directory: true)'
);
select is(
  (select v.snapshot -> 'elements' ? pg_temp.id('e') from identity.page_versions v where v.page_id = pg_temp.f('page')::uuid and v.number = 1),
  true,
  'version 1 holds e'
);

select pg_temp.q(1, format('identity.remove_element(%s, %L)', pg_temp.rid(), pg_temp.id('e')));
select is((select e.removed_at is not null from identity.page_elements e where e.id = pg_temp.id('e')::uuid), true, 'e is marked removed');
-- f: a with_visitors element made directly, on the root link.
create temporary table f_el on commit drop as
  with ins as (
    insert into identity.page_elements (page_id, element_key, element_version, kind)
    values (pg_temp.f('page')::uuid, 'audio/f', 1, 'with_visitors') returning id)
  select id from ins;
insert into els select 'f', id from f_el;
insert into identity.placements (link_id, element_id, page_id, position)
select pg_temp.f('root')::uuid, id, pg_temp.f('page')::uuid, (select count(*) from identity.placements where link_id = pg_temp.f('root')::uuid) from f_el;

create temporary table second_publish on commit drop as select pg_temp.pub() as a;
select is((select a #>> '{version,number}' from second_publish), '2', 'the second publish makes version 2');
select is(
  (select v.snapshot from identity.page_versions v where v.page_id = pg_temp.f('page')::uuid and v.number = 2),
  jsonb_build_object(
    'format', 1,
    'page', jsonb_build_object(
      'theme', jsonb_build_object('element', 'themes/theme-diner-retro', 'version', 1,
                                  'settings', jsonb_build_object('tokens', jsonb_build_object('--ik-bg', '#111111'), 'slots', '{}'::jsonb)),
      'layout', jsonb_build_object('regions', jsonb_build_array('main', 'side'))),
    'elements', jsonb_build_object(
      pg_temp.id('a'), jsonb_build_object('element', 'audio/a', 'version', 1, 'kind', 'for_visitors',
                                         'settings', jsonb_build_object('tokens', jsonb_build_object('--ik-accent', '#ff0000'), 'slots', jsonb_build_object('title', 'Alpha'))),
      pg_temp.id('b'), jsonb_build_object('element', 'audio/b', 'version', 1, 'kind', 'for_visitors',
                                         'settings', jsonb_build_object('tokens', '{}'::jsonb, 'slots', '{}'::jsonb)),
      pg_temp.id('x'), jsonb_build_object('element', 'audio/x', 'version', 1, 'kind', 'for_visitors',
                                         'settings', jsonb_build_object('tokens', '{}'::jsonb, 'slots', '{}'::jsonb)),
      pg_temp.id('f'), jsonb_build_object('element', 'audio/f', 'version', 1, 'kind', 'with_visitors',
                                         'settings', jsonb_build_object('tokens', '{}'::jsonb, 'slots', '{}'::jsonb))),
    'links', jsonb_build_array(
      jsonb_build_object('id', pg_temp.f('root'), 'slug', null, 'title', null, 'listed', true, 'placements', jsonb_build_array(
        jsonb_build_object('element', pg_temp.id('a'), 'layout', jsonb_build_object('w', 2)),
        jsonb_build_object('element', pg_temp.id('b'), 'layout', '{}'::jsonb),
        jsonb_build_object('element', pg_temp.id('f'), 'layout', '{}'::jsonb))),
      jsonb_build_object('id', pg_temp.f('work'), 'slug', 'work', 'title', 'Work', 'listed', true, 'placements', jsonb_build_array(
        jsonb_build_object('element', pg_temp.id('x'), 'layout', '{}'::jsonb),
        jsonb_build_object('element', pg_temp.id('a'), 'layout', '{}'::jsonb))),
      jsonb_build_object('id', pg_temp.f('private'), 'slug', 'private', 'title', null, 'listed', false, 'placements', jsonb_build_array(
        jsonb_build_object('element', pg_temp.id('b'), 'layout', '{}'::jsonb))))),
  'the snapshot is exactly the format: the theme and layout; the public elements (shown or hidden) that are placed; the links in order with their placements; and no for-you, removed or unplaced element'
);
select is(
  (select array_agg(k order by k) from identity.page_versions v, jsonb_object_keys(v.snapshot) k where v.page_id = pg_temp.f('page')::uuid and v.number = 2),
  array['elements', 'format', 'links', 'page'],
  'its keys are format, page, elements and links'
);
select is_empty(
  $$select t from (values ('for-you-marker-1'), ('"revision"'), ('"published_at"'), ('"changed_at"'), ('"shown"'), ('"removed_at"'),
                   ('00000000-0000-4000-8000-0000000b0001'), ('00000000-0000-4000-8000-0000000b0002'), ('00000000-0000-4000-8000-0000000b0003')) v(t)
    cross join identity.page_versions pv
    where pv.page_id = '$$ || pg_temp.f('page') || $$' and position(v.t in pv.snapshot::text) > 0$$,
  'no snapshot holds a for-you element''s text, a revision, a time, a shown flag or a sign-in ID'
);
select is(
  (select array_agg(k) from (select k from identity.page_versions v, jsonb_object_keys(v.snapshot -> 'elements') k
                             where v.page_id = pg_temp.f('page')::uuid and v.number = 2 and k in (pg_temp.id('c'), pg_temp.id('d'), pg_temp.id('e'))) x),
  null,
  'the for-you, unplaced and removed elements are not in any snapshot'
);
select is(
  (select v.format::text || '/' || v.draft_revision::text || '/' || (v.published_by = pg_temp.uid(1)::uuid)::text
   from identity.page_versions v where v.page_id = pg_temp.f('page')::uuid and v.number = 2),
  '1/' || pg_temp.draft_revision()::text || '/true',
  'a version records its format, the draft revision it was made from and who published it'
);
select is(
  (select p.published_revision from identity.pages p where p.id = pg_temp.f('page')::uuid), pg_temp.draft_revision(),
  'the page''s published revision is the draft revision that was published'
);
select is(
  (select count(*)::integer from identity.page_elements e where e.id = pg_temp.id('e')::uuid), 0, 'publishing deleted the removed element'
);

-- Repeats and revisions ----------------------------------------------------------------------------------------------------------
create temporary table again on commit drop as select pg_temp.pub() as a;
select is(
  (select a from again),
  jsonb_build_object('version', (select a -> 'version' from second_publish), 'unchanged', true,
                     'purge', jsonb_build_object('account', null, 'names', '[]'::jsonb, 'directory', false)),
  'publishing an unchanged draft answers the live version, unchanged: true, and purges nothing'
);
select is(pg_temp.versions(), '1,2', '... and makes no new version');
-- A change that raises the draft revision but not the snapshot is unchanged too.
select pg_temp.q(1, format('identity.update_element(%s, %L, 1, %L::jsonb)', pg_temp.rid(), pg_temp.id('a'), '{"version": 1}'));
select is((pg_temp.pub() ->> 'unchanged'), 'true', 'a change that leaves the public part as it was is unchanged too');
select pg_temp.q(1, format('identity.update_element(%s, %L, 1, %L::jsonb)', pg_temp.rid(), pg_temp.id('c'), '{"settings": {"tokens": {}, "slots": {"secret": "for-you-marker-2"}}}'));
select is((pg_temp.pub() ->> 'unchanged'), 'true', 'and so is a change to a for-you element');
select is(pg_temp.versions(), '1,2', '(still two versions)');

select is(
  pg_temp.pub_err(1, null, (pg_temp.draft_revision() - 1)::text), array['HZI05', pg_temp.draft_revision()::text, null],
  'a draft revision that isn''t the page''s gives HZI05, with the current one as its detail'
);
select is((pg_temp.pub_err(1, null, 'null'))[1], '22023', 'no draft revision gives 22023');
select is(pg_temp.versions(), '1,2', '(and neither made a version)');
update mark set v = pg_temp.draft_revision();
select pg_temp.touch();
select is(
  (pg_temp.pub_err(1, null, (select v from mark)::text))[1], 'HZI05', 'a publish from the revision before someone''s change gives HZI05'
);
select is(pg_temp.versions(), '1,2', '(still two versions)');

-- Roles: an editor may publish a live page, but not put one online.
select is(
  (select (pg_temp.pub(3) #>> '{version,number}')), '3', 'an editor may publish a page that is online'
);
select is(
  (pg_temp.pub_err(4))[1] || '/' || (pg_temp.pub_err(1, pg_temp.f('page2'), '0'))[1], '42501/42501',
  'a stranger, and a sign-in that isn''t on the account, get 42501'
);
select is(
  (pg_temp.refusal(null, null, format('select identity.publish(%s, %L, 1)::text', pg_temp.rid(), pg_temp.f('page'))))[1]
  || '/' || (pg_temp.refusal(pg_temp.uid(1), '00000000-0000-4000-8000-0000000c0001', format('select identity.publish(%s, %L, 1)::text', pg_temp.rid(), pg_temp.f('page'))))[1]
  || '/' || (pg_temp.err(1, format('identity.publish(%s, %L, 1)', pg_temp.rid(), '00000000-0000-4000-8000-000000000099')))[1],
  '42501/42501/P0002',
  'nobody signed in and a key get 42501, and a page that isn''t there P0002'
);
select is(pg_temp.versions(), '1,2,3', '(and only the editor''s made a version)');
-- Unpublishing ------------------------------------------------------------------------------------------------------------------
select is(
  (pg_temp.err(3, format('identity.unpublish(%s, %L)', pg_temp.rid(), pg_temp.f('page'))))[1] || '/' ||
  (pg_temp.err(4, format('identity.unpublish(%s, %L)', pg_temp.rid(), pg_temp.f('page'))))[1], '42501/42501',
  'an editor, and a stranger, can''t unpublish (42501)'
);
select pg_temp.add('y', 'for_visitors');
select pg_temp.pub();
select pg_temp.q(1, format('identity.remove_element(%s, %L)', pg_temp.rid(), pg_temp.id('y')));
select is(
  (select e.removed_at is not null from identity.page_elements e where e.id = pg_temp.id('y')::uuid), true, 'a live element is removed, so it stays until the next publish or unpublish'
);
create temporary table off on commit drop as select pg_temp.unpub(2) as a;
select is(
  (select a from off),
  jsonb_build_object('page', jsonb_build_object('id', pg_temp.f('page'), 'live', false), 'unchanged', false,
                     'purge', jsonb_build_object('account', pg_temp.f('acct'), 'names', jsonb_build_array('pub_shop'), 'directory', true)),
  'an admin unpublishes: the answer says the page isn''t live, and the purge clears the account and the lists'
);
select is(
  (select count(*)::integer from identity.page_elements e where e.id = pg_temp.id('y')::uuid), 0, 'unpublishing deleted the removed element'
);
select is(pg_temp.visit() ->> 'reason', 'unpublished', 'a visitor gets "unpublished"');
select is(
  (select p.live_version_id is null and p.published_at is null and p.published_revision is null and p.first_published_at is not null
   from identity.pages p where p.id = pg_temp.f('page')::uuid),
  true,
  'the page keeps when it was first published, and nothing else of its live version'
);
select is(pg_temp.versions(), '1,2,3,4', 'and its versions are kept');
select is(
  pg_temp.unpub(1) -> 'purge' ->> 'directory' || '/' || (pg_temp.unpub(1) ->> 'unchanged'), 'false/true',
  'unpublishing a page that isn''t live changes nothing, purges nothing and says unchanged'
);
select is(
  (pg_temp.pub_err(3))[1], '42501', 'an editor can''t put a page back online (42501)'
);
select pg_temp.touch();
create temporary table back on commit drop as select pg_temp.pub(1) as a;
select is(
  (select a #>> '{version,number}' from back), '5',
  'an owner puts it back online: a new version, numbered on from the last'
);
select is(
  (select a -> 'purge' from back),
  jsonb_build_object('account', pg_temp.f('acct'), 'names', jsonb_build_array('pub_shop'), 'directory', true),
  '... and the purge clears the lists again'
);
select is(pg_temp.visit() ->> 'found', 'true', 'a visitor sees the page again');
select pg_temp.touch();
select is(
  (pg_temp.pub(2) -> 'purge' ->> 'directory'), 'false', 'a publish of a page that is already online leaves the lists alone (directory: false)'
);
select pg_temp.touch();
select pg_temp.unpub(2);
select pg_temp.touch();
select is(
  (pg_temp.pub(2) #>> '{version,number}'), '7', 'an admin may put it online too'
);

-- first_published_at survives, published_at moves
select is(
  (select p.first_published_at < p.published_at from identity.pages p where p.id = pg_temp.f('page')::uuid), true,
  'the first publish''s time stays while the live version''s time moves on'
);
select is(
  pg_temp.q(1, format('identity.draft(%L)', pg_temp.f('page'))) #>> '{page,live_version}', '7', 'the draft says which version is live'
);

-- Replays
select pg_temp.touch();
create temporary table replayed on commit drop as
  select pg_temp.q(1, format('identity.publish(%L, %L, %s)', pg_temp.req(800), pg_temp.f('page'), pg_temp.draft_revision())) as a;
select is(
  pg_temp.q(1, format('identity.publish(%L, %L, %s)', pg_temp.req(800), pg_temp.f('page'), pg_temp.draft_revision())) = (select a from replayed), true,
  'the same request ID answers the same'
);
select is(pg_temp.versions(), '1,2,3,4,5,6,7,8', '... and made no second version');
select is(
  pg_temp.err(1, format('identity.publish(%L, %L, 0)', pg_temp.req(800), pg_temp.f('page'))), array['HZC01', null, null],
  'another input under that request ID is refused (HZC01)'
);

-- Pruning: the newest versions_kept stay, the live one among them -------------------------------------------------------------------------
update identity.settings set versions_kept = 3;
select pg_temp.pub(5, pg_temp.f('page2'));
select pg_temp.touch(pg_temp.f('page2'), 5);
select pg_temp.pub(5, pg_temp.f('page2'));
select pg_temp.touch(pg_temp.f('page2'), 5);
select pg_temp.pub(5, pg_temp.f('page2'));
select is(pg_temp.versions(pg_temp.f('page2')), '1,2,3', 'with versions_kept at 3, three publishes leave three versions');
select pg_temp.touch(pg_temp.f('page2'), 5);
select pg_temp.pub(5, pg_temp.f('page2'));
select pg_temp.touch(pg_temp.f('page2'), 5);
select pg_temp.pub(5, pg_temp.f('page2'));
select is(pg_temp.versions(pg_temp.f('page2')), '3,4,5', 'five publishes leave three, the newest, and no more');
select is(pg_temp.live_number(pg_temp.f('page2')), 5, '... the live one among them');
update identity.settings set versions_kept = 20;

-- Direct changes
select is(
  pg_temp.refused_by(format('update identity.page_versions set draft_revision = 99 where page_id = %L', pg_temp.f('page2'))),
  '23514/page_versions_never_change',
  'changing a published version directly is refused (page_versions_never_change)'
);
select is(
  pg_temp.refused_by(format('update identity.page_versions set snapshot = %L::jsonb where page_id = %L', '{}', pg_temp.f('page2'))),
  '23514/page_versions_never_change',
  '... whatever the column'
);
select is(
  pg_temp.refused_by(format('delete from identity.page_versions where page_id = %L and number = 5', pg_temp.f('page2'))),
  '23503/pages_live_version',
  'deleting the live version directly is refused (pages_live_version)'
);
select is(
  pg_temp.refused_by(format('delete from identity.page_versions where page_id = %L and number = 3', pg_temp.f('page2'))), 'ok',
  'an older one may be deleted (it is how pruning works)'
);
select is(
  pg_temp.refused_by(format('update identity.pages set live_version_id = (select v.id from identity.page_versions v where v.page_id = %L and v.number = 1) where id = %L',
                            pg_temp.f('page'), pg_temp.f('page2'))),
  '23503/pages_live_version',
  'a page pointing at another page''s version is refused (the composite key)'
);
select is(
  pg_temp.refused_by(format('update identity.pages set live_version_id = null where id = %L', pg_temp.f('page2'))),
  '23514/pages_live_together',
  'a live version cleared without the rest is refused (pages_live_together)'
);
select is(
  pg_temp.refused_by(format('insert into identity.page_versions (page_id, number, format, snapshot, draft_revision) values (%L, 9, 2, %L::jsonb, 1)', pg_temp.f('page2'), '{}')),
  '23514/page_versions_format',
  'a format number that no one has written is refused (page_versions_format)'
);
select is(
  pg_temp.refused_by(format('insert into identity.page_versions (page_id, number, snapshot, draft_revision) values (%L, 5, %L::jsonb, 1)', pg_temp.f('page2'), '{}')),
  '23505/page_versions_number',
  'and so is a second version with one number (page_versions_number)'
);

-- The size limit
update identity.settings set page_bytes_max = 65536;
create function pg_temp.sized(bytes integer)
returns text
language sql
as $$
  select jsonb_build_object('tokens', '{}'::jsonb, 'slots', jsonb_build_object('s', repeat('x', bytes - octet_length(jsonb_build_object('tokens', '{}'::jsonb, 'slots', jsonb_build_object('s', ''))::text))))::text
$$;
select pg_temp.add('big1', 'for_visitors', null, pg_temp.sized(30000), 6, pg_temp.f('page3'));
select pg_temp.add('big2', 'for_visitors', null, pg_temp.sized(30000), 6, pg_temp.f('page3'));
select is((pg_temp.pub_err(3, pg_temp.f('page3')))[1], '42501', 'an editor can''t put a never-published page online');
select is((pg_temp.pub_err(6, pg_temp.f('page3')))[1], 'ok', 'a page just under the limit publishes');
select pg_temp.add('big3', 'for_visitors', null, pg_temp.sized(30000), 6, pg_temp.f('page3'));
select is(
  (pg_temp.pub_err(6, pg_temp.f('page3')))[1:2], array['HZI06', 'page_too_big'], 'a page over the limit gives HZI06 page_too_big'
);
select cmp_ok(
  (pg_temp.pub_err(6, pg_temp.f('page3')))[3]::integer, '>', 65536, '... with its size in the hint'
);
select is(pg_temp.versions(pg_temp.f('page3')), '1', '(and made no version)');
update identity.settings set page_bytes_max = 1048576;
select is((pg_temp.pub_err(6, pg_temp.f('page3')))[1], 'ok', 'with the limit back at 1 MB it publishes');

-- A page taken offline: an editor can't put it online, an admin can (page 3's account has both)
select pg_temp.unpub(6, pg_temp.f('page3'));
select pg_temp.touch(pg_temp.f('page3'), 6);
select is(
  (pg_temp.pub_err(3, pg_temp.f('page3')))[1], '42501', 'an editor can''t put a page online that was taken offline'
);
select is(
  (pg_temp.pub_err(2, pg_temp.f('page3')))[1], 'ok', 'an admin can'
);

-- purge.directory --------------------------------------------------------------------------------------------------------------------------
select is(
  pg_temp.q(1, format('identity.update_account(%s, %L, %L::jsonb)', pg_temp.rid(), pg_temp.f('acct'), '{"display_name": "Pub Shop Ltd"}')) -> 'purge' ->> 'directory',
  'true',
  'changing the display name of a listed account with a live page purges the lists'
);
select is(
  pg_temp.q(6, format('identity.update_account(%s, %L, %L::jsonb)', pg_temp.rid(), pg_temp.f('acct3'), '{"listed": false}')) -> 'purge' ->> 'directory',
  'true',
  'unlisting a listed, live account does too'
);
select is(
  pg_temp.q(6, format('identity.update_account(%s, %L, %L::jsonb)', pg_temp.rid(), pg_temp.f('acct3'), '{"display_name": "Quiet"}')) -> 'purge' ->> 'directory',
  'false',
  'but changing an unlisted account does not'
);
select is(
  pg_temp.unpub(6, pg_temp.f('page3')) -> 'purge' ->> 'directory', 'false', 'taking an unlisted account''s page offline leaves the lists alone'
);
select pg_temp.touch(pg_temp.f('page3'), 6);
select is(
  (pg_temp.pub(6, pg_temp.f('page3')) -> 'purge' ->> 'directory'), 'false', 'and so does putting it online'
);
select is(
  pg_temp.q(5, format('identity.rename_account(%s, %L, %L)', pg_temp.rid(), pg_temp.f('acct2'), 'prune_new')) -> 'purge',
  jsonb_build_object('account', pg_temp.f('acct2'), 'names', jsonb_build_array('pub_prune', 'prune_new'), 'directory', true),
  'renaming a listed, live account purges the lists'
);
select is(
  pg_temp.q(5, format('identity.delete_account(%s, %L)', pg_temp.rid(), pg_temp.f('acct2'))) -> 'purge' ->> 'directory',
  'true',
  'and deleting one does'
);
select is(
  (select count(*)::integer from identity.page_versions v where v.page_id = pg_temp.f('page2')::uuid)
  + (select count(*)::integer from identity.pages p where p.id = pg_temp.f('page2')::uuid),
  0,
  'deleting an account removes its page and every version, the live one included'
);
select is(
  (select count(*)::integer from identity.accounts a where a.id = pg_temp.f('acct')::uuid) , 1, '(the first account is still there)'
);
select pg_temp.unpub(1);
select is(
  pg_temp.q(1, format('identity.update_account(%s, %L, %L::jsonb)', pg_temp.rid(), pg_temp.f('acct'), '{"display_name": "Pub Shop"}')) -> 'purge' ->> 'directory',
  'false',
  'changing a listed account whose page isn''t live leaves the lists alone'
);

select * from finish();
rollback;
