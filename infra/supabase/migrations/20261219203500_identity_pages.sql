-- Phase 1's elements, links and publishing (P1.2b; docs/design/data-model.md, section 6). One database change,
-- adding only: nothing in it changes what already runs, and nothing calls it yet. The one existing function it
-- redefines is identity._in_directory (P1.2a's, which could only answer false until a page could be live).
--
-- What this adds:
--   1. Four limits in identity.settings (elements per page, links per page, a published page's size, versions kept).
--   2. Shape helpers (immutable, never granted): the safe-CSS-value check and its balanced-quotes-and-parentheses reader,
--      the settings envelope, layouts, element keys and link slugs.
--   3. Tables: reserved_slugs (the sub-addresses the site keeps), page_elements (an element on a page, in the draft),
--      placements (an element shown on a link, at a position, with its layout) and page_versions (one published
--      snapshot, never changed); and the rest of pages (theme, layout, revisions, its live version).
--   4. Helpers (a name starting with an underscore: never granted): the page lock, the draft revision, the placement
--      order, the snapshot of the public part of a draft.
--   5. Sixteen calls (22 in identity in all): draft, update_page, add_element, update_element, remove_element,
--      set_shown, add_link, update_link, remove_link, place_element, unplace_element, set_placement_layout, publish,
--      unpublish, public_page and directory. A shared store for elements that hold data comes in P1.2c, so until
--      then a with_visitors element is refused (HZI10).
--
-- Every table is locked like every table: row-level security on (the event trigger does it), no policies, no rights
-- for any role. Every read and write goes through a security definer function that answers jsonb, granted to the
-- app's role. Every trigger function is security definer too and never granted (design, fact 20).

-- 1. Limits -------------------------------------------------------------------------------------------------------

alter table identity.settings
  add column elements_per_page_max integer not null default 250
    constraint settings_elements_per_page_max check (elements_per_page_max between 1 and 1000),
  add column links_per_page_max integer not null default 20
    constraint settings_links_per_page_max check (links_per_page_max between 1 and 100),
  add column page_bytes_max integer not null default 1048576
    constraint settings_page_bytes_max check (page_bytes_max between 65536 and 8388608),
  add column versions_kept integer not null default 20
    constraint settings_versions_kept check (versions_kept between 2 and 1000);
comment on column identity.settings.elements_per_page_max is 'Elements on one page, hidden and for-you ones included, removed ones not.';
comment on column identity.settings.links_per_page_max is 'Links (views) on one page, the root link included.';
comment on column identity.settings.page_bytes_max is 'The largest published snapshot of a page, as text.';
comment on column identity.settings.versions_kept is 'Published versions kept for each page, the live one included.';


-- 2. Shape helpers (immutable; never granted) ---------------------------------------------------------------------

-- Reads a CSS value from left to right the way CSS does: a quote opens a string that ends at the next quote of the
-- same kind (none ahead is false); outside strings a parenthesis opens or closes a level, and a level below zero is
-- false; at the end every string and level must be closed. A string may hold parentheses ("a(b" is fine).
create function identity._css_balanced(v text)
returns boolean
language plpgsql
immutable
set search_path = ''
as $$
declare
  depth integer := 0;
  open_quote text := null;
  c text;
  i integer;
begin
  if v is null then
    return false;
  end if;
  if v !~ '["''()]' then
    return true;
  end if;
  for i in 1..char_length(v) loop
    c := substr(v, i, 1);
    if open_quote is not null then
      if c = open_quote then
        open_quote := null;
      end if;
    elsif c = '"' or c = '''' then
      open_quote := c;
    elsif c = '(' then
      depth := depth + 1;
    elsif c = ')' then
      depth := depth - 1;
      if depth < 0 then
        return false;
      end if;
    end if;
  end loop;
  return open_quote is null and depth = 0;
end;
$$;
comment on function identity._css_balanced(text) is
  'True when every quote and parenthesis of a CSS value closes, read left to right as CSS reads them (a string may hold parentheses).';

-- A token value that is safe to write into a stylesheet: 1 to 200 characters of a small ASCII set, no comment, no
-- function that fetches something, and every quote and parenthesis closed. No ; { } < > \ @ : or ! can appear, so a
-- value can't leave its declaration, swallow the ones after it, import anything or fetch anything.
create function identity._css_value_ok(v text)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select case
    when v is null then false
    when char_length(v) not between 1 and 200 then false
    when v !~ '^[A-Za-z0-9 #%.,()+*/"''-]*$' then false
    when v ~ '/\*|\*/|//' then false
    when v ~* '(^|[^a-z0-9-])(-[a-z]+-)?(url|image|image-set|cross-fade|element|paint|src|expression)[[:space:]]*\(' then false
    else identity._css_balanced(v)
  end
$$;
comment on function identity._css_value_ok(text) is
  'True when a token value is safe CSS: 1 to 200 characters of the safe ASCII set, no comment, no fetching function, every quote and parenthesis closed.';

-- An element's settings: exactly {"tokens": {...}, "slots": {...}}, at most 40 tokens and 60 slots, token names
-- --ik-... (48 characters at most) with a safe CSS value, slot names a letter then letters, digits or underscores
-- (40 at most), 32 KB as text. The server checks them against the element's own record; this is the envelope.
create function identity._settings_ok(s jsonb)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select case
    when s is null or jsonb_typeof(s) is distinct from 'object' then false
    when octet_length(s::text) > 32768 then false
    when not (s ? 'tokens' and s ? 'slots') or (select count(*) from jsonb_object_keys(s)) <> 2 then false
    when jsonb_typeof(s -> 'tokens') is distinct from 'object' or jsonb_typeof(s -> 'slots') is distinct from 'object' then false
    when (select count(*) from jsonb_object_keys(s -> 'tokens')) > 40 or (select count(*) from jsonb_object_keys(s -> 'slots')) > 60 then false
    else not exists (
           select 1 from jsonb_each(s -> 'tokens') t
           where t.key !~ '^--ik-[a-z0-9]+(-[a-z0-9]+)*$' or char_length(t.key) > 48
              or jsonb_typeof(t.value) is distinct from 'string' or not identity._css_value_ok(t.value #>> '{}'))
         and not exists (select 1 from jsonb_object_keys(s -> 'slots') k where k !~ '^[a-z][a-z0-9_]{0,39}$')
  end
$$;
comment on function identity._settings_ok(jsonb) is
  'True when an element''s settings fit the envelope: {tokens, slots} only, at most 40 tokens and 60 slots, allowed names, safe values, 32 KB.';

-- A layout: an object of at most `max` bytes as text (null for null: a column that must be there says so itself).
create function identity._layout_ok(l jsonb, max integer)
returns boolean
language sql
immutable
set search_path = ''
as $$ select jsonb_typeof(l) = 'object' and octet_length(l::text) <= max $$;
comment on function identity._layout_ok(jsonb, integer) is 'True when a layout is a JSON object of at most `max` bytes as text.';

-- A library element's ID, category/slug in lower-case letters, digits and hyphens, 100 characters at most
-- (null for null: a column that may be empty says so itself).
create function identity._element_key_ok(k text)
returns boolean
language sql
immutable
set search_path = ''
as $$ select k ~ '^[a-z0-9]+(-[a-z0-9]+)*/[a-z0-9]+(-[a-z0-9]+)*$' and char_length(k) <= 100 $$;
comment on function identity._element_key_ok(text) is 'True when text is a library element''s ID: category/slug, lower-case letters, digits and hyphens, at most 100 characters.';

-- A link slug: exactly links_slug_shape's expression (null is false).
create function identity._slug_ok(s text)
returns boolean
language sql
immutable
set search_path = ''
as $$ select coalesce(s ~ '^[a-z]([a-z0-9-]{0,28}[a-z0-9])?$' and s !~ '--', false) $$;
comment on function identity._slug_ok(text) is
  'True when text is a link slug: 1 to 30 lower-case letters, digits and hyphens, a letter first, no hyphen at the end or twice in a row (exactly links_slug_shape; null is false).';


-- 3. Tables -------------------------------------------------------------------------------------------------------

-- The sub-addresses of a username the site keeps for itself (hrizzup.com/<username>/card): a link can't take one.
-- The words are exactly those of product/packages/core/src/reserved-slugs.ts (a test proves they match).
create table identity.reserved_slugs (
  slug text primary key
    constraint reserved_slugs_shape check (slug ~ '^[a-z]([a-z0-9-]{0,28}[a-z0-9])?$' and slug !~ '--'),
  note common.one_line not null constraint reserved_slugs_note_length check (char_length(note) <= 200)
);
comment on table identity.reserved_slugs is
  'Link slugs the site keeps for itself, the addresses under a username that belong to the page''s own forms. A link can''t take one.';
insert into identity.reserved_slugs (slug, note)
select w, 'kept for the site'
from unnest(array[
  'admin', 'api', 'card', 'communities', 'edit', 'embed', 'entries', 'events',
  'feed', 'guests', 'image', 'index', 'json', 'llms', 'manifest', 'members',
  'met', 'og', 'opengraph', 'people', 'preview', 'print', 'qr', 'remix',
  'resume', 'robots', 'rss', 'settings', 'share', 'sitemap', 'text', 'versions'
]) as w;

-- One element on a page, in the draft: which library element and version, its kind, its owner's settings, whether it is
-- shown, and a revision so two people changing one element never overwrite each other unseen. A removed element stays
-- (removed_at) only while the live version still shows it, and goes at the next publish or unpublish.
create table identity.page_elements (
  id uuid primary key default common.uuid7() constraint page_elements_id_version check (uuid_extract_version(id) = 7),
  page_id uuid not null references identity.pages (id) on delete cascade,
  element_key text not null constraint page_elements_key check (identity._element_key_ok(element_key)),
  element_version integer not null constraint page_elements_version check (element_version between 1 and 9999),
  kind text not null constraint page_elements_kind check (kind in ('for_you', 'for_visitors', 'with_visitors')),
  settings jsonb not null default '{"tokens": {}, "slots": {}}' constraint page_elements_settings check (identity._settings_ok(settings)),
  shown boolean not null default true,
  revision integer not null default 1 constraint page_elements_revision check (revision >= 1),
  created_at timestamptz not null default clock_timestamp(),
  changed_at timestamptz not null default clock_timestamp(),
  changed_by uuid,
  removed_at timestamptz,
  constraint page_elements_changed_after_made check (changed_at >= created_at),
  constraint page_elements_removed_after_made check (removed_at is null or removed_at >= created_at),
  constraint page_elements_id_page unique (id, page_id)
);
comment on table identity.page_elements is
  'An element on a page, in the draft: the library element and version, its kind (for_you, for_visitors, with_visitors), its settings, '
  'whether it is shown, a revision, and removed_at while the live version still shows a removed element.';
create index page_elements_on_page on identity.page_elements (page_id, created_at);
create index page_elements_withheld on identity.page_elements (page_id) where not shown or kind = 'for_you';
create index page_elements_by_element on identity.page_elements (element_key, element_version);

-- An element shown on a link, at a position, with its own layout. An element may be on any number of the page's links.
-- The two composite foreign keys prove the link and the element are on the same page.
create table identity.placements (
  link_id uuid not null,
  element_id uuid not null,
  page_id uuid not null,
  position integer not null constraint placements_position check (position >= 0),
  layout jsonb not null default '{}' constraint placements_layout check (identity._layout_ok(layout, 2048)),
  primary key (link_id, element_id),
  constraint placements_link foreign key (link_id, page_id) references identity.links (id, page_id) on delete cascade,
  constraint placements_element foreign key (element_id, page_id) references identity.page_elements (id, page_id) on delete cascade,
  constraint placements_order unique (link_id, position) deferrable initially immediate
);
comment on table identity.placements is
  'An element shown on a link, at a position (dense from 0 in each link) with a layout. Link and element are on the same page.';
create index placements_by_element on identity.placements (element_id, page_id);

-- One published snapshot of a page, never changed. The page points at the live one.
create table identity.page_versions (
  id uuid primary key default common.uuid7() constraint page_versions_id_version check (uuid_extract_version(id) = 7),
  page_id uuid not null references identity.pages (id) on delete cascade,
  number integer not null constraint page_versions_number_positive check (number >= 1),
  format smallint not null default 1 constraint page_versions_format check (format = 1),
  snapshot jsonb not null constraint page_versions_snapshot check (jsonb_typeof(snapshot) = 'object'),
  draft_revision integer not null,
  published_at timestamptz not null default clock_timestamp(),
  published_by uuid,
  constraint page_versions_id_page unique (id, page_id),
  constraint page_versions_number unique (page_id, number)
);
comment on table identity.page_versions is
  'A published snapshot of a page: the public part of the draft at one moment, in a numbered format. Never changed; the newest versions_kept are kept.';

-- The rest of a page: its theme (a library element too), its layout, the revisions its edits are checked against, and
-- the version that is live. pages_live_version proves the live version belongs to the page.
alter table identity.pages
  add column theme_element text constraint pages_theme_element check (identity._element_key_ok(theme_element)),
  add column theme_version integer constraint pages_theme_version check (theme_version between 1 and 9999),
  add column theme_settings jsonb not null default '{"tokens": {}, "slots": {}}'
    constraint pages_theme_settings check (identity._settings_ok(theme_settings)),
  add column layout jsonb not null default '{}' constraint pages_layout check (identity._layout_ok(layout, 4096)),
  add column settings_revision integer not null default 1,
  add column draft_revision integer not null default 0,
  add column draft_changed_at timestamptz not null default clock_timestamp(),
  add column draft_changed_by uuid,
  add column live_version_id uuid,
  add column published_revision integer,
  add column published_at timestamptz,
  add column first_published_at timestamptz,
  add constraint pages_theme_pair check ((theme_element is null) = (theme_version is null)),
  add constraint pages_live_together check (
    (live_version_id is null) = (published_at is null) and (live_version_id is null) = (published_revision is null)),
  add constraint pages_first_publish check (live_version_id is null or first_published_at is not null),
  add constraint pages_live_version foreign key (live_version_id, id) references identity.page_versions (id, page_id);
comment on table identity.pages is
  'An account''s one page; its links are its views. It holds the theme, the layout, the draft''s revisions and the live version.';


-- 4. Trigger functions and triggers -------------------------------------------------------------------------------
-- Security definer and never granted, like every trigger function in identity (design, fact 20).

-- A published version never changes: it is the page's history.
create function identity._page_versions_guard()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  raise exception 'A published version never changes'
    using errcode = 'check_violation', constraint = 'page_versions_never_change';
  return null;
end;
$$;
comment on function identity._page_versions_guard() is 'Refuses every change to a published version (page_versions_never_change).';
create trigger page_versions_guard
  before update on identity.page_versions
  for each row execute function identity._page_versions_guard();


-- 5. Helpers (never granted; a name starting with an underscore) --------------------------------------------------
--
-- Lock order everywhere: the account (only account calls), then the page, then element or link rows. A call that names
-- an element or a link reads its page without a lock, locks the page, then locks the row and reads it again (it may have
-- gone while the call waited). Every draft write takes the page lock, so writes to one page run one at a time and a
-- publish sees a whole draft.

-- Locks the page row. Answers it, or a row with no ID when there is no such page; it never raises: the call raises
-- P0002 after its second replay.
create function identity._lock_page(page uuid)
returns identity.pages
language plpgsql
set search_path = ''
as $$
declare
  locked identity.pages;
begin
  select p.* into locked from identity.pages p where p.id = _lock_page.page for no key update;
  return locked;
end;
$$;
comment on function identity._lock_page(uuid) is
  'Locks and answers a page''s row (for no key update), or a row with no ID when there is none. Never raises.';

-- The draft changed in a way Publish could show: raises the page's draft revision, and answers it. Called exactly when
-- a change can alter what Publish produces; never for a for-you element's settings or placements, or for set_shown.
create function identity._bump_draft(page uuid, who uuid)
returns integer
language sql
set search_path = ''
as $$
  update identity.pages p
  set draft_revision = p.draft_revision + 1, draft_changed_at = pg_catalog.clock_timestamp(), draft_changed_by = _bump_draft.who
  where p.id = _bump_draft.page
  returning p.draft_revision
$$;
comment on function identity._bump_draft(uuid, uuid) is
  'Raises the page''s draft revision (a change that could alter what Publish produces) and answers the new one.';

create function identity._draft_revision(page uuid)
returns integer
language sql
stable
set search_path = ''
as $$ select p.draft_revision from identity.pages p where p.id = _draft_revision.page $$;
comment on function identity._draft_revision(uuid) is 'A page''s current draft revision.';

-- Whether the page's live version still holds this element (it keeps showing it until the next publish).
create function identity._live_has(page identity.pages, element uuid)
returns boolean
language sql
stable
set search_path = ''
as $$
  select exists (
    select 1 from identity.page_versions v
    where v.id = (_live_has.page).live_version_id and v.page_id = (_live_has.page).id
      and (v.snapshot -> 'elements') ? _live_has.element::text)
$$;
comment on function identity._live_has(identity.pages, uuid) is
  'True when the page has a live version and its snapshot holds the element.';

-- The purge lists a write answers (design, section 4.12): nothing to clear, or this account's copies under its current name.
create function identity._no_purge()
returns jsonb
language sql
immutable
set search_path = ''
as $$ select jsonb_build_object('account', null, 'names', '[]'::jsonb, 'directory', false) $$;
comment on function identity._no_purge() is 'A purge list that clears nothing.';

create function identity._purge_account(account uuid, directory boolean default false)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object('account', _purge_account.account,
                            'names', coalesce((select jsonb_build_array(u.name) from identity.usernames u
                                               where u.account_id = _purge_account.account and u.state = 'current'), '[]'::jsonb),
                            'directory', _purge_account.directory)
$$;
comment on function identity._purge_account(uuid, boolean) is
  'A purge list for one account: its copies, and its current name (a cached 404 for it too); directory says whether the lists change.';

-- Renumbers a link's placements densely from 0, in their order, changing only the rows that differ. One statement: the
-- deferrable unique constraint is checked at its end.
create function identity._renumber(link uuid)
returns void
language sql
set search_path = ''
as $$
  update identity.placements p set position = r.n
  from (select q.element_id, (pg_catalog.row_number() over (order by q.position) - 1)::integer as n
        from identity.placements q where q.link_id = _renumber.link) r
  where p.link_id = _renumber.link and p.element_id = r.element_id and p.position <> r.n
$$;
comment on function identity._renumber(uuid) is 'Renumbers a link''s placements 0 to n-1 in their order.';

-- Renumbers a page's links densely from 1 in their order (the root link stays at 0).
create function identity._renumber_links(page uuid)
returns void
language sql
set search_path = ''
as $$
  update identity.links l set position = r.n
  from (select q.id, (pg_catalog.row_number() over (order by q.position))::integer as n
        from identity.links q where q.page_id = _renumber_links.page and q.slug is not null) r
  where l.id = r.id and l.position <> r.n
$$;
comment on function identity._renumber_links(uuid) is 'Renumbers a page''s links 1 to n in their order, keeping the root link at 0.';

-- Puts an element on a link before another element (or last when `before` is null), taking it off the link first when it
-- is already there, so this is also a move. Keeps its layout when `layout` is null. The link is renumbered 0 to n-1.
create function identity._place(link uuid, element uuid, before uuid, layout jsonb)
returns void
language plpgsql
set search_path = ''
as $$
declare
  old_layout jsonb;
  at_position integer;
begin
  select pl.layout into old_layout from identity.placements pl
  where pl.link_id = _place.link and pl.element_id = _place.element;
  delete from identity.placements pl where pl.link_id = _place.link and pl.element_id = _place.element;
  if _place.before is null then
    -- After the last one, whatever gap the removal above left.
    select coalesce(max(pl.position) + 1, 0) into at_position from identity.placements pl where pl.link_id = _place.link;
  else
    select pl.position into at_position from identity.placements pl
    where pl.link_id = _place.link and pl.element_id = _place.before;
    if not found then
      raise exception 'That element isn''t on this link' using errcode = 'P0002';
    end if;
    update identity.placements pl set position = pl.position + 1 where pl.link_id = _place.link and pl.position >= at_position;
  end if;
  insert into identity.placements (link_id, element_id, page_id, position, layout)
  select _place.link, _place.element, l.page_id, at_position, coalesce(_place.layout, old_layout, '{}'::jsonb)
  from identity.links l where l.id = _place.link;
  perform identity._renumber(_place.link);
end;
$$;
comment on function identity._place(uuid, uuid, uuid, jsonb) is
  'Puts an element on a link before another element, or last, moving it if it is there; keeps its layout when none is given; renumbers the link.';

-- An element as the draft answers it. Only draft() answers it.
create function identity._element_view(e identity.page_elements)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object(
    'id', e.id, 'element', e.element_key, 'version', e.element_version, 'kind', e.kind, 'settings', e.settings,
    'shown', e.shown, 'revision', e.revision, 'changed_at', private.utc(e.changed_at), 'removed_at', private.utc(e.removed_at))
$$;
comment on function identity._element_view(identity.page_elements) is
  'An element as the draft answers it: {id, element, version, kind, settings, shown, revision, changed_at, removed_at}.';

-- Whether the account is in the public lists: listed, claimed and its page live. (Redefines the pages-less version
-- of the accounts migration, which could only answer false.)
create or replace function identity._in_directory(account uuid)
returns boolean
language sql
stable
set search_path = ''
as $$
  select exists (
    select 1 from identity.accounts a join identity.pages p on p.account_id = a.id
    where a.id = _in_directory.account and a.listed and a.claimed_at is not null and p.live_version_id is not null)
$$;
comment on function identity._in_directory(uuid) is 'True when the account is listed, claimed and its page is live.';

-- The public part of a page's draft, frozen for one publish (format 1):
--   {format, page: {theme: null | {element, version, settings}, layout},
--    elements: {<element id>: {element, version, kind, settings}},
--    links: [{id, slug, title, listed, placements: [{element, layout}]}]}
-- `elements` holds every element that is for_visitors or with_visitors, not removed and placed on at least one link,
-- shown or hidden (a hidden one keeps its published settings, and the public read leaves it out by reading the live
-- switch). Links are in position order, each with its placements in position order, only elements present in `elements`.
-- No for-you element, no removed element, no unplaced element, no sign-in ID, no revision and no time appears.
create function identity._snapshot(page uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object(
    'format', 1,
    'page', jsonb_build_object(
      'theme', case when p.theme_element is null then null
                    else jsonb_build_object('element', p.theme_element, 'version', p.theme_version, 'settings', p.theme_settings) end,
      'layout', p.layout),
    'elements', coalesce((
      select jsonb_object_agg(e.id::text, jsonb_build_object('element', e.element_key, 'version', e.element_version,
                                                             'kind', e.kind, 'settings', e.settings))
      from identity.page_elements e
      where e.page_id = p.id and e.kind in ('for_visitors', 'with_visitors') and e.removed_at is null
        and exists (select 1 from identity.placements x where x.element_id = e.id)), '{}'::jsonb),
    'links', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', l.id, 'slug', l.slug, 'title', l.title, 'listed', l.listed,
        'placements', coalesce((
          select jsonb_agg(jsonb_build_object('element', x.element_id, 'layout', x.layout) order by x.position)
          from identity.placements x join identity.page_elements e on e.id = x.element_id and e.page_id = x.page_id
          where x.link_id = l.id and e.kind in ('for_visitors', 'with_visitors') and e.removed_at is null), '[]'::jsonb))
        order by l.position)
      from identity.links l where l.page_id = p.id), '[]'::jsonb))
  from identity.pages p where p.id = _snapshot.page
$$;
comment on function identity._snapshot(uuid) is
  'The public part of a page''s draft as the snapshot a publish freezes (format 1): public elements that are placed and not removed, the links in order with their placements, the theme and the layout.';

-- Checks of an element's input, shared by the calls that take one (each raises the first failure).
create function identity._check_key(element text)
returns void
language plpgsql
set search_path = ''
as $$
begin
  if not coalesce(identity._element_key_ok(_check_key.element), false) then
    raise exception 'An element is a library ID like category/slug, in lower-case letters, digits and hyphens' using errcode = 'invalid_parameter_value';
  end if;
  if _check_key.element like 'custom/%' then
    raise exception 'Custom elements come later' using errcode = 'HZI10', detail = 'custom_later';
  end if;
end;
$$;
comment on function identity._check_key(text) is 'Raises 22023 unless the text is a library element ID, and HZI10 custom_later for a custom/ one.';

create function identity._check_version(version integer)
returns void
language plpgsql
set search_path = ''
as $$
begin
  if _check_version.version is null or _check_version.version not between 1 and 9999 then
    raise exception 'An element version is a whole number from 1 to 9999' using errcode = 'invalid_parameter_value';
  end if;
end;
$$;
comment on function identity._check_version(integer) is 'Raises 22023 unless the element version is from 1 to 9999.';

create function identity._check_kind(kind text)
returns void
language plpgsql
set search_path = ''
as $$
begin
  if _check_kind.kind is null or _check_kind.kind not in ('for_you', 'for_visitors', 'with_visitors') then
    raise exception 'An element is for_you, for_visitors or with_visitors' using errcode = 'invalid_parameter_value';
  end if;
  if _check_kind.kind = 'with_visitors' then
    raise exception 'Elements that hold visitors'' entries come later' using errcode = 'HZI10', detail = 'not_with_visitors';
  end if;
end;
$$;
comment on function identity._check_kind(text) is
  'Raises 22023 unless the kind is a known one, and HZI10 not_with_visitors for with_visitors (until the shared store exists).';

-- Settings for the database to store: null is the default, more than 32 KB is HZI06 element_too_big, anything else that
-- breaks the envelope is 22023.
create function identity._check_settings(settings jsonb)
returns jsonb
language plpgsql
set search_path = ''
as $$
begin
  if _check_settings.settings is null then
    return '{"tokens": {}, "slots": {}}'::jsonb;
  end if;
  if octet_length(_check_settings.settings::text) > 32768 then
    raise exception 'An element''s settings are at most 32 KB' using errcode = 'HZI06', detail = 'element_too_big',
      hint = octet_length(_check_settings.settings::text)::text;
  end if;
  if not identity._settings_ok(_check_settings.settings) then
    raise exception 'Settings are {"tokens": {...}, "slots": {...}} with allowed names and safe values' using errcode = 'invalid_parameter_value';
  end if;
  return _check_settings.settings;
end;
$$;
comment on function identity._check_settings(jsonb) is
  'The settings to store: null is the default; over 32 KB is HZI06 element_too_big; outside the envelope is 22023.';

-- A link title: null, or one line of at most 60 characters (22023 otherwise).
create function identity._check_title(title text)
returns common.one_line
language plpgsql
set search_path = ''
as $$
declare
  shown common.one_line;
begin
  if _check_title.title is null then
    return null;
  end if;
  begin
    shown := _check_title.title::common.one_line;
  exception when check_violation then
    raise exception 'A link title is one line of at most 60 characters' using errcode = 'invalid_parameter_value';
  end;
  if char_length(shown) > 60 then
    raise exception 'A link title is one line of at most 60 characters' using errcode = 'invalid_parameter_value';
  end if;
  return shown;
end;
$$;
comment on function identity._check_title(text) is 'A link title as it is kept: null, or one line of at most 60 characters (22023 otherwise).';

-- A link slug as it is kept: trimmed and lower-cased, its shape checked (22023), and refused when the site keeps it (HZI08).
create function identity._check_slug(slug text)
returns text
language plpgsql
stable
set search_path = ''
as $$
declare
  n text := identity._normal_name(_check_slug.slug);
begin
  if not identity._slug_ok(n) then
    raise exception 'A link slug is 1 to 30 lower-case letters, digits and hyphens, a letter first, with no hyphen at the end or twice in a row'
      using errcode = 'invalid_parameter_value';
  end if;
  if exists (select 1 from identity.reserved_slugs r where r.slug = n) then
    raise exception 'That link slug isn''t available' using errcode = 'HZI08', detail = 'reserved';
  end if;
  return n;
end;
$$;
comment on function identity._check_slug(text) is
  'A link slug as it is kept (trimmed, lower-case); 22023 when it is not a slug, HZI08 reserved when the site keeps it.';


-- 6. Calls (granted to the app's role; security definer; every answer is jsonb) ---------------------------------------
--
-- Every write follows the accounts' order (the first migration's section 6): who is acting, replay (a stored answer is
-- answered at once, even when the target is gone since), lock or resolve the target, replay again (a copy of the same
-- request that committed while this one waited is answered here), P0002 for a missing target, require the role, validate,
-- write, remember, answer. A write answers only IDs, revisions, positions, states and the purge list: never settings,
-- layouts or titles (common.requests keeps every answer for 30 days, past any deletion); members read the content through
-- draft().

-- The whole draft of a page, for its people (any role). The server sends it private and uncached.
create function identity.draft(page_id uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  who uuid := identity._session_user();
  pg identity.pages;
  cfg identity.settings;
begin
  select p.* into pg from identity.pages p where p.id = draft.page_id;
  if not found then
    raise exception 'No such page' using errcode = 'P0002';
  end if;
  perform identity._require(pg.account_id, who, 'editor');
  cfg := identity._settings();
  return jsonb_build_object(
    'page', jsonb_build_object(
      'id', pg.id,
      'account_id', pg.account_id,
      'theme', case when pg.theme_element is null then null
                    else jsonb_build_object('element', pg.theme_element, 'version', pg.theme_version, 'settings', pg.theme_settings) end,
      'layout', pg.layout,
      'settings_revision', pg.settings_revision,
      'draft_revision', pg.draft_revision,
      'published_revision', pg.published_revision,
      'live_version', (select v.number from identity.page_versions v where v.id = pg.live_version_id),
      'published_at', private.utc(pg.published_at)),
    'elements', coalesce((select jsonb_agg(identity._element_view(e) order by e.created_at, e.id)
                          from identity.page_elements e where e.page_id = pg.id), '[]'::jsonb),
    'links', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', l.id, 'slug', l.slug, 'title', l.title, 'listed', l.listed, 'position', l.position,
        'placements', coalesce((select jsonb_agg(jsonb_build_object('element', x.element_id, 'position', x.position, 'layout', x.layout)
                                                 order by x.position)
                                from identity.placements x where x.link_id = l.id), '[]'::jsonb))
        order by l.position)
      from identity.links l where l.page_id = pg.id), '[]'::jsonb),
    'limits', jsonb_build_object('elements', cfg.elements_per_page_max, 'links', cfg.links_per_page_max, 'page_bytes', cfg.page_bytes_max));
end;
$$;
comment on function identity.draft(uuid) is
  'The whole draft of a page for its people (any role): {page, elements (removed ones too), links with their placements, limits}. '
  'Refused: no such page P0002, not one of its people 42501.';

-- Changes the page's theme and/or layout (any role). `settings_revision` is the revision the caller last saw: a stale one
-- is refused (HZI05). changes: {theme: null | {element, version, settings}, layout: {...}}, a theme checked as an element is.
create function identity.update_page(request_id uuid, page_id uuid, settings_revision integer, changes jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  who uuid;
  params jsonb;
  stored jsonb;
  pg identity.pages;
  c jsonb := update_page.changes;
  k text;
  th jsonb;
  th_version text;
  new_element text;
  new_version integer;
  new_settings jsonb;
  new_layout jsonb;
  rev integer;
  answer jsonb;
begin
  if update_page.request_id is null then
    raise exception 'A request ID is required' using errcode = 'invalid_parameter_value';
  end if;
  who := identity._session_user();
  params := jsonb_build_object('page_id', update_page.page_id, 'settings_revision', update_page.settings_revision, 'changes', c);
  stored := common._replay(who, update_page.request_id, 'identity.update_page', params);
  if stored is not null then
    return stored;
  end if;
  pg := identity._lock_page(update_page.page_id);
  stored := common._replay(who, update_page.request_id, 'identity.update_page', params);
  if stored is not null then
    return stored;
  end if;
  if pg.id is null then
    raise exception 'No such page' using errcode = 'P0002';
  end if;
  perform identity._require(pg.account_id, who, 'editor');

  if c is null or jsonb_typeof(c) <> 'object' or c = '{}'::jsonb then
    raise exception 'changes is an object with theme and/or layout' using errcode = 'invalid_parameter_value';
  end if;
  for k in select jsonb_object_keys(c) loop
    if k not in ('theme', 'layout') then
      raise exception 'Only theme and layout can be changed here' using errcode = 'invalid_parameter_value';
    end if;
  end loop;
  if c ? 'theme' then
    th := c -> 'theme';
    if jsonb_typeof(th) <> 'null' then
      if jsonb_typeof(th) <> 'object' or not (th ? 'element' and th ? 'version')
         or exists (select 1 from jsonb_object_keys(th) tk where tk not in ('element', 'version', 'settings')) then
        raise exception 'A theme is null, or {"element", "version", "settings"}' using errcode = 'invalid_parameter_value';
      end if;
      if jsonb_typeof(th -> 'element') <> 'string' then
        raise exception 'A theme''s element is a library ID' using errcode = 'invalid_parameter_value';
      end if;
      new_element := th ->> 'element';
      perform identity._check_key(new_element);
      th_version := th #>> '{version}';
      if jsonb_typeof(th -> 'version') <> 'number' or th_version !~ '^[0-9]{1,5}$' then
        raise exception 'An element version is a whole number from 1 to 9999' using errcode = 'invalid_parameter_value';
      end if;
      new_version := th_version::integer;
      perform identity._check_version(new_version);
      new_settings := identity._check_settings(th -> 'settings');
    end if;
  end if;
  if c ? 'layout' then
    new_layout := c -> 'layout';
    if not coalesce(identity._layout_ok(new_layout, 4096), false) then
      raise exception 'A page layout is an object of at most 4,096 bytes' using errcode = 'invalid_parameter_value';
    end if;
  end if;
  if update_page.settings_revision is null then
    raise exception 'The settings revision you last saw is required' using errcode = 'invalid_parameter_value';
  end if;
  if update_page.settings_revision <> pg.settings_revision then
    raise exception 'The page''s theme or layout was changed by someone else' using errcode = 'HZI05', detail = pg.settings_revision::text;
  end if;

  update identity.pages p
  set theme_element = case when c ? 'theme' then new_element else p.theme_element end,
      theme_version = case when c ? 'theme' then new_version else p.theme_version end,
      theme_settings = case when c ? 'theme' then coalesce(new_settings, '{"tokens": {}, "slots": {}}'::jsonb) else p.theme_settings end,
      layout = case when c ? 'layout' then new_layout else p.layout end,
      settings_revision = p.settings_revision + 1
  where p.id = pg.id
  returning p.settings_revision into rev;
  answer := jsonb_build_object('page', jsonb_build_object('id', pg.id, 'settings_revision', rev,
                                                          'draft_revision', identity._bump_draft(pg.id, who)),
                               'purge', identity._no_purge());
  perform common._remember(who, update_page.request_id, 'identity.update_page', params, answer);
  return answer;
end;
$$;
comment on function identity.update_page(uuid, uuid, integer, jsonb) is
  'Changes a page''s theme and/or layout (any role of its account). Answers {page: {id, settings_revision, draft_revision}, purge}, a purge that clears nothing. '
  'Refused: no such page P0002, not one of its people 42501, bad changes 22023, a stale settings revision HZI05, custom element HZI10, settings over 32 KB HZI06.';

-- Adds an element to the page, on a link (the root link when none is named), before another element on it or last.
-- kind is for_you or for_visitors (with_visitors is refused until the shared store exists). Refused: bad input 22023,
-- a custom element or with_visitors HZI10, a page limit HZI06 (elements, element_too_big), no such page, link or element P0002.
create function identity.add_element(request_id uuid, page_id uuid, element text, version integer, kind text, settings jsonb,
                                     link_id uuid, before_element_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  who uuid;
  params jsonb;
  stored jsonb;
  pg identity.pages;
  cfg identity.settings;
  s jsonb;
  total integer;
  lnk identity.links;
  t timestamptz;
  new_id uuid;
  at_position integer;
  rev integer;
  answer jsonb;
begin
  if add_element.request_id is null then
    raise exception 'A request ID is required' using errcode = 'invalid_parameter_value';
  end if;
  who := identity._session_user();
  params := jsonb_build_object('page_id', add_element.page_id, 'element', add_element.element, 'version', add_element.version,
                               'kind', add_element.kind, 'settings', add_element.settings, 'link_id', add_element.link_id,
                               'before_element_id', add_element.before_element_id);
  stored := common._replay(who, add_element.request_id, 'identity.add_element', params);
  if stored is not null then
    return stored;
  end if;
  pg := identity._lock_page(add_element.page_id);
  stored := common._replay(who, add_element.request_id, 'identity.add_element', params);
  if stored is not null then
    return stored;
  end if;
  if pg.id is null then
    raise exception 'No such page' using errcode = 'P0002';
  end if;
  perform identity._require(pg.account_id, who, 'editor');

  perform identity._check_key(add_element.element);
  perform identity._check_version(add_element.version);
  perform identity._check_kind(add_element.kind);
  s := identity._check_settings(add_element.settings);
  cfg := identity._settings();
  select count(*) into total from identity.page_elements e where e.page_id = pg.id and e.removed_at is null;
  if total >= cfg.elements_per_page_max then
    raise exception 'A page holds at most % elements', cfg.elements_per_page_max using errcode = 'HZI06', detail = 'elements';
  end if;
  if add_element.link_id is null then
    select l.* into lnk from identity.links l where l.page_id = pg.id and l.slug is null;
  else
    select l.* into lnk from identity.links l where l.id = add_element.link_id and l.page_id = pg.id;
  end if;
  if lnk.id is null then
    raise exception 'No such link' using errcode = 'P0002';
  end if;

  t := pg_catalog.clock_timestamp();
  insert into identity.page_elements (page_id, element_key, element_version, kind, settings, created_at, changed_at, changed_by)
  values (pg.id, add_element.element, add_element.version, add_element.kind, s, t, t, who)
  returning id into new_id;
  perform identity._place(lnk.id, new_id, add_element.before_element_id, '{}'::jsonb);
  if add_element.kind <> 'for_you' then
    perform identity._bump_draft(pg.id, who);
  end if;
  select x.position into at_position from identity.placements x where x.link_id = lnk.id and x.element_id = new_id;
  answer := jsonb_build_object(
    'element', jsonb_build_object('id', new_id, 'revision', 1),
    'placement', jsonb_build_object('link_id', lnk.id, 'position', at_position),
    'page', jsonb_build_object('draft_revision', identity._draft_revision(pg.id)),
    'purge', identity._no_purge());
  perform common._remember(who, add_element.request_id, 'identity.add_element', params, answer);
  return answer;
end;
$$;
comment on function identity.add_element(uuid, uuid, text, integer, text, jsonb, uuid, uuid) is
  'Adds a library element to a page (any role of its account) on a link, before another element or last: {element: {id, revision}, placement: {link_id, position}, page: {draft_revision}, purge}, a purge that clears nothing. '
  'Refused: 22023 bad input, HZI10 (custom, with_visitors), HZI06 (elements, element_too_big), P0002, 42501.';

-- Changes an element's settings, version and/or kind (any role of its account). `revision` is the one the caller last saw:
-- a stale one is refused (HZI05, detail the current). A removed element is refused (HZI10 removed). Switching a live
-- element between for-you and a public kind changes the live page at once, so the purge names the account.
create function identity.update_element(request_id uuid, element_id uuid, revision integer, changes jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  who uuid;
  params jsonb;
  stored jsonb;
  c jsonb := update_element.changes;
  el identity.page_elements;
  pg identity.pages;
  k text;
  v text;
  new_version integer;
  new_kind text;
  new_settings jsonb;
  now_kind text;
  purge jsonb := identity._no_purge();
  rev integer;
  answer jsonb;
begin
  if update_element.request_id is null then
    raise exception 'A request ID is required' using errcode = 'invalid_parameter_value';
  end if;
  who := identity._session_user();
  params := jsonb_build_object('element_id', update_element.element_id, 'revision', update_element.revision, 'changes', c);
  stored := common._replay(who, update_element.request_id, 'identity.update_element', params);
  if stored is not null then
    return stored;
  end if;
  select e.* into el from identity.page_elements e where e.id = update_element.element_id;
  if el.id is not null then
    pg := identity._lock_page(el.page_id);
    select e.* into el from identity.page_elements e where e.id = update_element.element_id and e.page_id = pg.id for update;
  end if;
  stored := common._replay(who, update_element.request_id, 'identity.update_element', params);
  if stored is not null then
    return stored;
  end if;
  if pg.id is null or el.id is null then
    raise exception 'No such element' using errcode = 'P0002';
  end if;
  perform identity._require(pg.account_id, who, 'editor');

  if el.removed_at is not null then
    raise exception 'A removed element can''t be changed' using errcode = 'HZI10', detail = 'removed';
  end if;
  if update_element.revision is null then
    raise exception 'The revision you last saw is required' using errcode = 'invalid_parameter_value';
  end if;
  if update_element.revision <> el.revision then
    raise exception 'This element was changed by someone else' using errcode = 'HZI05', detail = el.revision::text;
  end if;
  if c is null or jsonb_typeof(c) <> 'object' or c = '{}'::jsonb then
    raise exception 'changes is an object with settings, version and/or kind' using errcode = 'invalid_parameter_value';
  end if;
  for k in select jsonb_object_keys(c) loop
    if k not in ('settings', 'version', 'kind') then
      raise exception 'Only settings, version and kind can be changed here' using errcode = 'invalid_parameter_value';
    end if;
  end loop;
  if c ? 'version' then
    v := c #>> '{version}';
    if jsonb_typeof(c -> 'version') <> 'number' or v !~ '^[0-9]{1,5}$' then
      raise exception 'An element version is a whole number from 1 to 9999' using errcode = 'invalid_parameter_value';
    end if;
    new_version := v::integer;
    perform identity._check_version(new_version);
  end if;
  if c ? 'kind' then
    if jsonb_typeof(c -> 'kind') <> 'string' then
      raise exception 'An element is for_you, for_visitors or with_visitors' using errcode = 'invalid_parameter_value';
    end if;
    new_kind := c ->> 'kind';
    perform identity._check_kind(new_kind);
  end if;
  if c ? 'settings' then
    new_settings := identity._check_settings(c -> 'settings');
  end if;

  now_kind := coalesce(new_kind, el.kind);
  update identity.page_elements e
  set settings = coalesce(new_settings, e.settings),
      element_version = coalesce(new_version, e.element_version),
      kind = now_kind,
      revision = e.revision + 1,
      changed_at = pg_catalog.clock_timestamp(),
      changed_by = who
  where e.id = el.id
  returning e.revision into rev;
  if el.kind <> 'for_you' or now_kind <> 'for_you' then
    perform identity._bump_draft(pg.id, who);
  end if;
  -- A live element switched between for-you and public changes the live page at once: the public read withholds it.
  if (el.kind = 'for_you') <> (now_kind = 'for_you') and identity._live_has(pg, el.id) then
    purge := identity._purge_account(pg.account_id);
  end if;
  answer := jsonb_build_object('element', jsonb_build_object('id', el.id, 'revision', rev),
                               'page', jsonb_build_object('draft_revision', identity._draft_revision(pg.id)),
                               'purge', purge);
  perform common._remember(who, update_element.request_id, 'identity.update_element', params, answer);
  return answer;
end;
$$;
comment on function identity.update_element(uuid, uuid, integer, jsonb) is
  'Changes an element''s settings, version and/or kind (any role of its account): {element: {id, revision}, page: {draft_revision}, purge}. '
  'Refused: a stale revision HZI05, a removed element or with_visitors HZI10, 22023, P0002, 42501.';

-- Removes an element from the page. One that the live version doesn't show is deleted at once, with its placements; one it
-- does show is taken off every link in the draft and marked removed: it stays on the live page, and can still be hidden
-- at once, until the next publish or unpublish deletes it. A retry after the element is gone answers the first answer.
create function identity.remove_element(request_id uuid, element_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  who uuid;
  params jsonb;
  stored jsonb;
  el identity.page_elements;
  pg identity.pages;
  link_ids uuid[];
  l uuid;
  outcome text;
  answer jsonb;
begin
  if remove_element.request_id is null then
    raise exception 'A request ID is required' using errcode = 'invalid_parameter_value';
  end if;
  who := identity._session_user();
  params := jsonb_build_object('element_id', remove_element.element_id);
  stored := common._replay(who, remove_element.request_id, 'identity.remove_element', params);
  if stored is not null then
    return stored;
  end if;
  select e.* into el from identity.page_elements e where e.id = remove_element.element_id;
  if el.id is not null then
    pg := identity._lock_page(el.page_id);
    select e.* into el from identity.page_elements e where e.id = remove_element.element_id and e.page_id = pg.id for update;
  end if;
  stored := common._replay(who, remove_element.request_id, 'identity.remove_element', params);
  if stored is not null then
    return stored;
  end if;
  if pg.id is null or el.id is null then
    raise exception 'No such element' using errcode = 'P0002';
  end if;
  perform identity._require(pg.account_id, who, 'editor');

  if el.removed_at is not null then
    outcome := 'at_publish';
  else
    link_ids := array(select x.link_id from identity.placements x where x.element_id = el.id order by x.link_id);
    delete from identity.placements x where x.element_id = el.id;
    foreach l in array link_ids loop
      perform identity._renumber(l);
    end loop;
    if identity._live_has(pg, el.id) then
      update identity.page_elements e set removed_at = pg_catalog.clock_timestamp() where e.id = el.id;
      outcome := 'at_publish';
    else
      delete from identity.page_elements e where e.id = el.id;
      outcome := 'deleted';
    end if;
    if el.kind <> 'for_you' then
      perform identity._bump_draft(pg.id, who);
    end if;
  end if;
  answer := jsonb_build_object('element', jsonb_build_object('id', el.id), 'removed', outcome,
                               'page', jsonb_build_object('draft_revision', identity._draft_revision(pg.id)),
                               'purge', identity._no_purge());
  perform common._remember(who, remove_element.request_id, 'identity.remove_element', params, answer);
  return answer;
end;
$$;
comment on function identity.remove_element(uuid, uuid) is
  'Removes an element (any role of its account): deleted at once when the live version doesn''t show it, otherwise taken off every link and marked removed '
  'until the next publish or unpublish. Answers {element: {id}, removed: deleted | at_publish, page: {draft_revision}, purge}, a purge that clears nothing (a live element stays on the live page until Publish). Refused: P0002, 42501.';

-- Shows or hides an element at once, on every link, without a publish (any role of its account; a removed element still
-- on the live page too, so it can be hidden at once). A change to an element the live version shows purges the account.
create function identity.set_shown(request_id uuid, element_id uuid, shown boolean)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  who uuid;
  params jsonb;
  stored jsonb;
  el identity.page_elements;
  pg identity.pages;
  purge jsonb := identity._no_purge();
  answer jsonb;
begin
  if set_shown.request_id is null then
    raise exception 'A request ID is required' using errcode = 'invalid_parameter_value';
  end if;
  who := identity._session_user();
  params := jsonb_build_object('element_id', set_shown.element_id, 'shown', set_shown.shown);
  stored := common._replay(who, set_shown.request_id, 'identity.set_shown', params);
  if stored is not null then
    return stored;
  end if;
  select e.* into el from identity.page_elements e where e.id = set_shown.element_id;
  if el.id is not null then
    pg := identity._lock_page(el.page_id);
    select e.* into el from identity.page_elements e where e.id = set_shown.element_id and e.page_id = pg.id for update;
  end if;
  stored := common._replay(who, set_shown.request_id, 'identity.set_shown', params);
  if stored is not null then
    return stored;
  end if;
  if pg.id is null or el.id is null then
    raise exception 'No such element' using errcode = 'P0002';
  end if;
  perform identity._require(pg.account_id, who, 'editor');
  if set_shown.shown is null then
    raise exception 'shown is true or false' using errcode = 'invalid_parameter_value';
  end if;

  if el.shown is distinct from set_shown.shown then
    update identity.page_elements e set shown = set_shown.shown where e.id = el.id;
    if identity._live_has(pg, el.id) then
      purge := identity._purge_account(pg.account_id);
    end if;
  end if;
  answer := jsonb_build_object('element', jsonb_build_object('id', el.id, 'shown', set_shown.shown), 'purge', purge);
  perform common._remember(who, set_shown.request_id, 'identity.set_shown', params, answer);
  return answer;
end;
$$;
comment on function identity.set_shown(uuid, uuid, boolean) is
  'Shows or hides an element at once, on every link, without a publish (any role of its account). Answers {element: {id, shown}, purge}; the purge names the account '
  'only when the live version shows the element. Never raises the draft revision. Refused: P0002, 42501, 22023.';

-- Adds a link (a view of the page, at hrizzup.com/<username>/<slug>) at the end (any role of the account). The slug is
-- trimmed and lower-cased; one the site keeps or another link has gives HZI08 (reserved or taken); a page's limit HZI06 links.
create function identity.add_link(request_id uuid, page_id uuid, slug text, title text, listed boolean)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  who uuid;
  params jsonb;
  stored jsonb;
  pg identity.pages;
  cfg identity.settings;
  n text;
  total integer;
  shown_title common.one_line;
  at_position integer;
  lnk identity.links;
  cn text;
  answer jsonb;
begin
  if add_link.request_id is null then
    raise exception 'A request ID is required' using errcode = 'invalid_parameter_value';
  end if;
  who := identity._session_user();
  params := jsonb_build_object('page_id', add_link.page_id, 'slug', add_link.slug, 'title', add_link.title, 'listed', add_link.listed);
  stored := common._replay(who, add_link.request_id, 'identity.add_link', params);
  if stored is not null then
    return stored;
  end if;
  pg := identity._lock_page(add_link.page_id);
  stored := common._replay(who, add_link.request_id, 'identity.add_link', params);
  if stored is not null then
    return stored;
  end if;
  if pg.id is null then
    raise exception 'No such page' using errcode = 'P0002';
  end if;
  perform identity._require(pg.account_id, who, 'editor');

  n := identity._check_slug(add_link.slug);
  cfg := identity._settings();
  select count(*), coalesce(max(l.position), 0) + 1 into total, at_position from identity.links l where l.page_id = pg.id;
  if total >= cfg.links_per_page_max then
    raise exception 'A page has at most % links', cfg.links_per_page_max using errcode = 'HZI06', detail = 'links';
  end if;
  shown_title := identity._check_title(add_link.title);
  begin
    insert into identity.links (page_id, slug, title, listed, position)
    values (pg.id, n, shown_title, coalesce(add_link.listed, true), at_position)
    returning * into lnk;
  exception when unique_violation then
    get stacked diagnostics cn = constraint_name;
    if cn = 'links_one_slug' then
      raise exception 'That link slug isn''t available' using errcode = 'HZI08', detail = 'taken';
    end if;
    raise;
  end;
  perform identity._bump_draft(pg.id, who);
  answer := jsonb_build_object(
    'link', jsonb_build_object('id', lnk.id, 'slug', lnk.slug, 'listed', lnk.listed, 'position', lnk.position),
    'page', jsonb_build_object('draft_revision', identity._draft_revision(pg.id)),
    'purge', identity._no_purge());
  perform common._remember(who, add_link.request_id, 'identity.add_link', params, answer);
  return answer;
end;
$$;
comment on function identity.add_link(uuid, uuid, text, text, boolean) is
  'Adds a link (a view of the page) at the end (any role of its account): {link: {id, slug, listed, position}, page: {draft_revision}, purge}, a purge that clears nothing. '
  'Refused: a bad slug or title 22023, a reserved or taken slug HZI08, too many links HZI06, P0002, 42501.';

-- Changes a link's slug, title, listing and/or place (any role of the account); the root link can't be changed at all (HZI07).
-- changes: {slug, title (null clears it), listed, before_link_id (another link to go before; null: last)}.
create function identity.update_link(request_id uuid, link_id uuid, changes jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  who uuid;
  params jsonb;
  stored jsonb;
  c jsonb := update_link.changes;
  lnk identity.links;
  pg identity.pages;
  k text;
  new_slug text;
  new_title common.one_line;
  new_listed boolean;
  target uuid;
  target_row identity.links;
  ids uuid[];
  idx integer;
  cn text;
  answer jsonb;
begin
  if update_link.request_id is null then
    raise exception 'A request ID is required' using errcode = 'invalid_parameter_value';
  end if;
  who := identity._session_user();
  params := jsonb_build_object('link_id', update_link.link_id, 'changes', c);
  stored := common._replay(who, update_link.request_id, 'identity.update_link', params);
  if stored is not null then
    return stored;
  end if;
  select l.* into lnk from identity.links l where l.id = update_link.link_id;
  if lnk.id is not null then
    pg := identity._lock_page(lnk.page_id);
    select l.* into lnk from identity.links l where l.id = update_link.link_id and l.page_id = pg.id for update;
  end if;
  stored := common._replay(who, update_link.request_id, 'identity.update_link', params);
  if stored is not null then
    return stored;
  end if;
  if pg.id is null or lnk.id is null then
    raise exception 'No such link' using errcode = 'P0002';
  end if;
  perform identity._require(pg.account_id, who, 'editor');

  if c is null or jsonb_typeof(c) <> 'object' or c = '{}'::jsonb then
    raise exception 'changes is an object with slug, title, listed and/or before_link_id' using errcode = 'invalid_parameter_value';
  end if;
  for k in select jsonb_object_keys(c) loop
    if k not in ('slug', 'title', 'listed', 'before_link_id') then
      raise exception 'Only slug, title, listed and before_link_id can be changed here' using errcode = 'invalid_parameter_value';
    end if;
  end loop;
  if lnk.slug is null then
    raise exception 'The root link can''t be removed, renamed, retitled, moved or unlisted' using errcode = 'HZI07';
  end if;
  if c ? 'slug' then
    if jsonb_typeof(c -> 'slug') <> 'string' then
      raise exception 'A link slug is 1 to 30 lower-case letters, digits and hyphens, a letter first, with no hyphen at the end or twice in a row'
        using errcode = 'invalid_parameter_value';
    end if;
    new_slug := identity._check_slug(c ->> 'slug');
  end if;
  if c ? 'title' then
    if jsonb_typeof(c -> 'title') not in ('string', 'null') then
      raise exception 'A link title is one line of at most 60 characters' using errcode = 'invalid_parameter_value';
    end if;
    new_title := identity._check_title(c ->> 'title');
  end if;
  if c ? 'listed' then
    if jsonb_typeof(c -> 'listed') <> 'boolean' then
      raise exception 'listed is true or false' using errcode = 'invalid_parameter_value';
    end if;
    new_listed := (c ->> 'listed')::boolean;
  end if;
  if c ? 'before_link_id' then
    if jsonb_typeof(c -> 'before_link_id') = 'string' then
      begin
        target := (c ->> 'before_link_id')::uuid;
      exception when invalid_text_representation then
        raise exception 'before_link_id is another link''s ID, or null for last' using errcode = 'invalid_parameter_value';
      end;
      select l.* into target_row from identity.links l where l.id = target and l.page_id = pg.id;
      if target_row.id is null then
        raise exception 'No such link' using errcode = 'P0002';
      end if;
      if target_row.slug is null then
        raise exception 'The root link can''t be removed, renamed, retitled, moved or unlisted' using errcode = 'HZI07';
      end if;
    elsif jsonb_typeof(c -> 'before_link_id') <> 'null' then
      raise exception 'before_link_id is another link''s ID, or null for last' using errcode = 'invalid_parameter_value';
    end if;
  end if;

  begin
    update identity.links l
    set slug = case when c ? 'slug' then new_slug else l.slug end,
        title = case when c ? 'title' then new_title else l.title end,
        listed = case when c ? 'listed' then new_listed else l.listed end
    where l.id = lnk.id;
  exception when unique_violation then
    get stacked diagnostics cn = constraint_name;
    if cn = 'links_one_slug' then
      raise exception 'That link slug isn''t available' using errcode = 'HZI08', detail = 'taken';
    end if;
    raise;
  end;
  if c ? 'before_link_id' and target is distinct from lnk.id then
    ids := array(select l.id from identity.links l
                 where l.page_id = pg.id and l.slug is not null and l.id <> lnk.id order by l.position);
    if target is null then
      ids := ids || lnk.id;
    else
      idx := array_position(ids, target);
      ids := ids[1:idx - 1] || lnk.id || ids[idx:];
    end if;
    update identity.links l set position = o.n::integer
    from unnest(ids) with ordinality as o(id, n)
    where l.id = o.id and l.position <> o.n;
  end if;
  perform identity._renumber_links(pg.id);
  perform identity._bump_draft(pg.id, who);
  select l.* into lnk from identity.links l where l.id = lnk.id;
  answer := jsonb_build_object(
    'link', jsonb_build_object('id', lnk.id, 'slug', lnk.slug, 'listed', lnk.listed, 'position', lnk.position),
    'page', jsonb_build_object('draft_revision', identity._draft_revision(pg.id)),
    'purge', identity._no_purge());
  perform common._remember(who, update_link.request_id, 'identity.update_link', params, answer);
  return answer;
end;
$$;
comment on function identity.update_link(uuid, uuid, jsonb) is
  'Changes a link''s slug, title, listing and/or place (any role of its account): {link: {id, slug, listed, position}, page: {draft_revision}, purge}, a purge that clears nothing. '
  'Refused: the root link HZI07, a reserved or taken slug HZI08, 22023, P0002, 42501.';

-- Removes a link and its placements (any role of the account); the elements stay on the page. The root link can't go
-- (HZI07). A retry after the link is gone answers the first answer.
create function identity.remove_link(request_id uuid, link_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  who uuid;
  params jsonb;
  stored jsonb;
  lnk identity.links;
  pg identity.pages;
  answer jsonb;
begin
  if remove_link.request_id is null then
    raise exception 'A request ID is required' using errcode = 'invalid_parameter_value';
  end if;
  who := identity._session_user();
  params := jsonb_build_object('link_id', remove_link.link_id);
  stored := common._replay(who, remove_link.request_id, 'identity.remove_link', params);
  if stored is not null then
    return stored;
  end if;
  select l.* into lnk from identity.links l where l.id = remove_link.link_id;
  if lnk.id is not null then
    pg := identity._lock_page(lnk.page_id);
    select l.* into lnk from identity.links l where l.id = remove_link.link_id and l.page_id = pg.id for update;
  end if;
  stored := common._replay(who, remove_link.request_id, 'identity.remove_link', params);
  if stored is not null then
    return stored;
  end if;
  if pg.id is null or lnk.id is null then
    raise exception 'No such link' using errcode = 'P0002';
  end if;
  perform identity._require(pg.account_id, who, 'editor');
  if lnk.slug is null then
    raise exception 'The root link can''t be removed, renamed, retitled, moved or unlisted' using errcode = 'HZI07';
  end if;

  delete from identity.links l where l.id = lnk.id;
  perform identity._renumber_links(pg.id);
  perform identity._bump_draft(pg.id, who);
  answer := jsonb_build_object('link', jsonb_build_object('id', lnk.id), 'removed', true,
                               'page', jsonb_build_object('draft_revision', identity._draft_revision(pg.id)),
                               'purge', identity._no_purge());
  perform common._remember(who, remove_link.request_id, 'identity.remove_link', params, answer);
  return answer;
end;
$$;
comment on function identity.remove_link(uuid, uuid) is
  'Removes a link and its placements (any role of its account); the root link can''t go. Answers {link: {id}, removed: true, page: {draft_revision}, purge}, a purge that clears nothing. '
  'Refused: the root link HZI07, P0002, 42501 (a retry after it is gone gets the first answer).';

-- Puts an element on a link (or moves it there) before another element on it, or last. The link and the element must be
-- on one page. A removed element is refused (HZI10 removed). Placing an element before itself changes nothing.
create function identity.place_element(request_id uuid, link_id uuid, element_id uuid, before_element_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  who uuid;
  params jsonb;
  stored jsonb;
  lnk identity.links;
  el identity.page_elements;
  pg identity.pages;
  answer jsonb;
begin
  if place_element.request_id is null then
    raise exception 'A request ID is required' using errcode = 'invalid_parameter_value';
  end if;
  who := identity._session_user();
  params := jsonb_build_object('link_id', place_element.link_id, 'element_id', place_element.element_id,
                               'before_element_id', place_element.before_element_id);
  stored := common._replay(who, place_element.request_id, 'identity.place_element', params);
  if stored is not null then
    return stored;
  end if;
  select l.* into lnk from identity.links l where l.id = place_element.link_id;
  if lnk.id is not null then
    pg := identity._lock_page(lnk.page_id);
    select l.* into lnk from identity.links l where l.id = place_element.link_id and l.page_id = pg.id;
    select e.* into el from identity.page_elements e where e.id = place_element.element_id and e.page_id = pg.id;
  end if;
  stored := common._replay(who, place_element.request_id, 'identity.place_element', params);
  if stored is not null then
    return stored;
  end if;
  if pg.id is null or lnk.id is null then
    raise exception 'No such link' using errcode = 'P0002';
  end if;
  if el.id is null then
    raise exception 'No such element' using errcode = 'P0002';
  end if;
  perform identity._require(pg.account_id, who, 'editor');
  if el.removed_at is not null then
    raise exception 'A removed element can''t be placed' using errcode = 'HZI10', detail = 'removed';
  end if;

  if place_element.before_element_id is distinct from el.id then
    perform identity._place(lnk.id, el.id, place_element.before_element_id, null);
    if el.kind <> 'for_you' then
      perform identity._bump_draft(pg.id, who);
    end if;
  end if;
  answer := jsonb_build_object(
    'link_id', lnk.id,
    'placements', coalesce((select jsonb_agg(x.element_id order by x.position) from identity.placements x where x.link_id = lnk.id), '[]'::jsonb),
    'page', jsonb_build_object('draft_revision', identity._draft_revision(pg.id)),
    'purge', identity._no_purge());
  perform common._remember(who, place_element.request_id, 'identity.place_element', params, answer);
  return answer;
end;
$$;
comment on function identity.place_element(uuid, uuid, uuid, uuid) is
  'Puts an element on a link, or moves it there, before another element or last (any role of its account): {link_id, placements: [element IDs in order], page: {draft_revision}, purge}, a purge that clears nothing. '
  'Refused: a removed element HZI10, an element not on the link P0002, 42501.';

-- Takes an element off one link: it stays on the page and on its other links.
create function identity.unplace_element(request_id uuid, link_id uuid, element_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  who uuid;
  params jsonb;
  stored jsonb;
  lnk identity.links;
  el identity.page_elements;
  pg identity.pages;
  answer jsonb;
begin
  if unplace_element.request_id is null then
    raise exception 'A request ID is required' using errcode = 'invalid_parameter_value';
  end if;
  who := identity._session_user();
  params := jsonb_build_object('link_id', unplace_element.link_id, 'element_id', unplace_element.element_id);
  stored := common._replay(who, unplace_element.request_id, 'identity.unplace_element', params);
  if stored is not null then
    return stored;
  end if;
  select l.* into lnk from identity.links l where l.id = unplace_element.link_id;
  if lnk.id is not null then
    pg := identity._lock_page(lnk.page_id);
    select l.* into lnk from identity.links l where l.id = unplace_element.link_id and l.page_id = pg.id;
    select e.* into el from identity.page_elements e where e.id = unplace_element.element_id and e.page_id = pg.id;
  end if;
  stored := common._replay(who, unplace_element.request_id, 'identity.unplace_element', params);
  if stored is not null then
    return stored;
  end if;
  if pg.id is null or lnk.id is null then
    raise exception 'No such link' using errcode = 'P0002';
  end if;
  if el.id is null then
    raise exception 'No such element' using errcode = 'P0002';
  end if;
  perform identity._require(pg.account_id, who, 'editor');

  delete from identity.placements x where x.link_id = lnk.id and x.element_id = el.id;
  if not found then
    raise exception 'That element isn''t on this link' using errcode = 'P0002';
  end if;
  perform identity._renumber(lnk.id);
  if el.kind <> 'for_you' then
    perform identity._bump_draft(pg.id, who);
  end if;
  answer := jsonb_build_object(
    'link_id', lnk.id,
    'placements', coalesce((select jsonb_agg(x.element_id order by x.position) from identity.placements x where x.link_id = lnk.id), '[]'::jsonb),
    'page', jsonb_build_object('draft_revision', identity._draft_revision(pg.id)),
    'purge', identity._no_purge());
  perform common._remember(who, unplace_element.request_id, 'identity.unplace_element', params, answer);
  return answer;
end;
$$;
comment on function identity.unplace_element(uuid, uuid, uuid) is
  'Takes an element off one link (any role of its account); it stays on the page and on its other links: {link_id, placements, page: {draft_revision}, purge}, a purge that clears nothing. Refused: P0002, 42501.';

-- Changes the layout of an element on one link (an object of at most 2,048 bytes).
create function identity.set_placement_layout(request_id uuid, link_id uuid, element_id uuid, layout jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  who uuid;
  params jsonb;
  stored jsonb;
  lnk identity.links;
  el identity.page_elements;
  pg identity.pages;
  answer jsonb;
begin
  if set_placement_layout.request_id is null then
    raise exception 'A request ID is required' using errcode = 'invalid_parameter_value';
  end if;
  who := identity._session_user();
  params := jsonb_build_object('link_id', set_placement_layout.link_id, 'element_id', set_placement_layout.element_id,
                               'layout', set_placement_layout.layout);
  stored := common._replay(who, set_placement_layout.request_id, 'identity.set_placement_layout', params);
  if stored is not null then
    return stored;
  end if;
  select l.* into lnk from identity.links l where l.id = set_placement_layout.link_id;
  if lnk.id is not null then
    pg := identity._lock_page(lnk.page_id);
    select l.* into lnk from identity.links l where l.id = set_placement_layout.link_id and l.page_id = pg.id;
    select e.* into el from identity.page_elements e where e.id = set_placement_layout.element_id and e.page_id = pg.id;
  end if;
  stored := common._replay(who, set_placement_layout.request_id, 'identity.set_placement_layout', params);
  if stored is not null then
    return stored;
  end if;
  if pg.id is null or lnk.id is null then
    raise exception 'No such link' using errcode = 'P0002';
  end if;
  if el.id is null then
    raise exception 'No such element' using errcode = 'P0002';
  end if;
  perform identity._require(pg.account_id, who, 'editor');

  if not coalesce(identity._layout_ok(set_placement_layout.layout, 2048), false) then
    raise exception 'A placement layout is an object of at most 2,048 bytes' using errcode = 'invalid_parameter_value';
  end if;
  update identity.placements x set layout = set_placement_layout.layout
  where x.link_id = lnk.id and x.element_id = el.id;
  if not found then
    raise exception 'That element isn''t on this link' using errcode = 'P0002';
  end if;
  if el.kind <> 'for_you' then
    perform identity._bump_draft(pg.id, who);
  end if;
  answer := jsonb_build_object('link_id', lnk.id, 'element_id', el.id,
                               'page', jsonb_build_object('draft_revision', identity._draft_revision(pg.id)),
                               'purge', identity._no_purge());
  perform common._remember(who, set_placement_layout.request_id, 'identity.set_placement_layout', params, answer);
  return answer;
end;
$$;
comment on function identity.set_placement_layout(uuid, uuid, uuid, jsonb) is
  'Changes the layout of an element on one link (any role of its account): {link_id, element_id, page: {draft_revision}, purge}, a purge that clears nothing. Refused: a layout over 2,048 bytes or not an object 22023, P0002, 42501.';

-- Publishes the page: freezes the public part of the draft into a new version and makes it live. Any role of the account
-- may publish a page that is online; putting a page online (never published, or taken offline) is for owners and admins.
-- `draft_revision` is the one the caller last saw: if anyone changed the draft since, HZI05 (detail: the current one). A
-- draft that makes the live version's snapshot again answers `unchanged` and makes nothing. Publishing deletes the page's
-- removed elements, and keeps the newest versions_kept versions.
create function identity.publish(request_id uuid, page_id uuid, draft_revision integer)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  who uuid;
  params jsonb;
  stored jsonb;
  pg identity.pages;
  cfg identity.settings;
  role_here text;
  live identity.page_versions;
  s jsonb;
  bytes integer;
  t timestamptz;
  was_live boolean;
  new_id uuid;
  new_number integer;
  answer jsonb;
begin
  if publish.request_id is null then
    raise exception 'A request ID is required' using errcode = 'invalid_parameter_value';
  end if;
  who := identity._session_user();
  params := jsonb_build_object('page_id', publish.page_id, 'draft_revision', publish.draft_revision);
  stored := common._replay(who, publish.request_id, 'identity.publish', params);
  if stored is not null then
    return stored;
  end if;
  pg := identity._lock_page(publish.page_id);
  stored := common._replay(who, publish.request_id, 'identity.publish', params);
  if stored is not null then
    return stored;
  end if;
  if pg.id is null then
    raise exception 'No such page' using errcode = 'P0002';
  end if;

  role_here := identity._require(pg.account_id, who, 'editor');
  was_live := pg.live_version_id is not null;
  if not was_live and role_here = 'editor' then
    raise exception 'Only owners and admins can put this page online' using errcode = 'insufficient_privilege';
  end if;
  if publish.draft_revision is null then
    raise exception 'The draft revision you last saw is required' using errcode = 'invalid_parameter_value';
  end if;
  if publish.draft_revision <> pg.draft_revision then
    raise exception 'The page was changed by someone else since you looked' using errcode = 'HZI05', detail = pg.draft_revision::text;
  end if;
  cfg := identity._settings();
  s := identity._snapshot(pg.id);
  bytes := octet_length(s::text);
  if bytes > cfg.page_bytes_max then
    raise exception 'The page is too big to publish: at most % bytes', cfg.page_bytes_max
      using errcode = 'HZI06', detail = 'page_too_big', hint = bytes::text;
  end if;
  if was_live then
    select v.* into live from identity.page_versions v where v.id = pg.live_version_id;
    if live.snapshot = s then
      answer := jsonb_build_object('version', jsonb_build_object('number', live.number, 'published_at', private.utc(live.published_at)),
                                   'unchanged', true, 'purge', identity._no_purge());
      perform common._remember(who, publish.request_id, 'identity.publish', params, answer);
      return answer;
    end if;
  end if;

  t := pg_catalog.clock_timestamp();
  select coalesce(max(v.number), 0) + 1 into new_number from identity.page_versions v where v.page_id = pg.id;
  insert into identity.page_versions (page_id, number, snapshot, draft_revision, published_at, published_by)
  values (pg.id, new_number, s, publish.draft_revision, t, who)
  returning id into new_id;
  update identity.pages p
  set live_version_id = new_id, published_revision = publish.draft_revision, published_at = t,
      first_published_at = coalesce(p.first_published_at, t)
  where p.id = pg.id;
  delete from identity.page_elements e where e.page_id = pg.id and e.removed_at is not null;
  delete from identity.page_versions v
  where v.page_id = pg.id and v.number <= new_number - cfg.versions_kept and v.id <> new_id;

  answer := jsonb_build_object(
    'version', jsonb_build_object('number', new_number, 'published_at', private.utc(t)),
    'unchanged', false,
    'purge', identity._purge_account(pg.account_id, not was_live and identity._in_directory(pg.account_id)));
  perform common._remember(who, publish.request_id, 'identity.publish', params, answer);
  return answer;
end;
$$;
comment on function identity.publish(uuid, uuid, integer) is
  'Publishes the page (any role of its account while it is online; owners and admins to put it online): freezes the public part of the draft into a new version and makes it live. '
  'Answers {version: {number, published_at}, unchanged, purge}. Refused: a stale draft revision HZI05, over the size limit HZI06 page_too_big, an editor putting it online 42501, P0002.';

-- Takes the page offline (owners and admins): clears the live version and deletes the page's removed elements.
create function identity.unpublish(request_id uuid, page_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  who uuid;
  params jsonb;
  stored jsonb;
  pg identity.pages;
  in_lists boolean;
  answer jsonb;
begin
  if unpublish.request_id is null then
    raise exception 'A request ID is required' using errcode = 'invalid_parameter_value';
  end if;
  who := identity._session_user();
  params := jsonb_build_object('page_id', unpublish.page_id);
  stored := common._replay(who, unpublish.request_id, 'identity.unpublish', params);
  if stored is not null then
    return stored;
  end if;
  pg := identity._lock_page(unpublish.page_id);
  stored := common._replay(who, unpublish.request_id, 'identity.unpublish', params);
  if stored is not null then
    return stored;
  end if;
  if pg.id is null then
    raise exception 'No such page' using errcode = 'P0002';
  end if;
  perform identity._require(pg.account_id, who, 'admin');

  if pg.live_version_id is null then
    answer := jsonb_build_object('page', jsonb_build_object('id', pg.id, 'live', false), 'unchanged', true,
                                 'purge', identity._no_purge());
  else
    in_lists := identity._in_directory(pg.account_id);
    update identity.pages p set live_version_id = null, published_revision = null, published_at = null where p.id = pg.id;
    delete from identity.page_elements e where e.page_id = pg.id and e.removed_at is not null;
    answer := jsonb_build_object('page', jsonb_build_object('id', pg.id, 'live', false), 'unchanged', false,
                                 'purge', identity._purge_account(pg.account_id, in_lists));
  end if;
  perform common._remember(who, unpublish.request_id, 'identity.unpublish', params, answer);
  return answer;
end;
$$;
comment on function identity.unpublish(uuid, uuid) is
  'Takes the page offline (owners and admins): clears its live version and deletes its removed elements. Answers {page: {id, live: false}, unchanged, purge}. Refused: not an owner or admin 42501, P0002.';

-- What a visitor sees at hrizzup.com/<username>/<link>: anyone may ask, signed in or not, with or without a key. Built from
-- the live version's snapshot, and an element the live switches withhold (hidden, or for-you now) is left out. Never a
-- member, a sign-in or a draft. {found: false, reason: no_name | no_link | unpublished}, {found: false, redirect:
-- {username, link}} for a name a renamed account still holds, or {found: true, account, page, link, links, elements, version}.
create function identity.public_page(username text, link text)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  n text := identity._normal_name(public_page.username);
  l text := nullif(identity._normal_name(public_page.link), '');
  name_row identity.usernames;
  acct identity.accounts;
  pg identity.pages;
  ver_number integer;
  ver_at timestamptz;
  links_doc jsonb;
  page_doc jsonb;
  els jsonb;
  cur text;
  lnk jsonb;
  withheld uuid[];
begin
  if not identity._name_shape_ok(n) then
    return jsonb_build_object('found', false, 'reason', 'no_name');
  end if;
  if l is not null and not identity._slug_ok(l) then
    return jsonb_build_object('found', false, 'reason', 'no_link');
  end if;

  select u.* into name_row from identity.usernames u where u.name = n;
  if name_row.name is null or name_row.state = 'reserved'
     or (name_row.state = 'held' and (name_row.account_id is null or name_row.held_until <= pg_catalog.clock_timestamp())) then
    return jsonb_build_object('found', false, 'reason', 'no_name');
  end if;
  if name_row.state = 'held' then
    cur := identity._current_name(name_row.account_id);
    if cur is null then
      return jsonb_build_object('found', false, 'reason', 'no_name');
    end if;
    return jsonb_build_object('found', false, 'redirect', jsonb_build_object('username', cur, 'link', l));
  end if;

  select p.* into pg from identity.pages p where p.account_id = name_row.account_id;
  if pg.live_version_id is null then
    return jsonb_build_object('found', false, 'reason', 'unpublished');
  end if;
  -- Each part of the stored snapshot is read once, into its own variable, and never again (design 5.1): with a cached
  -- generic plan, a read of the stored snapshot inside the elements' query would unpack all of it again for every element.
  select v.number, v.published_at, v.snapshot -> 'links' into ver_number, ver_at, links_doc
  from identity.page_versions v where v.id = pg.live_version_id;
  select x into lnk from jsonb_array_elements(links_doc) x where (x ->> 'slug') is not distinct from l limit 1;
  if lnk is null then
    return jsonb_build_object('found', false, 'reason', 'no_link');
  end if;
  select v.snapshot -> 'page', v.snapshot -> 'elements' into page_doc, els
  from identity.page_versions v where v.id = pg.live_version_id;
  withheld := array(select e.id from identity.page_elements e where e.page_id = pg.id and (not e.shown or e.kind = 'for_you'));
  select a.* into acct from identity.accounts a where a.id = name_row.account_id;

  return jsonb_build_object(
    'found', true,
    'account', identity._account_view(acct),
    'page', page_doc,
    'link', jsonb_build_object('slug', lnk -> 'slug', 'title', lnk -> 'title', 'listed', lnk -> 'listed'),
    'links', coalesce((select jsonb_agg(jsonb_build_object('slug', x.value -> 'slug', 'title', x.value -> 'title') order by x.ord)
                       from jsonb_array_elements(links_doc) with ordinality as x(value, ord)
                       where (x.value ->> 'listed')::boolean), '[]'::jsonb),
    'elements', coalesce((
      select jsonb_agg(jsonb_build_object('id', x.value -> 'element', 'element', s.el -> 'element', 'version', s.el -> 'version',
                                          'kind', s.el -> 'kind', 'settings', s.el -> 'settings', 'layout', x.value -> 'layout')
                       order by x.ord)
      from jsonb_array_elements(lnk -> 'placements') with ordinality as x(value, ord)
      cross join lateral (select els -> (x.value ->> 'element') as el) s
      where s.el is not null and not ((x.value ->> 'element')::uuid = any (withheld))), '[]'::jsonb),
    'version', jsonb_build_object('number', ver_number, 'published_at', private.utc(ver_at)));
end;
$$;
comment on function identity.public_page(text, text) is
  'What a visitor sees at an address: the account, the live version''s page, the link, the listed links and the link''s elements in order, leaving out every element '
  'that is hidden or for-you now. Or {found: false, reason | redirect}. Anyone may call it; it never reads a draft and never answers a member.';

-- The public list: listed, claimed accounts whose page is live, newest account first, after the cursor (an account ID).
-- size is 1 to 100 (50 when none is given; more is 100).
create function identity.directory(after_account uuid, size integer)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  sz integer := least(greatest(coalesce(directory.size, 50), 1), 100);
  rows_json jsonb;
  more integer;
  next_id uuid;
begin
  select coalesce(jsonb_agg(jsonb_build_object('username', r.name, 'display_name', r.display_name, 'kind', r.kind,
                                               'published_at', private.utc(r.published_at)) order by r.n) filter (where r.n <= sz), '[]'::jsonb),
         count(*),
         (array_agg(r.id order by r.n) filter (where r.n = sz))[1]
  into rows_json, more, next_id
  from (
    select a.id, u.name, a.display_name, a.kind, p.published_at,
           pg_catalog.row_number() over (order by a.id desc) as n
    from identity.accounts a
    join identity.pages p on p.account_id = a.id
    join identity.usernames u on u.account_id = a.id and u.state = 'current'
    where a.listed and a.claimed_at is not null and p.live_version_id is not null
      and (directory.after_account is null or a.id < directory.after_account)
    order by a.id desc
    limit sz + 1
  ) r;
  return jsonb_build_object('accounts', rows_json, 'next', case when more > sz then next_id else null end);
end;
$$;
comment on function identity.directory(uuid, integer) is
  'The public list: listed, claimed accounts whose page is live, newest first, after the cursor account: {accounts: [{username, display_name, kind, published_at}], next}. Anyone may call it.';


-- 7. Rights ---------------------------------------------------------------------------------------------------------
-- Never `revoke all` from the app's role: it would take back the accounts' six grants.

revoke all on all tables in schema identity from public, anon, authenticated, service_role;
revoke all on all functions in schema identity from public, anon, authenticated, service_role;
grant execute on function identity.draft(uuid), identity.update_page(uuid, uuid, integer, jsonb),
  identity.add_element(uuid, uuid, text, integer, text, jsonb, uuid, uuid),
  identity.update_element(uuid, uuid, integer, jsonb), identity.remove_element(uuid, uuid),
  identity.set_shown(uuid, uuid, boolean), identity.add_link(uuid, uuid, text, text, boolean),
  identity.update_link(uuid, uuid, jsonb), identity.remove_link(uuid, uuid),
  identity.place_element(uuid, uuid, uuid, uuid), identity.unplace_element(uuid, uuid, uuid),
  identity.set_placement_layout(uuid, uuid, uuid, jsonb), identity.publish(uuid, uuid, integer),
  identity.unpublish(uuid, uuid), identity.public_page(text, text), identity.directory(uuid, integer)
  to hrizzup_app;
