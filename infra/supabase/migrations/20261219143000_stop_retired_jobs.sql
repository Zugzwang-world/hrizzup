-- Stop the retired product's scheduled jobs (the reset, step M1; docs/reset/database.md, section 3).
-- The founder locked a new product on 19 December 2026 and retired the news, the markets, the Bitcoin perp
-- and its price feed. Their seven Supabase Cron jobs still run on staging (two of them every 5 seconds), so
-- this stops them first, before any code or table goes; a later migration (M2) drops the retired tables once
-- nothing uses them.
--
-- One transaction (the CLI runs a file as one), in this order and nothing else: no Vault, no table, no other
-- drop.
--   1. Unschedule the seven jobs wherever they exist (a database that never had one skips it).
--   2. Refuse to go on if any job, whoever owns it, still runs one of them.
--   3. Drop the five entry points only those jobs ran, so a scheduler that missed step 1 fails at once on a
--      stale run and touches no table.
--   4. Add private.tidy(): the kept half of social._tidy, word for word (idempotency records older than 30 days
--      go; waiting uploads past their time are refused as expired). The tidy of intake.saves and social.tasks
--      ends here: both are retired tables.
--   5. Schedule the two jobs that stay, owned by the migration's role, so `scheduled_jobs.py reload` still has
--      jobs to re-save: `cron-history` (perps-cron-history's schedule and command, renamed) and `daily-tidy`.

-- 1. The old product's seven jobs.
select cron.unschedule(j.jobid)
from cron.job j
where j.jobname in ('perps-tick', 'perps-funding', 'perps-cron-history', 'prices-btc-usd', 'prices-tidy',
                    'social-minute', 'social-tidy')
  and j.username = current_user;

-- 2. Nothing may still run them, whoever owns it.
do $$
declare
  left_over text;
begin
  select string_agg(coalesce(j.jobname, 'job ' || j.jobid) || ' (' || j.username || ')', ', ' order by j.jobid)
    into left_over
  from cron.job j
  where j.jobname in ('perps-tick', 'perps-funding', 'perps-cron-history', 'prices-btc-usd', 'prices-tidy',
                      'social-minute', 'social-tidy')
     or j.command ~ '\m(perps\.call_job|prices\.fetch|prices\.tidy|social\._call_job|social\._tidy)\M';
  if left_over is not null then
    raise exception 'Scheduled jobs of the old product are still there: %', left_over;
  end if;
end;
$$;

-- 3. What only those jobs ran.
drop function perps.call_job(text);
drop procedure prices.fetch();
drop function prices.tidy();
drop function social._call_job(text);
drop function social._tidy();

-- 4. The daily tidy that stays.
create function private.tidy()
returns jsonb
language plpgsql
set search_path = ''
as $$
declare
  requests_gone integer;
  media_expired integer;
begin
  delete from social.requests r where r.created_at < pg_catalog.clock_timestamp() - interval '30 days';
  get diagnostics requests_gone = row_count;
  update social.media m set state = 'refused', refused_reason = 'expired'
  where m.state = 'waiting' and m.upload_expires_at < pg_catalog.clock_timestamp();
  get diagnostics media_expired = row_count;
  return jsonb_build_object('requests', requests_gone, 'media_expired', media_expired);
end;
$$;
comment on function private.tidy() is
  'The daily tidy: idempotency records older than 30 days go; waiting uploads past their time are refused as '
  'expired (social._guard_media clears a dead check''s lease). Only the schedule runs it.';
revoke all on function private.tidy() from public, anon, authenticated, service_role, hrizzup_app;

-- 5. The two jobs that stay.
select cron.schedule('cron-history', '23 3 * * *',
  $$delete from cron.job_run_details where end_time < now() - interval '2 days'$$);
select cron.schedule('daily-tidy', '41 3 * * *', $$select private.tidy()$$);
