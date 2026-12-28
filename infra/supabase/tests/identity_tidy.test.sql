-- Tests for migrations/*_identity_accounts.sql, the daily tidy (docs/design/data-model.md, sections 5.2 and 5.6): common._tidy() and identity._tidy() do
-- exactly their work and nothing more, say what they did, find nothing the second time, and only their owner may run them.
-- private.tidy() runs both (its answer is asserted exactly in daily_jobs.test.sql and social_media.test.sql; the new keys'
-- own work, with non-zero values, is asserted here). Run by the Database check on every pull request against a fresh
-- database; everything runs in a transaction that is rolled back.
begin;
create extension if not exists pgtap with schema extensions;
set local search_path = extensions, public;

select plan(22);

create function pg_temp.uid(n integer)
returns uuid
language sql
as $$ select ('00000000-0000-4000-8000-0000000b' || lpad(n::text, 4, '0'))::uuid $$;

create function pg_temp.req(n integer)
returns uuid
language sql
as $$ select ('00000000-0000-4000-8000-' || lpad(n::text, 12, '0'))::uuid $$;

insert into auth.users (id, email, email_confirmed_at)
select pg_temp.uid(n), 'person' || n || '@identity-tidy.test', now() from generate_series(1, 3) n;

-- common._tidy ---------------------------------------------------------------------------------------------------------------------

insert into common.requests (actor, request_id, call, params_hash, result, created_at) values
  (pg_temp.uid(1), pg_temp.req(1), 'identity.create_account', '\x0000000000000000000000000000000000000000000000000000000000000001', '{}', now() - interval '31 days'),
  (pg_temp.uid(1), pg_temp.req(2), 'identity.create_account', '\x0000000000000000000000000000000000000000000000000000000000000002', '{}', now() - interval '29 days'),
  (pg_temp.uid(1), pg_temp.req(3), 'identity.create_account', '\x0000000000000000000000000000000000000000000000000000000000000003', '{}', now());

create temporary table first_common on commit drop as select common._tidy() as answer;
select is((select answer from first_common), '{"requests": 1}'::jsonb, 'common._tidy says what it did: one request gone');
select is(
  (select array_agg(request_id order by request_id) from common.requests),
  array[pg_temp.req(2), pg_temp.req(3)],
  'the one 31 days old went, the one 29 days old and the new one stayed'
);
select is(common._tidy(), '{"requests": 0}'::jsonb, 'a second run finds nothing');

-- identity._tidy: holds -------------------------------------------------------------------------------------------------------------------

insert into identity.usernames (name, state, held_until) values
  ('ended_hold', 'held', now() - interval '1 second'),
  ('running_hold', 'held', now() + interval '1 day');
-- An account with a current name and an old name whose hold has ended and one still running.
insert into identity.accounts (id, kind, display_name, listed, claimed_at, created_at)
values ('01a28fd9-6300-7064-9df1-003a40a40001', 'business', 'Tidy', false, now(), now());
insert into identity.account_members (account_id, account_kind, user_id, role)
values ('01a28fd9-6300-7064-9df1-003a40a40001', 'business', pg_temp.uid(1), 'owner');
insert into identity.usernames (name, account_id, state, held_until) values
  ('forwarding_ended', '01a28fd9-6300-7064-9df1-003a40a40001', 'held', now() - interval '1 day'),
  ('forwarding_running', '01a28fd9-6300-7064-9df1-003a40a40001', 'held', now() + interval '1 day');
insert into identity.usernames (name, account_id, state) values ('tidy_current', '01a28fd9-6300-7064-9df1-003a40a40001', 'current');

-- identity._tidy: creations ----------------------------------------------------------------------------------------------------------------

insert into identity.account_creations (user_id, created_at) values
  (pg_temp.uid(2), now() - interval '25 hours'),
  (pg_temp.uid(2), now() - interval '23 hours'),
  (pg_temp.uid(3), now());

create temporary table first_identity on commit drop as select identity._tidy() as answer;
select is(
  (select answer from first_identity), '{"names_released": 2, "creations_cleared": 1}'::jsonb,
  'identity._tidy says what it did: two holds that had ended (a deleted account''s and a forwarding one) and one creation'
);
select is(
  (select jsonb_agg(u.name order by u.name) from identity.usernames u where u.state <> 'reserved'),
  '["forwarding_running", "running_hold", "tidy_current"]'::jsonb,
  'a hold past its end went, and one still running stayed (and the current name)'
);
select is(
  (select count(*)::integer from identity.account_creations where user_id = pg_temp.uid(2)), 1,
  'a creation 25 hours old went and one 23 hours old stayed'
);
select is(
  (select count(*)::integer from identity.account_creations where user_id = pg_temp.uid(3)), 1,
  '... and a new one'
);
select is(identity._tidy(), '{"names_released": 0, "creations_cleared": 0}'::jsonb, 'a second run finds nothing');
select is(
  (select count(*)::integer from identity.usernames where state = 'reserved'), 169,
  'the reserved words were never touched'
);

-- The edge: a hold that ends exactly now goes, and one that ends in a moment stays.
insert into identity.usernames (name, state, held_until) values
  ('ends_now', 'held', clock_timestamp()),
  ('ends_soon', 'held', clock_timestamp() + interval '1 minute');
select is(identity._tidy(), '{"names_released": 1, "creations_cleared": 0}'::jsonb, 'a hold that has just ended goes, one that ends in a minute stays');

-- Through private.tidy(): the new keys carry the same work.
insert into identity.usernames (name, state, held_until) values ('ended_again', 'held', now() - interval '1 second');
insert into identity.account_creations (user_id, created_at) values (pg_temp.uid(2), now() - interval '2 days');
insert into common.requests (actor, request_id, call, params_hash, result, created_at)
values (pg_temp.uid(1), pg_temp.req(9), 'identity.create_account', '\x0000000000000000000000000000000000000000000000000000000000000009', '{}', now() - interval '40 days');
create temporary table through_private on commit drop as select private.tidy() as answer;
select is(
  (select answer -> 'common' from through_private), '{"requests": 1}'::jsonb,
  'private.tidy() holds common''s answer ...'
);
select is(
  (select answer -> 'identity' from through_private), '{"names_released": 1, "creations_cleared": 1}'::jsonb,
  '... and identity''s'
);
select is(
  (select array_agg(k order by k) from through_private, jsonb_object_keys(answer) k),
  array['common', 'identity', 'media_expired', 'requests', 'studio'],
  'beside the keys it always had'
);

-- Who may run them --------------------------------------------------------------------------------------------------------------------

select is_empty(
  $$select r.rolname || ' may run ' || p.oid::regprocedure::text
    from pg_proc p cross join pg_roles r
    where p.oid in ('common._tidy()'::regprocedure, 'identity._tidy()'::regprocedure)
      and r.rolname in ('anon', 'authenticated', 'service_role', 'hrizzup_app', 'supabase_auth_admin')
      and has_function_privilege(r.oid, p.oid, 'EXECUTE')$$,
  'neither runs for the app''s role or any of Supabase''s'
);
select is_empty(
  $$select format('%s may run %s', coalesce(a.grantee::regrole::text, 'everyone'), p.oid::regprocedure)
    from pg_proc p cross join lateral aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) a
    where p.oid in ('common._tidy()'::regprocedure, 'identity._tidy()'::regprocedure) and a.grantee <> p.proowner$$,
  'no role but their owner holds a right on either'
);
select is_empty(
  $$select p.oid::regprocedure::text from pg_proc p
    where p.oid in ('common._tidy()'::regprocedure, 'identity._tidy()'::regprocedure) and p.prosecdef$$,
  'neither is security definer'
);
select is_empty(
  $$select p.oid::regprocedure::text from pg_proc p
    where p.oid in ('common._tidy()'::regprocedure, 'identity._tidy()'::regprocedure) and not (p.proconfig @> array['search_path=""'])$$,
  'and both trust no search path'
);
select is(
  (select p.prosecdef::text from pg_proc p where p.oid = 'private.tidy()'::regprocedure), 'false',
  'private.tidy() is still not security definer'
);
select is(
  (select p.proowner::regrole::text from pg_proc p where p.oid = 'private.tidy()'::regprocedure),
  (select p.proowner::regrole::text from pg_proc p where p.oid = 'common._tidy()'::regprocedure),
  'and its owner is unchanged (the owner of the new tidies too)'
);
select is_empty(
  $$select r.rolname from pg_roles r
    where r.rolname in ('anon', 'authenticated', 'service_role', 'hrizzup_app') and has_function_privilege(r.oid, 'private.tidy()', 'EXECUTE')$$,
  'private.tidy() is still reached by no role the app or Supabase uses'
);
select is(
  (select count(*)::integer from cron.job where jobname = 'daily-tidy' and command = 'select private.tidy()'),
  1,
  'the daily-tidy job is unchanged'
);
select is(
  (select count(*)::integer from cron.job where jobname not in ('daily-tidy', 'cron-history', 'brain-tidy')), 0,
  'and it is still one of three scheduled jobs'
);

select * from finish();
rollback;
