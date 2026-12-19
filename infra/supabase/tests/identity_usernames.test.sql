-- Tests for migrations/*_identity_accounts.sql, usernames (docs/design/data-model.md, sections 4.4, 5.3, 5.4 and 5.5): the shape,
-- the reserved words, username_available, claiming, renaming (the cooldown, the hold, forwarding), holds that have ended
-- before any tidy, and the table's own rules. The words themselves are checked against the code's list by
-- tests/identity/reserved_names.test.ts. Run by the Database check on every pull request against a fresh database;
-- everything runs in a transaction that is rolled back.
begin;
create extension if not exists pgtap with schema extensions;
set local search_path = extensions, public;

select plan(79);

-- Runs one query as the app's own role, signed in as `account` (null: nobody), and gives back its one value as text.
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

-- What a query as the app's role fails with: {SQLSTATE, detail, hint}, or {ok, null, null}.
create function pg_temp.refusal(account text, query text)
returns text[]
language plpgsql
as $$
declare
  state text;
  info text;
  hint text;
begin
  perform pg_temp.as_app(account, query);
  return array['ok', null, null];
exception when others then
  get stacked diagnostics state = returned_sqlstate, info = pg_exception_detail, hint = pg_exception_hint;
  reset role;
  return array[state, nullif(info, ''), nullif(hint, '')];
end;
$$;

create function pg_temp.sqlstate_of(account text, query text)
returns text
language sql
as $$ select (pg_temp.refusal(account, query))[1] $$;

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

-- True when the usernames table itself takes the name: usernames_shape is the only check a name can fail (the probe row is
-- never kept).
create function pg_temp.table_takes(candidate text)
returns boolean
language plpgsql
as $$
declare
  cn text;
begin
  insert into identity.usernames (name, state, note) values (candidate, 'reserved', 'shape probe');
  raise exception 'probe' using errcode = 'ZZ001';
exception
  when sqlstate 'ZZ001' then return true;
  when check_violation then
    get stacked diagnostics cn = constraint_name;
    if cn = 'usernames_shape' then
      return false;
    end if;
    raise;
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

create function pg_temp.make(who integer, request integer, kind text, username text, display_name text)
returns jsonb
language sql
as $$
  select pg_temp.as_app(pg_temp.uid(who),
    format('select identity.create_account(%L, %L, %L, %L)::text', pg_temp.req(request), kind, username, display_name))::jsonb
$$;

create function pg_temp.make_refusal(who integer, request integer, kind text, username text)
returns text[]
language sql
as $$
  select pg_temp.refusal(pg_temp.uid(who),
    format('select identity.create_account(%L, %L, %L, %L)::text', pg_temp.req(request), kind, username, 'A name'))
$$;

create function pg_temp.rename(who integer, request integer, account text, username text)
returns jsonb
language sql
as $$
  select pg_temp.as_app(pg_temp.uid(who),
    format('select identity.rename_account(%L, %L, %L)::text', pg_temp.req(request), account, username))::jsonb
$$;

create function pg_temp.rename_refusal(who integer, request integer, account text, username text)
returns text[]
language sql
as $$
  select pg_temp.refusal(pg_temp.uid(who),
    format('select identity.rename_account(%L, %L, %L)::text', pg_temp.req(request), account, username))
$$;

-- What username_available says of a name, as who (null: nobody signed in).
create function pg_temp.available(candidate text, who integer default null)
returns jsonb
language sql
as $$
  select pg_temp.as_app(case when who is null then null else pg_temp.uid(who) end,
    format('select identity.username_available(%L)::text', candidate))::jsonb
$$;

-- Sign-ins 1 to 9 with confirmed emails.
insert into auth.users (id, email, email_confirmed_at)
select pg_temp.uid(n)::uuid, 'person' || n || '@identity-usernames.test', now() from generate_series(1, 9) n;
-- Settings: this file makes many accounts.
update identity.settings set accounts_per_day_max = 100, owned_accounts_max = 100;

-- Shapes -------------------------------------------------------------------------------------------------------------------------

select is(pg_temp.available('abc') ->> 'available', 'true', 'a name of 3 characters is available');
select is(pg_temp.available(repeat('a', 30)) ->> 'available', 'true', '... and of 30');
select is(pg_temp.available('ab'), '{"reason": "shape", "username": "ab", "available": false}'::jsonb, 'but 2 is refused (shape)');
select is(pg_temp.available(repeat('a', 31)) ->> 'reason', 'shape', '... and 31');
select is(
  (select jsonb_agg(pg_temp.available(n) ->> 'reason' order by n) from unnest(array['_ab', 'ab_', 'a__b', '123', 'ab.c', 'ab-c', 'äbc', 'ab c', 'ab/c', '']) n),
  '["shape", "shape", "shape", "shape", "shape", "shape", "shape", "shape", "shape", "shape"]'::jsonb,
  'a leading or trailing underscore, a double underscore, no letter, a dot, a hyphen, an accent, a space, a slash and nothing are refused'
);
select is(pg_temp.available('1abc') ->> 'available', 'true', 'a name may start with a digit, if it has a letter');
select is(pg_temp.available('  Zed_Name ') ->> 'username', 'zed_name', 'capitals and spaces are normalised: trimmed and lower-cased');
select is(pg_temp.available(null) ->> 'reason', 'shape', 'no name at all is refused too (shape)');
select is(
  pg_temp.make_refusal(1, 1, 'business', 'a__b'), array['22023', null, null],
  'claiming a name with a bad shape gives 22023'
);
select is(
  pg_temp.sqlstate_of(pg_temp.uid(1), format('select identity.create_account(%L, %L, null, %L)::text', pg_temp.req(2), 'business', 'A name')),
  '22023',
  '... and so does none'
);

-- identity._name_shape_ok is exactly usernames_shape, over 40 names.
create temporary table sample_names on commit drop as
  select n from unnest(array[
    'abc', 'ab', 'a', '', 'abcdefghijklmnopqrstuvwxyz1234', 'abcdefghijklmnopqrstuvwxyz12345', 'abcdefghijklmnopqrstuvwxyz123456',
    '_ab', 'ab_', 'a_b', 'a__b', 'a___b', 'abc_', '_abc', 'a_b_c', 'a_b__c', '123', '12a', 'a12', '1_2', '1_a', '0abc', 'abc0',
    'Abc', 'ABC', 'aBc', 'ab c', ' abc', 'abc ', 'ab-c', 'ab.c', 'ab@c', 'ab/c', 'äbc', 'abç', 'abc🌸', 'ａｂｃ', E'ab\nc', 'a_1', '1_1'
  ]) n;
select is((select count(*)::integer from sample_names), 40, 'forty sample names');
select is_empty(
  $$select n from sample_names where identity._name_shape_ok(n) is distinct from pg_temp.table_takes(n)$$,
  'identity._name_shape_ok agrees with the table''s own check (usernames_shape) on each'
);
select is(
  (select count(*)::integer from sample_names where identity._name_shape_ok(n)), 10,
  '(and the samples do hold both kinds: 10 that fit)'
);
select is(identity._name_shape_ok(null), false, 'a null name doesn''t fit');
select is(identity._normal_name('  MiXed_1 '), 'mixed_1', 'normalising trims and lower-cases');

-- Reserved words ---------------------------------------------------------------------------------------------------------------

select is(
  (select count(*)::integer from identity.usernames where state = 'reserved'), 165,
  'the migration seeds 165 reserved words'
);
select is_empty(
  $$select u.name from identity.usernames u
    where u.state = 'reserved' and (pg_temp.refusal(pg_temp.uid(2),
      format('select identity.create_account(%L, %L, %L, %L)::text', pg_temp.req(100), 'business', u.name, 'A name'))
      is distinct from array['HZI01', 'reserved', null])$$,
  'every reserved word gives HZI01, with the detail reserved, when it is claimed'
);
select is_empty(
  $$select u.name from identity.usernames u
    where u.state = 'reserved' and pg_temp.available(u.name) is distinct from jsonb_build_object('username', u.name, 'available', false, 'reason', 'reserved')$$,
  '... and username_available says reserved for each'
);
select is_empty(
  $$select n from unnest(array['hrizzup', 'hrizzup_fan', 'the_hriz_up', 'hr1zzup', 'hr1zup', 'HRIZZUP', 'xhrizzupx', 'h_r_1_z_z_u_p']) n
    where pg_temp.make_refusal(2, 101, 'business', n) is distinct from array['HZI01', 'reserved', null]$$,
  'the brand and its look-alikes (hrizzup, hrizzup_fan, the_hriz_up, hr1zzup, hr1zup and more) give HZI01 reserved'
);
select is(pg_temp.available('hr1zzup') ->> 'reason', 'reserved', '... and username_available says so');
select is(pg_temp.available('hrizup') ->> 'reason', 'reserved', '... also with one z less');
select is(pg_temp.available('hrisup') ->> 'available', 'true', 'a near miss is free');
select is(
  (select count(*)::integer from identity.accounts a join identity.account_members m on m.account_id = a.id where m.user_id = pg_temp.uid(2)::uuid),
  0,
  'none of those made an account'
);

-- username_available -------------------------------------------------------------------------------------------------------------

select is(pg_temp.available('freshname'), '{"reason": null, "username": "freshname", "available": true}'::jsonb, 'a free name is available, with no reason');
select is(pg_temp.available('freshname', 3), '{"reason": null, "username": "freshname", "available": true}'::jsonb, 'signed in or not');
select is(pg_temp.make(1, 3, 'person', 'ada_p', 'Ada') #>> '{account,username}', 'ada_p', 'Ada claims ada_p');
select is(pg_temp.available('ADA_P') ->> 'reason', 'taken', 'a current name is taken, in whatever case it is asked');
select is(pg_temp.available('api') ->> 'reason', 'reserved', 'a site word is reserved');
select is(pg_temp.available('a') ->> 'reason', 'shape', 'a bad shape is a shape');
select is(
  pg_temp.make_refusal(2, 4, 'business', 'ada_p'), array['HZI01', 'taken', null],
  'claiming a name that is taken gives HZI01, with the detail taken'
);

-- Renaming -----------------------------------------------------------------------------------------------------------------------------

-- Ben owns a business; Cy (3) is its admin, Dee (4) its editor, Eve (5) a stranger.
create temporary table biz on commit drop as select pg_temp.make(2, 10, 'business', 'ben_biz', 'Ben Biz') as answer;
insert into identity.account_members (account_id, account_kind, user_id, role)
select (answer #>> '{account,id}')::uuid, 'business', pg_temp.uid(3)::uuid, 'admin' from biz;
insert into identity.account_members (account_id, account_kind, user_id, role)
select (answer #>> '{account,id}')::uuid, 'business', pg_temp.uid(4)::uuid, 'editor' from biz;

select is(
  (pg_temp.rename_refusal(3, 20, (select answer #>> '{account,id}' from biz), 'ben_biz_two'))[1], '42501',
  'an admin may not rename'
);
select is(
  (pg_temp.rename_refusal(4, 21, (select answer #>> '{account,id}' from biz), 'ben_biz_two'))[1], '42501',
  '... nor an editor'
);
select is(
  (pg_temp.rename_refusal(5, 22, (select answer #>> '{account,id}' from biz), 'ben_biz_two'))[1], '42501',
  '... nor a stranger'
);
select is(
  (pg_temp.rename_refusal(2, 23, '01a28fd9-6300-7064-9df1-003a40a4a5aa', 'ben_biz_two'))[1], 'P0002',
  'an account that doesn''t exist gives P0002'
);
select is(
  (pg_temp.rename_refusal(2, 24, (select answer #>> '{account,id}' from biz), 'x'))[1], '22023',
  'a name with a bad shape gives 22023'
);
select is(
  (pg_temp.rename_refusal(2, 25, (select answer #>> '{account,id}' from biz), 'support'))[1], 'HZI01',
  'a reserved word gives HZI01'
);
select is(
  (pg_temp.rename_refusal(2, 26, (select answer #>> '{account,id}' from biz), 'ada_p')),
  array['HZI01', 'taken', null],
  'a name that is taken gives HZI01 taken'
);
select is(
  (select a.renamed_at is null from identity.accounts a where a.id = (select (answer #>> '{account,id}')::uuid from biz)), true,
  'and none of those renamed it'
);

create temporary table renamed on commit drop as
  select pg_temp.rename(2, 27, (select answer #>> '{account,id}' from biz), '  Ben_New ') as answer;

select is(
  (select jsonb_build_object('username', answer #>> '{account,username}', 'display_name', answer #>> '{account,display_name}',
                             'old', answer ->> 'old', 'new', answer ->> 'new', 'purge', answer -> 'purge')
   from renamed),
  jsonb_build_object('username', 'ben_new', 'display_name', 'Ben Biz', 'old', 'ben_biz', 'new', 'ben_new',
    'purge', jsonb_build_object('account', (select answer #>> '{account,id}' from biz), 'names', jsonb_build_array('ben_biz', 'ben_new'), 'directory', false)),
  'the owner renames: the answer is the account under the new name, the old and new names, and a purge that clears both'
);
select is(
  (select jsonb_agg(u.name || ':' || u.state order by u.name) from identity.usernames u
   where u.account_id = (select (answer #>> '{account,id}')::uuid from biz)),
  '["ben_biz:held", "ben_new:current"]'::jsonb,
  'the old name is held, still with the account, and the new one is current'
);
select ok(
  (select u.held_until between clock_timestamp() + interval '89 days 23 hours' and clock_timestamp() + interval '90 days'
   from identity.usernames u where u.name = 'ben_biz'),
  'for 90 days'
);
select is(
  (select answer ->> 'held_until' from renamed), (select private.utc(u.held_until) from identity.usernames u where u.name = 'ben_biz'),
  '(the answer says when, as the API writes times)'
);
select ok(
  (select a.renamed_at > clock_timestamp() - interval '1 minute' from identity.accounts a where a.id = (select (answer #>> '{account,id}')::uuid from biz)),
  'renamed_at is set'
);
select is(
  (pg_temp.rename_refusal(2, 28, (select answer #>> '{account,id}' from biz), 'ben_third'))[1], 'HZI02',
  'a second rename within 30 days gives HZI02'
);
select cmp_ok(
  (pg_temp.rename_refusal(2, 28, (select answer #>> '{account,id}' from biz), 'ben_third'))[3]::integer, '>', 0,
  '... with the seconds left as the hint'
);
select cmp_ok(
  (pg_temp.rename_refusal(2, 28, (select answer #>> '{account,id}' from biz), 'ben_third'))[3]::integer, '<=', 30 * 86400,
  '... at most 30 days'
);
select is(
  (select jsonb_build_object('username', r #>> '{account,username}', 'unchanged', r -> 'unchanged', 'purge', r -> 'purge')
   from (select pg_temp.rename(2, 29, (select answer #>> '{account,id}' from biz), 'ben_new') r) s),
  jsonb_build_object('username', 'ben_new', 'unchanged', true,
                     'purge', jsonb_build_object('account', null, 'names', '[]'::jsonb, 'directory', false)),
  'renaming to the current name answers unchanged, with nothing to purge'
);
select is(
  (select jsonb_agg(u.name || ':' || u.state order by u.name) from identity.usernames u where u.account_id = (select (answer #>> '{account,id}')::uuid from biz)),
  '["ben_biz:held", "ben_new:current"]'::jsonb,
  '... and nothing changed'
);
select is(
  (pg_temp.make_refusal(5, 30, 'business', 'ben_biz')),
  array['HZI01', 'taken', null],
  'a held name gives another account HZI01 taken'
);
select is(
  (pg_temp.rename_refusal(2, 31, (select answer #>> '{account,id}' from biz), 'ben_biz'))[1], 'HZI02',
  'the account that holds it is held to the cooldown first'
);
select is(pg_temp.available('ben_biz') ->> 'reason', 'taken', 'username_available says taken for a held name');
update identity.settings set rename_cooldown_days = 0;
select is(
  (pg_temp.rename_refusal(2, 32, (select answer #>> '{account,id}' from biz), 'ben_biz')),
  array['HZI01', 'taken', null],
  'with the cooldown at 0, the account that holds it gets HZI01 taken too, until the hold ends'
);
select is(
  pg_temp.rename(2, 33, (select answer #>> '{account,id}' from biz), 'ben_other') ->> 'old',
  'ben_new',
  'and with the cooldown at 0 it can rename again'
);
select is(
  (select jsonb_agg(u.name || ':' || u.state order by u.name) from identity.usernames u where u.account_id = (select (answer #>> '{account,id}')::uuid from biz)),
  '["ben_biz:held", "ben_new:held", "ben_other:current"]'::jsonb,
  '... holding each old name'
);
update identity.settings set rename_cooldown_days = 30;

-- A person renames too; the owner of a personal account is its only member.
select is(
  pg_temp.rename(1, 34, (select a.id::text from identity.accounts a join identity.usernames u on u.account_id = a.id and u.state = 'current' where u.name = 'ada_p'), 'ada_new') ->> 'new',
  'ada_new', 'a person renames their own account'
);

-- Ended holds ---------------------------------------------------------------------------------------------------------------------------

-- Fay (6) claims two names, then renames one so there is a hold, and a hold ends before any tidy.
create temporary table fay on commit drop as select pg_temp.make(6, 40, 'business', 'fay_first', 'Fay') as answer;
select pg_temp.rename(6, 41, (select answer #>> '{account,id}' from fay), 'fay_second');
select is(pg_temp.available('fay_first') ->> 'reason', 'taken', 'a hold that is still running blocks the name');
update identity.usernames set held_until = clock_timestamp() - interval '1 second' where name = 'fay_first';
select is(
  pg_temp.available('fay_first'), '{"reason": null, "username": "fay_first", "available": true}'::jsonb,
  'a hold that has ended, though no tidy has deleted its row, makes the name available'
);
select is((select count(*)::integer from identity.usernames where name = 'fay_first'), 1, '(its row is still there)');
create temporary table gus on commit drop as select pg_temp.make(7, 42, 'business', 'fay_first', 'Gus') as answer;
select is(
  (select answer #>> '{account,username}' from gus), 'fay_first',
  'another account may claim it'
);
select is(
  (select array[u.state, (u.account_id = (select (answer #>> '{account,id}')::uuid from gus))::text]
   from identity.usernames u where u.name = 'fay_first'),
  array['current', 'true'],
  '... the old row replaced by a current one that is its'
);
-- The same for a rename: Gus renames away (fay_first is held again), that hold ends, and Hal renames to it.
select pg_temp.rename(7, 43, (select answer #>> '{account,id}' from gus), 'gus_first');
select is(pg_temp.available('fay_first') ->> 'reason', 'taken', 'a name renamed away from is held again');
update identity.usernames set held_until = clock_timestamp() - interval '1 second' where name = 'fay_first';
create temporary table hal on commit drop as select pg_temp.make(8, 44, 'business', 'hal_first', 'Hal') as answer;
select is(
  pg_temp.rename(8, 45, (select answer #>> '{account,id}' from hal), 'fay_first') ->> 'new',
  'fay_first',
  'another account may rename to a name whose hold has ended'
);
select is(
  (select jsonb_agg(u.name || ':' || u.state order by u.name) from identity.usernames u where u.account_id = (select (answer #>> '{account,id}')::uuid from hal)),
  '["fay_first:current", "hal_first:held"]'::jsonb,
  '... and holds its own old name'
);

-- The table's own rules ---------------------------------------------------------------------------------------------------------------------

select is(
  pg_temp.refused_by(format('insert into identity.usernames (name, account_id, state) values (%L, %L, %L)', 'another_one', (select (answer #>> '{account,id}')::uuid from hal), 'current')),
  '23505/usernames_one_current',
  'an account can''t have a second current name, by a direct insert (usernames_one_current)'
);
select is(
  pg_temp.refused_by(format('insert into identity.usernames (name, account_id, state) values (%L, %L, %L)', 'Upper_Case', (select (answer #>> '{account,id}')::uuid from hal), 'current')),
  '23514/usernames_shape',
  'a name is lower case, by the table too (usernames_shape)'
);
select is(
  pg_temp.refused_by($$insert into identity.usernames (name, state, note) values ('api', 'reserved', 'again')$$),
  '23505/usernames_pkey',
  'a name can only be there once (the primary key)'
);
select is(
  pg_temp.refused_by($$insert into identity.usernames (name, state) values ('no_account', 'current')$$),
  '23514/usernames_current_has_account',
  'a current name has an account'
);
select is(
  pg_temp.refused_by(format('insert into identity.usernames (name, account_id, state, note) values (%L, %L, %L, %L)', 'owned_word', (select (answer #>> '{account,id}')::uuid from hal), 'reserved', 'x')),
  '23514/usernames_reserved_alone',
  'a reserved word has no account'
);
select is(
  pg_temp.refused_by($$insert into identity.usernames (name, state) values ('held_forever', 'held')$$),
  '23514/usernames_hold_ends',
  'a hold has an end, and only a hold has one'
);
select is(
  pg_temp.refused_by($$insert into identity.usernames (name, state) values ('word_no_note', 'reserved')$$),
  '23514/usernames_note_when_reserved',
  'a reserved word says why'
);
select is(
  pg_temp.refused_by($$update identity.usernames set name = 'renamed_row' where name = 'hal_first'$$),
  '23514/usernames_fixed_fields',
  'a name never changes (usernames_fixed_fields)'
);
select is(
  pg_temp.refused_by($$update identity.usernames set note = 'changed' where name = 'api'$$),
  '23514/usernames_fixed_fields',
  'and a reserved row never changes'
);
select is(
  pg_temp.refused_by(format('delete from identity.accounts where id = %L', (select (answer #>> '{account,id}')::uuid from hal))),
  '23503/usernames_account_id_fkey',
  'an account that has names can''t be deleted directly (the foreign key)'
);
select is(
  (select count(*)::integer from pg_indexes where schemaname = 'identity' and tablename = 'usernames'
     and indexname in ('usernames_pkey', 'usernames_one_current', 'usernames_by_account', 'usernames_hold_ending')),
  4,
  'the usernames table has its four indexes'
);
select is(
  (select count(*)::integer from pg_indexes where schemaname = 'identity' and tablename = 'accounts' and indexname in ('accounts_pkey', 'accounts_id_kind', 'accounts_by_maker', 'accounts_directory')),
  4,
  'and accounts its own'
);

-- The purge lists of create and rename (see also identity_accounts.test.sql) -----------------------------------------------------------------------------

select is(
  (select answer -> 'purge' from fay),
  jsonb_build_object('account', null, 'names', jsonb_build_array('fay_first'), 'directory', false),
  'creating an account purges the new name and no account'
);
select is(
  (select answer -> 'purge' -> 'account' from renamed), (select answer #> '{account,id}' from biz),
  'renaming purges the account ...'
);
select is(
  (select answer -> 'purge' -> 'names' from renamed), '["ben_biz", "ben_new"]'::jsonb,
  '... and both names'
);
select is(
  (select answer -> 'purge' ->> 'directory' from renamed), 'false',
  '... and the lists only when the account is in them (it never was)'
);

select * from finish();
rollback;
