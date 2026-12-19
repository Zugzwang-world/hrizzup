-- Tests for migrations/*_identity_accounts.sql, deleting an account (docs/design/data-model.md, sections 4.4, 5.4 and 5.5): the owner deletes it, every
-- name it had is held 30 days from the deletion with no account and no forwarding (a rename's longer hold is shortened to the
-- same 30 days), except a name whose hold has already ended, which is free from that moment; the purge list names every name
-- held, and a retry after the deletion answers the first answer. Run by the
-- Database check on every pull request against a fresh database; everything runs in a transaction that is rolled back.
begin;
create extension if not exists pgtap with schema extensions;
set local search_path = extensions, public;

select plan(27);

create function pg_temp.as_app(account text, query text)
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
  perform set_config('hrizzup.api_key', '', true);
  set local role hrizzup_app;
  execute query into answer;
  reset role;
  return answer;
end;
$$;

create function pg_temp.sqlstate_of(account text, query text)
returns text
language plpgsql
as $$
begin
  perform pg_temp.as_app(account, query);
  return 'ok';
exception when others then
  reset role;
  return sqlstate;
end;
$$;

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

create function pg_temp.req(n integer)
returns text
language sql
as $$ select '00000000-0000-4000-8000-' || lpad(n::text, 12, '0') $$;

create function pg_temp.uid(n integer)
returns text
language sql
as $$ select '00000000-0000-4000-8000-0000000b' || lpad(n::text, 4, '0') $$;

create function pg_temp.make(who integer, request integer, kind text, username text)
returns jsonb
language sql
as $$
  select pg_temp.as_app(pg_temp.uid(who),
    format('select identity.create_account(%L, %L, %L, %L)::text', pg_temp.req(request), kind, username, 'A name'))::jsonb
$$;

create function pg_temp.delete_sql(request integer, account text)
returns text
language sql
as $$ select format('select identity.delete_account(%L, %L)::text', pg_temp.req(request), account) $$;

insert into auth.users (id, email, email_confirmed_at)
select pg_temp.uid(n)::uuid, 'person' || n || '@identity-delete.test', now() from generate_series(1, 6) n;

-- Ben (2) owns a business he renamed once, with Cy (3) its admin and Dee (4) its editor; Eve (5) is a stranger.
create temporary table biz on commit drop as select pg_temp.make(2, 1, 'business', 'ben_biz') as answer;
select pg_temp.as_app(pg_temp.uid(2), format('select identity.rename_account(%L, %L, %L)::text', pg_temp.req(2), (select answer #>> '{account,id}' from biz), 'ben_new'));
insert into identity.account_members (account_id, account_kind, user_id, role)
select (answer #>> '{account,id}')::uuid, 'business', pg_temp.uid(3)::uuid, 'admin' from biz;
insert into identity.account_members (account_id, account_kind, user_id, role)
select (answer #>> '{account,id}')::uuid, 'business', pg_temp.uid(4)::uuid, 'editor' from biz;

select is(
  (select jsonb_agg(u.name || ':' || u.state order by u.name) from identity.usernames u where u.account_id = (select (answer #>> '{account,id}')::uuid from biz)),
  '["ben_biz:held", "ben_new:current"]'::jsonb,
  'the business has a current name and one held from its rename (for 90 days)'
);
select ok(
  (select u.held_until > clock_timestamp() + interval '89 days' from identity.usernames u where u.name = 'ben_biz'),
  '... the longer hold'
);

select is(
  pg_temp.sqlstate_of(pg_temp.uid(3), pg_temp.delete_sql(10, (select answer #>> '{account,id}' from biz))), '42501',
  'an admin may not delete the account (42501)'
);
select is(
  pg_temp.sqlstate_of(pg_temp.uid(4), pg_temp.delete_sql(11, (select answer #>> '{account,id}' from biz))), '42501',
  '... nor an editor'
);
select is(
  pg_temp.sqlstate_of(pg_temp.uid(5), pg_temp.delete_sql(12, (select answer #>> '{account,id}' from biz))), '42501',
  '... nor a stranger'
);
select is(
  pg_temp.sqlstate_of(pg_temp.uid(2), pg_temp.delete_sql(13, '01a28fd9-6300-7064-9df1-003a40a4a5aa')), 'P0002',
  'an account that never existed gives P0002'
);
select is(
  pg_temp.sqlstate_of(null, pg_temp.delete_sql(14, (select answer #>> '{account,id}' from biz))), '42501',
  'nobody signed in gets 42501'
);
select is(
  (select count(*)::integer from identity.accounts where id = (select (answer #>> '{account,id}')::uuid from biz)), 1,
  'and none of those deleted it'
);

-- A direct deletion is refused while names are attached: only _delete_account removes an account.
select is(
  pg_temp.refused_by(format('delete from identity.accounts where id = %L', (select (answer #>> '{account,id}')::uuid from biz))),
  '23503/usernames_account_id_fkey',
  'a direct delete from identity.accounts with names attached is refused (the foreign key)'
);

create temporary table gone on commit drop as
  select pg_temp.as_app(pg_temp.uid(2), pg_temp.delete_sql(15, (select answer #>> '{account,id}' from biz)))::jsonb as answer;

select is(
  (select jsonb_build_object('deleted', answer -> 'deleted', 'account', answer #> '{purge,account}', 'directory', answer #> '{purge,directory}') from gone),
  jsonb_build_object('deleted', jsonb_build_object('account_id', (select answer #>> '{account,id}' from biz)),
                     'account', (select answer #>> '{account,id}' from biz), 'directory', false),
  'the owner deletes it: the answer names the account, and the purge clears it'
);
select is(
  (select answer #> '{purge,names}' from gone), '["ben_biz", "ben_new"]'::jsonb,
  'the purge lists every name it had, current and held'
);
select is(
  (select count(*)::integer from identity.accounts where id = (select (answer #>> '{account,id}')::uuid from biz)), 0,
  'the account is gone'
);
select is(
  (select count(*)::integer from identity.account_members where account_id = (select (answer #>> '{account,id}')::uuid from biz)), 0,
  '... its members'
);
select is(
  (select count(*)::integer from identity.pages where id = (select (answer #>> '{page,id}')::uuid from biz)), 0,
  '... its page'
);
select is(
  (select count(*)::integer from identity.links where id = (select (answer #>> '{root_link,id}')::uuid from biz)), 0,
  '... and its links'
);
select is(
  (select count(*)::integer from auth.users where id in (select pg_temp.uid(n)::uuid from generate_series(2, 4) n)), 3,
  '(the sign-ins are untouched)'
);
select is(
  (select jsonb_agg(u.name || ':' || u.state || ':' || coalesce(u.account_id::text, 'none') order by u.name) from identity.usernames u where u.name in ('ben_biz', 'ben_new')),
  '["ben_biz:held:none", "ben_new:held:none"]'::jsonb,
  'both names are held, with no account (so no forwarding)'
);
select ok(
  (select bool_and(u.held_until between clock_timestamp() + interval '29 days 23 hours' and clock_timestamp() + interval '30 days')
   from identity.usernames u where u.name in ('ben_biz', 'ben_new')),
  'each for 30 days from the deletion: the rename''s 90-day hold is shortened to the same 30'
);
select is(
  (select count(distinct u.held_until)::integer from identity.usernames u where u.name in ('ben_biz', 'ben_new')), 1,
  '... to the same moment'
);
select is(
  (select array[(i ->> 'available'), (i ->> 'reason')] from (select pg_temp.as_app(null, $$select identity.username_available('ben_new')::text$$)::jsonb i) s),
  array['false', 'taken'],
  'and a held name is taken'
);

-- A retry with the same request ID after the account is gone answers the same, not P0002.
select is(
  pg_temp.as_app(pg_temp.uid(2), pg_temp.delete_sql(15, (select answer #>> '{account,id}' from biz)))::jsonb,
  (select answer from gone),
  'a retry with the same request ID after the account is gone gives the same answer, not P0002'
);
select is(
  pg_temp.sqlstate_of(pg_temp.uid(2), pg_temp.delete_sql(16, (select answer #>> '{account,id}' from biz))), 'P0002',
  'but another request for it gives P0002'
);
select is(
  (select count(*)::integer from common.requests where call = 'identity.delete_account' and actor = pg_temp.uid(2)::uuid), 1,
  'and the first answer is the one remembered, once'
);

-- A hold that has already ended is not held again: Ivy (6) renames her business, the old name's hold ended yesterday (the daily
-- tidy hasn't deleted its row), and she deletes the account. The old name is free; only the current name is held, 30 days.
create temporary table ivy on commit drop as select pg_temp.make(6, 20, 'business', 'ivy_old') as answer;
select pg_temp.as_app(pg_temp.uid(6), format('select identity.rename_account(%L, %L, %L)::text', pg_temp.req(21), (select answer #>> '{account,id}' from ivy), 'ivy_new'));
update identity.usernames set held_until = clock_timestamp() - interval '1 day' where name = 'ivy_old';
create temporary table ivy_gone on commit drop as
  select pg_temp.as_app(pg_temp.uid(6), pg_temp.delete_sql(22, (select answer #>> '{account,id}' from ivy)))::jsonb as answer;
select is(
  (select answer #> '{purge,names}' from ivy_gone), '["ivy_new"]'::jsonb,
  'a name whose hold had already ended is left out of the purge list'
);
select is(
  (select count(*)::integer from identity.usernames where name = 'ivy_old'), 0,
  'and its row is gone: the name is free from the moment its hold ended, not held another 30 days'
);
select ok(
  (select u.state = 'held' and u.account_id is null and u.held_until between clock_timestamp() + interval '29 days 23 hours' and clock_timestamp() + interval '30 days'
   from identity.usernames u where u.name = 'ivy_new'),
  'only the current name is held, for 30 days from the deletion'
);
select is(
  (select array[(i ->> 'available'), (i ->> 'reason')] from (select pg_temp.as_app(null, $$select identity.username_available('ivy_old')::text$$)::jsonb i) s),
  array['true', null],
  'and the old name can be claimed at once'
);

select * from finish();
rollback;
