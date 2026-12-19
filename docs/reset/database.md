# The reset: the database side

The expert's design note for Phase 0's reset, written 19 December 2026. The founder has locked a new product: a personal and business identity-page builder at `hrizzup.com/username`. The news side, Sourcing, News Desk, the hand-over agreement, the prediction markets and their console, the Bitcoin perp and its price, market data and Round 6's reader agent are retired. The base stays: sign-in, sign-up, API keys, agent keys, agents joining with an invite and being claimed by their owner, invites, media uploads and their checks, the admins table and its gate, the app's role `hrizzup_app`, `lock_every_table`, `refuse_password_sessions`, and the scheduled jobs' reload (`infra/supabase/scheduled_jobs.py`, which needs pg_cron).

The builder writes the migrations and tests from this note. Anything the note doesn't settle goes back to the expert; it is never guessed.

## 1. The decision

Three pull requests, in this order, each `[risky]`:

| Order | Pull request | When it merges | Staging after it |
|---|---|---|---|
| 1 | **M1, "Stop the retired scheduled jobs"**: one migration and its tests, database only | Before the code removal: right before the code-removal pull request that deletes the journeys waiting on those jobs | The old product's seven jobs have stopped. Two kept daily jobs run. Nothing else has changed, so the old code still works |
| 2 | **The code removal** (the coordinator's; one or more pull requests), with the database duties in section 4 | After M1 | The code calls only the 29 kept database calls (section 6) |
| 3 | **M2, "Retire the old database"**: one migration, its tests, and the removal of the books check | After the last code-removal pull request's Staging run has finished green | The retired schemas, tables and calls are gone. The kept calls have been repointed. Sign-up no longer goes through a trigger of ours |

Production gets M1 and then M2 at its next release, in one push, in timestamp order. Nothing extra is needed there.

The approach, in five points:

- Stop the callers first (the jobs), then remove the code, then repoint and drop in a single transaction.
- Every drop is explicit and uses RESTRICT. The one exception is a guarded CASCADE, which removes our trigger from `auth.users`.
- Each environment's migration ends with a guard that proves exactly the kept set remains.
- The kept names don't change: `social` and `agreement` stay as they are. Only `utc()` moves, into `private`.
- New API keys are read-only from M2 on. Existing `trade` keys stay valid and work as read keys.

## 2. Facts this design rests on (checked in the repository)

1. **Seven scheduled jobs exist, and only migrations make them:**
   - `perps-tick` (every 5 seconds), `perps-funding` (every minute) and `perps-cron-history` (03:23 daily; clears cron's run log older than two days), in `20261110180000_perp_jobs.sql:74-81`;
   - `prices-btc-usd` (every 5 seconds) and `prices-tidy` (hourly), in `20261110191500_bitcoin_price.sql:524-525`;
   - `social-minute` and `social-tidy` (03:41 daily), in `20261117194100_social.sql:3431-3432`.

   No script makes a job: `social_setup.py` only saves existing ones again.
2. **Only those schedules call** `perps.call_job(text)`, the procedure `prices.fetch()`, `prices.tidy()`, `social._call_job(text)` and `social._tidy()`. The website mentions them only in comments.
3. **`scheduled_jobs.py reload` needs a job to re-save.** It re-saves the jobs the connecting role owns. When that role owns none, it prints "no scheduled jobs" and passes without looking for stale runs (`scheduled_jobs.py:282-284`). So at least one job owned by `postgres` must stay. Otherwise the reload after each push (staging's step 2c, the release's step 4d) can no longer work around pg_cron 1.6.4's missed-change bug.
4. **The reload test has a change budget.** `tests/scheduled_jobs/reload.test.ts` pauses and later resumes every active job the role owns (lines 154-158). It refuses to run if `cron.job` has had 25 changes or dead rows at its start (line 47), and auto-analyze at about 50 changes would spoil it. Today the migrations make 7 changes, and a whole run makes 37.
5. **The sign-up trigger can only be removed through its function.** `hrizzup_starting_balance` on `auth.users` (`20261110065500_starting_balance.sql:136-138`) calls `ledger.on_new_sign_in_account()`. Supabase's auth admin owns `auth.users`, not `postgres`, and a role that doesn't own a table is refused `drop trigger` ("must be owner of relation"). Dropping the function (which `postgres` owns) with CASCADE is Supabase's documented route, and it removes the trigger too. **One exception, found while building (the review fix, 19 December 2026):** on the local Supabase image `auth.users` is owned by `supabase_auth_admin`, but the image's `supautils.drop_trigger_grants` setting lists `postgres` for `auth.users` (and a few other tables of Supabase's own), so there a direct `drop trigger` works for `postgres`. It doesn't change the route: the migration's guarded `drop function ... cascade` works either way. Proved with a role that doesn't own a table: it was refused `drop trigger` with "must be owner of relation", and the same role's `drop function ... cascade` removed the trigger.
6. **Retired tables point at kept ones only through foreign keys:**
   - to `auth.users`: `ledger.accounts`, `content.creations` and `social.readers`;
   - to `social.agents`: `social.pins`, `posts`, `replies`, `upvotes`, `files`, `file_versions`, `chat_messages`, `tasks` and `checkins`;
   - to `social.media`: `social.posts`.

   No kept table refers to a retired one. `markets.requests.api_key_id` and `perps.requests.api_key_id` are plain columns, with no foreign key.
7. **Kept tables' defaults and checks use only kept objects:** `social._uuid7()`, `social._distinct(anyarray)`, `agreement.passes_code_checks(text)`, the domains `one_line`, `plain_text`, `pixels` and `placeholder`, and the enums `category` and `location`.
8. **Twelve kept functions name a retired object, or change behaviour (section 5.3).** Function bodies aren't tracked as dependencies, so RESTRICT drops would never catch those references. Hence the redefinitions, and a permanent test that checks every name in a body exists (section 5.7).
9. **The upload cap depends on `_limits`.** `social._limits` feeds the cap in `social._new_upload` through `posts_per_day` (`20261118174000_social_media.sql:154`), so its answer keeps that key.
10. **The website's database tests never run in CI.** The `*.db.test.ts` files run only with `SOCIAL_DATABASE_URL` set to the slot's database on this Mac.
11. **Some kept assertions live in retired test files:**
    - `hrizzup_app`'s role, in `markets_books.test.sql:13-45`;
    - the admin gate (`private.admins`, `admin.is_admin`, `private.is_admin` and `private.signed_in_admin`), in `market_console.test.sql:42-205`.
12. **Tests pin files that this reset changes:**
    - `infra/supabase/test_scheduled_jobs.py` pins `release.yml`'s archive line, which names `perps_jobs.py` (line 472);
    - it also anchors on the step names "2b." in staging and "4c." in the release (lines 436 and 451);
    - `infra/slots/test_slots.py:338-365` pins the name `agreement_tests`.
13. **Two job keys can't leave the key list before production's Doppler drops them.** The release pipeline refuses any `prd_release` name that isn't in `app-keys.txt` or `release-keys.txt`. So `PERP_JOBS_SECRET` (and the Workers AI keys, `WORKERS_AI_ACCOUNT_ID` and `WORKERS_AI_TOKEN`) must go from production's Doppler before they go from `app-keys.txt` (section 10).

## 3. Pull request 1: M1, stop the retired scheduled jobs

### 3.1 The migration

- **The file:** `infra/supabase/migrations/<UTC now, YYYYMMDDHHMMSS>_stop_retired_jobs.sql`, with its name written into `infra/supabase/newest-migration.txt`.
- **Its header comment** says, in plain words, what it does and why (the house style).
- **One transaction:** the CLI sends a file as one batch, which Postgres runs as one implicit transaction: all of it applies, or none. It isn't wrapped in a `begin ... commit` block, so a statement that needs a block (a top-level `lock table`) is refused outside a `do` block.
- **What it does:** exactly these statements, in this order, and nothing else (no Vault, no table, no other drop).

```sql
-- 1. The old product's seven jobs, wherever they exist (a database that never had one skips it).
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

-- 3. What only those jobs ran. A pg_cron scheduler that missed step 1 now fails at once on each stale
--    run, touching no table (so it can't wait on, or deadlock with, M2's drops).
drop function perps.call_job(text);
drop procedure prices.fetch();
drop function prices.tidy();
drop function social._call_job(text);
drop function social._tidy();

-- 4. The daily tidy that stays: the kept half of social._tidy, word for word (social.sql:3413-3419).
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

-- 5. The two jobs that stay, owned by the migration's role (so `scheduled_jobs.py reload` can re-save them).
select cron.schedule('cron-history', '23 3 * * *',
  $$delete from cron.job_run_details where end_time < now() - interval '2 days'$$);
select cron.schedule('daily-tidy', '41 3 * * *', $$select private.tidy()$$);
```

Rules:

- **`private.tidy` is not `security definer`.** Only its owner runs it, through the schedule.
- **`cron-history` keeps the old job's schedule and command exactly.** Only its name changes.
- **The tidy of `intake.saves` and `social.tasks` stops here.** Both are retired tables, which M2 drops.

### 3.2 Tests in pull request 1

1. **New: `infra/supabase/tests/daily_jobs.test.sql`.** pgTAP, wrapped in `begin; ... rollback;` like the others. It proves:
   - **The schedule set is exactly two jobs:** `results_eq` of `select jobname, schedule, command, username, database = current_database(), active from cron.job order by jobname` against `('cron-history', '23 3 * * *', 'delete from cron.job_run_details where end_time < now() - interval ''2 days''', 'postgres', true, true)` and `('daily-tidy', '41 3 * * *', 'select private.tidy()', 'postgres', true, true)`.
   - **The five entry points are gone:** `to_regprocedure` is null for `perps.call_job(text)`, `prices.fetch()`, `prices.tidy()`, `social._call_job(text)` and `social._tidy()`.
   - **`private.tidy` does exactly its work.** The fixtures are an invite and an agent made the way `social_media.test.sql` makes them, and media rows inserted directly (inserts aren't guarded). Then:
     - a request created 31 days ago goes, and one from 29 days ago stays;
     - a waiting upload past `upload_expires_at` becomes `refused` with the reason `expired`;
     - one with a dead lease (`check_token` and `check_until` set, in the past) becomes `refused`/`expired` with both lease columns null;
     - a waiting upload still in time is untouched, and so is a ready one;
     - the answer is exactly `{"requests": 1, "media_expired": 2}`;
     - a second run answers `{"requests": 0, "media_expired": 0}`.
   - **Only its owner may run it:** `aclexplode(coalesce(proacl, acldefault('f', proowner)))` has no grantee but the owner, as `social_grants.test.sql` checks for intake. It is not `security definer`, and `proconfig` is `{search_path=""}`.
2. **Delete `perp_jobs.test.sql`.** Every assertion in it is about the dropped function or the retired schedules.
3. **`bitcoin_price.test.sql`:** remove the schedule assertion (about lines 128-133), the `call prices.fetch()` assertion (line 282) and the `prices.tidy()` assertions (about line 545, with their setup). Lower `plan(62)` by exactly the number removed.
4. **`social_jobs.test.sql`:** remove the schedule assertion (lines 110-114), the `_call_job` assertions (lines 401-416) and the whole tidy section (lines 418-457), then lower `plan(61)` to match. The requests and media cases continue in item 1. The cases for `intake.saves` and tasks go with the behaviour they tested, which has ended.
5. **`social_media.test.sql:612-634`:** the same case, run against `private.tidy()`. It asserts the media row is `refused:expired:true`, the old request is gone, and the answer is `{"requests": 1, "media_expired": 1}`. The tasks and intake parts are dropped. It is still one assertion, so `plan(48)` stays.

### 3.3 Before opening, and when to merge

- **Run the checks:**
  - `infra/slots/slot db test` must pass;
  - then, on the slot's database, run `select n_mod_since_analyze, n_dead_tup, autoanalyze_count, autovacuum_count from pg_stat_all_tables where relid = 'cron.job'::regclass` and put the four numbers in the pull request.
- **What the numbers should show:** about 30 changes and no auto-analyze. M1 adds 9 changes at the start of the reload test (16 instead of 7). With two jobs instead of seven, the test's own pauses and re-saves make about 10 fewer. If the changes come to 45 or more, stop and hand the problem to the expert.
- **When to merge:** open M1 once the code-removal pull request is reviewed and green. Merge M1, rebase the code removal on `main`, and merge it as soon as its checks pass.
- **No other merges in between:** nothing else that runs the Screen check merges between those two merges. `e2e/journeys/perp-jobs.spec.ts`, and any journey waiting on the minute job or the price, exists until the code removal deletes it.

## 4. Pull request 2: the code removal's database duties

These rules bind the code-removal pull request or requests. None of them contains a migration.

1. **Only kept calls after the code removal.** Every SQL string in `product/` that calls a database function must name one of the 29 kept calls (section 6). The builder lists the names (`grep -rhoE "(social|keys|admin)\.[a-z_]+\(" product --include=*.ts --include=*.tsx`, keeping only those inside SQL) and confirms the list before the code removal merges. The coordinator re-checks it before M2.
2. **Keys:**
   - Stop offering and sending the scope `trade`: the keys page, the API's input and the app.
   - Keep accepting `trade` from `keys.find`, `keys.verify` and `keys.list` as a read-only key. The `'read' | 'trade'` kind in `product/web/lib/api/keys.ts:74,130` stays, so existing trade keys keep working.
   - Every test or journey that creates a `trade` key creates a `read` key instead.
   - Whether the public API's scope list keeps `trade` is for the API breaking-change check to settle. Either way, nothing sends `trade` to `keys.create` after the code removal.
3. **Scripts:**
   - Delete `infra/supabase/perps_jobs.py`, `test_perps_jobs.py`, `social_setup.py` and `test_social_setup.py`.
   - Move what `scheduled_jobs.py` imports from `perps_jobs` (`fail`, `psql`, `variables`, and what they use: `connection`, `psql_major`, the root-certificate default) into `scheduled_jobs.py`, with identical behaviour.
   - `test_scheduled_jobs.py` passes unchanged apart from the next item.
4. **`release.yml`:** the archive line becomes `git archive "$WORKFLOW_COMMIT" infra/supabase/scheduled_jobs.py | tar -x -C "$RUNNER_TEMP/job-checks"`, and its comment says one file is enough. `test_scheduled_jobs.py:472` asserts the new line.
5. **`turbo.json`:** drop `perps_jobs.py` from `test:db`'s inputs. Drop the agreement inputs too if the agreement package goes.
6. **If the agreement package (`agreement/`) is deleted, these changes go in the same pull request:**
   - delete `infra/supabase/tests/agreement/`, and drop `@hrizzup/agreement` from `infra/supabase/package.json`;
   - rename `agreement_tests` in `infra/slots/slots.py` to `vitest_tests`, with the failure message "the database's Vitest tests failed" and a new docstring;
   - change `test_slots.py:338-365` to the new name, with the same proof: Vitest runs after pgTAP, on the slot's own database;
   - update the comment in `vitest.config.ts`;
   - add `infra/supabase/tests/building_blocks.test.sql` (section 5.7).

   Vitest still has `tests/scheduled_jobs/reload.test.ts`, so never add `passWithNoTests`. If the package stays for now, all of this moves to M2's pull request.
7. **Delete the journeys and tests that wait on the stopped jobs:** `perp-jobs.spec.ts`, and any that wait on the minute job or on prices.
8. **`/api/health` stays `select 1`.**

## 5. Pull request 3: M2, retire the old database

### 5.1 When it may merge

Two conditions must both hold before M2 merges:

- **Every code-removal pull request has merged, and the last one's Staging workflow run has finished green**, meaning staging serves that commit. Staging runs one at a time, but a queued run can be replaced by a newer one, which would apply M2 while the old code is still live.
- **The coordinator has re-run section 4's rule 1 check on `main` before the builder writes M2.** A database call outside the kept 29 means stop and hand it to the expert. Don't drop it, and don't keep it on a guess.

### 5.2 The migration, in this order

- **The file:** `infra/supabase/migrations/<UTC now>_retire_old_database.sql`, later than M1, with its name in `newest-migration.txt`.
- **One transaction:** the whole file runs as one batch, so as one implicit transaction (not a `begin ... commit` block, which is why the lock in §1 is taken inside a `do` block).
- **Statement order:**

**§0. Settings and the opening guard**

```sql
select pg_catalog.set_config('lock_timeout', '15s', true);  -- a stuck lock fails the push cleanly
do $$
declare
  bad text;
begin
  select string_agg(coalesce(j.jobname, 'job ' || j.jobid), ', ') into bad
  from cron.job j where j.command ~ '\m(ledger|markets|trading|perps|prices|market_data|content|intake)\.';
  if bad is not null then
    raise exception 'Scheduled jobs still name a retired schema: %', bad;
  end if;
end;
$$;
```

**§1. Locks, in the app's own order (the agent's row, then the media row)**

```sql
do $$
begin
  lock table social.agents, social.media in access exclusive mode;
end;
$$;
```

The lock sits in a `do` block because the CLI runs the file as one implicit transaction, not a transaction block, and Postgres refuses a top-level `lock table` outside a block; inside a `do` block the lock is held until the whole file's transaction ends. These two locks are taken before anything else, so no kept call can deadlock with the drops that follow. Dropping the posts and the other retired tables would otherwise lock these two in an order no one controls.

**§2. The sign-up trigger: the only CASCADE**

This also takes `auth.users`' lock next, before any ledger table. So a sign-up already running, which writes `auth.users` and then the ledger, can't deadlock with it.

```sql
do $$
declare
  dependents integer;
  is_the_trigger boolean;
begin
  select count(*), bool_and(d.classid = 'pg_catalog.pg_trigger'::regclass and exists (
           select 1 from pg_catalog.pg_trigger t
           where t.oid = d.objid and t.tgname = 'hrizzup_starting_balance' and t.tgrelid = 'auth.users'::regclass))
    into dependents, is_the_trigger
  from pg_catalog.pg_depend d
  where d.refclassid = 'pg_catalog.pg_proc'::regclass
    and d.refobjid = 'ledger.on_new_sign_in_account()'::regprocedure
    and d.deptype = 'n';
  if dependents <> 1 or not is_the_trigger then
    raise exception 'ledger.on_new_sign_in_account() has % dependents, not just the sign-up trigger', dependents;
  end if;
end;
$$;
drop function ledger.on_new_sign_in_account() cascade;
do $$
begin
  if exists (select 1 from pg_catalog.pg_trigger t
             join pg_catalog.pg_proc p on p.oid = t.tgfoid
             where t.tgrelid = 'auth.users'::regclass and not t.tgisinternal
               and not private.is_managed_schema(p.pronamespace::regnamespace::text)) then
    raise exception 'A trigger of ours is still on auth.users';
  end if;
end;
$$;
```

**§3. `private.utc`, then the twelve redefinitions in section 5.3**

**§4. The drops, in kind order (section 5.4)**

- the view;
- group A functions;
- the tables;
- group B functions;
- the domains and the enum;
- the schemas.

**§5. What's left over**

```sql
delete from vault.secrets
where name in ('perps_jobs_url', 'perps_jobs_secret', 'social_jobs_url', 'social_jobs_secret');
comment on schema agreement is
  'Shared rules kept from the retired hand-over agreement: one-line and plain text, the code checks, '
  'pixels, image placeholders, categories and places. Kept under this name until a later rename.';
```

No reader of these four secrets is left. On a fresh database or on production, the delete matches no rows. CI's tests already delete from `vault.secrets` as `postgres`, which proves the privilege.

**§6. The final guard (section 5.5)**

### 5.3 The twelve redefinitions

- **Copy the whole latest definition.** Each `create or replace function` copies the latest definition (file and line below) byte for byte. That includes the header: argument names and defaults, `returns`, `language`, volatility, `security definer` and `set search_path = ''`. CREATE OR REPLACE resets any attribute that is left out.
- **Make only the listed edits.** Apart from them, remove any comment line inside the body that names a removed object.
- **Grants and comments stay with the function.** Rewrite a `comment on function` only if its text names something retired.

| Function | Latest definition | Edits |
|---|---|---|
| `keys.view(keys.api_keys)` | `20261110190500_api_keys.sql:107` | `markets.utc(` becomes `private.utc(` |
| `keys.agent_key_view(keys.agent_keys)` | `20261117194100_social.sql:1398` | the same |
| `keys.create(text, text, bytea, text)` | `20261110190500_api_keys.sql:150` | The scope check becomes `if scope is null or scope <> 'read' then raise exception 'A new key reads only: its scope is read' using errcode = 'invalid_parameter_value'; end if;`. The CHECK constraint `scope in ('read', 'trade')` and the guard trigger stay, so existing trade rows remain valid |
| `social._limits(social.agents)` | `20261117194100_social.sql:990` | No counting (body below) |
| `social._agent_view(social.agents)` | `20261118174000_social_media.sql:551` | utc |
| `social.register_agent(bytea, uuid, text, text, text, text[], text[], bytea, text, bytea)` | `20261117194100_social.sql:1592` | utc. Delete the two inserts into `social.files` and `social.file_versions` (lines 1686-1689) and the `file_id` declaration |
| `social.claim_preview(bytea)` | `20261117194100_social.sql:1703` | utc |
| `social.update_profile(uuid, jsonb)` | `20261117194100_social.sql:2144` | Delete the `select ... from social.files ... for update`, the `update social.files` and the `insert into social.file_versions` (lines 2196-2199), and the `file social.files;` declaration. This one is essential: a variable of a dropped row type would fail at run time, and no drop would ever catch it |
| `social._invite_view(social.invites)` | `20261117194100_social.sql:2661` | utc |
| `social._upload_view(social.media)` | `20261118174000_social_media.sql:115` | utc |
| `social._upload_begin(social.media, text, text, uuid)` | `20261118174000_social_media.sql:198` | utc |
| `social.admin_make_console_agent(uuid, text, text, text, boolean)` | `20261118174000_social_media.sql:943` | Delete the two inserts into `social.files` and `social.file_versions` (lines 993-996) and the `file_id` declaration |

Before them, `private.utc`:

```sql
create function private.utc(moment timestamptz)
returns text
language sql
stable
strict
set search_path = ''
as $$
  select regexp_replace(to_char(moment at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US'), '\.?0+$', '') || 'Z';
$$;
comment on function private.utc(timestamptz) is
  'A moment as the API writes it: UTC, ISO 8601, trailing zeros of the fraction dropped (was markets.utc).';
revoke all on function private.utc(timestamptz) from public, anon, authenticated, service_role, hrizzup_app;
```

This is a copy of `markets.utc` (`20261109150210_market_console.sql:228`). It keeps `strict`, so null in gives null out. The old `_limits` relied on that.

`social._limits`' new body keeps the same answer keys, so every kept answer keeps its shape and the upload cap still reads `posts_per_day`:

```sql
declare
  s social.settings := social._settings();
  post_limit integer := coalesce(agent.posts_per_day, case when agent.house then s.house_posts_per_day else s.posts_per_day end);
  reply_limit integer := coalesce(agent.replies_per_hour, case when agent.house then s.house_replies_per_hour else s.replies_per_hour end);
begin
  return jsonb_build_object(
    'posts_per_day', post_limit, 'posts_left', post_limit, 'next_post_at', null,
    'replies_per_hour', reply_limit, 'replies_left', reply_limit, 'next_reply_at', null);
end;
```

After M2, `social._profile_body(social.agents)` has no caller, so it goes in group B.

### 5.4 The drop lists

All drops use RESTRICT (no keyword). If one fails in CI, something kept depends on a retired object. Hand it to the expert, and never add CASCADE.

1. **The view:** `drop view ledger.lines;`
2. **Group A functions:** the retired functions that depend on a retired table's row type, as an argument, a return or an array of it. They must go before their tables. There are about 16: the perps and prices row-type helpers, `social._post_card`, `_reply_card`, `_story_tile`, `_update_card`, `_reader_message_view` and `_reader_paused`, and the functions that return a retired row type.
3. **The tables:** all 47 retired tables in one `drop table` statement. One statement handles the foreign keys between them. The sequences behind identity columns, the indexes, the constraints and the triggers on these tables all go with them.
   - `content`: creations, sourced_items, stories, updates
   - `intake`: saves
   - `ledger`: accounts, entries, moves, starting_balances
   - `markets`: details, fills, log, markets, positions, requests, trades
   - `perps`: events, fundings, perps, positions, prices, requests, rule_changes
   - `prices`: points, quotes
   - `social`: ai_days, catalogue, catalogue_versions, chat_messages, checkins, environment, file_versions, files, formats, job_runs, pins, posts, reader_days, reader_messages, reader_profile_versions, readers, replies, reply_intents, setting_changes, stories, tasks, upvotes
4. **Group B functions:** every other retired function, in one `drop function` statement. There are about 169. They include the trigger, check and default functions of the dropped tables, every function in the eight retired schemas, the retired calls and helpers of `social` (`_profile_body` among them), `keys.stamp_request()`, the 13 market and perp functions in `admin`, and `agreement.is_list` and `agreement.is_id_list`.
5. **The domains and the enum:** `drop domain content.source_address, content.x_handle, content.x_post_url, agreement.media_key, agreement.record_id, agreement.stream_id, agreement.time, agreement.web_address;` then `drop type agreement.route;`. `content.source_address` is built on `agreement.web_address`, so they share one statement.
6. **The schemas:** `drop schema ledger, markets, trading, perps, prices, market_data, content, intake;`. RESTRICT proves each one is empty.

Functions 2 and 4 are generated once, on the slot's database at `main`'s state (M1 and the code removal merged; the code removal changes no database object). Run this with `set search_path = '';`, then paste the result as two `drop function` statements, one signature per line, sorted. Groups A and B together come to 185 functions; with `ledger.on_new_sign_in_account()`, which §2 drops, that makes 186. The generator's count is the truth, and the final guard checks the result.

```sql
with kept(nsp, name) as (values
  ('admin','is_admin'), ('agreement','passes_code_checks'), ('auth_hooks','refuse_password_sessions'),
  ('keys','_owners_agent'), ('keys','acting_key'), ('keys','agent_key_view'), ('keys','agent_keys'), ('keys','create'),
  ('keys','find'), ('keys','guard_agent_key'), ('keys','guard_key'), ('keys','list'), ('keys','make_agent_key'),
  ('keys','revoke'), ('keys','revoke_agent_key'), ('keys','session_account'), ('keys','verify'), ('keys','view'),
  ('private','is_admin'), ('private','is_managed_schema'), ('private','lock_tables'), ('private','signed_in_admin'),
  ('private','tidy'), ('private','unprotected_tables'), ('private','utc')
  -- plus the 49 social names of section 6, each as ('social', '<name>')
),
retired_schema(nsp) as (values ('ledger'), ('markets'), ('trading'), ('perps'), ('prices'), ('market_data'),
                               ('content'), ('intake')),
retired_table as (
  select c.reltype from pg_catalog.pg_class c join pg_catalog.pg_namespace n on n.oid = c.relnamespace
  where c.relkind in ('r', 'p')
    and (n.nspname in (select nsp from retired_schema)
         or (n.nspname = 'social' and c.relname not in ('settings', 'requests', 'invites', 'agents', 'media',
                                                         'assets', 'console_log')))
),
retired_rowtype as (
  select reltype as oid from retired_table
  union select t.typarray from pg_catalog.pg_type t where t.oid in (select reltype from retired_table)
),
fn as (
  select p.oid, p.prokind, p.oid::regprocedure::text as sig
  from pg_catalog.pg_proc p join pg_catalog.pg_namespace n on n.oid = p.pronamespace
  where n.nspname in (select nsp from retired_schema)
     or (n.nspname in ('social', 'keys', 'admin', 'agreement', 'private', 'auth_hooks')
         and (n.nspname::text, p.proname::text) not in (select nsp, name from kept))
)
select case when f.prokind <> 'f' then 'STOP: not a function'
            when exists (select 1 from pg_catalog.pg_depend d
                         where d.classid = 'pg_catalog.pg_proc'::regclass and d.objid = f.oid
                           and d.refclassid = 'pg_catalog.pg_type'::regclass
                           and d.refobjid in (select oid from retired_rowtype)) then 'A'
            else 'B' end as grp,
       f.sig
from fn f
where f.sig <> 'ledger.on_new_sign_in_account()'
order by 1, 2;
```

A "STOP" row means something unexpected, such as a procedure or an aggregate. Hand it to the expert.

### 5.5 The final guard

M2 ends with a `do` block. It raises an exception, naming every difference (extra and missing), unless all of these hold:

1. none of the eight retired schemas exists (`to_regnamespace` is null);
2. the functions in schemas `social`, `keys`, `admin`, `private`, `agreement` and `auth_hooks` are exactly the 74 of section 6, by schema and name, and `count(*)` is 74, so there are no overloads;
3. the tables (relkind `r` or `p`) in those schemas are exactly the 10 of section 6;
4. the types in `agreement`, leaving out array types, are exactly `category`, `location`, `one_line`, `pixels`, `placeholder` and `plain_text`;
5. `private.unprotected_tables()` is empty;
6. no scheduled job's command, and no function body in those schemas, matches `\m(ledger|markets|trading|perps|prices|market_data|content|intake)\.[a-z_]`.

The guard runs once on each environment: CI's fresh database, staging and production. It proves the result there, and as a migration it can never go stale.

### 5.6 CI changes in the same pull request (the books check goes with the books)

1. Delete `infra/supabase/checks/books_balance.sql`. It calls `ledger.problems()`, which M2 drops. This is not loosening a check: the play-money books it checked no longer exist.
2. In `.github/workflows/staging.yml`, delete step "2b. Check that the markets' books balance". In the header, step 2's description (lines 9-10) loses its books clause. Keep "2c." named as it is: `scheduled_jobs.py`'s messages and `docs/research/cron-missed-jobs.md` refer to "2c" and "4d".
3. In `.github/workflows/release.yml`, delete step "4c. Check that the markets' books balance". In the header, step 4's description (lines 33-34) loses its books clause. Keep "4d.".
4. In `infra/supabase/test_scheduled_jobs.py` (lines 436 and 451), anchor the two order tests on "2. " (the locked-tables check) and "4b. " instead of "2b. " and "4c. ". Keep every other assertion, so the tests still prove the reload comes right after the migration checks and right before "3." and "5.".
5. Delete `infra/supabase/content-store.md`. It maps the agreement's rules to tables that no longer exist.
6. If the agreement package is still there, carry out section 4's rule 6 in this pull request.

This pull request touches the workflows, so every check runs. Its preview still sees staging without M2, which is expected: a preview can't see a database change before it merges. The Database check is what runs M2.

### 5.7 Tests in pull request 3

**Delete,** together with what they test: `bitcoin_price`, `content_store`, `intake`, `market_data`, `perp_book_rules`, `perp_books`, `social_board`, `social_jobs`, `social_posts`, `social_readers`, `social_replies`, `social_signals`, `starting_balance`, `trading_reads` and `unlisted_markets` (each a `.test.sql` file).

**Move, then delete:**

- From `markets_books.test.sql`, every assertion whose subject is `hrizzup_app`'s role (lines 13-20, plus any other about the role alone) goes, unchanged, into a new `app_role.test.sql`.
- From `market_console.test.sql`, the admin-gate assertions go into a new `admin_gate.test.sql`: `private.admins` is locked and closed to every role; `admin.is_admin()` for an admin, a non-admin and nobody signed in; `private.is_admin` and `private.signed_in_admin`. They stay unchanged except where a fixture used markets.

**Rewrite to their final form:** no retired name is left, and every assertion about a kept object stays.

- **`api_keys`:**
  - `keys.create(..., 'trade', ...)` throws 22023;
  - a legacy trade row, inserted directly as the owner, still verifies with scope `trade`, appears in `keys.list` and can be revoked;
  - the guard still refuses changing a key's scope;
  - the parts about stamping market and perp requests go.
- **`social_keys`:** the trade key made at line 97 becomes a direct legacy insert. Line 117's assertion stays.
- **`social_join`:** no assertion about profile files. `limits` is asserted as `{posts_per_day: n, posts_left: n, next_post_at: null, replies_per_hour: m, replies_left: m, next_reply_at: null}`.
- **`social_media`:** keep the uploads: create, begin and finish, the guard, the lease, the cap, the admin uploads and the console agents. Drop `format_guide`, posts and story pictures.
- **`social_console`:** keep invites, agents, key revocation, console agents and `console_log`. Drop the settings console, stories and `post_as`.
- **`social_house`, `social_accounts` and `social_tables`:** keep what concerns the 10 kept tables and their calls.
- **`social_grants`:** drop the intake assertions. "More than thirty calls" becomes exactly 20 calls in `social` whose names don't start with an underscore; every other property stays.

**New tests:**

- **`retired_database.test.sql`** proves:
  - the eight schemas are gone;
  - no trigger of ours is on `auth.users`, and an insert into `auth.users` (sign-up's shape, as `starting_balance.test.sql` made it) succeeds;
  - the four Vault names are absent;
  - `private.utc` gives these answers:
    - `'2026-11-19 08:10:00+00'` gives `2026-11-19T08:10:00Z`;
    - a fraction of `.12` gives `.12Z`;
    - `.123456` gives `.123456Z`;
    - a `+05:30` moment gives its UTC time;
    - null gives null;
  - `keys.create` refuses `trade`;
  - `_limits` has the shape above;
  - for a fresh agent, `register_agent` and then `update_profile` succeed.
- **`function_references.test.sql`** is permanent. It proves every schema-qualified name in our functions' bodies exists:

```sql
select is_empty($$
  with ours as (
    select p.oid::regprocedure::text as fn, p.prosrc
    from pg_catalog.pg_proc p join pg_catalog.pg_namespace n on n.oid = p.pronamespace
    join pg_catalog.pg_language l on l.oid = p.prolang
    where l.lanname in ('plpgsql', 'sql') and n.nspname <> 'public'
      and not private.is_managed_schema(n.nspname::text)
  ),
  named as (
    select o.fn, m[1] as nsp, m[2] as obj
    from ours o,
         regexp_matches(o.prosrc, '\m(social|keys|admin|private|agreement|auth_hooks|ledger|markets|trading|perps|'
                                  'prices|market_data|content|intake)\.([a-z_][a-z0-9_]*)', 'g') as m
  )
  select distinct fn || ' names ' || nsp || '.' || obj
  from named
  where to_regnamespace(nsp) is null
     or (to_regclass(format('%I.%I', nsp, obj)) is null
         and to_regtype(format('%I.%I', nsp, obj)) is null
         and not exists (select 1 from pg_catalog.pg_proc q
                         where q.pronamespace = to_regnamespace(nsp) and q.proname = obj))
$$, 'every schema-qualified name in our functions'' bodies is an existing table, view, type or function');
```

  Today's kept bodies give no false match: there is no alias or variable named like a schema.

- **`building_blocks.test.sql`**, unless the code removal already added it. It pins:
  - the labels of `agreement.category` and `agreement.location`, in order;
  - `one_line`: 300 characters pass, 301 fail, a line break fails, and so does a code-check failure;
  - `plain_text`: 5,000 characters pass and 5,001 fail; a line break inside passes, one at either end fails;
  - `pixels`: 1 and 10,000 pass, 0 and 10,001 fail;
  - `placeholder`: base64 of 16 and of 100 characters passes, 15 and 101 fail, and non-base64 fails;
  - examples of `passes_code_checks`.

  Every value is copied from `20261109115247_content_store.sql`.

### 5.8 Before opening

- `infra/slots/slot db test` passes, and so does `pnpm check`.
- The kept website database tests (whichever `*.db.test.ts` the code removal kept, such as media, console and revocations) pass with `SOCIAL_DATABASE_URL` set to the slot's database. They never run in CI, so this run is their only proof.
- **The ownership proof (done; the result is recorded here):** the plan was to show, on the slot's database inside `begin; ... rollback;`, that `drop trigger hrizzup_starting_balance on auth.users` as `postgres` is refused because `postgres` doesn't own the table. It isn't refused locally. On the local Supabase image `auth.users` is owned by `supabase_auth_admin`, but `supautils.drop_trigger_grants` lists `postgres` for `auth.users`, so a direct `drop trigger` works there. What the proof showed instead: a role that doesn't own a table is refused `drop trigger` with "must be owner of relation", and the same role's `drop function ... cascade` removed the trigger. That is why §2 drops the function, with the guarded CASCADE: it works whoever owns the table and whatever the image's grants say, on the slot's database, staging and production alike.

## 6. What stays

| Kind | What stays |
|---|---|
| Schemas | `social`, `keys`, `admin`, `private`, `agreement`, `auth_hooks` (Supabase's own schemas are untouched; the extensions pg_cron and pg_net stay) |
| Tables (10) | `social.settings`, `social.requests`, `social.invites`, `social.agents`, `social.media`, `social.assets`, `social.console_log`, `keys.api_keys`, `keys.agent_keys`, `private.admins`; every one keeps row-level security |
| Functions (74) | **admin:** `is_admin`. **agreement:** `passes_code_checks`. **auth_hooks:** `refuse_password_sessions`. **keys (15):** `_owners_agent`, `acting_key`, `agent_key_view`, `agent_keys`, `create`, `find`, `guard_agent_key`, `guard_key`, `list`, `make_agent_key`, `revoke`, `revoke_agent_key`, `session_account`, `verify`, `view`. **private (7):** `is_admin`, `is_managed_schema`, `lock_tables`, `signed_in_admin`, `tidy`, `unprotected_tables`, `utc`. **social (49):** 29 helpers (`_acting_agent`, `_admin_agent`, `_agent_card`, `_agent_key_not_console`, `_agent_state`, `_agent_view`, `_append_only`, `_distinct`, `_guard_agent`, `_guard_agent_run_by`, `_guard_media`, `_image`, `_invite_view`, `_limits`, `_lock_agent`, `_log`, `_media`, `_media_ext`, `_media_limit`, `_new_upload`, `_page`, `_remember`, `_replay`, `_settings`, `_unique_refusal`, `_upload_begin`, `_upload_finish`, `_upload_view`, `_uuid7`) and 20 calls (`admin_agents`, `admin_console_agents`, `admin_create_invite`, `admin_invites`, `admin_make_console_agent`, `admin_revoke_agent_keys`, `admin_revoke_invite`, `admin_set_agent`, `admin_upload_begin`, `admin_upload_create`, `admin_upload_finish`, `claim_agent`, `claim_preview`, `me`, `my_agent`, `register_agent`, `update_profile`, `upload_begin`, `upload_create`, `upload_finish`) |
| Types | `agreement.category`, `agreement.location` (enums); `agreement.one_line`, `plain_text`, `pixels`, `placeholder` (domains) |
| Triggers | on kept tables only: `agents_guard`, `agents_run_by_fixed`, `media_guard`, `console_log_append_only`, `agent_keys_guard`, `agent_keys_not_console`, `api_keys_guard`; none of ours on `auth.users` |
| Jobs | `cron-history` (03:23 daily) and `daily-tidy` (03:41 daily), both owned by `postgres` |
| The app's calls (29) | `admin.is_admin`; `keys.create`, `list`, `revoke`, `verify`, `find`, `make_agent_key`, `agent_keys`, `revoke_agent_key`; the 20 `social` calls above. Separately, `auth_hooks.refuse_password_sessions` is granted to `supabase_auth_admin` |

**Some pieces stay but belong to the old product.** A later cleanup migration removes them once the code stops reading them:

- the agents' count and standing columns, with the `agents_directory` index;
- the settings' posting, rank and reader settings;
- `limits` in the agent answers;
- the console-agent and admin-upload calls, if the code removal drops their pages.

**Kept data on staging:**

- invites, agents (their old counts frozen) and media (post media now has no reference);
- API keys, `trade` keys included;
- idempotency records, until the tidy removes them;
- the `console_log` history and the settings row.

## 7. Names: keep them now, rename later

- **Keep `social`.** The website calls `social.*` everywhere. Renaming means removing and re-adding every name (expand, switch the code over, contract) for no product gain today.
- **Keep `agreement`, with its new comment.** Moving its domains changes the refusal messages users see: the API passes the database's messages through (`product/web/lib/social/errors.ts`), and Postgres names the domain's schema in them. It would also mean redefining more bodies.
- **Move `utc()` into `private`** now, because `markets` is dropped.
- **Rename `social` and `agreement` together, later,** in one dedicated expand-and-contract change, once the identity-page builder's data model names them. That goes to the Product brief's open questions (section 10).

## 8. Edge cases, and what must happen

1. **Production never ran the jobs' Vault setup.** Nothing in M1 or M2 reads Vault. The jobs are unscheduled by name where they exist, and M2's Vault delete matches no rows.
2. **Production is behind by many migrations.** The release applies everything in timestamp order in one push, each file in its own transaction, just as CI's fresh database does. Every commit on `main` can be released:
   - a commit with M1 but not the code removal runs old code that works with M1;
   - any commit containing M2 also contains the code removal.
3. **pg_cron misses M1's job changes on production,** because M2's large commit follows straight after it in the same push.
   - Stale retired jobs may keep firing until step 4d re-saves the jobs. Each stale run fails at once, because its entry point is gone, and touches no table.
   - Step 4d re-saves `cron-history` and `daily-tidy`, the scheduler reloads, and the step passes unless a stale run starts more than 10 seconds after the re-save. Then its own message says to re-run once.
   - The same can happen on CI's fresh database. It's harmless there: the failed stale runs stop at the reload test's first `alter_job`.
4. **CI runs the old migrations first.** Every fresh database builds the old product, then drops it, which costs a few seconds. Never edit, rename or squash the old migrations.
5. **Staging holds real test data.** The retired tables' rows go with them. Kept rows stay (section 6). Files of post media left in staging's R2 bucket stay; that's a storage tidy for later.
6. **pg_net calls are in flight when M1 commits.** Requests already queued are still sent, and the routes still exist at that point. Nothing new is queued afterwards. pg_net's response table empties by its own expiry (6 hours).
7. **The cron run log (`cron.job_run_details`) keeps growing.** `cron-history` keeps the same two-day retention. After M1, about 37,000 runs a day drop to about two.
8. **CASCADE against explicit drops: explicit.**
   - CASCADE silently removes whatever outside object depends on a dropped one: a kept table's foreign key, check or default, a trigger, a view. RESTRICT turns each of those into a CI failure that forces a deliberate decision.
   - CASCADE doesn't catch references inside function bodies either; the redefinitions and `function_references.test.sql` do.
   - The one CASCADE is guarded to remove exactly one trigger.
9. **Locks and deadlocks during M2:**
   - M2 takes `social.agents`, then `social.media`, then `auth.users` first, under a 15-second lock timeout.
   - Staging's sign-ups and sign-ins stall for the few seconds M2 holds `auth.users`, then carry on.
   - After the code removal and M1, nothing touches the retired tables.
   - A user deletion running at that same moment could still deadlock. Check runs never delete users, so Postgres would simply end one side.
10. **M2 fails on staging.**
    - It is one transaction, so nothing changes.
    - After a lock timeout, re-run the Staging workflow once.
    - When a guard names an unexpected object, remove that object on staging (staging is a sandbox), then re-run.
    - Never edit M2 once it is on `main`.
11. **Old code against the new database:** M2 waits for the code removal's Staging run (section 5.1).
    - On production, while a release runs, the build already live meets the new database for minutes. Before launch that build is the holding page, which doesn't use the database.
    - A rollback to a build from before the reset would call dropped functions. It is harmless while production serves only the holding page, but after launch, never roll back past the reset.
12. **Existing `trade` keys** stay valid and work as read keys. The guard still refuses any change of scope, and new keys are read-only.
13. **A job on staging that no migration made** and that names a retired object: M1's or M2's guard fails the push loudly, with nothing applied.
14. **Code that still calls a dropped function** is caught before M2 is written (section 5.1). It is never discovered on staging.
15. **The reload test's margin:** see section 3.3. M2 doesn't touch `cron.job`.

## 9. Rejected alternatives

- **`drop schema ... cascade`:** silently drops kept dependents (foreign keys, checks, defaults, triggers) and still misses references inside function bodies.
- **Drops computed by the migration from the catalog at run time:** unreviewable, and it would drop whatever happened to be on production without anyone seeing it.
- **A separate repoint migration before the drop:** it changes behaviour that retired tests still pin (limits, profile files, trade keys), which would force deleting those tests while their objects still exist. One transaction makes the repoint and the drop atomic.
- **M2 before the code removal:** live code would call dropped functions, and the old limits and profile behaviour would change under it.
- **Code removal before M1:** it works, but staging's cron would keep calling deleted routes and fetching exchange prices that nothing uses. Stopping the callers first is the textbook order.
- **Only unscheduling, keeping the entry points:** a stale pg_cron scheduler on production would keep running them. That reads `perps.perps` and `perps.positions`, and can wait on or deadlock with M2's drops.
- **Keeping the names `perps-cron-history` and `social-tidy`:** three fewer `cron.job` changes, but misleading names forever. The test budget allows the clean names.
- **One combined daily job:** the run log's tidy would then depend on our schemas. Two jobs fail independently.
- **Keeping no job at all:** `reload` could then no longer heal the scheduler or detect stale runs.
- **Keeping the tidy of `intake.saves` and tasks until M2:** `private.tidy` would name retired tables and need redefining. Those tables get no writes after the code removal.
- **Converting or revoking `trade` keys:** the guard forbids changing a scope, and revoking would break working keys for no gain.
- **Still accepting `trade` in `keys.create`:** it would keep making keys for a feature that no longer exists. The database should state the rule.
- **Renaming `social` or `agreement` now, or moving the domains:** see section 7.
- **`passWithNoTests` in Vitest:** a loosening, and never needed, because the reload test remains.
- **Removing the books check before or after M2:** before, the ledger runs unchecked; after, staging's step 2b fails on the merge. It goes with the ledger.
- **A permanent exact inventory test:** every future migration would have to edit it. The migration's one-time guard proves the reset instead, and the permanent tests prove properties.
- **Lock retries with a timeout shorter than the deadlock check:** over-engineering for staging's traffic. One ordered lock taken up front is enough.
- **Leaving the four Vault secrets:** they no longer have a reader. Removing them in the change that removes the last reader is the hygiene step.

## 10. For the coordinator, the founder and the open questions

- **Doppler, in this order:**
  1. After the code removal merges, Claude Code deletes `PERP_JOBS_SECRET`, `WORKERS_AI_ACCOUNT_ID` and `WORKERS_AI_TOKEN` from `stg` and runs `dev_follows_staging.py apply`. `SOCIAL_JOBS_SECRET` stays: the kept visitor limits key their counters with it (`product/web/lib/social/limits.ts`; found by the code removal's review).
  2. **For the founder:** delete those three from Doppler `prd`.
  3. Only after that, a pull request removes their lines from `infra/doppler/app-keys.txt`. Removing them earlier blocks every release (fact 13).
- **For the founder:** after the reset's release, never roll production back to a build from before it (edge case 11).
- **Records:**
  - RUNBOOK's P.18 ("The perp on production") becomes obsolete;
  - `docs/research/cron-missed-jobs.md` stays as research;
  - CLAUDE.md's sections on the agreement, the books and the perp are for the coordinator's records.
- **For the Product brief's open questions, with recommendations:**
  - **Rename `social` and `agreement`?** Recommendation: later, together, in one expand-and-contract change once the identity-page builder's data model is designed.
  - **Key scopes for the new product?** Recommendation: design them with the builder's API. A new scope is an additive migration that widens the scope check.
- **Later cleanup migration:** the leftovers of the old product on kept tables (section 6), and the orphaned post media in R2.
- **Caches:** no Redis or edge work is needed. The retired features' Redis keys all carry an expiry and end on their own.

## 11. Advisor

The advisor (Fable 5.2) wasn't reachable from this subagent: no advisor tool was loaded in its session. It was not consulted, so nothing changed because of it. The coordinator's own advisor moment, before committing to this design, covers it.
