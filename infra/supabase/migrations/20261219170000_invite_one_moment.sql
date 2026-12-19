-- An invite's two moments come from one reading of the clock (the reset's M2, review fix).
-- social.admin_create_invite took `created_at` from the column's default clock_timestamp() and `expires_at`
-- from a second clock_timestamp() call a moment later, so an invite lasted invite_days plus a few
-- microseconds, and the console's test ("it lasts invite_days") failed now and then. It reads the clock once
-- into a variable and sets both from it, as social.admin_make_console_agent does. Nothing else changes: the
-- arguments, the answer, security definer, the empty search_path, volatility, owner, comment and grants all
-- stay as they are (create or replace keeps them).

create or replace function social.admin_create_invite(
  request_id uuid, email text, note text, house boolean, listed boolean, code_hash bytea, code_shown text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  who uuid := private.signed_in_admin();
  address text := lower(btrim(email));
  params jsonb;
  stored jsonb;
  inv social.invites;
  cn text;
  t timestamptz;
begin
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('social:' || who::text, 0));
  params := jsonb_build_object('email', address, 'note', note, 'house', coalesce(house, false),
                               'listed', coalesce(listed, true));
  if address is null or char_length(address) > 254 or address !~ '^[^@[:space:]]+@[^@[:space:]]+$' then
    raise exception 'That isn''t an email address' using errcode = 'invalid_parameter_value';
  end if;
  if code_hash is null or octet_length(code_hash) <> 32 or code_shown is null or code_shown !~ '^hz-[0-9a-hjkmnp-tv-z]{4}$' then
    raise exception 'A code is stored as its SHA-256 hash and shows its first group'
      using errcode = 'invalid_parameter_value';
  end if;
  stored := social._replay(who, request_id, 'admin_create_invite', params);
  if stored is not null then
    select i.* into inv from social.invites i where i.id = (stored ->> 'invite_id')::uuid for update;
    if inv.used_at is null and inv.revoked_at is null then
      begin
        update social.invites i set code_hash = admin_create_invite.code_hash, code_shown = admin_create_invite.code_shown
        where i.id = inv.id returning * into inv;
      exception when unique_violation then
        get stacked diagnostics cn = constraint_name;
        perform social._unique_refusal(cn);
      end;
      return jsonb_build_object('invite', social._invite_view(inv), 'reissued', true);
    end if;
    return jsonb_build_object('invite', social._invite_view(inv), 'reissued', false);
  end if;
  update social.invites i set revoked_at = pg_catalog.clock_timestamp(), revoked_reason = 'expired'
  where i.email = address and i.used_at is null and i.revoked_at is null
    and i.expires_at <= pg_catalog.clock_timestamp();
  t := pg_catalog.clock_timestamp();
  begin
    insert into social.invites (email, note, house, listed, code_hash, code_shown, created_by, created_at, expires_at)
    values (address, note, coalesce(house, false), coalesce(listed, true), code_hash, code_shown, who, t,
            t + make_interval(days => (select s.invite_days from social.settings s)))
    returning * into inv;
  exception when unique_violation then
    get stacked diagnostics cn = constraint_name;
    perform social._unique_refusal(cn);
  end;
  perform social._log(who, 'create_invite', inv.id, jsonb_build_object('house', inv.house, 'listed', inv.listed), null);
  perform social._remember(who, request_id, 'admin_create_invite', params, jsonb_build_object('invite_id', inv.id));
  return jsonb_build_object('invite', social._invite_view(inv), 'reissued', false);
end;
$$;
