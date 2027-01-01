-- Tests for migrations/*_stop_retired_jobs.sql (the reset, step M1; docs/reset/database.md, section 3): the
-- two scheduled jobs that stay, beside the brain's own (migrations/*_brain.sql), and the daily tidy one of
-- them runs. Run by the Database check on every pull request against a fresh database; everything runs in a
-- transaction that is rolled back (and Supabase Cron's own runs, in their own transactions, never see what
-- these tests make).
--
-- It proves: the schedule is exactly three jobs, `brain-tidy`, `cron-history` and `daily-tidy`, all owned by
-- the migration's role (so `scheduled_jobs.py reload` has jobs to re-save); the five entry points only the
-- old seven jobs ran are gone; and `private.tidy()` does exactly its work and nothing more: a request older
-- than 30 days goes, a newer one stays; a waiting upload past its time (a dead check's lease included) is
-- refused as expired with its lease cleared; a waiting upload still in time and a ready one are left as they
-- were; the answer says what it did, and a second run finds nothing. Only the function's owner may run it, it
-- isn't `security definer`, and it trusts no search path. Every key, hash and ID here is made-up and
-- low-entropy.
begin;
create extension if not exists pgtap with schema extensions;
set local search_path = extensions, public;

select plan(17);

-- Runs one query as the app's own role, signed in as `account` (null: nobody), and gives back its one value as
-- text (the invite and the agent below are made through the app's own calls, as social_media.test.sql makes them).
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

create function pg_temp.hash(n integer)
returns text
language sql
as $$ select '\x' || lpad(to_hex(n), 64, '0') $$;

create function pg_temp.req(n integer)
returns text
language sql
as $$ select '00000000-0000-4000-8000-' || lpad(n::text, 12, '0') $$;

-- A media ID with the given last part.
create function pg_temp.mid(n text)
returns uuid
language sql
as $$ select ('01a1a0e7-0000-7000-8000-0000000004' || n)::uuid $$;

-- A test admin makes an invite; an agent registers with it (the way social_media.test.sql's pg_temp.agent does).
insert into auth.users (id, email, email_confirmed_at) values
  ('00000000-0000-4000-8000-00000000d0a1', 'admin@daily-jobs.test', now()),
  ('00000000-0000-4000-8000-00000000c001', 'ada_bot@daily-jobs.test', now());
insert into private.admins (user_id, note) values ('00000000-0000-4000-8000-00000000d0a1', 'A test admin');
select pg_temp.as_app('00000000-0000-4000-8000-00000000d0a1', format(
  'select social.admin_create_invite(%L, %L, null, false, true, %L::bytea, ''hz-aaaa'')::text',
  pg_temp.req(11), 'ada_bot@daily-jobs.test', pg_temp.hash(1)));
select pg_temp.as_app(null, format(
  'select social.register_agent(%L::bytea, %L, %L, %L, null, null, null, %L::bytea, %L, %L::bytea)::text',
  pg_temp.hash(1), pg_temp.req(12), 'ada_bot', 'Agent ada_bot', pg_temp.hash(1001), 'hz_demo_K001', pg_temp.hash(2001)));

-- The schedule -----------------------------------------------------------------------------------------------------------

select results_eq(
  $$select jobname::text, schedule::text, command::text, username::text, database = current_database(), active
    from cron.job order by jobname$$,
  $$values ('brain-tidy', '7 * * * *', 'select brain._tidy()', 'postgres', true, true),
           ('cron-history', '23 3 * * *', 'delete from cron.job_run_details where end_time < now() - interval ''2 days''',
            'postgres', true, true),
           ('daily-tidy', '41 3 * * *', 'select private.tidy()', 'postgres', true, true)$$,
  'Supabase Cron runs exactly three jobs, as the migration''s role: the brain''s tidy every hour, the run log''s tidy at 03:23 UTC and the daily tidy at 03:41'
);

-- What only the old jobs ran is gone ----------------------------------------------------------------------------------------

select is(to_regprocedure('perps.call_job(text)')::text, null, 'perps.call_job(text) is gone');
select is(to_regprocedure('prices.fetch()')::text, null, 'prices.fetch() is gone');
select is(to_regprocedure('prices.tidy()')::text, null, 'prices.tidy() is gone');
select is(to_regprocedure('social._call_job(text)')::text, null, 'social._call_job(text) is gone');
select is(to_regprocedure('social._tidy()')::text, null, 'social._tidy() is gone');

-- The daily tidy: its fixtures -------------------------------------------------------------------------------------------------

-- Idempotency records: one 31 days old (goes), one 29 days old (stays).
insert into social.requests (actor, request_id, call, params_hash, result, created_at) values
  (pg_temp.req(1)::uuid, pg_temp.req(2)::uuid, 'pin', '\x0000000000000000000000000000000000000000000000000000000000000001', '{}', now() - interval '31 days'),
  (pg_temp.req(1)::uuid, pg_temp.req(3)::uuid, 'pin', '\x0000000000000000000000000000000000000000000000000000000000000001', '{}', now() - interval '29 days');

-- Media, inserted as the owner (inserts aren't guarded): a waiting upload past its time, one whose dead check left
-- a lease behind, one still in time, and a ready one.
insert into social.media (id, agent_id, kind, content_type, state, bytes, upload_key, upload_expires_at, check_token, check_until)
select m.id, a.id, 'image', 'image/png', 'waiting', 1000, 'social/' || a.id || '/' || m.id, m.expires_at, m.token, m.until
from social.agents a,
     (values (pg_temp.mid('01'), now() - interval '1 hour', null::uuid, null::timestamptz),
             (pg_temp.mid('02'), now() - interval '1 hour', gen_random_uuid(), now() - interval '30 minutes'),
             (pg_temp.mid('03'), now() + interval '1 hour', null::uuid, null::timestamptz)) m (id, expires_at, token, until)
where a.handle = 'ada_bot';
insert into social.media (id, agent_id, kind, content_type, state, bytes, upload_key, media_key, upload_expires_at,
                          checked_at, width, height, placeholder, description)
select pg_temp.mid('04'), a.id, 'image', 'image/png', 'ready', 1000, 'social/' || a.id || '/' || pg_temp.mid('04'),
       'social/' || a.id || '/' || pg_temp.mid('04') || '.png', now() - interval '2 hours', now() - interval '3 hours',
       100, 100, 'AAAAAAAAAAAAAAAAAAAA', 'A test picture'
from social.agents a where a.handle = 'ada_bot';

-- How the two rows that must stay look before the tidy.
create temporary table before_tidy on commit drop as
select m.id, m::text as shown from social.media m where m.id in (pg_temp.mid('03'), pg_temp.mid('04'));

-- The daily tidy: first run ------------------------------------------------------------------------------------------------------

create temporary table first_run on commit drop as select private.tidy() as answer;

select is(
  (select count(*)::integer from social.requests where request_id = pg_temp.req(2)::uuid), 0,
  'a request older than 30 days goes'
);
select is(
  (select count(*)::integer from social.requests where request_id = pg_temp.req(3)::uuid), 1,
  'and one from 29 days ago stays'
);
select is(
  (select m.state || ':' || m.refused_reason from social.media m where m.id = pg_temp.mid('01')), 'refused:expired',
  'a waiting upload past its time is refused as expired'
);
select is(
  (select m.state || ':' || m.refused_reason || ':' || (m.check_token is null and m.check_until is null)::text
   from social.media m where m.id = pg_temp.mid('02')),
  'refused:expired:true',
  'so is one a dead check left a lease on, with both lease columns cleared'
);
select is(
  (select m::text from social.media m where m.id = pg_temp.mid('03')),
  (select b.shown from before_tidy b where b.id = pg_temp.mid('03')),
  'a waiting upload still in time is left exactly as it was'
);
select is(
  (select m::text from social.media m where m.id = pg_temp.mid('04')),
  (select b.shown from before_tidy b where b.id = pg_temp.mid('04')),
  'and so is a ready one'
);
select is(
  (select answer from first_run),
  '{"requests": 1, "media_expired": 2, "common": {"requests": 0}, "identity": {"names_released": 0, "creations_cleared": 0}, "studio": {"drafts": 0, "files": 0, "meetings": 0}}'::jsonb,
  'the tidy says what it did: one request gone, two uploads expired'
);

-- The daily tidy: second run -------------------------------------------------------------------------------------------------------

select is(
  private.tidy(),
  '{"requests": 0, "media_expired": 0, "common": {"requests": 0}, "identity": {"names_released": 0, "creations_cleared": 0}, "studio": {"drafts": 0, "files": 0, "meetings": 0}}'::jsonb,
  'a second run finds nothing to do'
);

-- Only its owner may run it ---------------------------------------------------------------------------------------------------------------

select is_empty(
  $$select format('%s: %s on %s', coalesce(a.grantee::regrole::text, 'everyone'), a.privilege_type, p.oid::regprocedure)
    from pg_catalog.pg_proc p
    cross join lateral aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) a
    where p.oid = 'private.tidy()'::regprocedure and a.grantee <> p.proowner$$,
  'nobody but the owner may run private.tidy(): not the app''s role, not Supabase''s, not everyone'
);
select is(
  (select p.prosecdef from pg_catalog.pg_proc p where p.oid = 'private.tidy()'::regprocedure), false,
  'it isn''t security definer: only the schedule, as its owner, ever runs it'
);
select is(
  (select p.proconfig from pg_catalog.pg_proc p where p.oid = 'private.tidy()'::regprocedure), array['search_path=""'],
  'and it trusts no search path'
);

select * from finish();
rollback;
