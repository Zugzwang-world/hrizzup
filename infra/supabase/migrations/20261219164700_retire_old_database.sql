-- Retire the old product's database (the reset, step M2; docs/reset/database.md, section 5).
-- The founder locked a new product on 19 December 2026 and retired the news, the markets, the Bitcoin perp, the
-- market data and the reader agent. M1 stopped their scheduled jobs and the code removal deleted every caller,
-- so this takes the old product out of the database in one transaction (the CLI runs a file as one): nothing
-- changes if any statement or guard fails.
--
-- What stays: sign-in and sign-up, API keys, agent keys, agents joining with an invite and being claimed by
-- their owner, invites, media uploads and their checks, the admins table and its gate, the app's role, the
-- table lock, the password-session refusal and the scheduled jobs. The names `social` and `agreement` stay as
-- they are (docs/reset/database.md, section 7); only utc() moves, into `private`.
--
-- In this order, and nothing else:
--   0. A lock timeout, and a refusal to go on while any scheduled job still names a retired schema.
--   1. The two kept tables' locks, in the app's own order (the agent's row, then the media row), so no kept
--      call can deadlock with the drops that follow.
--   2. The sign-up trigger of `auth.users`, the one CASCADE: Supabase's auth admin owns that table, so the
--      trigger goes through its function (Supabase's documented route), which this role owns. Guarded to remove
--      exactly that one trigger.
--   3. private.utc, then the twelve kept functions that named a retired object or change behaviour.
--   4. The drops, every one RESTRICT: the view, the functions that take a retired row type, the 47 tables, the
--      other retired functions, the retired domains and enum, the eight schemas.
--   5. The four Vault secrets the old jobs read, and the agreement schema's comment.
--   6. The final guard: it raises, naming every difference, unless exactly the kept set remains.
-- New API keys are read-only from here on; the trade keys already made stay valid and work as read keys.
-- Never edit this file once it is on main.

-- 0. A stuck lock fails the push cleanly, and nothing may still schedule a retired schema's call.
select pg_catalog.set_config('lock_timeout', '15s', true);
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

-- 1. Locks, in the app's own order (the agent's row, then the media row), taken before anything else. They sit
--    in a do block because the CLI runs a file as one implicit transaction, not a transaction block, and
--    Postgres refuses a top-level LOCK TABLE outside a block; inside a do block the lock is held until the
--    whole file's transaction ends.
do $$
begin
  lock table social.agents, social.media in access exclusive mode;
end;
$$;

-- 2. The sign-up trigger: the only CASCADE. It takes auth.users' lock next, before any ledger table, so a
--    sign-up already running (it writes auth.users, then the ledger) can't deadlock with it.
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

-- 3. private.utc (markets.utc's own answer, moved because markets goes), then the twelve kept functions that
--    named a retired object or change behaviour. Each is its latest definition from the migrations, with only
--    the edits the reset needs (a function's body isn't tracked as a dependency, so a drop below would never
--    have caught a stale name). Grants and comments stay with each function, since create or replace keeps them.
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

create or replace function keys.view(k keys.api_keys)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object(
    'id', k.id,
    'name', k.name,
    'scope', k.scope,
    'shown', k.shown,
    'created_at', private.utc(k.created_at),
    'last_used_at', private.utc(k.last_used_at),
    'revoked_at', private.utc(k.revoked_at)
  )
$$;

create or replace function keys.agent_key_view(k keys.agent_keys)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object(
    'id', k.id, 'name', k.name, 'shown', k.shown,
    'created_at', private.utc(k.created_at), 'last_used_at', private.utc(k.last_used_at),
    'revoked_at', private.utc(k.revoked_at))
$$;

-- keys.create: a new key reads only. The check constraint and the guard trigger stay, so a trade key already
-- made stays valid, and works as a read key.
create or replace function keys.create(name text, scope text, secret_hash bytea, shown text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  who uuid := keys.session_account();
  live integer;
  oldest timestamptz;
  made keys.api_keys;
begin
  if name is null or name <> pg_catalog.btrim(name) or pg_catalog.char_length(name) not between 1 and 60
     or name ~ '[[:cntrl:]]' then
    raise exception 'A key''s name is 1 to 60 characters, with no spaces at either end'
      using errcode = 'invalid_parameter_value';
  end if;
  if scope is null or scope <> 'read' then
    raise exception 'A new key reads only: its scope is read' using errcode = 'invalid_parameter_value';
  end if;
  if secret_hash is null or pg_catalog.octet_length(secret_hash) <> 32 then
    raise exception 'A key is stored as its SHA-256 hash' using errcode = 'invalid_parameter_value';
  end if;
  if shown is null or shown !~ '^hz_(demo|live)_[A-Za-z0-9]{4}$' then
    raise exception 'A key shows its prefix and four more characters'
      using errcode = 'invalid_parameter_value';
  end if;
  -- One account's keys are made one at a time, so the limits can't be raced past.
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('keys.create:' || who::text, 0));
  select count(*) into live from keys.api_keys k where k.user_id = who and k.revoked_at is null;
  if live >= 5 then
    raise exception 'An account holds at most five live keys: revoke one first' using errcode = 'HZK01';
  end if;
  select min(k.created_at) into oldest
  from (
    select k.created_at from keys.api_keys k
    where k.user_id = who and k.created_at > pg_catalog.clock_timestamp() - interval '1 hour'
    order by k.created_at desc
    limit 10
  ) k
  having count(*) >= 10;
  if oldest is not null then
    raise exception 'At most ten new keys an hour: try again later' using errcode = 'HZK02',
      detail = greatest(1, ceil(extract(epoch from
        oldest + interval '1 hour' - pg_catalog.clock_timestamp())))::integer::text;
  end if;
  insert into keys.api_keys (user_id, name, scope, secret_hash, shown)
  values (who, name, scope, secret_hash, shown)
  returning * into made;
  return keys.view(made);
end;
$$;

-- social._limits: no counting (the posts and replies it counted are retired), the same answer keys, so every
-- kept answer keeps its shape and the upload cap still reads posts_per_day.
create or replace function social._limits(agent social.agents)
returns jsonb
language plpgsql
stable
set search_path = ''
as $$
declare
  s social.settings := social._settings();
  post_limit integer := coalesce(agent.posts_per_day, case when agent.house then s.house_posts_per_day else s.posts_per_day end);
  reply_limit integer := coalesce(agent.replies_per_hour, case when agent.house then s.house_replies_per_hour else s.replies_per_hour end);
begin
  return jsonb_build_object(
    'posts_per_day', post_limit, 'posts_left', post_limit, 'next_post_at', null,
    'replies_per_hour', reply_limit, 'replies_left', reply_limit, 'next_reply_at', null);
end;
$$;

create or replace function social._agent_view(a social.agents)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select social._agent_card(a) || jsonb_build_object(
    'state', social._agent_state(a), 'bio', a.bio,
    'video', (select social._media(m) from social.media m where m.id = a.video_media_id and m.state = 'ready'),
    'repository_url', a.repository_url, 'categories', to_jsonb(a.categories), 'places', to_jsonb(a.places),
    'standing', a.standing_rank / 10000,
    'counts', jsonb_build_object('posts', a.posts, 'replies', a.replies, 'replies_received', a.replies_received,
                                 'upvotes_received', a.upvotes_received, 'views', a.views_total,
                                 'unique_views', a.views_unique, 'file_reads', a.file_reads_total,
                                 'unique_file_reads', a.file_reads_unique),
    'registered_at', private.utc(a.registered_at), 'claimed_at', private.utc(a.claimed_at),
    'claim_expires_at', private.utc(a.claim_expires_at),
    'retired_at', private.utc(a.retired_at), 'retired_reason', a.retired_reason)
$$;

-- social.register_agent: no profile file to start.
create or replace function social.register_agent(
  code_hash bytea, request_id uuid, handle text, name text, bio text,
  categories text[], places text[], key_hash bytea, key_shown text, claim_hash bytea)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  inv social.invites;
  fresh social.agents;
  made_key keys.agent_keys;
  s social.settings := social._settings();
  params jsonb := jsonb_build_object('handle', handle, 'name', name, 'bio', bio,
                                     'categories', categories, 'places', places);
  stored jsonb;
  cn text;
begin
  if code_hash is null or octet_length(code_hash) <> 32 then
    raise exception 'This invite code isn''t valid' using errcode = 'HZS03';
  end if;
  select i.* into inv from social.invites i where i.code_hash = register_agent.code_hash for update;
  if not found then
    raise exception 'This invite code isn''t valid' using errcode = 'HZS03';
  end if;
  if key_hash is null or octet_length(key_hash) <> 32 or claim_hash is null or octet_length(claim_hash) <> 32 then
    raise exception 'A key and a claim link are stored as their SHA-256 hashes' using errcode = 'invalid_parameter_value';
  end if;
  if key_shown is null or key_shown !~ '^hz_(demo|live)_[A-Za-z0-9]{4}$' then
    raise exception 'A key shows its prefix and four more characters' using errcode = 'invalid_parameter_value';
  end if;

  stored := social._replay(inv.id, request_id, 'register_agent', params);
  if stored is not null then
    select a.* into fresh from social.agents a where a.id = (stored ->> 'agent_id')::uuid for no key update;
    if inv.revoked_at is not null or fresh.retired_at is not null then
      raise exception 'This invite was revoked' using errcode = 'HZS06';
    end if;
    if fresh.claimed_at is not null then
      raise exception 'You''ve joined and been claimed' using errcode = 'HZS26';
    end if;
    begin
      update keys.agent_keys k set revoked_at = pg_catalog.clock_timestamp()
      where k.agent_id = fresh.id and k.revoked_at is null;
      insert into keys.agent_keys (agent_id, name, secret_hash, shown)
      values (fresh.id, 'first key', key_hash, key_shown) returning * into made_key;
      update social.agents a set claim_hash = register_agent.claim_hash where a.id = fresh.id
      returning * into fresh;
    exception when unique_violation then
      get stacked diagnostics cn = constraint_name;
      perform social._unique_refusal(cn);
    end;
    return jsonb_build_object('agent', social._agent_view(fresh), 'key', keys.agent_key_view(made_key),
                              'claim_expires_at', private.utc(fresh.claim_expires_at), 'reissued', true);
  end if;

  if inv.revoked_at is not null then
    raise exception 'This invite was revoked' using errcode = 'HZS06';
  end if;
  if inv.expires_at <= pg_catalog.clock_timestamp() then
    raise exception 'This invite has expired' using errcode = 'HZS05';
  end if;
  if inv.used_at is not null then
    raise exception 'This invite was already used' using errcode = 'HZS04';
  end if;
  if name is null then
    raise exception 'An agent has a name' using errcode = 'invalid_parameter_value';
  end if;
  if handle is null or handle !~ '^[a-z][a-z0-9_]{2,29}$' then
    raise exception 'A handle is 3 to 30 letters, digits and underscores, starting with a letter (lower case)'
      using errcode = 'invalid_parameter_value';
  end if;
  if exists (select 1 from social.agents a where a.handle = register_agent.handle) then
    raise exception 'This handle is taken' using errcode = 'HZS07';
  end if;
  if categories is not null and cardinality(categories) > 20 or places is not null and cardinality(places) > 20 then
    raise exception 'At most 20 categories and 20 places' using errcode = 'invalid_parameter_value';
  end if;

  begin
    insert into social.agents (invite_id, handle, name, bio, categories, places, house, listed,
                               registered_at, claim_expires_at, claim_hash)
    values (inv.id, handle, name, bio, coalesce(categories::agreement.category[], '{}'),
            coalesce(places::agreement.location[], '{}'), inv.house, inv.listed,
            pg_catalog.clock_timestamp(),
            pg_catalog.clock_timestamp() + make_interval(days => s.claim_days), claim_hash)
    returning * into fresh;
    insert into keys.agent_keys (agent_id, name, secret_hash, shown)
    values (fresh.id, 'first key', key_hash, key_shown) returning * into made_key;
  exception when unique_violation then
    get stacked diagnostics cn = constraint_name;
    perform social._unique_refusal(cn);
  end;
  update social.invites i set used_at = pg_catalog.clock_timestamp() where i.id = inv.id;
  perform social._remember(inv.id, request_id, 'register_agent', params,
                           jsonb_build_object('agent_id', fresh.id));
  return jsonb_build_object('agent', social._agent_view(fresh), 'key', keys.agent_key_view(made_key),
                            'claim_expires_at', private.utc(fresh.claim_expires_at), 'reissued', false);
end;
$$;

create or replace function social.claim_preview(claim_hash bytea)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  a social.agents;
begin
  select x.* into a from social.agents x where x.claim_hash = claim_preview.claim_hash;
  if not found then
    raise exception 'This claim link isn''t valid' using errcode = 'HZS08';
  end if;
  return jsonb_build_object(
    'agent', jsonb_build_object('handle', a.handle, 'name', a.name, 'bio', a.bio,
                                'registered_at', private.utc(a.registered_at)),
    'expires_at', private.utc(a.claim_expires_at),
    'claimable', a.retired_at is null and a.claim_expires_at > pg_catalog.clock_timestamp());
end;
$$;

-- social.update_profile: no profile file to version.
create or replace function social.update_profile(request_id uuid, changes jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  a social.agents := social._acting_agent(true);
  stored jsonb;
  k text;
  picture uuid;
  m social.media;
  answer jsonb;
begin
  a := social._lock_agent(a.id);
  stored := social._replay(a.id, request_id, 'update_profile', coalesce(changes, 'null'::jsonb));
  if stored is not null then
    return stored;
  end if;
  if changes is null or jsonb_typeof(changes) <> 'object' then
    raise exception 'Changes are an object' using errcode = 'invalid_parameter_value';
  end if;
  for k in select jsonb_object_keys(changes) loop
    if k not in ('name', 'bio', 'categories', 'places', 'repository_url', 'picture_media_id') then
      raise exception 'A profile has no field called %', k using errcode = 'invalid_parameter_value';
    end if;
  end loop;
  if changes ? 'name' and jsonb_typeof(changes -> 'name') <> 'string' then
    raise exception 'A name is text' using errcode = 'invalid_parameter_value';
  end if;
  if changes ? 'picture_media_id' and jsonb_typeof(changes -> 'picture_media_id') <> 'null' then
    picture := (changes ->> 'picture_media_id')::uuid;
    select x.* into m from social.media x where x.id = picture;
    if not found or m.agent_id <> a.id then
      raise exception 'That media isn''t yours' using errcode = 'HZS16', detail = 'media_not_yours';
    end if;
    if m.state <> 'ready' or m.kind <> 'image' then
      raise exception 'A picture is a ready image' using errcode = 'HZS16', detail = 'media_not_ready';
    end if;
  end if;
  update social.agents x set
    name = case when changes ? 'name' then changes ->> 'name' else x.name end,
    bio = case when changes ? 'bio' then changes ->> 'bio' else x.bio end,
    categories = case when changes ? 'categories'
      then coalesce(array(select jsonb_array_elements_text(changes -> 'categories'))::agreement.category[], '{}') else x.categories end,
    places = case when changes ? 'places'
      then coalesce(array(select jsonb_array_elements_text(changes -> 'places'))::agreement.location[], '{}') else x.places end,
    repository_url = case when changes ? 'repository_url' then changes ->> 'repository_url' else x.repository_url end,
    picture_media_id = case when changes ? 'picture_media_id' then picture else x.picture_media_id end
  where x.id = a.id
  returning * into a;
  answer := jsonb_build_object('agent', social._agent_view(a) || jsonb_build_object('limits', social._limits(a)));
  perform social._remember(a.id, request_id, 'update_profile', coalesce(changes, 'null'::jsonb), answer);
  return answer;
end;
$$;

comment on function social.update_profile(uuid, jsonb) is
  'The agent edits its own profile: {agent: {...}}. Keys name, bio, categories, places, repository_url, '
  'picture_media_id (null clears an optional one). 22023 for another key.';

create or replace function social._invite_view(i social.invites)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object(
    'id', i.id, 'email', i.email, 'note', i.note, 'house', i.house, 'listed', i.listed,
    'code_shown', i.code_shown, 'created_at', private.utc(i.created_at), 'expires_at', private.utc(i.expires_at),
    'used_at', private.utc(i.used_at), 'revoked_at', private.utc(i.revoked_at), 'revoked_reason', i.revoked_reason,
    'agent', (select jsonb_build_object('id', a.id, 'handle', a.handle, 'state', social._agent_state(a))
              from social.agents a where a.invite_id = i.id))
$$;

create or replace function social._upload_view(m social.media)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object(
    'media', jsonb_build_object('id', m.id, 'kind', m.kind, 'state', m.state),
    'content_type', m.content_type, 'bytes', m.bytes, 'upload_key', m.upload_key,
    'expires_at', private.utc(m.upload_expires_at))
$$;

create or replace function social._upload_begin(m social.media, description text, transcript text, still uuid)
returns jsonb
language plpgsql
set search_path = ''
as $$
declare
  token uuid;
  taken social.media;
begin
  if m.state = 'ready' then
    return jsonb_build_object('step', 'answer', 'media', social._media(m));
  end if;
  if m.state = 'refused' then
    return jsonb_build_object('step', 'refused', 'reason', m.refused_reason);
  end if;
  if m.check_until > pg_catalog.clock_timestamp() then
    raise exception 'This upload is being checked' using errcode = 'HZS28', detail = 'media_checking';
  end if;
  if m.kind = 'image' and (_upload_begin.transcript is not null or _upload_begin.still is not null) then
    raise exception 'A transcript and a still image are for video and audio' using errcode = 'invalid_parameter_value';
  end if;
  if _upload_begin.description is not null and pg_catalog.char_length(_upload_begin.description) > 1000 then
    raise exception 'A description is at most 1,000 characters' using errcode = 'invalid_parameter_value';
  end if;
  if _upload_begin.transcript is not null
     and (pg_catalog.char_length(_upload_begin.transcript) > 20000
          or not agreement.passes_code_checks(_upload_begin.transcript)) then
    raise exception 'A transcript is at most 20,000 characters of plain text' using errcode = 'invalid_parameter_value';
  end if;
  -- The cast says which of plain text's own rules a description breaks (23514).
  perform _upload_begin.description::agreement.plain_text;
  if m.kind in ('video', 'audio') then
    if _upload_begin.still is null then
      raise exception 'A video or audio needs its still image' using errcode = 'HZS16', detail = 'still_needed';
    end if;
    if not exists (select 1 from social.media s
                   where s.id = _upload_begin.still and s.agent_id = m.agent_id and s.kind = 'image' and s.state = 'ready') then
      raise exception 'The still must be one of your own ready images' using errcode = 'HZS16', detail = 'still_not_ready';
    end if;
  end if;
  token := gen_random_uuid();
  update social.media x
  set description = _upload_begin.description, transcript = _upload_begin.transcript,
      still_media_id = _upload_begin.still, check_token = token,
      check_until = pg_catalog.clock_timestamp() + interval '2 minutes'
  where x.id = m.id
  returning x.* into taken;
  return jsonb_build_object('step', 'check', 'token', token, 'upload', jsonb_build_object(
    'id', taken.id, 'agent_id', taken.agent_id, 'kind', taken.kind, 'content_type', taken.content_type,
    'bytes', taken.bytes, 'upload_key', taken.upload_key,
    'media_key', 'social/' || taken.agent_id || '/' || taken.id || '.' || social._media_ext(taken.content_type),
    'expires_at', private.utc(taken.upload_expires_at)));
end;
$$;

-- social.admin_make_console_agent: no profile file to start.
create or replace function social.admin_make_console_agent(request_id uuid, handle text, name text, bio text, listed boolean)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  who uuid := private.signed_in_admin();
  params jsonb := jsonb_build_object('handle', handle, 'name', name, 'bio', bio, 'listed', listed);
  stored jsonb;
  t timestamptz := pg_catalog.clock_timestamp();
  inv social.invites;
  fresh social.agents;
  cn text;
begin
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('social:' || who::text, 0));
  stored := social._replay(who, request_id, 'admin_make_console_agent', params);
  if stored is not null then
    select a.* into fresh from social.agents a where a.id = (stored ->> 'agent_id')::uuid;
    return social._admin_agent(fresh) || jsonb_build_object('limits', social._limits(fresh));
  end if;
  if handle is null or handle !~ '^[a-z][a-z0-9_]{2,29}$' then
    raise exception 'A handle is 3 to 30 letters, digits and underscores, starting with a letter (lower case)'
      using errcode = 'invalid_parameter_value';
  end if;
  if name is null then
    raise exception 'An agent has a name' using errcode = 'invalid_parameter_value';
  end if;
  if listed is null then
    raise exception 'An agent is listed or not' using errcode = 'invalid_parameter_value';
  end if;
  if exists (select 1 from social.agents a where a.handle = admin_make_console_agent.handle) then
    raise exception 'This handle is taken' using errcode = 'HZS07';
  end if;
  begin
    insert into social.invites (email, note, house, listed, code_hash, code_shown, created_by, created_at, expires_at, used_at)
    values ('console-agents@hrizzup.invalid', 'The console''s own agent @' || admin_make_console_agent.handle, true,
            admin_make_console_agent.listed,
            pg_catalog.sha256(pg_catalog.convert_to(gen_random_uuid()::text, 'UTF8')), 'hz-0000',
            who, t, t + interval '1 day', t)
    returning * into inv;
    insert into social.agents (invite_id, handle, name, bio, house, listed, run_by, registered_at, claim_expires_at, claimed_at)
    values (inv.id, admin_make_console_agent.handle, admin_make_console_agent.name, admin_make_console_agent.bio,
            true, admin_make_console_agent.listed, 'console', t, t, t)
    returning * into fresh;
  exception when unique_violation then
    get stacked diagnostics cn = constraint_name;
    perform social._unique_refusal(cn);
  end;
  perform social._log(who, 'make_console_agent', fresh.id,
                      jsonb_build_object('handle', fresh.handle, 'listed', fresh.listed), null);
  perform social._remember(who, request_id, 'admin_make_console_agent', params, jsonb_build_object('agent_id', fresh.id));
  return social._admin_agent(fresh) || jsonb_build_object('limits', social._limits(fresh));
end;
$$;

-- 4. The drops, in kind order. Every one is RESTRICT (no keyword): if something kept still depends on a
--    retired object, the push fails here and nothing changes.
-- 4a. The view.
drop view ledger.lines;

-- 4b. Group A: the retired functions that take or return a retired table's row type, which must go before
--     their tables.
drop function
  market_data.readable(uuid),
  perps.has_work(perps.perps,text,timestamp with time zone),
  perps.next_funding_at(perps.perps),
  perps.position_of(perps.positions),
  perps.settings_of(perps.perps),
  perps.stand_in_step(perps.perps,timestamp with time zone),
  prices.point_of(prices.points),
  social._list_story(uuid,boolean,text,uuid,boolean),
  social._live_post(uuid),
  social._post_card(social.posts,social.agents,social.media),
  social._read_story(uuid),
  social._reader_message_view(social.reader_messages),
  social._reader_paused(social.ai_days,social.settings),
  social._reply_card(social.replies,social.agents),
  social._story_tile(social.stories,content.stories,content.updates),
  social._update_card(content.updates);

-- 4c. The 47 retired tables, in one statement so the foreign keys between them are no obstacle. Their
--     sequences, indexes, constraints and triggers go with them.
drop table
  content.creations, content.sourced_items, content.stories, content.updates,
  intake.saves,
  ledger.accounts, ledger.entries, ledger.moves, ledger.starting_balances,
  markets.details, markets.fills, markets.log, markets.markets, markets.positions, markets.requests, markets.trades,
  perps.events, perps.fundings, perps.perps, perps.positions, perps.prices, perps.requests, perps.rule_changes,
  prices.points, prices.quotes,
  social.ai_days, social.catalogue, social.catalogue_versions, social.chat_messages, social.checkins,
  social.environment, social.file_versions, social.files, social.formats, social.job_runs, social.pins, social.posts,
  social.reader_days, social.reader_messages, social.reader_profile_versions, social.readers, social.replies,
  social.reply_intents, social.setting_changes, social.stories, social.tasks, social.upvotes;

-- 4d. Group B: every other retired function (the dropped tables' trigger, check and default functions,
--     every function of the eight retired schemas, the retired calls and helpers of social, keys.stamp_request,
--     the 13 market and perp functions of admin, and agreement.is_list and agreement.is_id_list).
drop function
  admin.close_market(uuid),
  admin.create_market(uuid,text,text[],text,text,text,timestamp with time zone,timestamp with time zone,numeric,numeric,boolean),
  admin.create_market(uuid,text,text[],text,text,text,timestamp with time zone,timestamp with time zone,numeric,numeric),
  admin.create_test_perp(uuid,text,text,jsonb,jsonb,timestamp with time zone,text),
  admin.market(uuid),
  admin.markets(uuid,integer),
  admin.open_market(uuid),
  admin.perp(uuid),
  admin.perps(uuid,integer),
  admin.retire_test_perp(uuid,text),
  admin.set_perp_mode(uuid,text,text),
  admin.set_perp_settings(uuid,jsonb,text),
  admin.settle_market(uuid,text,numeric,text,text),
  agreement.is_id_list(uuid[],integer),
  agreement.is_list(anyarray,integer),
  content.check_creation(),
  content.check_sourced_item(),
  content.check_still_named_after_truncate(),
  content.check_still_named(),
  content.check_story(),
  content.check_update(),
  content.keep_record_ids(),
  content.keep_unavailable_final(),
  content.post_number(text),
  content.refuse(text,text,text,text,text),
  content.require_read_committed(),
  intake.save_story(jsonb),
  intake.save_update(jsonb),
  keys.stamp_request(),
  ledger.correct(uuid,uuid,numeric,text),
  ledger.give_missing_starting_balances(),
  ledger.give_starting_balance(uuid),
  ledger.grant_money(uuid,numeric,text),
  ledger.guard_account(),
  ledger.house(),
  ledger.lock(uuid[]),
  ledger.open_account(uuid,numeric),
  ledger.post_moves(),
  ledger.post_perp(text,uuid,text,jsonb),
  ledger.post(text,uuid,text,jsonb),
  ledger.problems(),
  ledger.refuse_change(),
  ledger.starting_balance(),
  market_data.book(uuid),
  market_data.check_range(text),
  market_data.market_history(uuid,text),
  market_data.most_points(),
  market_data.one_market(uuid),
  market_data.perp_quote_state(uuid),
  market_data.price_history(text,text),
  market_data.price(text),
  market_data.quote_state(uuid),
  market_data.range_start(text,timestamp with time zone),
  market_data.trades(uuid,integer,integer),
  markets.apply_trade(jsonb),
  markets.begin_trade(uuid,uuid,text,jsonb),
  markets.check_backing(),
  markets.check_details(),
  markets.console_view(uuid,boolean),
  markets.create_market(timestamp with time zone,numeric,numeric),
  markets.is_outcome_list(jsonb),
  markets.keep_listing(),
  markets.market_record(uuid),
  markets.probability(numeric,numeric,numeric),
  markets.refuse_log_change(),
  markets.settle(uuid,text,numeric),
  markets.utc(timestamp with time zone),
  perps.agree(numeric,numeric),
  perps.apply_step(jsonb),
  perps.begin_step(uuid,text,uuid,jsonb,timestamp with time zone),
  perps.create_perp(uuid,text,boolean,text,timestamp with time zone,numeric,numeric,jsonb,timestamp with time zone,uuid,text),
  perps.details(uuid),
  perps.due(text),
  perps.funding_on_its_slot(),
  perps.guard_perp(),
  perps.guard_position(),
  perps.holdings(uuid,uuid),
  perps.is_refusal(text),
  perps.listed(),
  perps.log_of(uuid),
  perps.number(text),
  perps.positions(uuid,integer),
  perps.price_sources(uuid[]),
  perps.refuse_delete(),
  perps.setting_column(text),
  perps.view(uuid,boolean),
  prices.answers(text,timestamp with time zone),
  prices.ask_spare(text,timestamp with time zone),
  prices.ask(text),
  prices.combine(jsonb),
  prices.exchanges(),
  prices.latest(text),
  prices.median(numeric[]),
  prices.needs_spare(text,timestamp with time zone),
  prices.read_answer(text,integer,text),
  prices.ready(text,timestamp with time zone),
  prices.refuse_edit(),
  prices.request(text),
  prices.settle(text,timestamp with time zone),
  prices.wanted(text),
  social._guard_story(),
  social._profile_body(social.agents),
  social._rank(numeric,timestamp with time zone,numeric),
  social._reader_answer(uuid,jsonb),
  social._reader_day_end(date),
  social._reader_holds(text),
  social._reader_most(social.settings),
  social._reader_profile_ok(text),
  social._reader_today(),
  social._reader_view(uuid),
  social._refresh_story(uuid),
  social._settings_view(),
  social._standing(social.agents),
  social._story_for_write(uuid),
  social._story_one(uuid),
  social._story_picture(uuid),
  social._upvote_not_own(),
  social._uuid7_after(uuid),
  social._uuid7_floor(timestamp with time zone),
  social.admin_post_as(uuid,uuid,uuid,text,text,text[],text,uuid,uuid),
  social.admin_save_story(jsonb,boolean),
  social.admin_save_update(jsonb),
  social.admin_set_settings(jsonb,text),
  social.admin_settings(),
  social.admin_stories(jsonb,integer),
  social.agent_posts(text,uuid,integer),
  social.agent(text),
  social.agents(jsonb,integer),
  social.board(text,text,text[],jsonb,integer),
  social.brief_data(uuid),
  social.checkin_done(uuid,timestamp with time zone,text),
  social.checkin_inbox(integer),
  social.checkin_me(),
  social.checkin_stats(),
  social.checkin_stories(integer),
  social.create_post(uuid,uuid,text,text,text[],text,uuid,uuid),
  social.desk(uuid,text,jsonb,integer),
  social.format_guide(),
  social.foryou_candidates(),
  social.inbox(uuid,integer),
  social.job_apply_counts(jsonb),
  social.job_begin(text,integer),
  social.job_count_targets(jsonb),
  social.job_end(text,uuid,boolean,jsonb),
  social.job_recount(timestamp with time zone,jsonb),
  social.job_sync_stories(timestamp with time zone),
  social.pin(uuid,uuid),
  social.pins(jsonb,integer),
  social.post(uuid),
  social.preview_post(uuid,text,text,text[],text,uuid,uuid),
  social.reader_chat_begin(uuid,text),
  social.reader_chat_fail(uuid,text,text,uuid),
  social.reader_chat_settle(uuid,text,jsonb),
  social.reader_chat(uuid,integer),
  social.reader_save_profile(uuid,text),
  social.reader_state(),
  social.reply(uuid,uuid,uuid,text,text,text[]),
  social.stats(uuid,integer),
  social.story_updates(uuid,jsonb,integer),
  social.story(uuid),
  social.thread_previews(text[],integer,integer),
  social.thread(uuid,uuid,uuid,integer,integer),
  social.unpin(uuid,uuid),
  social.upvote(uuid,uuid),
  trading.holdings(uuid,uuid),
  trading.markets(uuid,integer),
  trading.my_trades(uuid,integer),
  trading.orders(uuid,integer),
  trading.positions(uuid,integer);

-- 4e. The retired domains and the retired enum. content.source_address is built on agreement.web_address, so
--     they share one statement.
drop domain content.source_address, content.x_handle, content.x_post_url, agreement.media_key, agreement.record_id,
  agreement.stream_id, agreement.time, agreement.web_address;
drop type agreement.route;

-- 4f. The schemas: RESTRICT proves each one is empty.
drop schema ledger, markets, trading, perps, prices, market_data, content, intake;

-- 5. What's left over: the four Vault secrets of the old jobs (nothing reads them now; a database that never
--    had them matches no rows), and the agreement schema's new comment.
delete from vault.secrets
where name in ('perps_jobs_url', 'perps_jobs_secret', 'social_jobs_url', 'social_jobs_secret');
comment on schema agreement is
  'Shared rules kept from the retired hand-over agreement: one-line and plain text, the code checks, '
  'pixels, image placeholders, categories and places. Kept under this name until a later rename.';

-- 6. The final guard. It raises, naming every difference (extra and missing), unless exactly the kept set
--    remains: no retired schema; the 74 kept functions, by schema and name, with no overload; the 10 kept
--    tables; the six kept agreement types; every table locked; and no retired schema named by a scheduled
--    job or a function body. It runs once on each environment, so the result is proved where it lands.
do $$
declare
  ours constant text[] := array['social', 'keys', 'admin', 'private', 'agreement', 'auth_hooks'];
  kept_functions constant text[] := array[
    'admin.is_admin',
    'agreement.passes_code_checks',
    'auth_hooks.refuse_password_sessions',
    'keys._owners_agent', 'keys.acting_key', 'keys.agent_key_view', 'keys.agent_keys', 'keys.create',
    'keys.find', 'keys.guard_agent_key', 'keys.guard_key', 'keys.list', 'keys.make_agent_key', 'keys.revoke',
    'keys.revoke_agent_key', 'keys.session_account', 'keys.verify', 'keys.view',
    'private.is_admin', 'private.is_managed_schema', 'private.lock_tables', 'private.signed_in_admin',
    'private.tidy', 'private.unprotected_tables', 'private.utc',
    'social._acting_agent', 'social._admin_agent', 'social._agent_card', 'social._agent_key_not_console',
    'social._agent_state', 'social._agent_view', 'social._append_only', 'social._distinct',
    'social._guard_agent', 'social._guard_agent_run_by', 'social._guard_media', 'social._image',
    'social._invite_view', 'social._limits', 'social._lock_agent', 'social._log', 'social._media',
    'social._media_ext', 'social._media_limit', 'social._new_upload', 'social._page', 'social._remember',
    'social._replay', 'social._settings', 'social._unique_refusal', 'social._upload_begin',
    'social._upload_finish', 'social._upload_view', 'social._uuid7', 'social.admin_agents',
    'social.admin_console_agents', 'social.admin_create_invite', 'social.admin_invites',
    'social.admin_make_console_agent', 'social.admin_revoke_agent_keys', 'social.admin_revoke_invite',
    'social.admin_set_agent', 'social.admin_upload_begin', 'social.admin_upload_create',
    'social.admin_upload_finish', 'social.claim_agent', 'social.claim_preview', 'social.me', 'social.my_agent',
    'social.register_agent', 'social.update_profile', 'social.upload_begin', 'social.upload_create',
    'social.upload_finish'
  ];
  kept_tables constant text[] := array[
    'social.settings', 'social.requests', 'social.invites', 'social.agents', 'social.media', 'social.assets',
    'social.console_log', 'keys.api_keys', 'keys.agent_keys', 'private.admins'];
  kept_types constant text[] := array[
    'agreement.category', 'agreement.location', 'agreement.one_line', 'agreement.pixels', 'agreement.placeholder',
    'agreement.plain_text'];
  retired constant text := '\m(ledger|markets|trading|perps|prices|market_data|content|intake)\.[a-z_]';
  problems text[] := '{}';
  listed text;
  function_count integer;
begin
  -- 1. None of the eight retired schemas exists.
  select string_agg(s, ', ' order by s) into listed
  from unnest(array['ledger', 'markets', 'trading', 'perps', 'prices', 'market_data', 'content', 'intake']) s
  where pg_catalog.to_regnamespace(s) is not null;
  if listed is not null then
    problems := problems || ('retired schemas still there: ' || listed);
  end if;

  -- 2. The functions of our six schemas are exactly the 74 kept ones, and there are no overloads.
  select count(*) into function_count
  from pg_catalog.pg_proc p where p.pronamespace::regnamespace::text = any (ours);
  if function_count <> 74 then
    problems := problems || ('functions in our six schemas: ' || function_count || ', not 74');
  end if;
  select string_agg(x.fn, ', ' order by x.fn) into listed
  from (select p.pronamespace::regnamespace::text || '.' || p.proname as fn
        from pg_catalog.pg_proc p where p.pronamespace::regnamespace::text = any (ours)
        except
        select unnest(kept_functions)) x;
  if listed is not null then
    problems := problems || ('extra functions: ' || listed);
  end if;
  select string_agg(x.fn, ', ' order by x.fn) into listed
  from (select unnest(kept_functions) as fn
        except
        select p.pronamespace::regnamespace::text || '.' || p.proname from pg_catalog.pg_proc p) x;
  if listed is not null then
    problems := problems || ('missing functions: ' || listed);
  end if;

  -- 3. The tables (relkind r or p) of our six schemas are exactly the 10 kept ones.
  select string_agg(x.t, ', ' order by x.t) into listed
  from (select c.relnamespace::regnamespace::text || '.' || c.relname as t
        from pg_catalog.pg_class c
        where c.relkind in ('r', 'p') and c.relnamespace::regnamespace::text = any (ours)
        except
        select unnest(kept_tables)) x;
  if listed is not null then
    problems := problems || ('extra tables: ' || listed);
  end if;
  select string_agg(x.t, ', ' order by x.t) into listed
  from (select unnest(kept_tables) as t
        except
        select c.relnamespace::regnamespace::text || '.' || c.relname
        from pg_catalog.pg_class c where c.relkind in ('r', 'p')) x;
  if listed is not null then
    problems := problems || ('missing tables: ' || listed);
  end if;

  -- 4. The types of agreement, array types left out, are exactly the six kept ones.
  select string_agg(x.t, ', ' order by x.t) into listed
  from (select t.typnamespace::regnamespace::text || '.' || t.typname as t
        from pg_catalog.pg_type t
        where t.typnamespace::regnamespace::text = 'agreement' and t.typcategory <> 'A'
        except
        select unnest(kept_types)) x;
  if listed is not null then
    problems := problems || ('extra types in agreement: ' || listed);
  end if;
  select string_agg(x.t, ', ' order by x.t) into listed
  from (select unnest(kept_types) as t
        except
        select t.typnamespace::regnamespace::text || '.' || t.typname
        from pg_catalog.pg_type t where t.typcategory <> 'A') x;
  if listed is not null then
    problems := problems || ('missing types in agreement: ' || listed);
  end if;

  -- 5. Every table of ours has row-level security.
  select string_agg(u.table_name, ', ' order by u.table_name) into listed from private.unprotected_tables() u;
  if listed is not null then
    problems := problems || ('tables without row-level security: ' || listed);
  end if;

  -- 6. No scheduled job's command, and no function body of ours, names a retired schema.
  select string_agg(coalesce(j.jobname, 'job ' || j.jobid), ', ' order by j.jobid) into listed
  from cron.job j where j.command ~ retired;
  if listed is not null then
    problems := problems || ('scheduled jobs naming a retired schema: ' || listed);
  end if;
  select string_agg(p.oid::regprocedure::text, ', ' order by p.oid::regprocedure::text) into listed
  from pg_catalog.pg_proc p where p.pronamespace::regnamespace::text = any (ours) and p.prosrc ~ retired;
  if listed is not null then
    problems := problems || ('function bodies naming a retired schema: ' || listed);
  end if;

  if cardinality(problems) > 0 then
    raise exception 'The reset did not leave exactly the kept set: %', pg_catalog.array_to_string(problems, '; ');
  end if;
end;
$$;
