-- Tests for migrations/*_identity_pages.sql, the indexes (docs/design/data-model.md, sections 5.3, 6.1 and 6.3): every index the
-- design names exists, on the columns it names, as unique or not, with the predicate it names, so no read or foreign-key check ever
-- scans a whole table; and the two ordering constraints are deferrable and initially immediate. Run by the Database check on every
-- pull request against a fresh database; everything runs in a transaction that is rolled back.
begin;
create extension if not exists pgtap with schema extensions;
set local search_path = extensions, public;

select plan(71);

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

-- Every index named in the design's sections 5.3, 6.1 and 6.3, with its columns, whether it is unique and its predicate. Each serves
-- a read or a foreign key's check that must never scan a whole table.

select has_index('common', 'requests', 'requests_pkey', array['actor', 'request_id'], 'common.requests has requests_pkey on (actor, request_id)');
select has_index('common', 'requests', 'requests_by_age', array['created_at'], 'common.requests has requests_by_age on (created_at)');
select has_index('identity', 'accounts', 'accounts_pkey', array['id'], 'identity.accounts has accounts_pkey on (id)');
select has_index('identity', 'accounts', 'accounts_id_kind', array['id', 'kind'], 'identity.accounts has accounts_id_kind on (id, kind)');
select has_index('identity', 'accounts', 'accounts_by_maker', array['made_by'], 'identity.accounts has accounts_by_maker on (made_by)');
select has_index('identity', 'accounts', 'accounts_directory', array['id'], 'identity.accounts has accounts_directory on (id)');
select has_index('identity', 'account_members', 'account_members_pkey', array['account_id', 'user_id'], 'identity.account_members has account_members_pkey on (account_id, user_id)');
select has_index('identity', 'account_members', 'account_members_one_person_account', array['user_id'], 'identity.account_members has account_members_one_person_account on (user_id)');
select has_index('identity', 'account_members', 'account_members_person_alone', array['account_id'], 'identity.account_members has account_members_person_alone on (account_id)');
select has_index('identity', 'account_members', 'account_members_by_user', array['user_id'], 'identity.account_members has account_members_by_user on (user_id)');
select has_index('identity', 'account_creations', 'account_creations_pkey', array['id'], 'identity.account_creations has account_creations_pkey on (id)');
select has_index('identity', 'account_creations', 'account_creations_by_user', array['user_id', 'created_at'], 'identity.account_creations has account_creations_by_user on (user_id, created_at)');
select has_index('identity', 'account_creations', 'account_creations_by_age', array['created_at'], 'identity.account_creations has account_creations_by_age on (created_at)');
select has_index('identity', 'usernames', 'usernames_pkey', array['name'], 'identity.usernames has usernames_pkey on (name)');
select has_index('identity', 'usernames', 'usernames_one_current', array['account_id'], 'identity.usernames has usernames_one_current on (account_id)');
select has_index('identity', 'usernames', 'usernames_by_account', array['account_id'], 'identity.usernames has usernames_by_account on (account_id)');
select has_index('identity', 'usernames', 'usernames_hold_ending', array['held_until'], 'identity.usernames has usernames_hold_ending on (held_until)');
select has_index('identity', 'reserved_slugs', 'reserved_slugs_pkey', array['slug'], 'identity.reserved_slugs has reserved_slugs_pkey on (slug)');
select has_index('identity', 'pages', 'pages_pkey', array['id'], 'identity.pages has pages_pkey on (id)');
select has_index('identity', 'pages', 'pages_one_per_account', array['account_id'], 'identity.pages has pages_one_per_account on (account_id)');
select has_index('identity', 'links', 'links_pkey', array['id'], 'identity.links has links_pkey on (id)');
select has_index('identity', 'links', 'links_id_page', array['id', 'page_id'], 'identity.links has links_id_page on (id, page_id)');
select has_index('identity', 'links', 'links_one_slug', array['page_id', 'slug'], 'identity.links has links_one_slug on (page_id, slug)');
select has_index('identity', 'links', 'links_order', array['page_id', '"position"'], 'identity.links has links_order on (page_id, position)');
select has_index('identity', 'page_elements', 'page_elements_pkey', array['id'], 'identity.page_elements has page_elements_pkey on (id)');
select has_index('identity', 'page_elements', 'page_elements_id_page', array['id', 'page_id'], 'identity.page_elements has page_elements_id_page on (id, page_id)');
select has_index('identity', 'page_elements', 'page_elements_on_page', array['page_id', 'created_at'], 'identity.page_elements has page_elements_on_page on (page_id, created_at)');
select has_index('identity', 'page_elements', 'page_elements_withheld', array['page_id'], 'identity.page_elements has page_elements_withheld on (page_id)');
select has_index('identity', 'page_elements', 'page_elements_by_element', array['element_key', 'element_version'], 'identity.page_elements has page_elements_by_element on (element_key, element_version)');
select has_index('identity', 'placements', 'placements_pkey', array['link_id', 'element_id'], 'identity.placements has placements_pkey on (link_id, element_id)');
select has_index('identity', 'placements', 'placements_order', array['link_id', '"position"'], 'identity.placements has placements_order on (link_id, position)');
select has_index('identity', 'placements', 'placements_by_element', array['element_id', 'page_id'], 'identity.placements has placements_by_element on (element_id, page_id)');
select has_index('identity', 'page_versions', 'page_versions_pkey', array['id'], 'identity.page_versions has page_versions_pkey on (id)');
select has_index('identity', 'page_versions', 'page_versions_id_page', array['id', 'page_id'], 'identity.page_versions has page_versions_id_page on (id, page_id)');
select has_index('identity', 'page_versions', 'page_versions_number', array['page_id', 'number'], 'identity.page_versions has page_versions_number on (page_id, number)');

select is(
  (select (case when i.indisunique then 'unique' else 'plain' end) || coalesce(' where ' || pg_get_expr(i.indpred, i.indrelid), '')
   from pg_index i join pg_class c on c.oid = i.indexrelid join pg_namespace s on s.oid = c.relnamespace where s.nspname = 'common' and c.relname = 'requests_pkey'),
  'unique', 'requests_pkey is unique and covers every row');
select is(
  (select (case when i.indisunique then 'unique' else 'plain' end) || coalesce(' where ' || pg_get_expr(i.indpred, i.indrelid), '')
   from pg_index i join pg_class c on c.oid = i.indexrelid join pg_namespace s on s.oid = c.relnamespace where s.nspname = 'common' and c.relname = 'requests_by_age'),
  'plain', 'requests_by_age is not unique and covers every row');
select is(
  (select (case when i.indisunique then 'unique' else 'plain' end) || coalesce(' where ' || pg_get_expr(i.indpred, i.indrelid), '')
   from pg_index i join pg_class c on c.oid = i.indexrelid join pg_namespace s on s.oid = c.relnamespace where s.nspname = 'identity' and c.relname = 'accounts_pkey'),
  'unique', 'accounts_pkey is unique and covers every row');
select is(
  (select (case when i.indisunique then 'unique' else 'plain' end) || coalesce(' where ' || pg_get_expr(i.indpred, i.indrelid), '')
   from pg_index i join pg_class c on c.oid = i.indexrelid join pg_namespace s on s.oid = c.relnamespace where s.nspname = 'identity' and c.relname = 'accounts_id_kind'),
  'unique', 'accounts_id_kind is unique and covers every row');
select is(
  (select (case when i.indisunique then 'unique' else 'plain' end) || coalesce(' where ' || pg_get_expr(i.indpred, i.indrelid), '')
   from pg_index i join pg_class c on c.oid = i.indexrelid join pg_namespace s on s.oid = c.relnamespace where s.nspname = 'identity' and c.relname = 'accounts_by_maker'),
  'plain where (made_by IS NOT NULL)', 'accounts_by_maker is not unique and partial');
select is(
  (select (case when i.indisunique then 'unique' else 'plain' end) || coalesce(' where ' || pg_get_expr(i.indpred, i.indrelid), '')
   from pg_index i join pg_class c on c.oid = i.indexrelid join pg_namespace s on s.oid = c.relnamespace where s.nspname = 'identity' and c.relname = 'accounts_directory'),
  'plain where (listed AND (claimed_at IS NOT NULL))', 'accounts_directory is not unique and partial');
select is(
  (select (case when i.indisunique then 'unique' else 'plain' end) || coalesce(' where ' || pg_get_expr(i.indpred, i.indrelid), '')
   from pg_index i join pg_class c on c.oid = i.indexrelid join pg_namespace s on s.oid = c.relnamespace where s.nspname = 'identity' and c.relname = 'account_members_pkey'),
  'unique', 'account_members_pkey is unique and covers every row');
select is(
  (select (case when i.indisunique then 'unique' else 'plain' end) || coalesce(' where ' || pg_get_expr(i.indpred, i.indrelid), '')
   from pg_index i join pg_class c on c.oid = i.indexrelid join pg_namespace s on s.oid = c.relnamespace where s.nspname = 'identity' and c.relname = 'account_members_one_person_account'),
  'unique where (account_kind = ''person''::text)', 'account_members_one_person_account is unique and partial');
select is(
  (select (case when i.indisunique then 'unique' else 'plain' end) || coalesce(' where ' || pg_get_expr(i.indpred, i.indrelid), '')
   from pg_index i join pg_class c on c.oid = i.indexrelid join pg_namespace s on s.oid = c.relnamespace where s.nspname = 'identity' and c.relname = 'account_members_person_alone'),
  'unique where (account_kind = ''person''::text)', 'account_members_person_alone is unique and partial');
select is(
  (select (case when i.indisunique then 'unique' else 'plain' end) || coalesce(' where ' || pg_get_expr(i.indpred, i.indrelid), '')
   from pg_index i join pg_class c on c.oid = i.indexrelid join pg_namespace s on s.oid = c.relnamespace where s.nspname = 'identity' and c.relname = 'account_members_by_user'),
  'plain', 'account_members_by_user is not unique and covers every row');
select is(
  (select (case when i.indisunique then 'unique' else 'plain' end) || coalesce(' where ' || pg_get_expr(i.indpred, i.indrelid), '')
   from pg_index i join pg_class c on c.oid = i.indexrelid join pg_namespace s on s.oid = c.relnamespace where s.nspname = 'identity' and c.relname = 'account_creations_pkey'),
  'unique', 'account_creations_pkey is unique and covers every row');
select is(
  (select (case when i.indisunique then 'unique' else 'plain' end) || coalesce(' where ' || pg_get_expr(i.indpred, i.indrelid), '')
   from pg_index i join pg_class c on c.oid = i.indexrelid join pg_namespace s on s.oid = c.relnamespace where s.nspname = 'identity' and c.relname = 'account_creations_by_user'),
  'plain', 'account_creations_by_user is not unique and covers every row');
select is(
  (select (case when i.indisunique then 'unique' else 'plain' end) || coalesce(' where ' || pg_get_expr(i.indpred, i.indrelid), '')
   from pg_index i join pg_class c on c.oid = i.indexrelid join pg_namespace s on s.oid = c.relnamespace where s.nspname = 'identity' and c.relname = 'account_creations_by_age'),
  'plain', 'account_creations_by_age is not unique and covers every row');
select is(
  (select (case when i.indisunique then 'unique' else 'plain' end) || coalesce(' where ' || pg_get_expr(i.indpred, i.indrelid), '')
   from pg_index i join pg_class c on c.oid = i.indexrelid join pg_namespace s on s.oid = c.relnamespace where s.nspname = 'identity' and c.relname = 'usernames_pkey'),
  'unique', 'usernames_pkey is unique and covers every row');
select is(
  (select (case when i.indisunique then 'unique' else 'plain' end) || coalesce(' where ' || pg_get_expr(i.indpred, i.indrelid), '')
   from pg_index i join pg_class c on c.oid = i.indexrelid join pg_namespace s on s.oid = c.relnamespace where s.nspname = 'identity' and c.relname = 'usernames_one_current'),
  'unique where (state = ''current''::text)', 'usernames_one_current is unique and partial');
select is(
  (select (case when i.indisunique then 'unique' else 'plain' end) || coalesce(' where ' || pg_get_expr(i.indpred, i.indrelid), '')
   from pg_index i join pg_class c on c.oid = i.indexrelid join pg_namespace s on s.oid = c.relnamespace where s.nspname = 'identity' and c.relname = 'usernames_by_account'),
  'plain', 'usernames_by_account is not unique and covers every row');
select is(
  (select (case when i.indisunique then 'unique' else 'plain' end) || coalesce(' where ' || pg_get_expr(i.indpred, i.indrelid), '')
   from pg_index i join pg_class c on c.oid = i.indexrelid join pg_namespace s on s.oid = c.relnamespace where s.nspname = 'identity' and c.relname = 'usernames_hold_ending'),
  'plain where (state = ''held''::text)', 'usernames_hold_ending is not unique and partial');
select is(
  (select (case when i.indisunique then 'unique' else 'plain' end) || coalesce(' where ' || pg_get_expr(i.indpred, i.indrelid), '')
   from pg_index i join pg_class c on c.oid = i.indexrelid join pg_namespace s on s.oid = c.relnamespace where s.nspname = 'identity' and c.relname = 'reserved_slugs_pkey'),
  'unique', 'reserved_slugs_pkey is unique and covers every row');
select is(
  (select (case when i.indisunique then 'unique' else 'plain' end) || coalesce(' where ' || pg_get_expr(i.indpred, i.indrelid), '')
   from pg_index i join pg_class c on c.oid = i.indexrelid join pg_namespace s on s.oid = c.relnamespace where s.nspname = 'identity' and c.relname = 'pages_pkey'),
  'unique', 'pages_pkey is unique and covers every row');
select is(
  (select (case when i.indisunique then 'unique' else 'plain' end) || coalesce(' where ' || pg_get_expr(i.indpred, i.indrelid), '')
   from pg_index i join pg_class c on c.oid = i.indexrelid join pg_namespace s on s.oid = c.relnamespace where s.nspname = 'identity' and c.relname = 'pages_one_per_account'),
  'unique', 'pages_one_per_account is unique and covers every row');
select is(
  (select (case when i.indisunique then 'unique' else 'plain' end) || coalesce(' where ' || pg_get_expr(i.indpred, i.indrelid), '')
   from pg_index i join pg_class c on c.oid = i.indexrelid join pg_namespace s on s.oid = c.relnamespace where s.nspname = 'identity' and c.relname = 'links_pkey'),
  'unique', 'links_pkey is unique and covers every row');
select is(
  (select (case when i.indisunique then 'unique' else 'plain' end) || coalesce(' where ' || pg_get_expr(i.indpred, i.indrelid), '')
   from pg_index i join pg_class c on c.oid = i.indexrelid join pg_namespace s on s.oid = c.relnamespace where s.nspname = 'identity' and c.relname = 'links_id_page'),
  'unique', 'links_id_page is unique and covers every row');
select is(
  (select (case when i.indisunique then 'unique' else 'plain' end) || coalesce(' where ' || pg_get_expr(i.indpred, i.indrelid), '')
   from pg_index i join pg_class c on c.oid = i.indexrelid join pg_namespace s on s.oid = c.relnamespace where s.nspname = 'identity' and c.relname = 'links_one_slug'),
  'unique', 'links_one_slug is unique and covers every row');
select is(
  (select (case when i.indisunique then 'unique' else 'plain' end) || coalesce(' where ' || pg_get_expr(i.indpred, i.indrelid), '')
   from pg_index i join pg_class c on c.oid = i.indexrelid join pg_namespace s on s.oid = c.relnamespace where s.nspname = 'identity' and c.relname = 'links_order'),
  'unique', 'links_order is unique and covers every row');
select is(
  (select (case when i.indisunique then 'unique' else 'plain' end) || coalesce(' where ' || pg_get_expr(i.indpred, i.indrelid), '')
   from pg_index i join pg_class c on c.oid = i.indexrelid join pg_namespace s on s.oid = c.relnamespace where s.nspname = 'identity' and c.relname = 'page_elements_pkey'),
  'unique', 'page_elements_pkey is unique and covers every row');
select is(
  (select (case when i.indisunique then 'unique' else 'plain' end) || coalesce(' where ' || pg_get_expr(i.indpred, i.indrelid), '')
   from pg_index i join pg_class c on c.oid = i.indexrelid join pg_namespace s on s.oid = c.relnamespace where s.nspname = 'identity' and c.relname = 'page_elements_id_page'),
  'unique', 'page_elements_id_page is unique and covers every row');
select is(
  (select (case when i.indisunique then 'unique' else 'plain' end) || coalesce(' where ' || pg_get_expr(i.indpred, i.indrelid), '')
   from pg_index i join pg_class c on c.oid = i.indexrelid join pg_namespace s on s.oid = c.relnamespace where s.nspname = 'identity' and c.relname = 'page_elements_on_page'),
  'plain', 'page_elements_on_page is not unique and covers every row');
select is(
  (select (case when i.indisunique then 'unique' else 'plain' end) || coalesce(' where ' || pg_get_expr(i.indpred, i.indrelid), '')
   from pg_index i join pg_class c on c.oid = i.indexrelid join pg_namespace s on s.oid = c.relnamespace where s.nspname = 'identity' and c.relname = 'page_elements_withheld'),
  'plain where ((NOT shown) OR (kind = ''for_you''::text))', 'page_elements_withheld is not unique and partial');
select is(
  (select (case when i.indisunique then 'unique' else 'plain' end) || coalesce(' where ' || pg_get_expr(i.indpred, i.indrelid), '')
   from pg_index i join pg_class c on c.oid = i.indexrelid join pg_namespace s on s.oid = c.relnamespace where s.nspname = 'identity' and c.relname = 'page_elements_by_element'),
  'plain', 'page_elements_by_element is not unique and covers every row');
select is(
  (select (case when i.indisunique then 'unique' else 'plain' end) || coalesce(' where ' || pg_get_expr(i.indpred, i.indrelid), '')
   from pg_index i join pg_class c on c.oid = i.indexrelid join pg_namespace s on s.oid = c.relnamespace where s.nspname = 'identity' and c.relname = 'placements_pkey'),
  'unique', 'placements_pkey is unique and covers every row');
select is(
  (select (case when i.indisunique then 'unique' else 'plain' end) || coalesce(' where ' || pg_get_expr(i.indpred, i.indrelid), '')
   from pg_index i join pg_class c on c.oid = i.indexrelid join pg_namespace s on s.oid = c.relnamespace where s.nspname = 'identity' and c.relname = 'placements_order'),
  'unique', 'placements_order is unique and covers every row');
select is(
  (select (case when i.indisunique then 'unique' else 'plain' end) || coalesce(' where ' || pg_get_expr(i.indpred, i.indrelid), '')
   from pg_index i join pg_class c on c.oid = i.indexrelid join pg_namespace s on s.oid = c.relnamespace where s.nspname = 'identity' and c.relname = 'placements_by_element'),
  'plain', 'placements_by_element is not unique and covers every row');
select is(
  (select (case when i.indisunique then 'unique' else 'plain' end) || coalesce(' where ' || pg_get_expr(i.indpred, i.indrelid), '')
   from pg_index i join pg_class c on c.oid = i.indexrelid join pg_namespace s on s.oid = c.relnamespace where s.nspname = 'identity' and c.relname = 'page_versions_pkey'),
  'unique', 'page_versions_pkey is unique and covers every row');
select is(
  (select (case when i.indisunique then 'unique' else 'plain' end) || coalesce(' where ' || pg_get_expr(i.indpred, i.indrelid), '')
   from pg_index i join pg_class c on c.oid = i.indexrelid join pg_namespace s on s.oid = c.relnamespace where s.nspname = 'identity' and c.relname = 'page_versions_id_page'),
  'unique', 'page_versions_id_page is unique and covers every row');
select is(
  (select (case when i.indisunique then 'unique' else 'plain' end) || coalesce(' where ' || pg_get_expr(i.indpred, i.indrelid), '')
   from pg_index i join pg_class c on c.oid = i.indexrelid join pg_namespace s on s.oid = c.relnamespace where s.nspname = 'identity' and c.relname = 'page_versions_number'),
  'unique', 'page_versions_number is unique and covers every row');

-- The deferrable unique constraints are the ones shifts and renumbering in one statement rely on.
select is(
  (select array_agg(c.conname::text order by c.conname) from pg_constraint c
   where c.connamespace = 'identity'::regnamespace and c.contype = 'u' and c.condeferrable and not c.condeferred),
  array['links_order', 'placements_order'],
  'links_order and placements_order are deferrable and initially immediate (checked at the end of each statement)'
);

select * from finish();
rollback;
