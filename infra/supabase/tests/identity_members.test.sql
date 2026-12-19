-- Tests for migrations/*_identity_accounts.sql, people (docs/design/data-model.md, sections 4.2, 4.3 and 5.3; fact 20): the composite key that
-- proves an account's kind, the rules of personal accounts, the backstop that deletes an account whose last owner's
-- sign-in is deleted outside our flows, and the owner check that fires at commit as whichever role commits. Run by the
-- Database check on every pull request against a fresh database; everything runs in a transaction that is rolled back.
--
-- A deferred check fires at commit as the role that commits, which pg_temp.as_app can't show (it resets the role first):
-- pg_temp.as_app_checked fires the two owner checks as the app's role before it resets, and pg_temp.fire_after fires them as
-- another role (anon here, the stand-in for supabase_auth_admin, which the tests can't take) after changes it then rolls back.
begin;
create extension if not exists pgtap with schema extensions;
set local search_path = extensions, public;

select plan(39);

-- Runs one query as the app's own role, signed in as `account`, then fires the two owner checks as that role, as a real commit
-- would, and gives back the query's one value as text. The two are named: `set constraints all` would also change the
-- `deferrable initially immediate` order constraints for the rest of the file.
create function pg_temp.as_app_checked(account text, query text)
returns text
language plpgsql
as $$
declare
  answer text;
begin
  perform set_config('request.jwt.claims', json_build_object('sub', account, 'role', 'authenticated')::text, true);
  perform set_config('request.jwt.claim.sub', account, true);
  perform set_config('hrizzup.api_key', '', true);
  set local role hrizzup_app;
  execute query into answer;
  set constraints identity.accounts_have_an_owner, identity.account_members_have_an_owner immediate;
  reset role;
  set constraints identity.accounts_have_an_owner, identity.account_members_have_an_owner deferred;
  return answer;
end;
$$;

-- Runs `setup` (statements), then fires the two owner checks as `as_role` (a real commit fires them as that role), and answers 'ok' or SQLSTATE/constraint, then
-- `|` and what `probe` (a query with one value) says after the firing; then rolls the setup back: nothing it did stays.
create function pg_temp.fire_after(setup text, as_role text, probe text default 'select null')
returns text
language plpgsql
as $$
declare
  outcome text;
  cn text;
  seen text;
begin
  begin
    execute setup;
    begin
      execute format('set local role %I', as_role);
      -- `all`, not the two by name: a schema-qualified name is looked up as the role that runs the command, and anon
      -- can't see schema identity (a real commit looks nothing up). The `deferrable initially immediate` order
      -- constraints are immediate already, so `all` changes only these two, which are put back below.
      set constraints all immediate;
      outcome := 'ok';
    exception when others then
      get stacked diagnostics cn = constraint_name;
      outcome := sqlstate || '/' || coalesce(cn, '');
    end;
    reset role;
    execute probe into seen;
    raise exception 'undo' using errcode = 'ZZ001';
  exception when sqlstate 'ZZ001' then
    null;
  end;
  reset role;
  -- Rolling the setup back doesn't always put the constraints back to deferred.
  set constraints identity.accounts_have_an_owner, identity.account_members_have_an_owner deferred;
  return outcome || '|' || coalesce(seen, '');
end;
$$;

-- The SQLSTATE, a slash and the constraint a statement fails with ('ok' when it doesn't).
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

-- An account of `kind` made directly, claimed (so it needs an owner at commit), with its id's last part `n`.
create function pg_temp.acct(n integer)
returns uuid
language sql
as $$ select ('01a28fd9-6300-7064-9df1-003a40a4' || lpad(n::text, 4, '0'))::uuid $$;

insert into auth.users (id, email, email_confirmed_at)
select pg_temp.uid(n)::uuid, 'person' || n || '@identity-members.test', now() from generate_series(1, 12) n;
update identity.settings set accounts_per_day_max = 100, owned_accounts_max = 100;

-- Composite key and personal accounts ----------------------------------------------------------------------------------------

insert into identity.accounts (id, kind, display_name, listed, claimed_at, created_at)
select pg_temp.acct(n), k, 'Account ' || n, false, now(), now()
from (values (1, 'person'), (2, 'business'), (3, 'person'), (4, 'organisation')) v (n, k);
insert into identity.account_members (account_id, account_kind, user_id, role)
values (pg_temp.acct(1), 'person', pg_temp.uid(1)::uuid, 'owner'),
       (pg_temp.acct(2), 'business', pg_temp.uid(2)::uuid, 'owner');

select is(
  pg_temp.refused_by(format('insert into identity.account_members (account_id, account_kind, user_id, role) values (%L, %L, %L, %L)', pg_temp.acct(4), 'business', pg_temp.uid(4), 'owner')),
  '23503/account_members_account',
  'a member row with the wrong account kind is refused by the composite foreign key (account_members_account)'
);
select is(
  pg_temp.refused_by(format('insert into identity.account_members (account_id, account_kind, user_id, role) values (%L, %L, %L, %L)', pg_temp.acct(3), 'person', pg_temp.uid(3), 'editor')),
  '23514/account_members_person_is_owner',
  'a personal account refuses an editor ...'
);
select is(
  pg_temp.refused_by(format('insert into identity.account_members (account_id, account_kind, user_id, role) values (%L, %L, %L, %L)', pg_temp.acct(3), 'person', pg_temp.uid(3), 'admin')),
  '23514/account_members_person_is_owner',
  '... and an admin'
);
select is(
  pg_temp.refused_by(format('insert into identity.account_members (account_id, account_kind, user_id, role) values (%L, %L, %L, %L)', pg_temp.acct(1), 'person', pg_temp.uid(3), 'owner')),
  '23505/account_members_person_alone',
  'a personal account refuses a second member, even an owner (account_members_person_alone)'
);
select is(
  pg_temp.refused_by(format('insert into identity.account_members (account_id, account_kind, user_id, role) values (%L, %L, %L, %L)', pg_temp.acct(3), 'person', pg_temp.uid(1), 'owner')),
  '23505/account_members_one_person_account',
  'a sign-in has one personal account at most (account_members_one_person_account)'
);
select is(
  pg_temp.refused_by(format('insert into identity.account_members (account_id, account_kind, user_id, role) values (%L, %L, %L, %L)', pg_temp.acct(2), 'business', pg_temp.uid(1), 'editor')),
  'ok',
  'while a business takes more members, and a person may be in a business as well as owning their personal account'
);
select is(
  pg_temp.refused_by(format('insert into identity.account_members (account_id, account_kind, user_id, role) values (%L, %L, %L, %L)', pg_temp.acct(2), 'business', pg_temp.uid(1), 'owner')),
  '23505/account_members_pkey',
  'a sign-in has one role on an account (the primary key)'
);
select is(
  pg_temp.refused_by(format('insert into identity.account_members (account_id, account_kind, user_id, role) values (%L, %L, %L, %L)', pg_temp.acct(2), 'business', pg_temp.uid(5), 'boss')),
  '23514/account_members_role',
  'a role is owner, admin or editor'
);
select is(
  pg_temp.refused_by(format('insert into identity.account_members (account_id, account_kind, user_id, role) values (%L, %L, %L, %L)', pg_temp.acct(2), 'business', '00000000-0000-4000-8000-0000000bffff', 'editor')),
  '23503/account_members_user_id_fkey',
  'a member is a sign-in that exists'
);
select is(
  pg_temp.refused_by(format('update identity.account_members set user_id = %L where account_id = %L and user_id = %L', pg_temp.uid(6), pg_temp.acct(2), pg_temp.uid(1))),
  '23514/account_members_fixed_fields',
  'only the role may change: not the sign-in ... (account_members_fixed_fields)'
);
select is(
  pg_temp.refused_by(format('update identity.account_members set account_id = %L where account_id = %L and user_id = %L', pg_temp.acct(4), pg_temp.acct(2), pg_temp.uid(1))),
  '23514/account_members_fixed_fields',
  '... nor the account'
);
select is(
  pg_temp.refused_by(format('update identity.account_members set added_by = %L where account_id = %L and user_id = %L', pg_temp.uid(6), pg_temp.acct(2), pg_temp.uid(1))),
  '23514/account_members_fixed_fields',
  '... nor who added it'
);
select is(
  pg_temp.refused_by(format('update identity.account_members set role = %L where account_id = %L and user_id = %L', 'admin', pg_temp.acct(2), pg_temp.uid(1))),
  'ok',
  'the role may'
);
select is(
  (select count(*)::integer from pg_indexes where schemaname = 'identity' and tablename = 'account_members'
     and indexname in ('account_members_pkey', 'account_members_one_person_account', 'account_members_person_alone', 'account_members_by_user')),
  4,
  'the members table has its four indexes'
);
select is(
  (select count(*)::integer from pg_indexes where schemaname = 'identity' and tablename = 'account_creations'
     and indexname in ('account_creations_by_user', 'account_creations_by_age')),
  2,
  'and the creations log its two'
);
delete from identity.account_members;
delete from identity.accounts;

-- The backstop: a sign-in deleted outside our flows (through auth.users) -------------------------------------------------------------

create temporary table bk on commit drop as
  select 'person' as which, pg_temp.as_app_checked(pg_temp.uid(1), format('select identity.create_account(%L, %L, %L, %L)::text', '00000000-0000-4000-8000-000000000a01', 'person', 'bk_person', 'Person'))::jsonb as answer
  union all select 'business', pg_temp.as_app_checked(pg_temp.uid(2), format('select identity.create_account(%L, %L, %L, %L)::text', '00000000-0000-4000-8000-000000000a02', 'business', 'bk_business', 'Business'))::jsonb
  union all select 'with_editor', pg_temp.as_app_checked(pg_temp.uid(3), format('select identity.create_account(%L, %L, %L, %L)::text', '00000000-0000-4000-8000-000000000a03', 'business', 'bk_editor', 'With an editor'))::jsonb
  union all select 'two_owners', pg_temp.as_app_checked(pg_temp.uid(5), format('select identity.create_account(%L, %L, %L, %L)::text', '00000000-0000-4000-8000-000000000a04', 'business', 'bk_owners', 'Two owners'))::jsonb;
-- Gus (6) is an editor of Cy's business; Hal (7) a second owner of Eve's.
insert into identity.account_members (account_id, account_kind, user_id, role)
select (answer #>> '{account,id}')::uuid, 'business', pg_temp.uid(6)::uuid, 'editor' from bk where which = 'with_editor';
insert into identity.account_members (account_id, account_kind, user_id, role)
select (answer #>> '{account,id}')::uuid, 'business', pg_temp.uid(7)::uuid, 'owner' from bk where which = 'two_owners';

select is(
  (select count(*)::integer from identity.account_members where account_id in (select (answer #>> '{account,id}')::uuid from bk)),
  6,
  'four accounts made by create_account, with an editor and a second owner added directly'
);

delete from auth.users where id = pg_temp.uid(1)::uuid;
select is(
  (select count(*)::integer from identity.accounts where id = (select (answer #>> '{account,id}')::uuid from bk where which = 'person')),
  0,
  'deleting a sign-in deletes its personal account'
);
select is(
  (select count(*)::integer from identity.pages where id = (select (answer #>> '{page,id}')::uuid from bk where which = 'person'))
  + (select count(*)::integer from identity.links where id = (select (answer #>> '{root_link,id}')::uuid from bk where which = 'person'))
  + (select count(*)::integer from identity.account_members where account_id = (select (answer #>> '{account,id}')::uuid from bk where which = 'person')),
  0,
  '... with its page, its links and its members'
);
select is(
  (select array[u.state, u.account_id::text, (u.held_until between clock_timestamp() + interval '29 days 23 hours' and clock_timestamp() + interval '30 days')::text]
   from identity.usernames u where u.name = 'bk_person'),
  array['held', null, 'true'],
  '... and holds its name for 30 days, with no account'
);

delete from auth.users where id = pg_temp.uid(2)::uuid;
select is(
  (select count(*)::integer from identity.accounts where id = (select (answer #>> '{account,id}')::uuid from bk where which = 'business')),
  0,
  'a business whose only owner''s sign-in is deleted is deleted too'
);
select is(
  (select u.state from identity.usernames u where u.name = 'bk_business'), 'held',
  '... its name held'
);

delete from auth.users where id = pg_temp.uid(3)::uuid;
select is(
  (select count(*)::integer from identity.accounts where id = (select (answer #>> '{account,id}')::uuid from bk where which = 'with_editor')),
  0,
  'an owner with an editor added directly: the owner''s sign-in is deleted, and the account goes (P1 has no heir; P2.4 changes this)'
);
select is(
  (select count(*)::integer from identity.account_members where user_id = pg_temp.uid(6)::uuid), 0,
  '... and the editor''s row with it'
);
select is(
  (select count(*)::integer from auth.users where id = pg_temp.uid(6)::uuid), 1,
  '(the editor''s own sign-in is untouched)'
);

delete from auth.users where id = pg_temp.uid(5)::uuid;
select is(
  (select jsonb_build_object('accounts', count(*), 'owners', count(*) filter (where role = 'owner'))
   from (select a.id, m.role from identity.accounts a join identity.account_members m on m.account_id = a.id
         where a.id = (select (answer #>> '{account,id}')::uuid from bk where which = 'two_owners')) s),
  '{"accounts": 1, "owners": 1}'::jsonb,
  'two owners added directly: one sign-in is deleted, the other stays an owner, and nothing is deleted'
);
select is(
  (select u.state from identity.usernames u where u.name = 'bk_owners'), 'current',
  '... the name stays current'
);

-- The deferred owner check ---------------------------------------------------------------------------------------------------------------

insert into identity.accounts (id, kind, display_name, listed, claimed_at, created_at)
select pg_temp.acct(10), 'business', 'Check me', false, now(), now();
insert into identity.account_members (account_id, account_kind, user_id, role)
values (pg_temp.acct(10), 'business', pg_temp.uid(8)::uuid, 'owner'), (pg_temp.acct(10), 'business', pg_temp.uid(9)::uuid, 'editor');

select is(
  pg_temp.fire_after(format('update identity.account_members set role = %L where account_id = %L and role = %L', 'admin', pg_temp.acct(10), 'owner'), 'postgres'),
  '23514/accounts_have_an_owner|',
  'demoting the only owner directly, then firing the checks, gives 23514 accounts_have_an_owner'
);
select is(
  pg_temp.fire_after(format('delete from identity.account_members where account_id = %L and role = %L', pg_temp.acct(10), 'owner'), 'postgres',
                     format('select count(*)::text from identity.accounts where id = %L', pg_temp.acct(10))),
  'ok|0',
  'deleting the only owner''s row directly is the backstop''s case: the account goes with it, so the commit is fine'
);
select is(
  pg_temp.fire_after(format('update identity.account_members set role = %L where account_id = %L and role = %L', 'owner', pg_temp.acct(10), 'editor'), 'postgres'),
  'ok|',
  'promoting the editor is fine (the account has an owner either way)'
);
select is(
  pg_temp.fire_after(format('update identity.account_members set role = %L where account_id = %L and role = %L', 'admin', pg_temp.acct(10), 'owner')
                     || '; insert into identity.account_members (account_id, account_kind, user_id, role) values (' || quote_literal(pg_temp.acct(10)) || ', ''business'', ' || quote_literal(pg_temp.uid(10)) || ', ''owner'')', 'postgres'),
  'ok|',
  'swapping owners in one transaction is fine: the check is at the end'
);
select is(
  pg_temp.fire_after($$insert into identity.accounts (id, kind, display_name, listed, claimed_at, created_at) values ('01a28fd9-6300-7064-9df1-003a40a4a0ff', 'business', 'No owner', false, now(), now())$$, 'postgres'),
  '23514/accounts_have_an_owner|',
  'a claimed account made with no owner fails at commit'
);
select is(
  pg_temp.fire_after($$insert into identity.accounts (id, kind, display_name, listed) values ('01a28fd9-6300-7064-9df1-003a40a4a0fe', 'business', 'Nobody has claimed this', false)$$, 'postgres'),
  'ok|',
  'an unclaimed account with no member passes'
);
select is(
  pg_temp.fire_after($$insert into identity.accounts (id, kind, display_name, listed) values ('01a28fd9-6300-7064-9df1-003a40a4a0fd', 'business', 'Claimed later', false);
                       update identity.accounts set claimed_at = clock_timestamp() where id = '01a28fd9-6300-7064-9df1-003a40a4a0fd'$$, 'postgres'),
  '23514/accounts_have_an_owner|',
  'claiming an account that has no owner fails at commit (Phase 4''s claim is checked too)'
);

-- Fired as the app's role: create_account commits without a permission error.
select is(
  pg_temp.as_app_checked(pg_temp.uid(11), format('select identity.create_account(%L, %L, %L, %L)::text', '00000000-0000-4000-8000-000000000a10', 'business', 'checked_biz', 'Checked'))::jsonb #>> '{account,username}',
  'checked_biz',
  'create_account fired as the app''s role raises nothing at its commit (the check reads the tables as their owner)'
);
select is(
  pg_temp.as_app_checked(pg_temp.uid(11), format('select identity.delete_account(%L, %L)::text', '00000000-0000-4000-8000-000000000a11', (select a.id from identity.accounts a join identity.usernames u on u.account_id = a.id where u.name = 'checked_biz')))::jsonb #>> '{purge,names}',
  '["checked_biz"]',
  'and so does delete_account'
);

-- Fired as a role with no rights in identity (anon, the stand-in for supabase_auth_admin).
select is_empty(
  $$select r.rolname from pg_roles r
    where r.rolname in ('anon', 'supabase_auth_admin') and has_schema_privilege(r.oid, 'identity', 'USAGE')$$,
  'neither anon nor supabase_auth_admin has usage on schema identity, so anon is a faithful stand-in'
);
select is(
  pg_temp.fire_after(
    format('insert into identity.accounts (id, kind, display_name, listed, claimed_at, created_at) values (%L, %L, %L, false, now(), now())', pg_temp.acct(20), 'business', 'Gone with its owner')
      || format('; insert into identity.account_members (account_id, account_kind, user_id, role) values (%L, %L, %L, %L)', pg_temp.acct(20), 'business', pg_temp.uid(12), 'owner')
      || format('; set constraints identity.accounts_have_an_owner, identity.account_members_have_an_owner immediate; set constraints identity.accounts_have_an_owner, identity.account_members_have_an_owner deferred')
      || format('; delete from auth.users where id = %L', pg_temp.uid(12)),
    'anon',
    format('select count(*)::text from identity.accounts where id = %L', pg_temp.acct(20))),
  'ok|0',
  'deleting a business owner''s sign-in, then firing the checks as anon, raises nothing, and the account is gone'
);
select is(
  pg_temp.fire_after(
    format('insert into identity.accounts (id, kind, display_name, listed, claimed_at, created_at) values (%L, %L, %L, false, now(), now())', pg_temp.acct(21), 'business', 'Gone with its owner')
      || format('; insert into identity.account_members (account_id, account_kind, user_id, role) values (%L, %L, %L, %L)', pg_temp.acct(21), 'business', pg_temp.uid(12), 'owner')
      || format('; set constraints identity.accounts_have_an_owner, identity.account_members_have_an_owner immediate; set constraints identity.accounts_have_an_owner, identity.account_members_have_an_owner deferred')
      || format('; alter function identity._owner_check_accounts() security invoker; alter function identity._owner_check_members() security invoker')
      || format('; delete from auth.users where id = %L', pg_temp.uid(12)),
    'anon'),
  '42501/|',
  'and the test can fail: with either check not security definer, firing it as anon fails with 42501 (the review''s proof)'
);
select is(
  pg_temp.fire_after(
    format('insert into identity.accounts (id, kind, display_name, listed, claimed_at, created_at) values (%L, %L, %L, false, now(), now())', pg_temp.acct(22), 'business', 'Fired as the app')
      || format('; insert into identity.account_members (account_id, account_kind, user_id, role) values (%L, %L, %L, %L)', pg_temp.acct(22), 'business', pg_temp.uid(12), 'owner')
      || format('; set constraints identity.accounts_have_an_owner, identity.account_members_have_an_owner immediate; set constraints identity.accounts_have_an_owner, identity.account_members_have_an_owner deferred')
      || format('; alter function identity._owner_check_accounts() security invoker; alter function identity._owner_check_members() security invoker')
      || format('; delete from auth.users where id = %L', pg_temp.uid(12)),
    'hrizzup_app'),
  '42501/|',
  '... and as the app''s role too'
);

select * from finish();
rollback;
