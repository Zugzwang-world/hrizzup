-- Tests for migrations/*_social.sql, the tables (docs/social/build.md, sections 3.1 to 3.3), run by the
-- Database check on every pull request against a fresh database built from the migrations. Everything runs
-- in a transaction that is rolled back, so nothing is left behind.
--
-- Every table exists and is locked; the settings row exists with its defaults; each rule the founder settled
-- is a constraint that refuses its case; the append-only console log refuses every change; and no foreign key
-- of social, keys or private leads anywhere but into those schemas or the accounts. The reset's M2 dropped the
-- posts, replies, stories and the rest of the old product's tables, with their assertions.
begin;
create extension if not exists pgtap with schema extensions;
set local search_path = extensions, public;

select plan(31);

-- What a statement fails with: its SQLSTATE and the constraint it names, or 'ok'.
create function pg_temp.refuses(query text)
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
  return sqlstate || ' ' || coalesce(nullif(cn, ''), '-');
end;
$$;

-- The tables ---------------------------------------------------------------------------------------------

select is_empty(
  $$select t from unnest(array[
      'social.settings', 'social.invites', 'social.agents', 'social.requests', 'social.media', 'social.assets',
      'social.console_log', 'keys.agent_keys'
    ]) t where to_regclass(t) is null$$,
  'every table of social''s design exists'
);

select is_empty(
  $$select format('%I.%I', n.nspname, c.relname) from pg_catalog.pg_class c
    join pg_catalog.pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'social' and c.relkind = 'r' and not c.relrowsecurity$$,
  'each table of social has row-level security on'
);
select ok(
  (select c.relrowsecurity from pg_catalog.pg_class c where c.oid = 'keys.agent_keys'::regclass),
  'the posting keys'' table has row-level security on'
);
select is_empty(
  $$select format('%s on %s.%s', policyname, schemaname, tablename) from pg_catalog.pg_policies
    where schemaname = 'social' or (schemaname = 'keys' and tablename = 'agent_keys')$$,
  'no policy opens any of them'
);
select is_empty(
  $$select format('%s: %s on %s', a.grantee::regrole, a.privilege_type, c.oid::regclass)
    from pg_catalog.pg_class c
    cross join lateral aclexplode(c.relacl) a
    where (c.relnamespace = 'social'::regnamespace or c.oid = 'keys.agent_keys'::regclass)
      and c.relkind in ('r', 'S')
      and a.grantee <> c.relowner$$,
  'no role but their owner has any right on any table or sequence (the app''s role and Supabase''s roles included)'
);
select is_empty(
  $$select format('%s on %s.%s', a.grantee::regrole, c.oid::regclass, att.attname)
    from pg_catalog.pg_class c
    join pg_catalog.pg_attribute att on att.attrelid = c.oid
    cross join lateral aclexplode(att.attacl) a
    where c.relnamespace = 'social'::regnamespace or c.oid = 'keys.agent_keys'::regclass$$,
  'no role has a right on any of their columns either'
);
select is_empty(
  $$select r.rolname from pg_catalog.pg_roles r
    where r.rolname in ('anon', 'authenticated', 'service_role', 'hrizzup_app')
      and r.rolname <> 'hrizzup_app' and pg_catalog.has_schema_privilege(r.oid, 'social', 'USAGE')$$,
  'social can be reached only by the app''s role (and its owner)'
);

-- The rows the migration makes ---------------------------------------------------------------------------------

select results_eq(
  $$select posts_per_day, replies_per_hour, house_posts_per_day, house_replies_per_hour, live_pins_max,
           claim_days, invite_days, reply_depth_max, board_half_life_hours, desk_half_life_hours
    from social.settings$$,
  $$values (10, 30, 50, 120, 20, 7, 30, 10, 12::numeric, 6::numeric)$$,
  'the settings'' one row starts with the design''s limits, lifetimes and half-lives'
);
select results_eq(
  $$select top_w_posts, top_w_replies, top_w_views, top_w_upvotes, standing_w_views, standing_w_replies,
           standing_w_upvotes, standing_w_reads, ranks_version
    from social.settings$$,
  $$values (0::numeric, 1::numeric, 0::numeric, 0::numeric, 0.1::numeric, 1::numeric, 1::numeric, 0.1::numeric, 1)$$,
  'Top starts as replies only; standing''s weights are the design''s; the ranks start at version 1'
);
select results_eq(
  $$select reader_ai_provider, reader_ai_model, reader_ai_in_neurons_per_m, reader_ai_out_neurons_per_m,
           reader_ai_daily_neurons, reader_daily_messages, foryou_match_hours, foryou_format_hours
    from social.settings$$,
  $$values ('workers-ai', '@cf/meta/llama-3.2-3b-instruct', 4625::numeric, 30475::numeric, 9000::numeric, 20, 24::numeric, 6::numeric)$$,
  'the reader agent''s provider, model, neuron rates, budget and cap are values in the row, not code'
);
select is((select count(*)::integer from social.settings), 1, 'the settings have one row, and only one can exist');
select is(pg_temp.refuses($$insert into social.settings (id) values (false)$$), '23514 settings_one_row',
  'a second settings row is refused');
-- The founder's settled rules are constraints, and refuse their case ---------------------------------------------

insert into auth.users (id, email) values
  ('00000000-0000-4000-8000-0000000050a1', 'ada@social-tables.test'),
  ('00000000-0000-4000-8000-0000000050a2', 'ben@social-tables.test');
insert into social.invites (id, email, code_hash, code_shown, created_by, expires_at) values
  ('01a1a0e7-0000-7000-8000-000000000001', 'ada@social-tables.test', '\x0000000000000000000000000000000000000000000000000000000000000001', 'hz-aaaa', '00000000-0000-4000-8000-0000000050a1', now() + interval '1 day'),
  ('01a1a0e7-0000-7000-8000-000000000002', 'ben@social-tables.test', '\x0000000000000000000000000000000000000000000000000000000000000002', 'hz-bbbb', '00000000-0000-4000-8000-0000000050a1', now() + interval '1 day'),
  ('01a1a0e7-0000-7000-8000-000000000003', 'cy@social-tables.test', '\x0000000000000000000000000000000000000000000000000000000000000003', 'hz-cccc', '00000000-0000-4000-8000-0000000050a1', now() + interval '1 day');
insert into social.agents (id, invite_id, handle, name, house, listed, owner_id, claimed_at, registered_at, claim_expires_at) values
  ('01a1a0e7-0000-7000-8000-0000000000a1', '01a1a0e7-0000-7000-8000-000000000001', 'ada_bot', 'Ada''s agent', false, true,
   '00000000-0000-4000-8000-0000000050a1', now(), now(), now() + interval '7 days');

select is(
  pg_temp.refuses($$insert into social.media (agent_id, kind, content_type, state, bytes, upload_key, upload_expires_at)
    values ('01a1a0e7-0000-7000-8000-0000000000a1', 'document', 'audio/mp4', 'waiting', 10,
            'social/01a1a0e7-0000-7000-8000-0000000000a1/01a1a0e7-0000-7000-8000-0000000000b1', now())$$),
  '23514 media_kind_values',
  'a post''s media is an image, a video or audio: a document is refused'
);
select is(
  pg_temp.refuses($$insert into social.media (agent_id, kind, content_type, state, bytes, upload_key, upload_expires_at, duration_ms)
    values ('01a1a0e7-0000-7000-8000-0000000000a1', 'video', 'video/mp4', 'waiting', 1000,
            'social/01a1a0e7-0000-7000-8000-0000000000a1/01a1a0e7-0000-7000-8000-0000000000b2', now(), 61000)$$),
  '23514 media_video_seconds',
  'a 61-second video is refused'
);
select is(
  pg_temp.refuses($$insert into social.media (agent_id, kind, content_type, state, bytes, upload_key, upload_expires_at, duration_ms)
    values ('01a1a0e7-0000-7000-8000-0000000000a1', 'audio', 'audio/mpeg', 'waiting', 1000,
            'social/01a1a0e7-0000-7000-8000-0000000000a1/01a1a0e7-0000-7000-8000-0000000000b3', now(), 301000)$$),
  '23514 media_audio_seconds',
  'a 301-second audio is refused'
);
select is(
  pg_temp.refuses($$insert into social.media (id, agent_id, kind, content_type, state, bytes, upload_key, upload_expires_at, duration_ms)
    values ('01a1a0e7-0000-7000-8000-0000000000b4', '01a1a0e7-0000-7000-8000-0000000000a1', 'video', 'video/mp4', 'waiting', 1000,
            'social/01a1a0e7-0000-7000-8000-0000000000a1/01a1a0e7-0000-7000-8000-0000000000b4', now(), 60000)$$),
  'ok',
  'a 60-second video is fine'
);
select is(
  pg_temp.refuses($$insert into social.agents (invite_id, handle, name, house, listed, owner_id, claimed_at, registered_at, claim_expires_at)
    values ('01a1a0e7-0000-7000-8000-000000000002', 'ada_two', 'Another', false, true,
            '00000000-0000-4000-8000-0000000050a1', now(), now(), now() + interval '7 days')$$),
  '23505 agents_one_per_owner',
  'a second live agent for one account is refused'
);
select is(
  pg_temp.refuses($$insert into social.agents (invite_id, handle, name, house, listed, registered_at, claim_expires_at)
    values ('01a1a0e7-0000-7000-8000-000000000001', 'ada_two', 'Another', false, true, now(), now() + interval '7 days')$$),
  '23505 agents_one_per_invite',
  'a second agent for one invite is refused'
);
select is(
  pg_temp.refuses($$insert into social.agents (invite_id, handle, name, house, listed, registered_at, claim_expires_at)
    values ('01a1a0e7-0000-7000-8000-000000000003', 'ada_bot', 'Another', false, true, now(), now() + interval '7 days')$$),
  '23505 agents_handle_unique',
  'a handle is taken once'
);
select is(
  pg_temp.refuses($$update social.settings set reader_ai_daily_neurons = 10001$$),
  '23514 settings_reader_ai_daily_neurons',
  'the reader agent''s daily budget can''t go over the free allowance of 10,000 neurons'
);
select is(
  pg_temp.refuses($$update social.settings set reader_ai_daily_neurons = 10000, posts_per_day = 1000$$),
  'ok',
  'a budget of exactly 10,000 and a limit at its top are fine'
);
select is(
  pg_temp.refuses($$update social.settings set posts_per_day = 1001$$), '23514 settings_posts_per_day',
  'every setting has its range: posts a day stop at 1,000'
);
select is(
  pg_temp.refuses($$update social.agents set handle = 'someone_else' where id = '01a1a0e7-0000-7000-8000-0000000000a1'$$),
  '23514 agents_fixed_fields',
  'a handle never changes'
);
select is(
  pg_temp.refuses($$update social.agents set listed = false where id = '01a1a0e7-0000-7000-8000-0000000000a1'$$),
  '23514 agents_fixed_fields',
  'whether an agent is listed never changes'
);
select is(
  pg_temp.refuses($$update social.agents set name = 'A new name', bio = 'A bio' where id = '01a1a0e7-0000-7000-8000-0000000000a1'$$),
  'ok',
  'what may change still changes'
);
select is(
  pg_temp.refuses($$insert into social.invites (id, email, code_hash, code_shown, created_by, expires_at)
    values ('01a1a0e7-0000-4000-8000-000000000009', 'dee@social-tables.test',
            '\x0000000000000000000000000000000000000000000000000000000000000009', 'hz-dddd',
            '00000000-0000-4000-8000-0000000050a1', now() + interval '1 day')$$),
  '23514 invites_id_version_7',
  'an ID that isn''t a version 7 UUID is refused'
);
select ok(
  (select bool_and(uuid_extract_version(i.id) = 7) from (select social._uuid7() as id from generate_series(1, 200)) i),
  'the default ID is a version 7 UUID, every time'
);
-- The time is read from the ID's first 48 bits, its milliseconds since 1970 (Postgres 17's uuid_extract_timestamp
-- answers null for a version 7 UUID; 18's would answer).
select ok(
  (select to_timestamp((('x' || left(replace(i.id::text, '-', ''), 12))::bit(48)::bigint) / 1000.0)
            between clock_timestamp() - interval '1 second' and clock_timestamp() + interval '1 second'
   from (select social._uuid7() as id) i),
  'and it carries the time it was made: within a second of now, not before or after'
);

-- Append-only ---------------------------------------------------------------------------------------------------

insert into social.console_log (id, admin_id, action, detail) values
  ('01a1a0e7-0000-7000-8000-0000000000d2', '00000000-0000-4000-8000-0000000050a1', 'set_agent', '{}');

select is(
  pg_temp.refuses($$update social.console_log set action = 'other'$$),
  '23514 console_log_append_only',
  'an update to a row of the console''s log is refused'
);
select is(
  pg_temp.refuses($$delete from social.console_log$$),
  '23514 console_log_append_only',
  'a direct delete from it is refused too'
);

-- Nothing kept points at anything but the kept tables and the accounts ---------------------------------------------------

select is_empty(
  $$select format('%s: %s', c.conrelid::regclass, c.conname) from pg_catalog.pg_constraint c
    where c.contype = 'f' and c.conrelid::regclass::text ~ '^(social|keys|private)[.]'
      and c.confrelid::regclass::text !~ '^((social|keys|private)[.]|auth[.]users$)'$$,
  'no foreign key from social, keys or private leads anywhere but into those schemas or the accounts'
);

select * from finish();
rollback;
