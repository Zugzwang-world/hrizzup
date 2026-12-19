-- Tests for migrations/*_identity_pages.sql, what must never reach the public (docs/design/data-model.md, sections 4.8, 4.11, 6.4 and
-- 6.6): for one page holding a for-you element, a hidden element, a removed element and a shown one, on three links, no version's
-- snapshot holds a for-you element's ID, settings or placement; no answer of public_page for any link holds a hidden or for-you element's
-- ID or settings, or a draft's text; no answer of public_page, directory, publish or unpublish holds any member's sign-in ID; and a
-- hidden element, an element switched to for-you after a publish, and one removed after it stay withheld. Run by the Database check on
-- every pull request against a fresh database; everything runs in a transaction that is rolled back.
begin;
create extension if not exists pgtap with schema extensions;
set local search_path = extensions, public;

select plan(26);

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
select pg_temp.uid(n)::uuid, 'person' || n || '@identity-privacy.test', now() from generate_series(1, 4) n;

create temporary table fx (name text primary key, id uuid) on commit drop;
create function pg_temp.f(name text)
returns text
language sql
as $$ select fx.id::text from fx where fx.name = f.name $$;

-- Sign-in 1 owns the business "priv_shop"; sign-in 2 is its admin and sign-in 3 its editor (added directly); sign-in 4 is a stranger.
create temporary table made on commit drop as
  select pg_temp.q(1, format('identity.create_account(%L, %L, %L, %L)', pg_temp.req(1), 'business', 'priv_shop', 'Priv Shop')) as a;
insert into fx
select 'acct', (a #>> '{account,id}')::uuid from made
union all select 'page', (a #>> '{page,id}')::uuid from made
union all select 'root', (a #>> '{root_link,id}')::uuid from made;
insert into identity.account_members (account_id, account_kind, user_id, role)
values (pg_temp.f('acct')::uuid, 'business', pg_temp.uid(2)::uuid, 'admin'),
       (pg_temp.f('acct')::uuid, 'business', pg_temp.uid(3)::uuid, 'editor');

create temporary table els (n text primary key, id uuid) on commit drop;
create function pg_temp.add(name text, kind text, link text default null)
returns void
language plpgsql
as $$
declare
  ans jsonb;
begin
  ans := pg_temp.q(1, format('identity.add_element(%s, %L, %L, 1, %L, %L::jsonb, %L, null)', pg_temp.rid(), pg_temp.f('page'), 'audio/' || name, kind,
                             format('{"tokens": {}, "slots": {"text": "mk:%s:mk"}}', name), link));
  insert into els values (name, (ans #>> '{element,id}')::uuid);
end;
$$;
create function pg_temp.id(name text)
returns text
language sql
as $$ select e.id::text from els e where e.n = id.name $$;

create function pg_temp.place(link text, element text)
returns void
language sql
as $$ select pg_temp.q(1, format('identity.place_element(%s, %L, %L, null)', pg_temp.rid(), pg_temp.f(link), pg_temp.id(element))) $$;

create function pg_temp.pub()
returns jsonb
language sql
as $$
  select pg_temp.q(1, format('identity.publish(%s, %L, %s)', pg_temp.rid(), pg_temp.f('page'),
                             (select p.draft_revision from identity.pages p where p.id = pg_temp.f('page')::uuid)))
$$;

create function pg_temp.visit(username text, link text default null)
returns text
language sql
as $$ select pg_temp.as_app(null, null, format('select identity.public_page(%L, %L)::text', username, link)) $$;

select pg_temp.q(1, format('identity.add_link(%s, %L, %L, %L, true)', pg_temp.rid(), pg_temp.f('page'), 'second', 'Second'));
select pg_temp.q(1, format('identity.add_link(%s, %L, %L, null, false)', pg_temp.rid(), pg_temp.f('page'), 'third'));
insert into fx select 'second', l.id from identity.links l where l.page_id = pg_temp.f('page')::uuid and l.slug = 'second';
insert into fx select 'third', l.id from identity.links l where l.page_id = pg_temp.f('page')::uuid and l.slug = 'third';

-- shown: public, on the root link and on "second"; foryou: for you, on the root and "third"; hidden: public but hidden, on all three;
-- removed: public, removed before the publish; laterforyou: public at the publish and switched to for-you after it;
-- laterremoved: public at the publish and removed after it; draftonly: added after the publish and never published.
select pg_temp.add('shown', 'for_visitors');
select pg_temp.add('foryou', 'for_you');
select pg_temp.add('hidden', 'for_visitors');
select pg_temp.add('removed', 'for_visitors');
select pg_temp.add('laterforyou', 'for_visitors');
select pg_temp.add('laterremoved', 'for_visitors');
select pg_temp.place('second', 'shown');
select pg_temp.place('third', 'foryou');
select pg_temp.place('second', 'hidden');
select pg_temp.place('third', 'hidden');
select pg_temp.place('second', 'laterforyou');
select pg_temp.place('second', 'laterremoved');
select pg_temp.place('second', 'removed');
select pg_temp.q(1, format('identity.set_shown(%s, %L, false)', pg_temp.rid(), pg_temp.id('hidden')));
select pg_temp.q(1, format('identity.remove_element(%s, %L)', pg_temp.rid(), pg_temp.id('removed')));
select pg_temp.pub();

create temporary table seen_ids on commit drop as
select 'visit' as how, link, pg_temp.visit('priv_shop', link) as text from (values (null::text), ('second'), ('third'), ('missing')) v(link);

select is(
  (select array_agg(link order by link nulls first) from seen_ids where text::jsonb ->> 'found' = 'true'), array[null, 'second', 'third'],
  'every link of the page answers, so each can be checked'
);
select is(
  (select array_agg(substr(e ->> 'element', 7) order by o) from seen_ids, jsonb_array_elements(text::jsonb -> 'elements') with ordinality as t(e, o) where link = 'second'),
  array['shown', 'laterforyou', 'laterremoved'],
  '(what a visitor sees on "second": the shown element and the two that change later)'
);

-- The snapshot ---------------------------------------------------------------------------------------------------------------------
select is(
  (select count(*)::integer from identity.page_versions v where v.snapshot::text like '%' || pg_temp.id('foryou') || '%'), 0,
  'a for-you element''s ID is in no version''s snapshot'
);
select is(
  (select count(*)::integer from identity.page_versions v where v.snapshot::text like '%mk:foryou:mk%'), 0,
  '... nor are its settings'
);
select is(
  (select count(*)::integer from identity.page_versions v where v.snapshot::text like '%' || pg_temp.id('removed') || '%' or v.snapshot::text like '%mk:removed:mk%'), 0,
  'a removed element''s ID and settings are in no version''s snapshot'
);
select is(
  (select jsonb_path_query_array(v.snapshot, '$.links[*].placements[*].element') ?& array[pg_temp.id('shown'), pg_temp.id('hidden')]
   from identity.page_versions v where v.page_id = pg_temp.f('page')::uuid and v.number = 1),
  true,
  'a hidden element and a shown one are in the snapshot (it is shown or hidden at the moment of reading)'
);
select is(
  (select jsonb_path_query_array(v.snapshot, '$.links[*] ? (@.slug == "third").placements[*].element')
   from identity.page_versions v where v.page_id = pg_temp.f('page')::uuid and v.number = 1),
  jsonb_build_array(pg_temp.id('hidden')),
  'the link the for-you element was on holds only the hidden element''s placement'
);

-- Public reads ---------------------------------------------------------------------------------------------------------------------
select is(
  (select count(*)::integer from seen_ids where text like '%' || pg_temp.id('foryou') || '%' or text like '%mk:foryou:mk%'), 0,
  'the for-you element''s ID and settings are in no link''s answer'
);
select is(
  (select count(*)::integer from seen_ids where text like '%' || pg_temp.id('hidden') || '%' or text like '%mk:hidden:mk%'), 0,
  'the hidden element''s ID and settings are in no link''s answer, though they are in the snapshot'
);
select is(
  (select count(*)::integer from seen_ids where text like '%' || pg_temp.id('removed') || '%' or text like '%mk:removed:mk%'), 0,
  'the removed element''s ID and settings are in no link''s answer'
);
select is(
  (select count(*)::integer from seen_ids where text like '%mk:shown:mk%'), 2,
  '(while the shown element''s settings are, on its two links)'
);

-- Changes after the publish: switched to for-you, removed, hidden again, added, and new settings
select pg_temp.q(1, format('identity.update_element(%s, %L, 1, %L::jsonb)', pg_temp.rid(), pg_temp.id('laterforyou'), '{"kind": "for_you"}'));
select pg_temp.q(1, format('identity.remove_element(%s, %L)', pg_temp.rid(), pg_temp.id('laterremoved')));
select pg_temp.q(1, format('identity.update_element(%s, %L, 1, %L::jsonb)', pg_temp.rid(), pg_temp.id('shown'), '{"settings": {"tokens": {}, "slots": {"text": "draft-only-text"}}}'));
select pg_temp.add('draftonly', 'for_visitors');
select pg_temp.place('second', 'draftonly');
create temporary table seen_after on commit drop as
select link, pg_temp.visit('priv_shop', link) as text from (values (null::text), ('second'), ('third')) v(link);
select is(
  (select count(*)::integer from seen_after where text like '%' || pg_temp.id('laterforyou') || '%' or text like '%mk:laterforyou:mk%'), 0,
  'an element switched to for-you after the publish is withheld at once'
);
select is(
  (select count(*)::integer from seen_after where text like '%' || pg_temp.id('draftonly') || '%' or text like '%mk:draftonly:mk%' or text like '%draft-only-text%'), 0,
  'an element added, and settings changed, after the publish are not in any answer'
);
select is(
  (select count(*)::integer from seen_after where text like '%' || pg_temp.id('laterremoved') || '%'), 2,
  '(while one removed after the publish is still live, so it stays until the next publish, on the root link and on "second")'
);

select pg_temp.pub();
create temporary table seen_last on commit drop as
select link, pg_temp.visit('priv_shop', link) as text from (values (null::text), ('second'), ('third')) v(link);
select is(
  (select count(*)::integer from identity.page_versions v where v.page_id = pg_temp.f('page')::uuid and v.number = 2
     and (v.snapshot::text like '%' || pg_temp.id('laterforyou') || '%' or v.snapshot::text like '%' || pg_temp.id('foryou') || '%'
          or v.snapshot::text like '%' || pg_temp.id('laterremoved') || '%' or v.snapshot::text like '%' || pg_temp.id('removed') || '%')), 0,
  'after the next publish the snapshot holds neither the for-you elements nor the removed ones'
);
select is(
  (select count(*)::integer from identity.page_versions v where v.page_id = pg_temp.f('page')::uuid and v.number = 1 and v.snapshot::text like '%' || pg_temp.id('laterforyou') || '%'), 1,
  '(the first version still holds what was public when it was published)'
);
select is(
  (select count(*)::integer from seen_last where text like '%' || pg_temp.id('laterforyou') || '%' or text like '%' || pg_temp.id('laterremoved') || '%'
                                                 or text like '%' || pg_temp.id('foryou') || '%' or text like '%' || pg_temp.id('hidden') || '%'),
  0,
  'after the next publish no answer holds a for-you, hidden or removed element''s ID'
);
select is(
  (select count(*)::integer from seen_last where text like '%draft-only-text%'), 2,
  '(the shown element''s new settings are in, on its two links)'
);

-- Members -----------------------------------------------------------------------------------------------------------------------------
create temporary table directory_answer on commit drop as
select pg_temp.as_app(null, null, 'select identity.directory(null, 100)::text') as text;
create temporary table purges on commit drop as
  select 'publish' as how, pg_temp.pub()::text as text
  union all select 'unchanged', pg_temp.pub()::text
  union all select 'unpublish', pg_temp.q(1, format('identity.unpublish(%s, %L)', pg_temp.rid(), pg_temp.f('page')))::text
  union all select 'again', pg_temp.pub()::text;
select is(
  (select count(*)::integer from directory_answer where text like '%priv_shop%'), 1, '(the directory lists the account)'
);
select is(
  (select count(*)::integer
   from (select text from seen_ids union all select text from seen_after union all select text from seen_last union all select text from directory_answer
         union all select text from purges) t,
        generate_series(1, 4) n
   where t.text like '%' || pg_temp.uid(n) || '%'),
  0,
  'no answer of public_page, directory, publish or unpublish holds any sign-in''s ID, a member''s or a stranger''s'
);
select is(
  (select count(*)::integer from identity.page_versions v, generate_series(1, 4) n where v.snapshot::text like '%' || pg_temp.uid(n) || '%'), 0,
  'no version''s snapshot holds a sign-in''s ID'
);
select is(
  (select count(*)::integer from purges, (values (1), (2), (3)) n(n) where text like '%' || pg_temp.uid(n) || '%'), 0,
  'a purge list holds no member''s ID'
);
select is(
  (select array_agg(k order by k) from purges p, jsonb_object_keys(p.text::jsonb -> 'purge') k where p.how = 'unpublish'),
  array['account', 'directory', 'names'],
  'a purge list is the account''s ID, its names and whether the lists change, nothing else'
);
select is(
  (select p.text::jsonb -> 'purge' from purges p where p.how = 'unpublish'),
  jsonb_build_object('account', pg_temp.f('acct'), 'names', jsonb_build_array('priv_shop'), 'directory', true),
  '... here the account''s own ID, its current name and the lists changing'
);

-- Another account: a person's page, with every element of every kind: no other account's data is in a visit.
select pg_temp.as_app(pg_temp.uid(4), null, format('select identity.create_account(%L, %L, %L, %L)::text', pg_temp.req(40), 'person', 'priv_other', 'Other'));
select is(
  (select (v::jsonb ->> 'found') from (select pg_temp.visit('priv_other') v) x), 'false', 'a page never published answers not found'
);
select is(
  (select count(*)::integer from (select pg_temp.visit('priv_other') v) x where v like '%' || pg_temp.f('acct') || '%' or v like '%priv_shop%'), 0,
  '... and holds nothing of another account'
);

select * from finish();
rollback;
