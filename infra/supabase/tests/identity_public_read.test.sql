-- Tests for migrations/*_identity_pages.sql, what visitors read (docs/design/data-model.md, sections 4.8, 4.11, 6.6 and 6.7): the answer
-- to public_page (its shape, its elements in order, hidden and for-you elements withheld at once, draft changes waiting for a publish),
-- every reason a page isn't found, a renamed account's redirect, held and deleted names, junk input, who may call it and the members-only
-- draft, and the directory (listed, claimed and live accounts only, newest first, a cursor, a capped size), and last that a visit
-- reads the stored snapshot a fixed number of times, whatever the page's size, under the generic plan a pooled connection keeps
-- (design facts 24 and 25, edge case 59). Run by the Database check on every pull request against a fresh database; everything
-- runs in a transaction that is rolled back.
begin;
create extension if not exists pgtap with schema extensions;
set local search_path = extensions, public;

select plan(86);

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
select pg_temp.uid(n)::uuid, 'person' || n || '@identity-public-read.test', now() from generate_series(1, 6) n;
update identity.settings set accounts_per_day_max = 100, owned_accounts_max = 100;

create temporary table fx (name text primary key, id uuid) on commit drop;
create function pg_temp.f(name text)
returns text
language sql
as $$ select fx.id::text from fx where fx.name = f.name $$;

-- Sign-in 1 owns the business "read_shop" (page `page`); sign-in 2 is its admin and sign-in 3 its editor (added directly); sign-in
-- 4 is a stranger. Sign-in 5 has the personal account "read_quiet", which isn't listed. Sign-in 6 owns "read_old" (to be renamed)
-- and "read_dead" (to be deleted).
create temporary table made on commit drop as
  select 1 as n, pg_temp.q(1, format('identity.create_account(%L, %L, %L, %L)', pg_temp.req(1), 'business', 'read_shop', 'Read Shop')) as a
  union all select 2, pg_temp.q(5, format('identity.create_account(%L, %L, %L, %L)', pg_temp.req(2), 'person', 'read_quiet', 'Quiet Person'))
  union all select 3, pg_temp.q(6, format('identity.create_account(%L, %L, %L, %L)', pg_temp.req(3), 'business', 'read_old', 'Old Name'))
  union all select 4, pg_temp.q(6, format('identity.create_account(%L, %L, %L, %L)', pg_temp.req(4), 'business', 'read_dead', 'Dead Name'));
insert into fx
select 'acct', (a #>> '{account,id}')::uuid from made where n = 1
union all select 'page', (a #>> '{page,id}')::uuid from made where n = 1
union all select 'root', (a #>> '{root_link,id}')::uuid from made where n = 1
union all select 'acct2', (a #>> '{account,id}')::uuid from made where n = 2
union all select 'page2', (a #>> '{page,id}')::uuid from made where n = 2
union all select 'acct3', (a #>> '{account,id}')::uuid from made where n = 3
union all select 'page3', (a #>> '{page,id}')::uuid from made where n = 3
union all select 'acct4', (a #>> '{account,id}')::uuid from made where n = 4;
insert into identity.account_members (account_id, account_kind, user_id, role)
values (pg_temp.f('acct')::uuid, 'business', pg_temp.uid(2)::uuid, 'admin'),
       (pg_temp.f('acct')::uuid, 'business', pg_temp.uid(3)::uuid, 'editor');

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
create function pg_temp.pub(who integer default 1, page text default null)
returns jsonb
language sql
as $$
  select pg_temp.q(who, format('identity.publish(%s, %L, %s)', pg_temp.rid(), coalesce(page, pg_temp.f('page')), pg_temp.draft_revision(page)))
$$;

-- What a visitor gets at an address (nobody signed in).
create function pg_temp.visit(username text default 'read_shop', link text default null)
returns jsonb
language sql
as $$ select pg_temp.as_app(null, null, format('select identity.public_page(%L, %L)::text', username, link))::jsonb $$;

-- The element names of a visit, in order.
create function pg_temp.seen(username text default 'read_shop', link text default null)
returns text
language sql
as $$
  select coalesce(string_agg(substr(x ->> 'element', 7), ' ' order by o), '')
  from jsonb_array_elements(pg_temp.visit(username, link) -> 'elements') with ordinality as t(x, o)
$$;

-- A visit's reason for not finding a page, or its redirect.
create function pg_temp.why(username text, link text default null)
returns text
language sql
as $$
  select case when v ->> 'found' = 'true' then 'found'
              when v ? 'redirect' then 'redirect:' || (v #>> '{redirect,username}') || '/' || coalesce(v #>> '{redirect,link}', '-')
              else v ->> 'reason' end
  from (select pg_temp.visit(username, link) v) x
$$;

-- The page ------------------------------------------------------------------------------------------------------------------------

select pg_temp.q(1, format('identity.add_link(%s, %L, %L, %L, true)', pg_temp.rid(), pg_temp.f('page'), 'work', 'Work'));
select pg_temp.q(1, format('identity.add_link(%s, %L, %L, null, false)', pg_temp.rid(), pg_temp.f('page'), 'secret'));
insert into fx select 'work', l.id from identity.links l where l.page_id = pg_temp.f('page')::uuid and l.slug = 'work';
insert into fx select 'secret', l.id from identity.links l where l.page_id = pg_temp.f('page')::uuid and l.slug = 'secret';
select pg_temp.add('a', 'for_visitors', null, '{"tokens": {"--ik-accent": "#ff0000"}, "slots": {"title": "Alpha"}}');
select pg_temp.add('b');
select pg_temp.add('c', 'for_you', null, '{"tokens": {}, "slots": {"secret": "for-you-marker-1"}}');
select pg_temp.add('d');
select pg_temp.add('x', 'for_visitors', pg_temp.f('work'));
select pg_temp.add('y', 'for_visitors', pg_temp.f('secret'));
select pg_temp.q(1, format('identity.set_placement_layout(%s, %L, %L, %L::jsonb)', pg_temp.rid(), pg_temp.f('root'), pg_temp.id('a'), '{"w": 2}'));
select pg_temp.q(1, format('identity.update_page(%s, %L, 1, %L::jsonb)', pg_temp.rid(), pg_temp.f('page'),
  '{"theme": {"element": "themes/theme-diner-retro", "version": 1, "settings": {"tokens": {"--ik-bg": "#111111"}, "slots": {}}}, "layout": {"regions": ["main"]}}'));

select is(pg_temp.why('read_shop'), 'unpublished', 'a page that was never published answers unpublished');
select pg_temp.pub();
select is(pg_temp.visit() ->> 'found', 'true', 'after a publish it answers');
select is(
  (select array_agg(k order by k) from jsonb_object_keys(pg_temp.visit()) k),
  array['account', 'elements', 'found', 'link', 'links', 'page', 'version'],
  'the answer holds the account, the page, the link, the links, the elements and the version'
);
select is(
  (select array_agg(k order by k) from jsonb_object_keys(pg_temp.visit() -> 'account') k),
  array['claimed', 'created_at', 'display_name', 'id', 'kind', 'listed', 'made_by', 'tribute', 'username'],
  'the account is its public view: no member, no sign-in, no maker''s ID'
);
select is(
  (select jsonb_build_object('username', v #>> '{account,username}', 'name', v #>> '{account,display_name}', 'kind', v #>> '{account,kind}', 'id', v #>> '{account,id}')
   from (select pg_temp.visit() v) x),
  jsonb_build_object('username', 'read_shop', 'name', 'Read Shop', 'kind', 'business', 'id', pg_temp.f('acct')),
  '... of the account whose name it is'
);
select is(
  pg_temp.visit() -> 'page', '{"theme": {"element": "themes/theme-diner-retro", "version": 1, "settings": {"tokens": {"--ik-bg": "#111111"}, "slots": {}}}, "layout": {"regions": ["main"]}}'::jsonb,
  'the page is the theme and the layout of the live version'
);
select is(pg_temp.visit() -> 'link', '{"slug": null, "title": null, "listed": true}'::jsonb, 'the link is its slug, title and listing');
select is(
  pg_temp.visit() -> 'links', '[{"slug": null, "title": null}, {"slug": "work", "title": "Work"}]'::jsonb,
  'the links are the listed ones, in order, each with its slug and title'
);
select is(
  (select jsonb_build_object('keys', (select array_agg(k order by k) from jsonb_object_keys(e) k), 'element', e ->> 'element', 'version', e -> 'version',
                             'kind', e ->> 'kind', 'settings', e -> 'settings', 'layout', e -> 'layout', 'id', e ->> 'id')
   from (select pg_temp.visit() -> 'elements' -> 0 as e) x),
  jsonb_build_object('keys', jsonb_build_array('element', 'id', 'kind', 'layout', 'settings', 'version'), 'element', 'audio/a', 'version', 1,
                     'kind', 'for_visitors', 'settings', '{"tokens": {"--ik-accent": "#ff0000"}, "slots": {"title": "Alpha"}}'::jsonb,
                     'layout', '{"w": 2}'::jsonb, 'id', pg_temp.id('a')),
  'an element is its ID, library element, version, kind, settings and layout on this link'
);
select is(
  (select array_agg(k order by k) from jsonb_object_keys(pg_temp.visit() -> 'version') k), array['number', 'published_at'],
  'the version is its number and its time'
);
select is(pg_temp.seen(), 'a b d', 'the root link''s elements follow its order, and a for-you element is not among them');
select is(pg_temp.seen('read_shop', 'work'), 'x', 'another link shows its own elements');

-- An unlisted link answers at its address, marked not listed, and is not in the list of links.
select is(pg_temp.seen('read_shop', 'secret'), 'y', 'an unlisted link answers at its address');
select is(pg_temp.visit('read_shop', 'secret') -> 'link', '{"slug": "secret", "title": null, "listed": false}'::jsonb, '... saying it is not listed');
select is(
  pg_temp.visit('read_shop', 'secret') -> 'links', '[{"slug": null, "title": null}, {"slug": "work", "title": "Work"}]'::jsonb,
  '... and it is in no list of links'
);
select is(pg_temp.seen('  READ_SHOP ', ' WORK '), 'x', 'a name and a link are trimmed and lower-cased');

-- Draft changes wait for a publish
select pg_temp.add('z');
select pg_temp.q(1, format('identity.place_element(%s, %L, %L, %L)', pg_temp.rid(), pg_temp.f('root'), pg_temp.id('d'), pg_temp.id('a')));
select pg_temp.q(1, format('identity.update_element(%s, %L, 1, %L::jsonb)', pg_temp.rid(), pg_temp.id('b'), '{"settings": {"tokens": {}, "slots": {"note": "draft only"}}}'));
select pg_temp.q(1, format('identity.add_link(%s, %L, %L, %L, true)', pg_temp.rid(), pg_temp.f('page'), 'later', 'Later'));
select is(pg_temp.seen(), 'a b d', 'new elements and a new order in the draft are not visible before a publish');
select is(
  (select e -> 'settings' from (select pg_temp.visit() -> 'elements' -> 1 as e) x), '{"tokens": {}, "slots": {}}'::jsonb,
  '... nor are new settings'
);
select is(pg_temp.why('read_shop', 'later'), 'no_link', '... nor a new link');

-- Hide and show apply at once
select pg_temp.q(1, format('identity.set_shown(%s, %L, false)', pg_temp.rid(), pg_temp.id('b')));
select is(pg_temp.seen(), 'a d', 'a hidden element is absent');
select pg_temp.q(1, format('identity.set_shown(%s, %L, true)', pg_temp.rid(), pg_temp.id('b')));
select is(pg_temp.seen(), 'a b d', '... and back after showing it, with no publish');
select is(
  (select e -> 'settings' from (select pg_temp.visit() -> 'elements' -> 1 as e) x), '{"tokens": {}, "slots": {}}'::jsonb,
  '... with the settings it was published with'
);
select pg_temp.q(1, format('identity.update_element(%s, %L, 1, %L::jsonb)', pg_temp.rid(), pg_temp.id('x'), '{"kind": "for_you"}'));
select is(pg_temp.seen('read_shop', 'work'), '', 'an element switched to for-you is absent');
select pg_temp.q(1, format('identity.update_element(%s, %L, 2, %L::jsonb)', pg_temp.rid(), pg_temp.id('x'), '{"kind": "for_visitors"}'));
select is(pg_temp.seen('read_shop', 'work'), 'x', '... and back when switched to a public kind again');

-- A removed element still live is present until the next publish
select pg_temp.q(1, format('identity.remove_element(%s, %L)', pg_temp.rid(), pg_temp.id('d')));
select is(pg_temp.seen(), 'a b d', 'a removed element that the live version shows is still present');

-- The members-only read
select is(
  array[(pg_temp.err(4, format('identity.draft(%L)', pg_temp.f('page'))))[1],
        (pg_temp.refusal(null, null, format('select identity.draft(%L)::text', pg_temp.f('page'))))[1],
        (pg_temp.refusal(pg_temp.uid(1), '00000000-0000-4000-8000-0000000c0001', format('select identity.draft(%L)::text', pg_temp.f('page'))))[1],
        (pg_temp.err(1, format('identity.draft(%L)', '00000000-0000-4000-8000-000000000099')))[1]],
  array['42501', '42501', '42501', 'P0002'],
  'the draft gives a stranger, nobody signed in and a key 42501, and a page that isn''t there P0002'
);
create temporary table as_editor on commit drop as select pg_temp.q(3, format('identity.draft(%L)', pg_temp.f('page'))) as d;
select is(
  (select array_agg(k order by k) from as_editor, jsonb_object_keys(as_editor.d) k), array['elements', 'limits', 'links', 'page'],
  'an editor gets the page, the elements, the links and the limits'
);
select is(
  (select array_agg(k order by k) from as_editor, jsonb_object_keys(as_editor.d -> 'page') k),
  array['account_id', 'draft_revision', 'id', 'layout', 'live_version', 'published_at', 'published_revision', 'settings_revision', 'theme'],
  '... the page being its theme, layout, revisions and live version'
);
select is(
  (select jsonb_build_object('live', d #>> '{page,live_version}', 'rev', (d #>> '{page,published_revision}')::integer < (d #>> '{page,draft_revision}')::integer)
   from as_editor),
  '{"live": "1", "rev": true}'::jsonb,
  '... the live version being 1, and the draft ahead of what was published'
);
select is(
  (select string_agg(substr(e ->> 'element', 7) || case when e ->> 'removed_at' is not null then '*' else '' end, ' ' order by o)
   from as_editor, jsonb_array_elements(as_editor.d -> 'elements') with ordinality as t(e, o)),
  'a b c d* x y z',
  '... and every element, oldest first, the for-you one and the removed one (starred) included'
);
select is(
  (select e #>> '{settings,slots,secret}' from as_editor, jsonb_array_elements(as_editor.d -> 'elements') e where e ->> 'element' = 'audio/c'),
  'for-you-marker-1',
  'a for-you element''s settings are in the draft, for the account''s people only'
);
select is(
  (select array_agg(l ->> 'slug' order by o) from as_editor, jsonb_array_elements(as_editor.d -> 'links') with ordinality as t(l, o)),
  array[null, 'work', 'secret', 'later'],
  'the links are in order, with the draft''s new one'
);
select is(
  (select d -> 'limits' from as_editor), '{"elements": 250, "links": 20, "page_bytes": 1048576}'::jsonb, 'and the limits'
);
select is(
  (select jsonb_path_query_array(d, '$.links[0].placements[*].element') from as_editor),
  (select jsonb_agg(p.element_id order by p.position) from identity.placements p where p.link_id = pg_temp.f('root')::uuid),
  'each link''s placements, in order, are in the draft'
);

-- The next publish
select pg_temp.pub();
select is(pg_temp.seen(), 'a b z', 'after the next publish a visitor sees the draft as it was, and the removed element is gone');
select is(pg_temp.why('read_shop', 'later'), 'found', '... and the new link');
select is(
  pg_temp.visit() -> 'links', '[{"slug": null, "title": null}, {"slug": "work", "title": "Work"}, {"slug": "later", "title": "Later"}]'::jsonb,
  '... in the list of links'
);

-- The reasons a page isn't found ---------------------------------------------------------------------------------------------------
select is(pg_temp.why('nobody_here'), 'no_name', 'a name nobody has answers no_name');
select is(pg_temp.why('admin'), 'no_name', 'and so does a reserved word');
select is(pg_temp.why('read_shop', 'nope'), 'no_link', 'a link the page doesn''t have answers no_link');
select is(pg_temp.why('read_shop', 'A--b'), 'no_link', 'and so does one that can''t be a link at all');
select is(
  (select array_agg(pg_temp.why(n) order by o) from unnest(array['../x', '%00', repeat('a', 300), '', 'ab', 'a__b', ' ', '_ab', 'ab.c', 'äbc']) with ordinality as t(n, o)),
  array_fill('no_name'::text, array[10]),
  'junk input answers no_name'
);
select is(pg_temp.why(null), 'no_name', 'so does no name');
select is(pg_temp.why('read_shop', ''), 'found', 'an empty link is the root link');

-- Junk reads no table: with the names' table gone, a name that can't be one still answers, and a real one fails.
alter table identity.usernames rename to usernames_away;
select is(pg_temp.why('../x'), 'no_name', 'a name that fails its shape answers without reading any table');
select is(pg_temp.why('read_shop', 'A--b'), 'no_link', 'and so does a link that fails its shape');
select is((pg_temp.refusal(null, null, format('select identity.public_page(%L, null)::text', 'read_shop')))[1], '42P01', '(while a real name does read the table)');
alter table identity.usernames_away rename to usernames;

select is(pg_temp.why('read_quiet'), 'unpublished', 'an unlisted account''s page that was never published answers unpublished');
select pg_temp.q(5, format('identity.update_account(%s, %L, %L::jsonb)', pg_temp.rid(), pg_temp.f('acct2'), '{"listed": false}'));
select pg_temp.add('q1', 'for_visitors', null, null, 5, pg_temp.f('page2'));
select pg_temp.pub(5, pg_temp.f('page2'));
select is(pg_temp.seen('read_quiet'), 'q1', 'an unlisted account answers at its address');
select is(pg_temp.visit('read_quiet') #>> '{account,listed}', 'false', '... saying it is not listed');
select is(pg_temp.visit('read_quiet') #>> '{account,kind}', 'person', '(a personal account)');

-- Everything hidden
select pg_temp.q(5, format('identity.set_shown(%s, %L, false)', pg_temp.rid(), pg_temp.id('q1')));
select is(
  (select jsonb_build_object('found', v -> 'found', 'elements', v -> 'elements') from (select pg_temp.visit('read_quiet') v) x),
  '{"found": true, "elements": []}'::jsonb,
  'with everything hidden the page is found, with no elements'
);

-- Renames, holds and deletions
select pg_temp.pub(6, pg_temp.f('page3'));
select is(pg_temp.why('read_old'), 'found', 'a name answers when its account has a live page...');
select pg_temp.q(6, format('identity.update_account(%s, %L, %L::jsonb)', pg_temp.rid(), pg_temp.f('acct3'), '{"display_name": "Old Name"}'));
select pg_temp.q(6, format('identity.rename_account(%s, %L, %L)', pg_temp.rid(), pg_temp.f('acct3'), 'read_new'));
select is(pg_temp.why('read_old'), 'redirect:read_new/-', '... and a renamed account''s old name redirects to the new one');
select is(pg_temp.why('read_old', 'work'), 'redirect:read_new/work', 'carrying the link''s slug');
select is(pg_temp.why(' READ_OLD ', ' Work '), 'redirect:read_new/work', '... trimmed and lower-cased');
select is(pg_temp.visit('read_old'), '{"found": false, "redirect": {"username": "read_new", "link": null}}'::jsonb, '(the whole answer)');
select is(pg_temp.why('read_old', 'A--b'), 'no_link', 'a link that fails its shape still answers no_link, before the name is read');
select is(pg_temp.why('read_new'), 'found', 'the new name answers');
update identity.usernames set held_until = clock_timestamp() - interval '1 second' where name = 'read_old';
select is(pg_temp.why('read_old'), 'no_name', 'a hold that has ended answers no_name, not a redirect, before any tidy');
select pg_temp.q(6, format('identity.delete_account(%s, %L)', pg_temp.rid(), pg_temp.f('acct4')));
select is(pg_temp.why('read_dead'), 'no_name', 'a deleted account''s held name answers no_name');
select is(
  (select u.state || '/' || (u.account_id is null)::text from identity.usernames u where u.name = 'read_dead'), 'held/true',
  '(it is held, with no account)'
);

-- Who may call
select is(
  array[(pg_temp.refusal(null, null, format('select identity.public_page(%L, null)::text', 'read_shop')))[1],
        (pg_temp.refusal(pg_temp.uid(4), null, format('select identity.public_page(%L, null)::text', 'read_shop')))[1],
        (pg_temp.refusal(pg_temp.uid(4), '00000000-0000-4000-8000-0000000c0001', format('select identity.public_page(%L, null)::text', 'read_shop')))[1],
        (pg_temp.refusal(null, null, 'select identity.directory(null, 10)::text'))[1],
        (pg_temp.refusal(pg_temp.uid(4), '00000000-0000-4000-8000-0000000c0001', 'select identity.directory(null, 10)::text'))[1]],
  array['ok', 'ok', 'ok', 'ok', 'ok'],
  'nobody signed in, a stranger and a key may all call public_page and directory'
);

-- The directory ------------------------------------------------------------------------------------------------------------------------
-- 105 more accounts, made directly with IDs newer than any real one: all claimed, listed and live, but n = 3 (not listed), 4 (no live
-- version) and 5 (not claimed).
create function pg_temp.acct(n integer) returns uuid language sql as $$ select ('02a28fd9-6300-7064-9df1-003a40a4' || lpad(n::text, 4, '0'))::uuid $$;
create function pg_temp.pg(n integer) returns uuid language sql as $$ select ('01a28fd9-6300-7064-9df1-003b40a4' || lpad(n::text, 4, '0'))::uuid $$;
create function pg_temp.ver(n integer) returns uuid language sql as $$ select ('01a28fd9-6300-7064-9df1-003c40a4' || lpad(n::text, 4, '0'))::uuid $$;
insert into identity.accounts (id, kind, display_name, listed, claimed_at, created_at)
select pg_temp.acct(n), case when n % 2 = 0 then 'business' else 'person' end, 'Dir ' || n, n <> 3 and n <> 5,
       case when n = 5 then null else now() end, now() - interval '1 hour'
from generate_series(1, 105) n;
insert into identity.usernames (name, account_id, state) select 'dir' || lpad(n::text, 3, '0'), pg_temp.acct(n), 'current' from generate_series(1, 105) n;
insert into identity.pages (id, account_id) select pg_temp.pg(n), pg_temp.acct(n) from generate_series(1, 105) n;
insert into identity.page_versions (id, page_id, number, snapshot, draft_revision, published_at)
select pg_temp.ver(n), pg_temp.pg(n), 1, '{"format": 1, "page": {"theme": null, "layout": {}}, "elements": {}, "links": []}', 0, now() - interval '10 minutes'
from generate_series(1, 105) n where n <> 4;
update identity.pages p set live_version_id = pg_temp.ver(n), published_revision = 0, published_at = now() - interval '10 minutes', first_published_at = now() - interval '10 minutes'
from generate_series(1, 105) n where p.id = pg_temp.pg(n) and n <> 4;

create function pg_temp.dir(after_account text default null, size text default 'null')
returns jsonb
language sql
as $$ select pg_temp.as_app(null, null, format('select identity.directory(%L, %s)::text', after_account, size))::jsonb $$;

-- Everything that should be listed: claimed, listed, live.
select is(
  (select array_agg(k order by k) from jsonb_object_keys(pg_temp.dir(null, '1') -> 'accounts' -> 0) k),
  array['display_name', 'kind', 'published_at', 'username'],
  'a listed account is its username, display name, kind and when it was published'
);
select is(
  (select count(*)::integer from jsonb_array_elements(pg_temp.dir(null, '1000') -> 'accounts')), 100, 'a size over 100 is 100'
);
select is(
  (select count(*)::integer from jsonb_array_elements(pg_temp.dir(null, 'null') -> 'accounts')), 50, 'no size is 50'
);
select is(
  (select count(*)::integer from jsonb_array_elements(pg_temp.dir(null, '1') -> 'accounts')), 1, 'a size of 1 is 1'
);
select is(
  (select count(*)::integer from jsonb_array_elements(pg_temp.dir(null, '0') -> 'accounts')), 1, 'and a size below 1 is 1'
);
create temporary table dir_pages (n integer primary key, page jsonb) on commit drop;
do $$
declare
  cursor_id text := null;
  p integer := 0;
  answer jsonb;
begin
  loop
    p := p + 1;
    answer := pg_temp.dir(cursor_id, '40');
    insert into dir_pages values (p, answer);
    cursor_id := answer ->> 'next';
    exit when cursor_id is null or p > 10;
  end loop;
end;
$$;
select is(
  (select array_agg(jsonb_array_length(page -> 'accounts') order by n) from dir_pages),
  array[40, 40, (select count(*)::integer - 80 from identity.accounts a join identity.pages p on p.account_id = a.id where a.listed and a.claimed_at is not null and p.live_version_id is not null)],
  'paging with a cursor, 40 at a time, goes through every listed live account and ends'
);
select is((select page ->> 'next' from dir_pages where n = 3), null, 'the last page has no next');
select is((select page ->> 'next' from dir_pages where n = 1), pg_temp.acct(66)::text, 'a page with more to come names its last account as next');
select is(
  (select count(*)::integer from (select distinct a ->> 'username' u from dir_pages, jsonb_array_elements(page -> 'accounts') a) x),
  (select count(*)::integer from identity.accounts a join identity.pages p on p.account_id = a.id where a.listed and a.claimed_at is not null and p.live_version_id is not null),
  'no account is listed twice or missed'
);
select is_empty(
  $$select a ->> 'username' from (select jsonb_array_elements(page -> 'accounts') a from dir_pages) x where a ->> 'username' in ('dir003', 'dir004', 'dir005', 'read_quiet', 'read_old', 'read_dead')$$,
  'an unlisted account, one with no live version, an unclaimed one, an unlisted real one and held names are never listed'
);
select is(
  (select array_agg(u order by o) from (select a ->> 'username' u, row_number() over () o from (select jsonb_array_elements(page -> 'accounts') a from dir_pages where n = 2) x) y where o <= 3),
  array['dir065', 'dir064', 'dir063'],
  'accounts come newest first (the second page of 40 starts at dir065 here)'
);
select is(
  (select (a ->> 'username') || '/' || (a ->> 'display_name') || '/' || (a ->> 'kind')
   from (select jsonb_array_elements(pg_temp.dir(pg_temp.acct(7)::text, '1') -> 'accounts') a) x),
  'dir006/Dir 6/business',
  'the cursor is the account to come after: the next one down'
);
select is(
  (select pg_temp.dir(pg_temp.acct(7)::text, '1') ->> 'next'), pg_temp.acct(6)::text, 'with more to come, next is the last account listed'
);
-- Exactly as many accounts left as the size asked for: no next. One more than the size: a next.
select is(
  (select pg_temp.dir(pg_temp.acct(7)::text, count(*)::text) ->> 'next'
   from identity.accounts a join identity.pages p on p.account_id = a.id
   where a.listed and a.claimed_at is not null and p.live_version_id is not null and a.id < pg_temp.acct(7)),
  null,
  'when exactly as many accounts are left as the size asked for, there is no next'
);
select is(
  (select pg_temp.dir(pg_temp.acct(7)::text, (count(*) - 1)::text) ->> 'next'
   from identity.accounts a join identity.pages p on p.account_id = a.id
   where a.listed and a.claimed_at is not null and p.live_version_id is not null and a.id < pg_temp.acct(7)),
  (select a.id::text from identity.accounts a join identity.pages p on p.account_id = a.id
   where a.listed and a.claimed_at is not null and p.live_version_id is not null and a.id < pg_temp.acct(7)
   order by a.id desc offset (select count(*) - 2 from identity.accounts a2 join identity.pages p2 on p2.account_id = a2.id
                              where a2.listed and a2.claimed_at is not null and p2.live_version_id is not null and a2.id < pg_temp.acct(7)) limit 1),
  'with one more than the size left, next is the last account listed'
);
select is(
  pg_temp.dir((select min(a.id::text) from identity.accounts a join identity.pages p on p.account_id = a.id
               where a.listed and a.claimed_at is not null and p.live_version_id is not null), '10'),
  '{"accounts": [], "next": null}'::jsonb,
  'a cursor at the oldest listed account gives an empty list and no next'
);
select is(
  (select a ->> 'published_at' from (select jsonb_array_elements(pg_temp.dir(pg_temp.acct(7)::text, '1') -> 'accounts') a) x),
  (select private.utc(p.published_at) from identity.pages p where p.id = pg_temp.pg(6)),
  'published_at is when the live version was published'
);
select pg_temp.q(1, format('identity.update_account(%s, %L, %L::jsonb)', pg_temp.rid(), pg_temp.f('acct'), '{"listed": false}'));
select is(
  (select count(*)::integer from dir_pages, jsonb_array_elements(page -> 'accounts') a where a ->> 'username' = 'read_shop'), 1,
  '(read_shop was listed)'
);
select is(
  (select count(*)::integer from (select jsonb_array_elements(pg_temp.dir(null, '1000') -> 'accounts') a) x where a ->> 'username' = 'read_shop'), 0,
  'and once unlisted it is no longer in the directory, though its page still answers'
);
select is(pg_temp.why('read_shop'), 'found', '(its page still answers)');

-- Reads that don't grow with the page -----------------------------------------------------------------------------------------------
-- A pooled connection keeps one generic plan for each statement of a function, and in it an expression runs once for every row. A
-- stored jsonb column read there (the page's snapshot, unpacked whole each time) cost a visit 1,421 block fetches against 56 for a
-- page of one element, so a visit is counted in blocks fetched from the snapshots' TOAST table, which can't flake as a timing can.
set local plan_cache_mode = force_generic_plan;

-- The blocks a statement fetches from identity.page_versions' TOAST table, where a snapshot is stored.
create function pg_temp.snapshot_reads(query text)
returns bigint
language plpgsql
as $$
declare
  toast oid := (select c.reltoastrelid from pg_catalog.pg_class c where c.oid = 'identity.page_versions'::regclass);
  before bigint := pg_catalog.pg_stat_get_xact_blocks_fetched(toast);
begin
  execute query;
  return pg_catalog.pg_stat_get_xact_blocks_fetched(toast) - before;
end $$;

-- Sign-in 4 owns the business "read_wide": 40 elements on its root link, each with 960 characters of hex (which barely compresses,
-- so the snapshot is stored out of line), and a link "one" holding only the first.
create temporary table wide on commit drop as
  select pg_temp.q(4, format('identity.create_account(%L, %L, %L, %L)', pg_temp.req(5), 'business', 'read_wide', 'Wide Page')) as a;
insert into fx
select 'wide_page', (a #>> '{page,id}')::uuid from wide;
select pg_temp.add(
  'wide' || i, 'for_visitors', null,
  (select jsonb_build_object('tokens', '{}'::jsonb, 'slots', jsonb_build_object('s', string_agg(md5(i || '/' || g), '' order by g)))::text
   from generate_series(1, 30) g),
  4, pg_temp.f('wide_page'))
from generate_series(1, 40) i;
select pg_temp.q(4, format('identity.add_link(%s, %L, %L, %L, true)', pg_temp.rid(), pg_temp.f('wide_page'), 'one', 'One'));
select pg_temp.q(4, format('identity.place_element(%s, %L, %L, null)', pg_temp.rid(),
  (select l.id from identity.links l where l.page_id = pg_temp.f('wide_page')::uuid and l.slug = 'one'), pg_temp.id('wide1')));
select pg_temp.pub(4, pg_temp.f('wide_page'));

select cmp_ok(
  pg_temp.snapshot_reads(format($q$select v.snapshot -> 'format' from identity.page_versions v
                                   where v.id = (select p.live_version_id from identity.pages p where p.id = %L)$q$, pg_temp.f('wide_page'))),
  '>', 0::bigint,
  'one read of the live snapshot fetches blocks, so the snapshot is stored out of line and the count can see reads'
);
select is(
  pg_temp.snapshot_reads($q$select identity.public_page('read_wide', null)$q$),
  pg_temp.snapshot_reads($q$select identity.public_page('read_wide', 'one')$q$),
  'a visit to the link with 40 elements fetches exactly as many blocks as a visit to the link with 1'
);
select cmp_ok(
  pg_temp.snapshot_reads($q$select identity.public_page('read_wide', null)$q$),
  '<=',
  3 * pg_temp.snapshot_reads(format($q$select v.snapshot -> 'format' from identity.page_versions v
                                       where v.id = (select p.live_version_id from identity.pages p where p.id = %L)$q$, pg_temp.f('wide_page'))),
  'and a visit reads the stored snapshot at most three times: its links, its page and its elements, one read each'
);

select * from finish();
rollback;
